# Modelo de dados — base analítica (PostgreSQL)

- Status: aprovado (revisão de modelagem K-014 r2; code review 002-K-017-r1); **traduzido para PostgreSQL em 2026-10-10** (ADR 0014 revisão 2) com as correções do §11 e a decisão do usuário sobre nomes nas tabelas analíticas (§9)
- Propósito: modelo físico da base analítica (tabelas, chaves, privilégios, LGPD). Público: arquiteto, back-end, QA. Data: 2026-10-09 · Revisão: 2026-10-12 (ER do `dspd_core` em §5; caminho de `lgpd.ts`); 2026-10-31 (F3 do plano 052: `dim_responsavel` vigente, `ctl_coleta.parametros` da retomada, `GRANT UPDATE (parametros)`, transições em `stg_revision`); 2026-11-16 (pedido 105, O22: `stg_toque_instante`, `ctl_toque_leitura`, `dim_card.primeiro_toque_em` e `toque_situacao`, proposta da ADR 0020 revisão 6) · Decisões: **ADR 0014** (PostgreSQL, `pg` puro, node-pg-migrate, outbox, testes por schema), 0005 (SQL explícito), 0006 (contrato da coleta), 0013 (módulos, Acelerato via Metabase). A ADR 0004 (MySQL) está substituída.
- Origem do Acelerato: tabela MySQL mantida pelo time de ciência de dados, lida 1x/dia, só `SELECT`, na máquina do dono (ADR 0023, que substitui a ADR 0013 §4; listas fechadas em `docs/architecture/fontes/acelerato-listas.md`).
- Forma da camada analítica = tipos de `@metricas-dspd/metricas` (`BaseBM`, `BaseAC`); o mock gera exatamente essa forma (paridade, D15).
- Colunas marcadas **(prov.)** são extensões ao modelo 4.5 do briefing, provisórias até T2.1 (de-para da API) e à resposta do usuário.

## 1. Camadas e regras de escrita

| Camada | Prefixo | Conteúdo | Escrita permitida | Reconstruível? |
|---|---|---|---|---|
| Staging (registro de origem) | `stg_` | payload original + hash + metadados de coleta | **só INSERT** (grant + gatilho de imutabilidade) | não: é a fonte da verdade fora da ferramenta |
| Eventos / histórico | `evt_`, `dim_*_versao`, `fato_transicao`, `rec_` | eventos normalizados e versões SCD2 | **só INSERT** (grant + gatilho) | sim, a partir do staging |
| Projeções | `dim_card`, `fato_bloqueio`, `dim_chamado`, `fato_etapa_chamado` | estado atual e intervalos, na forma do briefing 4.5 | substituição por entidade afetada (`DELETE` + `INSERT` na mesma transação) | sim, a partir de eventos + referência |
| Referência | `ref_` | colunas, domínios fechados, calendário, critérios, alvos | só INSERT de nova vigência; fechar vigência = única UPDATE, por `GRANT UPDATE (vigente_ate)` (§8) | arquivo versionado no repositório (`ref:sync`); **exceção:** `ref_time` e `ref_time_workflow` (tabela de times, §3.4) ficam no banco, sem arquivo (decisão do dono de 2026-10-30 16:44), com carga inicial por migração e edição pela tela do pedido 057 |
| Controle | `ctl_` | log de coleta, marca d'água, falhas, reconciliação, automações | INSERT; UPDATE por coluna só em `ctl_coleta` (`status`, `finalizado_em`, `marca_dagua_ate`, `erro_resumo`; em `dspd_bm` também `parametros`, retomada da carga inicial, §6) e em `ctl_coleta_contagem`; demais `ctl_` só INSERT (§8) | não |
| Operacional | `outbox` (só em `dspd_core`) | eventos internos para o poller | ver §5 | não precisa |

"Nunca sobrescrever histórico" é garantido no staging e nos eventos **por privilégio e por gatilho**, não por convenção: as tabelas append-only têm o gatilho `dspd_core.proibir_alteracao()` em `BEFORE UPDATE OR DELETE` (por linha) e `BEFORE TRUNCATE` (por instrução), que levanta exceção para qualquer papel, inclusive o migrador. Remover o gatilho exige migração revisada.

Projeções são refeitas por entidade, ou inteiras quando um critério muda (T2.6), com `DELETE` + `INSERT` numa transação: pelo MVCC, a API continua lendo a versão anterior até o `COMMIT`. Não há troca de tabela por `RENAME` (que perderia grants por coluna). Nenhuma FK física aponta para projeção (§2).

Fluxo: `stg_*` → normalizador (TS) → `evt_*`/`fato_transicao`/`*_versao` → projetor (TS, usa `@metricas-dspd/metricas` para marcos e horas úteis) → projeções → API carrega o contexto.

## 2. Convenções (PostgreSQL 17, mínimo 15)
- **Um database** (`metricas`; testes `metricas_test`), **três schemas nativos**: `dspd_bm`, `dspd_ac`, `dspd_core`. Todo SQL qualificado pelo schema, via o mapa `S` (ADR 0014). `public` sem uso.
- **Instantes:** `timestamptz(3)` (sufixo `_em`), sessão em `TimeZone = 'UTC'`. **Datas civis:** `date`. Durações calculadas pela biblioteca, guardadas como `numeric(12,2)` (horas úteis).
- **JSON:** `jsonb` para payloads e parâmetros. O hash é calculado no TS sobre o JSON canônico (chaves ordenadas) **antes** de gravar, então a normalização do `jsonb` não afeta a deduplicação.
- **Chave substituta:** `bigint GENERATED ALWAYS AS IDENTITY` (`*_sk`, `coleta_id`) onde a natural não é única. Papel com `INSERT` na tabela usa a identidade sem grant extra na sequence.
- **Chave natural da origem:** `varchar(32)` com `CHECK (id_origem ~ '^[\x21-\x7E]+$')` (ASCII visível; prov., confirmar no T2.1). Exceção: `fato_transicao.id_origem varchar(64)` (SHA-256 hex do webhook).
- **Listas fechadas:** `text` + `CHECK (col IN (...))` no lugar de `ENUM` (alterar a lista é uma migração simples, com `down`). Colunas que guardam um código de `ref_dominio` usam o mesmo tipo de `ref_dominio.codigo` (`varchar(80)`), sem `CHECK` (a lista vigente está na referência); um teste estático compara os tipos.
- **Booleanos:** `boolean`. **Hash:** `bytea` com `CHECK (octet_length(payload_sha256) = 32)`.
- Rastreabilidade em **toda** linha de staging, evento e projeção: `sistema_origem` (constante por schema, `CHECK`), `id_origem`, `coletado_em`, `coleta_id` (FK `ctl_coleta`). Projeções guardam `atualizado_por_coleta_id`.
- **Idempotência:** chave natural como restrição nomeada (`uq_<tabela>`); escrita com `INSERT ... ON CONFLICT ON CONSTRAINT uq_<tabela> DO NOTHING RETURNING <pk>`. Sem linha devolvida = já existente. `ON CONFLICT` sem alvo e `DO UPDATE` são proibidos fora das projeções (ADR 0014).
- **FK física só para `ctl_coleta` e entre tabelas imutáveis** (staging, eventos, versões). Evento, versão e staging nunca têm FK para projeção nem para `ref_*` com vigência na PK: a dependência é lógica (`card_id`, `chamado_id`, `coluna_id`), indexada e verificada pela reconciliação. Motivos: o evento pode chegar antes da projeção; FK bloquearia a substituição da projeção. No ER, relações lógicas aparecem pontilhadas (`..`).
- Toda FK e toda chave lógica indexadas. **Nenhuma FK nem chave lógica cruza `dspd_bm` × `dspd_ac`.**
- **Views:** sempre `WITH (security_invoker = true)` e com **lista explícita de colunas** (nunca `*`), para que o GRANT por coluna do papel que consulta valha também através da view (§8, §9).

## 3. Schema `dspd_bm` (BusinessMap)

```mermaid
erDiagram
  ctl_coleta ||--o{ stg_card : coleta_id
  ctl_coleta ||--o{ stg_revision : coleta_id
  stg_webhook_evento ||--o{ stg_webhook_processamento : "webhook_sk (1 tentativa por coleta)"
  ctl_coleta ||--o{ stg_webhook_processamento : coleta_id
  stg_card ||--o{ dim_card_versao : stg_card_sk
  dim_card_versao }o..|| dim_card : "card_id lógico (projeção da vigente)"
  dim_card ||..o{ fato_transicao : "card_id lógico"
  dim_card ||..o{ evt_bloqueio : "card_id lógico"
  evt_bloqueio }|..|| fato_bloqueio : "inicio e fim, lógico"
  dim_card ||..o{ dim_card : "card_pai lógico"
  ref_quadro ||..o{ ref_workflow : "quadro_id lógico"
  ref_workflow ||..o{ ref_coluna : "workflow_id lógico"
  ref_quadro ||..o{ ref_coluna : "quadro_id lógico"
  ref_coluna ||..o{ ref_coluna : "coluna_mae_id lógico"
  ref_coluna ||..o{ fato_transicao : "quadro_id + coluna_destino_id lógico, vigente no instante"
  ref_workflow ||..o| ref_time_workflow : "workflow_id lógico, vigente no instante"
  ref_time ||..o{ ref_time_workflow : "time_id lógico"
  ref_tipo_card ||..o{ dim_card : "tipo lógico"
  fato_transicao ||--o| rec_transicao_par : "webhook x revision"
  ctl_coleta ||--o{ ctl_coleta_contagem : coleta_id
  ctl_coleta ||--o{ ctl_coleta_falha : coleta_id
```

### 3.1 Staging
| Tabela | Chave natural (restrição) | Campos além do padrão |
|---|---|---|
| `stg_card` | `uq_stg_card` (`id_origem`, `anterior_sk`) `NULLS NOT DISTINCT` | `payload jsonb`, `quadro_id`, `arquivado`, `excluido_detectado` |
| `stg_revision` | `uq_stg_revision` (`card_id`, `revision_id`) | `payload jsonb`. **F3 do plano 052 (E2.46):** as transições de coluna vêm da listagem de `/cards` com `expand=transitions` (sem chamada por card a `/cards/{id}/revisions`); o registro é o `card_id` mais os campos de `CAMPOS_TRANSICAO` e o `revision_id` é o hash determinístico de coluna, entrada e saída (ADR 0020, item 4c). Uma transição aberta que fecha depois é linha nova (append-only); a F4 usa a última linha por card, coluna e entrada |
| `stg_vinculo` | (`pai_id`, `filho_id`, `anterior_sk`) `NULLS NOT DISTINCT` | `payload jsonb` |
| `stg_custom_field` | (`id_origem`, `anterior_sk`) `NULLS NOT DISTINCT` | definição + valores |
| `stg_coluna` | (`quadro_id`, `id_origem`, `anterior_sk`) `NULLS NOT DISTINCT` | estrutura do workflow |
| `stg_bloqueio` | (`card_id`, `id_origem`, `anterior_sk`) `NULLS NOT DISTINCT` | `payload jsonb` |
| `stg_webhook_evento` | (`payload_sha256`) | `webhook_sk` (PK, identidade), `recebido_em`, `payload jsonb`. Cada entrega é um evento; reentrega idêntica = mesma linha. **Sem `coleta_id`** (a entrega não pertence a uma coleta); o vínculo fica em `stg_webhook_processamento` |
| `stg_webhook_processamento` | (`webhook_sk`, `coleta_id`) | `resultado text CHECK IN ('processado','ignorado','erro')`, `erro`; uma linha por tentativa. Processado = existe linha `processado`; pendentes são reprocessados na coleta seguinte |
| `stg_card` (varredura, K-530) | o mesmo `uq_stg_card` | A tabela `stg_card_presenca` existe (migração `0004_bm_staging`: `presenca_sk`, `varredura_id`, `id_origem`, `coletado_em`, `coleta_id`, única por `varredura_id` e `id_origem`, append-only), mas a varredura desta entrega não a usa. Card ausente da ferramenta ganha versão nova de `stg_card` (cópia da última com `excluido_detectado = true`, `anterior_sk` = a última; nunca UPDATE nem DELETE); a contagem da ferramenta contra a da base vai a `ctl_reconciliacao` (append-only, uma linha por dia, quadro e tipo) |
| `stg_toque_instante` (pedido 105, O22; ADR 0020 revisão 6; migração `0039_bm_toque_primeiro`, B7b) | `uq_stg_toque_instante` (`card_id`, `evento_id`) | `toque_sk` PK (identidade), `card_id` (só dígitos, 1 a 12), `evento_id text CHECK (evento_id ~ '^(r([2-9]\|[1-9][0-9]{1,8})\|c[1-9][0-9]{0,14})$')` (`r<n>`: atualização que criou a revisão `n ≥ 2`; `c<comment_id>`: comentário), `ocorrido_em timestamptz(3) NOT NULL`, `conta_como_toque boolean NOT NULL`, `coletado_em`, `coleta_id` (FK `ctl_coleta`), `sistema_origem`. **Sem `payload` nem `payload_sha256`**: registro de escalares, evento imutável, deduplicado pela chave (`ON CONFLICT DO NOTHING`); sem `anterior_sk` (não há versões). Append-only (gatilho `proibir_alteracao`), `SELECT, INSERT` do `dspd_coletor`; fora da API e do papel da aba Apontamento. Nunca `user_id`, autor, texto, anexo nem tipo do comentário (ADR 0020 R6-3) |

**Deduplicação contra a última versão do item, não contra todas.** Cada tabela versionada de staging tem `stg_sk` (PK, identidade), `payload_sha256` e `anterior_sk bigint NULL` (`stg_sk` da versão anterior do mesmo item; `NULL` na primeira), com `UNIQUE NULLS NOT DISTINCT` (chave do item, `anterior_sk`) e índice (chave do item, `stg_sk DESC`). O coletor lê a última versão (`stg_sk`, `payload_sha256`) do item: hash igual → `ja_existentes`, nada gravado; hash diferente → `INSERT ... ON CONFLICT ON CONSTRAINT uq_... DO NOTHING RETURNING stg_sk` com `anterior_sk` = último `stg_sk`.

**Concorrência:** o `UNIQUE` garante cadeia linear. Duas gravações sobre a mesma versão anterior: a segunda espera o `COMMIT` da primeira e recebe zero linhas; então relê a última versão e reavalia (hash igual → `ja_existentes`; diferente → nova tentativa com o novo `anterior_sk`, até 3 vezes, depois falha do item). Como `ON CONFLICT` não gera erro, a transação da coleta não é abortada (no Postgres, um `23505` abortaria a transação inteira). `NULLS NOT DISTINCT` é obrigatório: sem ele, duas "primeiras versões" com `anterior_sk NULL` passariam. Testes de borda obrigatórios: A → B → A (três linhas), recoleta idêntica (zero linhas) e duas conexões simultâneas gravando a mesma versão (uma linha).

Qualquer erro que não seja o conflito da chave natural é falha do item (`ctl_coleta_falha`). Nada é atualizado.

### 3.2 Eventos e histórico
| Tabela | Grão | Chave natural (UNIQUE) | Campos |
|---|---|---|---|
| `dim_card_versao` (SCD2) | 1 versão por mudança de atributo | (`card_id`, `vigente_de`) | todos os atributos de `dim_card` exceto marcos, inclusive `responsaveis` (§9); `vigente_de`, `stg_card_sk` |
| `evt_card` | ciclo de vida | (`card_id`, `tipo`, `ocorrido_em`) | `tipo CHECK IN ('criado','arquivado','desarquivado','excluido_detectado','restaurado')` |
| `fato_transicao` | 1 linha por movimentação (4.5) | (`fonte`, `id_origem`); índice (`card_id`, `ocorrido_em`) | `quadro_id` (prov.), `coluna_origem_id`, `coluna_destino_id`, `tipo_coluna CHECK IN ('fila','execucao')`, `direcao CHECK IN ('avanco','retorno')`, `fonte CHECK IN ('revision','webhook')`, `id_origem varchar(64)` |

> **K-096 (2026-10-16, ADR 0020 R-2 = B):** a coluna `usuario` (4.5) foi **removida** pela migração `0015_bm_remove_usuario_transicao` (a migração aborta se houver valor gravado; o `down` recria a coluna vazia). A decisão de 2026-10-10 (§8) fica revista só nesta coluna.
| `rec_transicao_par` | casamento webhook × revision | (`transicao_webhook_sk`) UNIQUE, (`transicao_revision_sk`) UNIQUE | `delta_ms`, `casado_em` |
| `evt_bloqueio` | início e fim de bloqueio | (`card_id`, `id_origem`, `tipo CHECK IN ('inicio','fim')`) | `motivo_codigo`, `coluna_id`, `fornecedor_codigo`, `ocorrido_em` |

**Fase de detecção do bug (pedido 105, E7.5).** `dim_card.fase_deteccao` deixou de ser coluna de lista (não vem de campo customizado) e passa a ser projetada por `bm:projetar` numa passada depois de todos os lotes: para cada bug (`Bug interno`, `Defeito em produção`) com `card_pai` na base, a coluna do pai no instante `criado_em` do bug (destino da última transição de `fato_transicao` `fonte = 'revision'` até esse instante; se todas são posteriores, a coluna inicial do pai; sem transição, `coluna_atual_id`) traduzida pela tabela `ref_dominio campo = 'fase_deteccao_coluna'` (`codigo` = `coluna_id`, `rotulo` = uma das cinco fases; vigente, do arquivo `businessmap-dominio.json`, seção de mesmo nome); pai com `concluido_em <= criado_em` do bug é Produção sem olhar a coluna. A gravação é `UPDATE dim_card` só do que mudou mais uma versão nova em `dim_card_versao` (cópia da vigente com a fase nova, `ON CONFLICT ... DO NOTHING`); o passo dos lotes preserva a fase da versão vigente, então reprojetar ou `--reconstruir` não sobrescreve a história nem repete versão. Sem a tabela carregada nada é escrito. Sem migração.

**Derivação de `evt_bloqueio` e `fato_bloqueio` (pedido 075, lotes 4a e 4b, ADR 0029; `VERSAO_PROJETOR` = `bm-f4/3`).** O evento guarda o que veio da fonte: `motivo_codigo` é o `reason_id` (só dígitos ou nulo), nunca o rótulo, e o evento é append-only. O fato é a projeção: `bm:projetar` monta `fato_bloqueio` dos eventos já gravados (não da derivação em memória), com `inicio`, `fim`, `coluna_em_que_bloqueou` e `fornecedor` do evento e `motivo` = mapa do domínio `motivo_bloqueio` de `ref_dominio` (vigente) aplicado ao `motivo_codigo` do evento `inicio`, ou "não classificado" sem mapa para o código ou com código nulo; `duracao_horas_uteis` por `horasUteisEntre` da biblioteca com o calendário vigente do domínio `businessmap` e classe `fluxo` (ADR 0027; sem linha, o padrão). Bloqueio aberto fica sem `fim` e sem duração; fim anterior ao início observado vira fim = início, duração 0. A projeção percorre toda a staging a cada execução, então mapa ou calendário novos reclassificam o passado na execução seguinte, sem tocar no evento; a gravação é `UPDATE` só do que mudou (`fim`, duração ou `motivo`) mais `INSERT ... ON CONFLICT ON CONSTRAINT uq_fato_bloqueio DO NOTHING`, nunca `DELETE`. Contagem `projecao_bloqueio_fato` em `ctl_coleta_contagem`.

Versão vigente: em `dim_card_versao` não há `vigente_ate`; a vigente é a de maior `vigente_de` por card e é materializada em `dim_card`. O UNIQUE (`card_id`, `vigente_de`) atende a busca (varredura reversa do B-tree); sem índice extra (vale também para `dim_chamado_versao`).

Transição canônica (consumida pela biblioteca) = view `vw_transicao_canonica` (`security_invoker`, **sem `usuario`**): todas as `revision` + `webhook` sem par em `rec_transicao_par`. Tolerância de casamento |Δt| ≤ 120 s (prov., pergunta N-3). `tipo_coluna` e `direcao` derivados da `ref_coluna` vigente no instante; reclassificar coluna = nova vigência + nova versão de critério + rebuild das projeções.

### 3.3 Projeções (forma do briefing 4.5 = tipos da biblioteca)
| Tabela | Grão | PK | Campos |
|---|---|---|---|
| `dim_card` | 1 linha por card (inclui arquivados e excluídos) | `card_id` | 4.5: `tipo`, `classe_servico`, `sistema`, `area_solicitante`, `fornecedor`, `objetivo_estrategico`, `card_pai`, `criado_em`, `comprometido_em`, `iniciado_em`, `concluido_em`, `arquivado_em`, `motivo_descarte`, `tamanho_declarado`, **`responsaveis text[] NOT NULL DEFAULT '{}'`** (§9). Extensões (prov.): `titulo`, `granularidade`, `equipe`, `quadro_id`, `coluna_atual_id`, `excluido_em`, `eh_subtarefa`, `data_acordada date`, `responsabilidade_atraso`, `origem_demanda varchar(80)`, `fase_deteccao`, `severidade`, `causa_raiz`, `origem_bug`, `adicionado_apos_inicio_pai`, `primeiro_toque_em`, `toque_situacao`, `passagens smallint NULL` (O26, abaixo) |
| `dim_responsavel` (F3 do plano 052, migração `0020_bm_dim_responsavel`) | 1 linha por pessoa responsável vista na coleta | `responsavel_id` | `responsavel_id text CHECK (só dígitos, 1 a 12)`, `responsavel_nome text NOT NULL CHECK (não vazio, até 200 caracteres)`, `atualizado_em`. Projeção de valor atual, fora do gatilho de imutabilidade e fora de toda leitura da API; regras em §8 e §9 |
| `fato_bloqueio` | 1 linha por bloqueio | `bloqueio_sk`; UNIQUE (`card_id`, `id_origem`) | `motivo`, `coluna_em_que_bloqueou`, `fornecedor`, `inicio`, `fim`, `duracao_horas_uteis numeric(12,2)` (calculada pela biblioteca com o calendário vigente; nunca em SQL) |

Marcos (`comprometido_em`, `iniciado_em`, `concluido_em`) derivados das transições canônicas por uma função única em `@metricas-dspd/metricas/businessmap` (T2.4), a mesma usada pelo mock; `entrega` = entrada em coluna de papel `entrega`.

**Decisões do dono de 2026-10-30 (pedido 052, revisão E1.22 do plano):**
- `granularidade` = `ref_workflow.nivel` do workflow em que o card estava no instante do evento medido (H-1, U-2): workflow `type=1` de quadro de coordenador = feature ou pacote; `type=0` = story; quadro 35 = projeto. Card de tipo com `ref_tipo_card.eh_item = false` (Sprint, H-2) não é item: fora de vazão, tempo de ciclo e histograma.
- `equipe` = `time_id` da tabela de times vigente no instante do evento para o workflow do card (U-2); workflow marcado `fora` (H-7, 057 E3) não entra em métrica do painel operacional. `equipe` continua só filtro (§9, garantia 3).
- `comprometido_em` = primeira entrada em folha de seção 2 (H-9); `concluido_em` = primeira entrada em folha de seção 4 que não seja "Descartado" (H-10). Entrada em coluna "Descartado" grava `motivo_descarte = 'coluna_descartado'` e o instante, como o descarte nativo (H-11).
- Categoria do briefing §4.3 (O7, O13, segmentação por tipo) pelo `ref_tipo_card.categoria` (H-17). O8, O12 e O14 a O18 não têm campo no quadro, salvo `data_acordada` (abaixo): as colunas `responsabilidade_atraso`, `area_solicitante`, `sistema`, `fase_deteccao` e `origem_bug` ficam nulas no dado real até a WS1 criar os campos; `tamanho_declarado` não espera a WS1 (pedido 105, E7.102): vem do `size` nativo do card pela régua do time (`ref_dominio campo = 'tamanho_regua'`, código `<time_id>:<size>`, rótulo entre as seis faixas PP, P, M, G, GG e XG, arquivo versionado `docs/architecture/fontes/businessmap-dominio.json`); sem `size` (nulo, vazio ou 0), `size` fora da régua ou time sem régua = nulo, contado nas notas `size_sem_valor`, `size_fora_da_regua` e `time_sem_regua`, nunca M por omissão; `severidade` não espera a WS1: vem do de-para do `priority` nativo (`ref_dominio campo = 'prioridade_severidade'`, 1 Critical a 4 Low; `priority` nulo ou fora do mapa fica nula); `data_acordada` vem do prazo nativo do card (`deadline`, decisão B da Q-099-10, lote C2a do O12): parse estrito: `AAAA-MM-DD` com ano >= 0001 vale como está; data e hora ISO com deslocamento explícito (Z ou ±HH:MM, a forma das 1639 stories com prazo, Q-RO-6c) vira o dia civil de Brasília (`FUSO_DO_PRAZO`), exceto meia-noite UTC em ponto (`00:00:00Z`, sufixo Z e hora, minuto, segundo e fração zero), que fica no dia gravado (decisão do dono de 2026-11-15, L13 opção c); qualquer outra forma (inclusive data e hora sem deslocamento) vira nulo com a nota `deadline_fora_da_forma`; essas métricas seguem do mock com selo (H-13). `classe_servico` fica nula (H-15). `causa_raiz` (pedido 105, E7.86) vem do campo 48 "Causa Raiz" (dropdown) do BusinessMap pelo `ref_dominio`, 12 opções fechadas; valor fora da lista fica nulo e é contado (`campo_fora_do_dominio`), e campo sem seleção também fica nulo mas é contado à parte (`campo_sem_selecao`, K-393; no bloqueio, `bloqueio_motivo_ausente` para motivo não escolhido e `bloqueio_motivo_codigo_invalido` só para código fora do catálogo); a descrição de "Outros" nunca entra; é a causa raiz de bug do fluxo, separada da de incidente do Acelerato.
- O campo ID Acelerato (field 36) não é coletado e não tem coluna (H-16): nenhuma chave cruza `dspd_bm` × `dspd_ac` (§2).

**Projeção do BusinessMap (F4 do plano 052, `server/src/modulos/businessmap/projetor.ts` e `normalizador.ts`; marcos e direção pela função única da biblioteca, `derivarMarcos` e `direcaoDaTransicao` em `@metricas-dspd/metricas/businessmap`):**
- `fato_transicao` (fonte `revision`): uma linha por entrada do card numa coluna, com `coluna_origem_id` = coluna da entrada anterior (nula na primeira), `tipo_coluna` da referência vigente no dia (nulo em "Descartado" e coluna sem referência) e `direcao` = `retorno` só para folha de posição menor no mesmo workflow (senão `avanco`). `id_origem` = `card:coluna:instante` (a transição aberta que fecha depois não vira outra). Data e hora do BusinessMap sem fuso valem UTC (`FUSO_PADRAO_BM`, suposição a confirmar na leitura real).
- `dim_card.tipo` = `ref_tipo_card.categoria` (H-17: `bug_interno`, `defeito_producao`, `requisicao`, `divida_tecnica`, `melhoria`, `habilitador` (pedido 105, E7.496, migração 0041), `produto`); tipo com `eh_item = false` (Sprint, H-2) ou sem referência fica com `tipo` e `granularidade` nulos, o que o painel já exclui. `granularidade` e `equipe` saem do workflow e da tabela de times vigentes no dia do evento medido (U-1 e U-2): a primeira entrada em entrega; sem entrega, a última entrada; sem transição, a criação. Dia anterior à primeira vigência da referência usa a primeira (contado em `nota_referencia_anterior`). Workflow `fora` (H-7), sem time ou sem nível: o card fica na base, com `granularidade` e `equipe` nulos.
- Marcos: `comprometido_em` = primeira entrada em folha de seção 2, ou, se nunca passou por ela, na folha de trabalho da seção 3 (H-9 e H-23); `iniciado_em` = primeira entrada em folha de execução de trabalho ou homologação (briefing 4.1); `concluido_em` = primeira entrada em folha de papel `entrega` (seção 4 e, se pulou a 4, a 5; H-10 e H-23), nunca "Descartado".
- Descarte (H-11): primeira entrada em "Descartado" ou `discarded_at` nativo, o que veio antes. `motivo_descarte` = `coluna_descartado` ou `descarte_nativo`, e `arquivado_em` carrega o instante do descarte (a biblioteca lê descarte como motivo mais arquivamento, `descartado.ts`); sem descarte, `arquivado_em` = `archived_at`. `excluido_em` = coleta que detectou a exclusão (F5).
- `card_pai` = vínculo nativo `link_type = parent` do próprio card (vários: o de menor id); pai de tipo Sprint não vale. Campos sem origem no quadro (H-13, H-15) ficam nulos.
- **Primeiro toque (pedido 105, O22; ADR 0020 R6-6; migração 0039, B7b):** `dim_card.primeiro_toque_em timestamptz(3) NULL` e `dim_card.toque_situacao text NULL CHECK IN ('com_toque','sem_toque','nao_lido','autor_pendente','leitura_incompleta')`, fora de `COLUNAS_VERSAO`. Sem linha em `ctl_toque_leitura`: `nao_lido`; linha vigente `autor_pendente` ou `leitura_incompleta`: a mesma situação; `lido`: menor `stg_toque_instante.ocorrido_em` com `conta_como_toque` e estritamente depois de `criado_em` (`com_toque`), ou `sem_toque`. `primeiro_toque_em` só é preenchido em `com_toque`. Reconstruível da staging e do controle, sem reler a API: o projetor refaz as duas colunas depois de cada `INSERT` em `dim_card` (que apaga e reinsere o card) e a carga as atualiza para os cards lidos (`projetarToque`, só onde o valor muda). As duas colunas são lidas pela API (nenhuma é de pessoa) e NÃO entram na lista do papel da aba Apontamento.
- **Sprint e vínculo dos filhos (pedido 105, E7.499, D-T8 "A"; migração 0042; ADR 0020 sem revisão: a allow-list não muda):** `dim_sprint` (`sprint_id` PK, `quadro_id`, `inicio_em` = `first_start_time` e `fim_em` = `first_end_time` do card Sprint, ambos `timestamptz(3) NULL`, `descartada boolean NOT NULL`, `coletado_em`, `atualizado_por_coleta_id`, `sistema_origem`) é projeção por card, refeita a cada projeção (DELETE + INSERT por lote, como `dim_card`; a história fica no `stg_card` append-only). `fato_sprint_filho` (`vinculo_sk` PK, `sprint_id`, `filho_id`, `coletado_em`, `coleta_id` FK, `sistema_origem`; `UNIQUE (sprint_id, filho_id)`) é append-only (gatilho `proibir_alteracao`): o par entra uma vez (`ON CONFLICT DO NOTHING`) e nunca é apagado nem sobrescrito, nem quando o vínculo é desfeito no BusinessMap; a data do vínculo não existe na fonte (a revisão não a guarda), e a tabela guarda só a coleta que o viu primeiro. Os dois lados do vínculo valem: `linked_cards` `child` no card Sprint e `parent` no filho cujo pai tem `type_id` 12 (`eh_item = false`); id de pai e filho vêm só do `linked_cards` já reduzido pela allow-list a `card_id` e `link_type` (staging sem mudança). Nenhum título, descrição, pessoa nem texto livre em nenhuma das duas. Privilégios: `dspd_coletor` `SELECT, INSERT, UPDATE, DELETE` em `dim_sprint` e `SELECT, INSERT` em `fato_sprint_filho`; `dspd_api` `SELECT` nas duas (sem coluna de pessoa, `COLUNAS_PESSOA` não muda). Só o T8 as lê (`lerSprints`, `lerSprintFilhos`); a Sprint descartada ou excluída fica fora da leitura. A Sprint nunca vira item: `dim_card` segue com `tipo` e `granularidade` nulos para ela (H-2).
- **Vínculo predecessor (pedido 110, L7, Q-12 do dono, 2026-11-20; migração 0046; ADR 0020 sem revisão: a allow-list não muda):** `fato_vinculo` (`vinculo_sk` PK, `card_id`, `card_relacionado_id`, `tipo_vinculo` só `predecessor`, `quadro_relacionado_id` NULL, `outro_quadro boolean` NULL = quadro do relacionado desconhecido, `criado_em` = instante em que o vínculo foi visto pela primeira vez no staging, `removido_em` NULL, `anterior_a_coleta boolean NOT NULL` = já estava na primeira versão do card, `coletado_em`, `atualizado_por_coleta_id`). Só ids e instantes (nenhum título nem pessoa). Projeção, derivada pelo projetor do `linked_cards` reduzido do `stg_card`, sem recoleta; `UNIQUE (card_id, card_relacionado_id, tipo_vinculo, criado_em)` torna a reprojeção idempotente e o vínculo removido e recriado é linha nova. O removido antes da primeira coleta nunca esteve no staging e é invisível. GRANT por nome: o coletor lê e escreve (`PROJECAO`), a API só lê. Lido só pelo T13.
- **Passagens de mão (pedido 112, O26; ADR 0020 item 5 e revisão 9, proposta; migração da F1 do plano `docs/architecture/112-k546-o26-plano.md`, número na ordem da `develop`):** `dim_card.passagens smallint NULL CHECK (passagens >= 0)`, fora de `COLUNAS_VERSAO`.
  - **Valores:** nulo = sem dado; 0 = nenhuma passagem.
  - **Fonte:** `dim_card_versao.responsaveis`, uma versão por coleta em que o conjunto mudou (P1 = 2a do dono, contagem por coleta). O passo `projetarPassagens` do projetor a lê depois de `gravarResponsaveis`, na mesma execução.
  - **Regra:**
    - início em `comprometido_em` (P2 = 3a), fim em `concluido_em`;
    - a sequência é a versão vigente no início mais as versões com `vigente_de` em `(comprometido_em, concluido_em]`;
    - a contagem é de `contarPassagens` (`@metricas-dspd/metricas/coletor`, import só em `server/src/modulos/businessmap/**`).
  - **Fica nulo, nunca 0:**
    - card não entregue;
    - card entregue sem `comprometido_em`;
    - card com `comprometido_em` anterior ao início real do histórico de responsáveis (P3 = 4a). Esse início é o menor `vigente_de` com `responsaveis` não vazio, medido pela consulta T0; até ela, `2026-11-09`;
    - card sem versão até `concluido_em`.
  - **Reconstrução:** a coluna se recalcula de `dim_card_versao` a cada projeção, inclusive na reprojeção completa, sem chamar a API.
  - **Leitura:** o `dspd_api` lê a coluna, que não é de pessoa (nenhum segmento de `SEGMENTO_PESSOA`, fora de `COLUNAS_PESSOA` e de `TABELAS_FORA_DA_API`). A API continua sem ler `responsaveis`, em `dim_card` e em `dim_card_versao`. A coluna não entra na lista do papel da aba Apontamento.
  - **Contagens:** `ctl_coleta_contagem` recebe só números (com `passagens`, sem dado por motivo).
- `dim_card_versao`: versão nova só quando algum atributo da lista de `COLUNAS_VERSAO` muda; o conjunto de responsáveis vem da coleta da mesma execução (I-2) ou é copiado da versão anterior. `dim_card` é refeita por card sem mexer em `responsaveis` (valor da coleta, ou o já gravado). A reconstrução limpa só `dim_card` e nunca `dim_responsavel` (DT-1).

### 3.4 Referência BM (vigência `vigente_de date`, `vigente_ate date NULL`)
| Tabela | Chave | Uso |
|---|---|---|
| `ref_quadro` | `quadro_id` + vigência | nome, `eh_teste` (fora de todo cálculo, 4.2). **E1.22:** equipe e nível saem do quadro (um quadro de coordenador tem FL2 e FL1 e dezenas de times, diagnóstico E1.20): nível vai para `ref_workflow`, equipe para a tabela de times |
| `ref_workflow` (E1.22, H-1) | (`quadro_id`, `workflow_id`, `vigente_de`) | `nome`, `tipo_api smallint CHECK IN (0,1,2)` (0 cards, 1 iniciativas, 2 linha do tempo), `nivel text CHECK IN ('projeto','feature','story','nenhum')` pela regra da H-1 (quadro 35 = projeto; `type=1` = feature; `type=0` = story; `type=2` = nenhum); carregada da API pela F2; mudança de `type` = nova vigência + `ref_versao_criterio` |
| `ref_coluna` | (`quadro_id`, `coluna_id`, `vigente_de`) | nome, `tipo_coluna`, `papel`, `ordem`, `limite_wip` (T1.1, T1.4). **E1.22:** + `workflow_id`, `coluna_mae_id` (`parent_column_id`, 0 = raiz), `section smallint CHECK (section BETWEEN 1 AND 5)`, `flow_type smallint CHECK IN (1,2)`, `eh_folha boolean`, `eh_descarte boolean`, `motivo text CHECK IN ('processo','correcao')` (U-1); `papel` passa a aceitar `NULL` (coluna não folha ou "Descartado"). Papel só na folha: seção 1 `backlog`, 2 `compromisso`, 3 `trabalho`, 4 e 5 `entrega`; folha da seção 3 com "Homologação" no nome = `homologacao` (H-26 = A, 2026-10-30; entra na lista de conferência; usada pela faixa de homologação do O20 e pelo bloco do O2). Domínio de `papel`: `CHECK (papel IN ('backlog','compromisso','trabalho','homologacao','entrega'))`, aceitando `NULL`; `tipo_coluna` = `flow_type` (2 `fila`, 1 `execucao`, H-8); coluna "Descartado" sem papel e `eh_descarte = true` (H-11); exceções do arquivo de conferência. `limite_wip` = `limit` do quadro, 0 = sem limite (H-12); mudança de limite = nova vigência |
| `ref_tipo_card` (E1.22, H-2, H-17) | (`tipo_id`, `vigente_de`) | `nome`, `eh_item boolean` (Sprint = `false`), `categoria text CHECK IN ('bug_interno','defeito_producao','requisicao','divida_tecnica','melhoria','habilitador','produto')` (`habilitador` desde a 0041); do arquivo de conferência (`ref:sync`) |
| `ref_time` (E1.22, decisão de 16:44) | (`time_id`, `vigente_de`) | `nome varchar(80)` (nunca nome de pessoa), `ativo boolean` (desativar não apaga), `vigente_ate`, `motivo CHECK IN ('processo','correcao','carga_inicial')`, `versao_id` (lógico, `ref_versao_criterio`), `registrado_em`, `registrado_por varchar(64)` |
| `ref_time_workflow` (E1.22, decisão de 16:44) | (`workflow_id`, `vigente_de`) | `quadro_id`, `time_id NULL`, `situacao CHECK IN ('time','fora')`, `motivo_fora CHECK IN ('fora_de_todo_calculo','fora_do_operacional') NULL`, `CHECK ((situacao = 'time') = (time_id IS NOT NULL))`, `vigente_ate`, `motivo CHECK IN ('processo','correcao','carga_inicial')`, `versao_id`, `registrado_em`, `registrado_por varchar(64)`. Um workflow pertence a no máximo um time por vez (vigente única); um time tem um ou mais workflows (casos de mesmo time em quadros diferentes, H-6) |
| `ref_dominio` | (`campo`, `codigo varchar(80)`, `vigente_de`) | domínios fechados 4.4 e 4.3: `tipo_card`, `classe_servico`, `motivo_bloqueio`, `fase_deteccao`, `causa_raiz`, `origem_demanda`, `area_solicitante`, `sistema_afetado`, `fornecedor`, `objetivo_estrategico`, `severidade`, `prioridade_severidade`, `responsabilidade_atraso`, `tamanho`, `tamanho_regua` (`<time_id>:<size>` -> faixa do time, 105); `rotulo varchar(120)`, `ordem` (ordem neutra) |
| `ref_sle`, `ref_alocacao_acordada`, `ref_limite_frentes` | chave + vigência | `ConfigBM` (origem real: pergunta N-5) |
| `ref_ficha_resultado` | `card_id` + vigência | `FichaResultado` (E3) |

Vigente única por chave: índice parcial `UNIQUE (chave) WHERE vigente_ate IS NULL` em cada `ref_` com vigência (substitui a coluna gerada do MySQL).

**Tabela de times: histórico e marcação T2.6 (E1.22).** O histórico é a própria cadeia de vigências (só INSERT de nova vigência e UPDATE de `vigente_ate`, como toda `ref_`); nada é apagado, desativar um time é nova vigência com `ativo = false`. Cada mudança grava uma `ref_versao_criterio` (`dominio = 'businessmap'`, métricas do painel operacional afetadas em `ref_versao_criterio_metrica`) e aparece como marca nos gráficos; `motivo = 'processo'` vale da data em diante (cards anteriores "como foi") e `motivo = 'correcao'` vale para todo o período (U-1 = A). A carga inicial (pedido 057 E3) entra por migração com `motivo = 'carga_inicial'`, `vigente_de` = início da carga inicial de 12 meses e uma versão de critério de partida, sem marca nos gráficos. Escrita: `dspd_migrador` na carga inicial; o papel da tela é definido no 057 (E1.2 e E1.3). Leitura: `dspd_coletor` e `dspd_api` (por coluna, sem `registrado_por`, §8). Workflows `fora` na carga inicial: 257, 201, 321, 215, 216 e 196 (`fora_de_todo_calculo`, H-7); 200, 207, 198, 313, 203 e 234 (`fora_do_operacional`, 057 E3).

## 4. Schema `dspd_ac` (Acelerato)

```mermaid
erDiagram
  ctl_coleta ||--o{ stg_chamado : coleta_id
  ctl_coleta ||--o{ stg_etapa : coleta_id
  stg_chamado ||--o{ dim_chamado_versao : stg_chamado_sk
  dim_chamado_versao }o..|| dim_chamado : "chamado_id lógico (projeção da vigente)"
  dim_chamado ||..o{ evt_etapa_chamado : "chamado_id lógico"
  evt_etapa_chamado }|..|| fato_etapa_chamado : "entrada e saida, lógico"
  ref_etapa_totalizador ||..o{ fato_etapa_chamado : "etapa lógico, vigente no instante"
  ctl_automacao }o..|| dim_chamado : "chamado_id lógico"
```

| Tabela | Grão | Chave natural (UNIQUE) | Notas |
|---|---|---|---|
| `stg_chamado` | linha do recorte da tabela MySQL (ADR 0023) | (`id_origem`, `anterior_sk`) `NULLS NOT DISTINCT`, dedup e concorrência como no §3.1 | payload = só as colunas da allow-list (`acelerato-listas.md` §1), `com_agente` e as extrações fixas de campo por nome, validado pelo schema zod `strict` antes de gravar; **nunca** `raw`, `titulo`, coluna de pessoa nem `sla_r_tempo_min`. `CHECK` de `status_sla_pa` e `status_sla_r` com os quatro valores da origem (`acelerato-listas.md` §9); `ausente_na_extracao boolean NOT NULL DEFAULT false` e `fora_do_recorte boolean NOT NULL DEFAULT false` (abaixo) |
| `stg_etapa` | total por etapa do chamado (`estatisticas.workflow.etapas[]`; a fonte não tem histórico de transições) | (`chamado_id`, `etapa_key`, `anterior_sk`) `NULLS NOT DISTINCT` | `etapa_key`, `descricao`, `descricao_workflow`, `tempo_sla_segundos` (o `tempoSla` da ferramenta), `quantidade_vezes`; **sem** entrada nem saída. Chamado sem `estatisticas` não gera linha e é contado em `ctl_coleta_contagem`; `ausente_na_extracao` como em `stg_chamado` |
| `dim_chamado_versao` (SCD2) | versão por mudança | (`chamado_id`, `vigente_de`) | atributos de `dim_chamado`, **incluindo `organizacao` e `tipo`** (mudança de recorte fica no histórico) e `fora_do_recorte` |
| `evt_etapa_chamado` | entrada em etapa | (`chamado_id`, `etapa`, `entrada_em`) | `motivo_pendencia` |
| `dim_chamado` | 1 por chamado (inclui `excluido = true`, filtrado na view) | `chamado_id` | **colunas = campos de `Chamado` da biblioteca** (teste de paridade de colunas): `natureza`, `equipe`, `organizacao`, `tipo` (= `tipo_fila`), `categoria_sistema`, `excluido`, `status`, `impacto`, `urgencia`, `prioridade`, `prioridade_ajustada_manualmente`, `aberto_em`, `primeiro_atendimento_em`, `restaurado_em`, `data_finalizado`, `status_sla_r`, `status_sla_pa` (prov., P5), `motivo_escalacao`, `motivo_pendencia_atual`, `previsao_retorno` (booleano "tem previsão" desde a migração 0035, D-L9-1; a data prevista não é coletada), `motivo_encerramento`, `avaliacao_problema`, `excecao_sla_registro_posterior`, `incidente_critico_coordenado`, `nivel_resolucao`, `etapa`. **`fluxo` (`text NULL`, migração 0038, pedido 099, D1 1a; só em `dim_chamado`, `dim_chamado_versao` não ganha):** o workflow em que o chamado correu, projetado do `descricao_workflow` (domínio fechado) das etapas do staging: o único valor distinto; nulo sem etapa ou sem workflow nelas ("sem fluxo"); nulo com a contagem `projecao_fluxo_multiplo` quando as etapas trazem mais de um workflow, sem escolher nenhum. Não é dado de pessoa (o `dspd_api` lê a coluna pelo GRANT geral da projeção) e não depende da vigência do PROC; nasce nula e só a reprojeção (do dono) a preenche. `justificativa_ajuste` (texto) **não** entra (§9). Entra só o indicador derivado **`justificativa_informada boolean NOT NULL DEFAULT false`** (migração 0014, também em `dim_chamado_versao`; FA-003): verdadeiro quando o campo veio não vazio, preenchido pelo coletor/seed; alimenta a S7 (`justificados`). Fica fora de `ATRIBUTOS_CHAMADO` (0008/0009 são imutáveis) e consta como exceção nominal em `EXCECOES_PESSOA`. **Pela ADR 0023 (também em `dim_chamado_versao`):** `arquivado`, `natureza` (pelo prefixo da categoria), `com_agente`, `reincidente_90d` (sim, não, sem resposta), `fora_do_recorte` e o veredito normalizado de SLA (plano 056 §3.1); `excluido` vem de `lixeira`; `data_finalizado` vem de `data_pronto`; `fila` só depois da D-11. **Projeção da F3 (L9-c, pedido 069):** `justificativa_informada`, `prioridade_ajustada_manualmente`, `motivo_escalacao`, `motivo_encerramento`, `avaliacao_problema`, `motivo_pendencia_atual` e `previsao_retorno` vêm de `payload.campos` do staging; campo de etapa repetido em várias etapas vale o valor preenchido da etapa que vem por último no desenho do fluxo (posição da lista `etapa_fluxo` de `ref_dominio`, por `kanbanStatusKey`; decisão "B" do dono de 2026-11-05, que trocou a "etapa mais recente" da "A"), nunca a ordem das linhas da fonte; um vazio nunca apaga um valor preenchido; etapa fora da lista ou empate de posição com valores diferentes deixa o campo nulo com contagem, e a lista vazia (conteúdo das pessoas, WS4) deixa nulo todo campo com valores diferentes (ver `acelerato-listas.md` §13); a posição não é gravada. **S9 (A3 do review do L9-c):** pela D-L9-1 a data prevista não é coletada, só o booleano `previsao_retorno`; a S9 compara a saída de Pendente com a data prevista e por isso **segue no SDR só com o booleano** (`mapa.ts` entrega `null` à biblioteca) até o plano da S9 decidir, com o dono, o que ela mede sem a data; a migração 0035 troca o tipo de `previsao_retorno` (com guarda: recusa se houver valor) e recria as três views |
| `fato_etapa_chamado` | intervalo por etapa | (`chamado_id`, `etapa`, `entrada`) | `saida`, `motivo_pendencia`, `totalizador` |
| `ref_etapa_totalizador` | etapa → um dos 5 totalizadores (3.2, T4.4) | (`natureza`, `etapa_origem`, `vigente_de`) | requisição, incidente e fila antiga mapeados separadamente |
| `ref_dominio` | domínios 3.4 e recorte 3.2 | (`campo`, `codigo varchar(80)`, `vigente_de`) | `organizacao_recorte`, `tipo_recorte`, `motivo_escalacao`, `motivo_pendencia`, `motivo_encerramento`, `avaliacao_problema`, `impacto`, `urgencia`, `prioridade`, `etapa`, `equipe` |
| `ref_alvo_prioridade` | prazos P1–P5 (PROC 30.000.010 v002), carregados do arquivo `docs/architecture/fontes/acelerato-alvos.json` pelo `ac:ref-sync` | (`prioridade`, `vigente_de`) | `prazo_pa_horas`, `prazo_r_horas` `numeric(8,2)` (em horas; dia útil = 8 h), `unidade_pa`, `unidade_r` `CHECK IN ('corrido','util')` sem default (migração 0036, pedido 099 D3: a unidade fica na mesma linha e na mesma vigência do valor; trocar a unidade é nova vigência), `exibir_pa`, `exibir_r` `text NULL CHECK IN ('min','h','dia')` (migração 0037, pedido 099 K-314: a unidade em que o PROC escreve o prazo, derivada do `texto_proc` pelo carregador; só exibição, o cálculo segue em horas; nulo nas vigências anteriores ao K-314, sem inferir; preenchidas em par; `dia` só com relógio `util`; mudar só a exibição fecha a vigência e abre outra, sem versão de critério) |
| `ctl_automacao` | ação da T4.3 | (`chamado_id`, `regra`, `momento_gatilho`, `tentativa`) | `acao`, `modo CHECK IN ('simulacao','ativo')`, `resultado`, `registrado_no_chamado`; resultado conhecido depois = nova linha, sem UPDATE |

Domínios do SLA (fixos pelo briefing 3.2, com `CHECK`): `status_sla_r varchar(32) CHECK (status_sla_r IN ('REALIZADO_NO_PRAZO','REALIZADO_APOS_VENCIMENTO'))`, `NULL` só em aberto. `status_sla_pa` com o mesmo desenho quando P5 confirmar os valores. **Pela ADR 0023:** no `stg_chamado`, os status brutos de `status_sla_pa` e `status_sla_r` aceitam os quatro valores da origem (`REALIZADO_NO_PRAZO`, `REALIZADO_APOS_VENCIMENTO`, `DENTRO_DO_PRAZO`, `VENCIDO`); o veredito de dois valores acima é o normalizado (plano 056 §3.1).

**Ausência e saída do recorte (ADR 0023 item 6):** o incremental diário lê por `data_atualizacao` e não detecta ausência. Na **releitura semanal** do recorte inteiro, os `id_origem` já conhecidos e não vistos são consultados só pela chave e pelas colunas do recorte: ainda presente na tabela, mas fora do recorte, vira nova versão com `fora_do_recorte = true`; ausente da tabela, nova versão com `ausente_na_extracao = true` (mesmo payload da versão anterior; o hash inclui a marca). Nada é apagado; reaparecer gera nova versão com as marcas em `false`. Acima de 5% de ausentes, a coleta para sem gravar (recarga suspeita). A projeção trata os dois casos como fora do recorte, sem inferir exclusão. `ctl_coleta.parametros` registra os SHA-256 do SQL versionado (`docs/architecture/fontes/acelerato-mysql.sql`), da lista de colunas, das listas de nomes de campo, do host e do banco (nunca os valores) e o maior `sincronizado_em`; mudança sem migração ou versão de critério recusa a coleta (mudança de SQL ou de lista = `ref_versao_criterio`, T2.6).

**Versões de critério do Acelerato (`ref_versao_criterio`, domínio `acelerato`):** uma entrada para a D-7 (tempo por etapa = `tempoSla` da ferramenta, exceção à D-3, métricas S4, S9 e S10) e uma para a D-10 (S8 pelo campo dos 90 dias, denominador = todos os criados); a `069:L9-c-ordem-fluxo` (ordem das etapas do desenho do fluxo no campo repetido, métricas S5, S6, S7, S9 e S11) segue o mesmo molde; todas aparecem como marca nos gráficos das métricas afetadas (T2.6). A `099:D-7-528` (K-308, Decisão 25a, ADR 0027 item 7) monta os intervalos de `fato_etapa_chamado` com o dia útil de 8 h 48 da Sustentação (métricas S1, S4, S9, S10 e EI_SUST); é gravada só pelo `ac:reprojetar-etapas`, na mesma transação que reprojeta `fato_etapa_chamado` (staging e `dim_chamado_versao` não mudam).

Views do recorte (T5.1), `security_invoker`, colunas explícitas, sobre a nossa cópia:
- `vw_populacao_sssc` (população da D-8 do plano 056, a mesma do dash atual): `excluido = false AND fora_do_recorte = false AND organizacao IN (ref_dominio 'organizacao_recorte' vigente) AND tipo IN ('tipo_recorte' vigente) AND equipe IN ('equipe' vigente)` (valores na referência, não fixos na view; listas em `acelerato-listas.md` §4 a §6). Fechado = `data_finalizado IS NOT NULL` (de `data_pronto`).
- `vw_fechados_sla`: `status = 'Concluído' AND data_finalizado IS NOT NULL`, com `dentro_sla = CASE status_sla_r WHEN 'REALIZADO_NO_PRAZO' THEN true WHEN 'REALIZADO_APOS_VENCIMENTO' THEN false END` (fechado com `status_sla_r` nulo fica `NULL`, contado à parte, nunca como dentro nem como fora) e `excecao_sla_registro_posterior` como **coluna explícita**, nunca filtrada em silêncio.
- `vw_abertos`: `data_finalizado IS NULL`.

## 5. Schema `dspd_core` (sem dados de origem)

| Tabela | Chave | Campos |
|---|---|---|
| `ref_calendario` | `calendario_id` | `nome`, `offset_minutos` (−180), `descricao` |
| `ref_calendario_turno` | (`calendario_id`, `dia_semana`, `inicio_min`, `vigente_de`) | `fim_min`, `vigente_ate`. Gravada pelo `ref:sync-calendario` só para o calendário do Acelerato (D3b do pedido 099, Decisão 13: dia útil de 528 min, dias 1 a 5; troca = fecha `vigente_ate` e insere, nunca UPDATE de valor); o BusinessMap não tem linhas e usa os turnos padrão do código; só as métricas leem (`lerTurnosVigentes`) |
| `ref_feriado` | (`calendario_id`, `data`) | `escopo CHECK IN ('nacional','estadual','municipal','ponto_facultativo')`, `descricao`, `incluido_por_versao_id` |
| `ref_calendario_aplicacao` | (`dominio`, `classe`, `vigente_de`) | qual calendário vale para cada classe (4.2; P2/N-6) |
| `ref_versao_criterio` (T2.6) | `versao_id` | `vigente_desde date`, `dominio CHECK IN ('businessmap','acelerato','pesquisa')` (a 0013 acrescentou `pesquisa`), `descricao`, `motivo`, `referencia` (PR/ata), `registrado_em`. Mudança que afeta os dois domínios = duas linhas |
| `ref_versao_criterio_metrica` | (`versao_id`, `metrica_id`) | quais `MetricaId` são afetadas |
| `ref_pesq_area` (0013) | (`codigo`, `vigente_de`) | `rotulo`, `vigente_ate`: lista fechada de áreas atendidas (unidade organizacional, nunca pessoa) |
| `ref_pesq_pergunta` (0013) | (`versao_id`, `codigo`) | `ordem`, `texto`, `vigente_de`, `vigente_ate`; o questionário é a `ref_versao_criterio` com `dominio = 'pesquisa'` |
| `pesq_carga` (0013, append-only) | `carga_id` | `trimestre` (`2026-T3`), `versao_id`, `recebida_em`, `arquivo_sha256`, `linhas`, `substitui_carga_id` (reenvio: a anterior fica guardada), `o_que_mudou` (texto da coordenação, até 500, sem e-mail nem URL) |
| `pesq_resultado` (0013, append-only) | (`carga_id`, `area_codigo`, `pergunta_codigo`, `faixa`) | `contagem`; `faixa` de 1 a 5. Gatilho confere a área e a pergunta contra a referência |
| `pesq_participacao` (0013, append-only) | (`carga_id`, `area_codigo`) | `convidados`, `respondentes` (`respondentes <= convidados`) |
| `vw_pesq_vigente` (view) | `carga_id` | a carga de maior `carga_id` de cada trimestre |
| `pgmigrations` | `id` | controle do node-pg-migrate (ADR 0014); só o migrador acessa |
| `outbox` | `evento_sk` | abaixo |

### ER do `dspd_core`
Origem: migrações `server/migrations/0010_core_referencia.ts` e `0011_core_outbox.ts`. Os `ctl_*` não estão aqui: vivem em `dspd_bm` e `dspd_ac` (§6). A `outbox` não tem FK (o evento aponta só por identificador técnico no `payload`). Termos de domínio: [`ddd/01-linguagem-ubiqua.md`](ddd/01-linguagem-ubiqua.md).

```mermaid
erDiagram
  ref_versao_criterio ||--o{ ref_versao_criterio_metrica : "versao_id"
  ref_versao_criterio ||--o{ ref_feriado : "incluido_por_versao_id"
  ref_calendario ||--o{ ref_calendario_turno : "calendario_id"
  ref_calendario ||--o{ ref_feriado : "calendario_id"
  ref_calendario ||--o{ ref_calendario_aplicacao : "calendario_id"
  ref_versao_criterio {
    bigint versao_id PK
    date vigente_desde
    text dominio "businessmap ou acelerato"
    varchar descricao
    varchar motivo
    varchar referencia
    timestamptz registrado_em
  }
  ref_versao_criterio_metrica {
    bigint versao_id PK
    varchar metrica_id PK
  }
  ref_calendario {
    smallint calendario_id PK
    varchar nome UK
    smallint offset_minutos
    varchar descricao
  }
  ref_calendario_turno {
    smallint calendario_id PK
    smallint dia_semana PK
    smallint inicio_min PK
    date vigente_de PK
    smallint fim_min
    date vigente_ate
  }
  ref_feriado {
    smallint calendario_id PK
    date data PK
    text escopo
    varchar descricao
    bigint incluido_por_versao_id FK
  }
  ref_calendario_aplicacao {
    text dominio PK
    varchar classe PK
    date vigente_de PK
    smallint calendario_id FK
    date vigente_ate
  }
  outbox {
    bigint evento_sk PK
    uuid evento_id UK
    text fonte "businessmap ou acelerato"
    varchar tipo
    jsonb payload
    text status "pendente, processando, processado, falha"
    smallint tentativas
    timestamptz criado_em
    timestamptz disponivel_em
    timestamptz reservado_ate
    timestamptz processado_em
    varchar ultimo_erro
  }
```

Legenda: cada bloco é uma tabela; `PK` chave primária, `FK` chave estrangeira, `UK` chave única; o texto entre aspas é a lista fechada (`CHECK`) ou o nome da coluna da relação. `||--o{` lê-se "um para zero ou muitos". Sem cor: o significado está no texto. `pgmigrations` (controle do node-pg-migrate, criado em `dspd_core`) fica fora do diagrama.

<details open>
<summary>Alternativa em lista: relações do `dspd_core`</summary>

- `ref_versao_criterio` -> `ref_versao_criterio_metrica`: uma versão afeta zero ou mais métricas (`versao_id`).
- `ref_versao_criterio` -> `ref_feriado`: uma versão de critério inclui zero ou mais feriados (`incluido_por_versao_id`).
- `ref_calendario` -> `ref_calendario_turno`: um calendário tem zero ou mais turnos (`calendario_id`).
- `ref_calendario` -> `ref_feriado`: um calendário tem zero ou mais feriados (`calendario_id`).
- `ref_calendario` -> `ref_calendario_aplicacao`: um calendário vale para zero ou mais classes (`calendario_id`).
- `outbox`: sem relação com as demais; `fonte` filtra o poller.
</details>

Função `proibir_alteracao()` (gatilho das tabelas append-only, §1) também fica em `dspd_core`.

### `outbox`: eventos transacionais lidos por polling (ADR 0014)
Gravada na **mesma transação** da mudança que gera o evento; lida pelo poller da fonte (`FOR UPDATE SKIP LOCKED`). Tabela **operacional**: única exceção à regra de não apagar (retenção de 30 dias para `processado`). Sem gatilho de imutabilidade.

| Campo | Tipo | Regra |
|---|---|---|
| `evento_sk` | `bigint GENERATED ALWAYS AS IDENTITY` PK | ordem de processamento |
| `evento_id` | `uuid` UNIQUE, `DEFAULT gen_random_uuid()` | chave de idempotência do consumidor |
| `fonte` | `text NOT NULL CHECK IN ('businessmap','acelerato')` | o poller sempre filtra por uma fonte; BM e AC nunca no mesmo lote |
| `tipo` | `varchar(64) NOT NULL` | `bm.webhook.recebido`, `coleta.concluida` (lista fechada no código) |
| `payload` | `jsonb NOT NULL` | só identificadores técnicos; **nenhum dado pessoal** (teste de LGPD) |
| `status` | `text NOT NULL DEFAULT 'pendente' CHECK IN ('pendente','processando','processado','falha')` | `falha` após 8 tentativas |
| `tentativas` | `smallint NOT NULL DEFAULT 0 CHECK (tentativas >= 0)` | |
| `criado_em`, `disponivel_em` | `timestamptz(3) NOT NULL DEFAULT now()` | `disponivel_em` recebe o backoff |
| `reservado_ate`, `processado_em` | `timestamptz(3) NULL` | reserva vencida volta a ser elegível |
| `ultimo_erro` | `varchar(500) NULL` | só a categoria |

Índices: `ix_outbox_fila (fonte, disponivel_em, evento_sk) WHERE status IN ('pendente','processando')` (parcial), `ix_outbox_retencao (processado_em) WHERE status = 'processado'`. Grants no §8.

A biblioteca recebe o `Calendario` montado a partir das tabelas de calendário (ADR 0002); nenhuma função usa o padrão do mock em produção. Critério T2.6: cada mudança de feriado, turno, mapeamento de etapa, classificação de coluna ou regra de métrica entra com uma `ref_versao_criterio`; o `ref:sync` recusa mudança de referência sem versão de critério associada.

## 6. Log de coleta e marca d'água (em `dspd_bm` e em `dspd_ac`, tabelas idênticas e separadas)

| Tabela | Campos |
|---|---|
| `ctl_coleta` | `coleta_id` PK (identidade), `tarefa CHECK IN ('coleta_incremental','varredura','webhook','projecao','reconciliacao')` (em `dspd_bm`, também `'apontamento'` e `'carga_toque'`), `iniciado_em`, `finalizado_em`, `status CHECK IN ('em_andamento','sucesso','parcial','falha')`, `marca_dagua_de`, `marca_dagua_ate`, `sobreposicao_s`, `versao_coletor` (SHA), `parametros jsonb`, `erro_resumo` |

**`ctl_coleta.parametros` da coleta do BusinessMap (F3 do plano 052, `server/src/modulos/businessmap/coleta.ts`).** Gravado ao abrir a execução (`tarefa = 'coleta_incremental'`), sem credencial, URL nem dado de pessoa:

```json
{
  "tipo": "carga_inicial",
  "host_sha256": "<sha256 do host da API>",
  "quadros_sha256": "<sha256 dos ids de quadro, sem repetição, em ordem crescente, separados por vírgula>",
  "dominio_sha256": "<sha256 das linhas campo|codigo|rotulo das listas que decidem a coleta>",
  "inicio_carga": "AAAA-MM-DD",
  "iniciada_em": "AAAA-MM-DDTHH:MM:SSZ",
  "paginas": { "<quadro>|<estado>": { "ultima": 3, "total": 7 } }
}
```

- `tipo`: `carga_inicial` ou `incremental`. `inicio_carga` e `iniciada_em` só existem na carga inicial; no incremental `paginas` fica vazio.
- Chaves comparadas (K-234, Lote 2; `server/src/modulos/businessmap/controle-coleta.ts`). Só hashes, nunca o valor:
  - `host_sha256`: sha256 do host da API.
  - `quadros_sha256`: sha256 dos ids de quadro de `BUSINESSMAP_QUADROS_IDS` **sem repetição e em ordem crescente**, unidos por vírgula. Só trocar a ordem ou repetir um id não muda o hash. Linhas gravadas antes do Lote 2 têm o hash na ordem da configuração; se essa ordem não era crescente ou tinha repetição, a primeira coleta depois do Lote 2 vê a chave como mudada.
  - `dominio_sha256` (nova): sha256 das linhas vigentes de `ref_dominio` que decidem a coleta (`campo` em `campo_customizado`, nas colunas de lista e nos `valor_id_<coluna>`; as mesmas de `linhasDaColeta`), cada uma como `campo|codigo|rotulo`, ordenadas e unidas por quebra de linha. A coluna `ordem` fica fora (reordenar a lista não muda o hash); lista vazia dá um hash estável.
  - Comparação: cada chave é comparada com o valor dela na **última linha de sucesso que a tem** (`status = 'sucesso'`, `parametros ->> <chave>` não nulo, maior `coleta_id`, `tarefa` na lista da chave), por chave, não com a última linha. Chave sem nenhuma linha de sucesso que a tenha não é comparada (é o caso de `dominio_sha256` até a primeira coleta de sucesso depois do Lote 2). Lista de tarefas por chave (`TAREFAS_DA_BASE`, K-234 Lote 2b): `host_sha256` em `coleta_incremental`, `varredura` e `carga_toque` (menos a linha do toque do tipo `incremental`, que roda depois de coleta parcial e não pode consolidar o host novo; entram a carga e o portão); `quadros_sha256` em `coleta_incremental` e `varredura`; `dominio_sha256` só em `coleta_incremental`. As linhas de `varredura` e `carga_toque` (tipos `carga` e `portao`) servem de base para o que gravam, e a base é a mesma para os três comandos: o reconhecimento feito por `bm:coleta incremental --reconhecer-mudanca` vale para todos.
  - Quem compara o quê (Lote 2b): `bm:coleta` (carga inicial e incremental) compara as três chaves; `bm:varredura` compara `host_sha256` e `quadros_sha256` (e grava os dois em `parametros`); `bm:carga-toque` nos modos carga e portão compara só `host_sha256` (e o grava em `parametros`); o toque incremental, etapa do `bm:coleta`, não compara. Varredura e toque não têm opção de reconhecimento: a recusa `parametros-mudaram` manda reconhecer com `bm:coleta incremental --reconhecer-mudanca`.
  - A comparação roda antes de qualquer GET. Sem `--reconhecer-mudanca`, qualquer chave mudada recusa com `parametros-mudaram`; com a opção (só no `bm:coleta`), `host_sha256` e `quadros_sha256` passam, e `dominio_sha256` mudada exige vigência nova em `ref_dominio` (`vigente_de` ou `vigente_ate`) desde o dia (Brasília) do último sucesso que deu a base dela (sem ela, `lista-sobrescrita`) e a versão `businessmap` `069:ref-bm-campos:` em cada data nova (sem ela, `reconhecimento-sem-versao`) (K-234 Lote 3). Depois disso, campo novo (par `field_id` e coluna vigente e válido, com `vigente_de` a partir desse dia e sem linha do mesmo par cobrindo o dia anterior; decisão 31a: campo que muda de coluna conta para a coluna nova) recusa com `releitura-pendente`, sem GET, até o Lote 4 trazer a releitura.
  - Recusa (todos os códigos e os três comandos): abre e fecha a linha com `status = 'falha'`, sem os hashes novos em `parametros` (a base não anda), com `erro_resumo` = código e nomes das chaves, e registra a falha em `ctl_coleta_falha` (`entidade = 'coleta'`, só o código; no toque, `id_origem` nulo).
- `paginas`: uma entrada por leitura, com a chave `quadro|estado` (`estado` em `active`, `archived`, `discarded`); `ultima` é a última página concluída e `total` o total de páginas que a API informou. Cada página grava os cards, as transições e esta entrada (`jsonb_set`) na mesma transação; daí o `GRANT UPDATE (parametros)` (§8).
- Retomada: uma carga inicial cuja última carga inicial não fechou `sucesso` (e com o mesmo `inicio_carga`, se `--inicio` for dado) copia `paginas`, `inicio_carga` e `iniciada_em`, pula as leituras com `ultima >= total` e relê a última página concluída das demais (a deduplicação do staging cobre a releitura). A marca d'água de uma carga retomada é o `iniciada_em` da primeira tentativa. Risco conhecido: a retomada por número de página pode deixar de fora card não modificado que mudou de página entre as tentativas; coberto pela varredura da F5 (A4 do review da F3).
| `ctl_coleta_contagem` | (`coleta_id`, `entidade`) PK, `lidos`, `inseridos`, `ja_existentes`, `falhas` |
| `ctl_coleta_falha` | `falha_sk`, `coleta_id`, `entidade`, `id_origem`, `tentativas`, `erro` (sem payload, sem dado pessoal) |
| `vw_marca_dagua` | view: último `marca_dagua_ate` com `status = 'sucesso'` por (`tarefa`, `entidade`) |
| `ctl_reconciliacao` | (`dia`, `entidade`, `tipo`) PK, `contagem_ferramenta`, `contagem_base`, `divergencia_pct` (T2.2, T2.3, T5.1); os dois lados contam arquivados e descartados a partir de 01/01/2025 (INICIO_DOS_DADOS, K-569) |
| `ctl_toque_leitura` (só `dspd_bm`; pedido 105, O22; ADR 0020 R6-4; migração 0039, B7b) | `leitura_sk` PK (identidade), `card_id`, `coleta_id` (FK `ctl_coleta`), `revisao_lida int NULL CHECK (revisao_lida >= 1)` (nula só com o motivo `revisao_invalida`: o `revision` da listagem não era inteiro positivo), `lido_em`, `estado text CHECK IN ('lido','autor_pendente','leitura_incompleta')`, `motivo text NULL CHECK IN ('lista_com_buraco','lista_curta','lista_longa','instante_invalido','revisao_invalida','comentario_invalido')` (A2 do review do B7a: o `comment_id` fora da forma tem motivo próprio, distinto do `created_at` inválido), com `CHECK ((estado = 'leitura_incompleta') = (motivo IS NOT NULL))`; `UNIQUE (card_id, coleta_id)`; índice (`card_id`, `leitura_sk DESC`). Só `INSERT`; estado vigente = maior `leitura_sk` por card. Fonte do "card lido" e da retomada de `bm:carga-toque`. **Fora do `dspd_api`** (`TABELAS_FORA_DA_API`, §8) |

**Primeiro toque (pedido 105, B7b):** `ctl_coleta.tarefa` ganha o valor `carga_toque` (migração 0039), usado pelas três execuções do toque, distintas por `parametros ->> 'tipo'` (`carga`, `portao`, `incremental`): a carga do passado `bm:carga-toque` (retomável por card pelo `ctl_toque_leitura`, janela por parâmetro), o portão de carga (`bm:carga-toque --amostra`) e a etapa do incremental, que roda depois da projeção dos cards no `bm:coleta incremental --projetar`, com a mesma trava de fonte `hashtext('dspd:bm')` e teto de chamadas (ADR 0020 R6-9). Cada execução tem a própria linha em `ctl_coleta` (a `ctl_toque_leitura` aponta para ela) e não mexe na marca d'água da coleta de cards (o frescor lê `coleta_incremental`). `parametros` só tem `tipo`, `host_sha256`, `janela_min`, `teto` e `amostra`; as contagens vão a `ctl_coleta_contagem` (`toque_card`, `toque_evento`) e as falhas por card a `ctl_coleta_falha` (`entidade = 'toque'`, `id_origem = card_id`, só código); a recusa do controle de mudança (`parametros-mudaram`) grava `entidade = 'coleta'`, sem `id_origem`. O `host_sha256` de `parametros` serve de base do endereço para os outros comandos (§6, chaves comparadas).

Uma coleta por fonte por vez: `pg_try_advisory_lock` com chave fixa por fonte (`hashtext('dspd:bm')`, `hashtext('dspd:ac')`); sem o lock, a execução sai sem abrir `ctl_coleta`. A próxima execução lê a partir de `marca_dagua_ate − sobreposicao_s`; a idempotência do staging torna a sobreposição segura. O frescor sai no corpo de `GET /fontes/:dominio/estado` (`docs/api/fontes.md`).

## 7. Índices por filtro de painel

O servidor carrega o contexto por domínio e filtra em memória; os índices cobrem essa carga, as views do recorte e a reconciliação. `EXPLAIN (ANALYZE, BUFFERS)` registrado em `docs/architecture/explain/` (M2).

| Tabela | Índice | Filtro / consulta coberta |
|---|---|---|
| `dim_card` | (`equipe`, `granularidade`, `tipo`, `concluido_em`) | equipe + tipo + período (O3, O4, O9, T1...) |
| `dim_card` | (`granularidade`, `sistema`, `concluido_em`) | sistema + período (T5, FL3) |
| `dim_card` | (`iniciado_em`) `WHERE concluido_em IS NULL` (parcial) | abertos/WIP e aging |
| `dim_card` | (`criado_em`) | entrada × saída (O7), backlog aging |
| `dim_card` | (`card_pai`) | hierarquia projeto → frente → story |
| `fato_transicao` | (`card_id`, `ocorrido_em`) | marcos e retornos por card |
| `fato_transicao` | (`ocorrido_em`) | CFD e WIP diário (O1, T4) |
| `fato_bloqueio` | (`card_id`, `inicio`), (`inicio`) `WHERE fim IS NULL` | bloqueados atuais e tempo bloqueado |
| `stg_*` | (`coleta_id`), (`coletado_em`) | reprocessamento e retenção |
| `dim_chamado` | (`equipe`, `prioridade`, `data_finalizado`) | equipe + prioridade + período (S1, S2, S3) |
| `dim_chamado` | (`aberto_em`) `WHERE data_finalizado IS NULL` | abertos e aging |
| `fato_etapa_chamado` | (`chamado_id`, `entrada`), (`etapa`, `entrada`) | decomposição por etapa e totalizador |
| `ref_*` | (chave, `vigente_de`) + parcial da vigente | vigência no instante |

## 8. Papéis do PostgreSQL e privilégios

Papéis com `LOGIN`, criados pelo init do compose (senhas de `.env`), donos de nada exceto `dspd_migrador` (dono de todos os objetos). Os `GRANT` vêm de `gerarGrants(S)` e são reaplicados ao fim de cada `migrate up`. Todos os papéis recebem `USAGE` só nos schemas listados.

| Papel | `dspd_bm` / `dspd_ac` | `dspd_core` |
|---|---|---|
| `dspd_migrador` | dono (DDL); usado também no seed em desenvolvimento | dono |
| `dspd_coletor` | `SELECT, INSERT` em `stg_`, `evt_`, `*_versao`, `fato_transicao`, `rec_`; `SELECT, INSERT, UPDATE, DELETE` em projeções; `SELECT, INSERT` em `ctl_` + `UPDATE (status, finalizado_em, marca_dagua_ate, erro_resumo)` em `ctl_coleta` e `UPDATE` em `ctl_coleta_contagem`; só em `dspd_bm`: `UPDATE (parametros)` em `ctl_coleta` (retomada por página da carga inicial, F3 do plano 052, §6) e `SELECT, INSERT, UPDATE` em `dim_responsavel` (sem `DELETE`: a eliminação a pedido do titular é do `dspd_migrador`, §9); `SELECT` em `ref_` | `SELECT` em `ref_`; `outbox`: `SELECT, INSERT, DELETE` + `UPDATE (status, tentativas, disponivel_em, reservado_ate, processado_em, ultimo_erro)` |
| `dspd_ref` (só `ref:sync`) | `SELECT, INSERT` em `ref_` + `UPDATE (vigente_ate)` | idem em `ref_` |
| `dspd_webhook` | `INSERT` em `dspd_bm.stg_webhook_evento` (+ `SELECT (webhook_sk, payload_sha256)` para devolver o existente) | `INSERT` em `outbox` |
| `dspd_api` | `SELECT` em projeções, `vw_`, `ref_` (exceto `ref_conta_automacao`), `ctl_` e `agg_conhecimento_sistema` (quando a tabela existir, fase 3 do pedido 011); **por coluna** nas tabelas com coluna de pessoa ou fora da API: todas as colunas menos as de `COLUNAS_PESSOA` (§9) e as de `COLUNAS_FORA_DA_API`. Em `agg_conhecimento_sistema`, a API lê todas as colunas menos `entregas` (M-4: a API lê `tem_entrega`, nunca a contagem). `ref_conta_automacao` (ids de contas de serviço, B-3) não é lida pela API. **Sem acesso a `stg_`**, `evt_`, `*_versao` nem a `dim_responsavel` (nenhum GRANT, nem de tabela nem de coluna; F3 do plano 052) | `SELECT` em `ref_` (exceto `ref_conta_automacao`, também no core, B-K2), `pesq_` e `vw_pesq_vigente` (nenhuma tem coluna de pessoa); sem `outbox` nem `pgmigrations` |
| `dspd_automacao` | `dspd_ac`: `SELECT, INSERT` em `ctl_automacao` | `SELECT` em `ref_` (sem uso até a T4.3) |
| `dspd_pesquisa` (só a carga da pesquisa, PV1) | nenhum acesso | `SELECT, INSERT` em `pesq_`; `SELECT` em `ref_pesq_` e `ref_versao_criterio*`; sem `UPDATE` nem `DELETE` |

Nenhum papel tem `TRUNCATE`, `REFERENCES` nem `TRIGGER`. Serviços do compose (ADR 0014): `api` usa `dspd_api` + `dspd_webhook`; `worker` usa `dspd_coletor`; `migrate` usa `dspd_migrador` + `dspd_ref`.

**Exclusões da API além de `COLUNAS_PESSOA` (K-085, ADR 0020, M-4 e B-3)**, em `server/src/plataforma/db/grants.ts`, entrando em `gerarGrants`:
- `COLUNAS_FORA_DA_API` (colunas que **não** são de pessoa, por `schema.tabela.coluna`): `dspd_bm.agg_conhecimento_sistema.entregas`. Lista separada de `COLUNAS_PESSOA` para não distorcer o catálogo LGPD (§9). Motivo: `entregas` ao lado da faixa de concentração daria a vazão de uma pessoa.
- `TABELAS_FORA_DA_API` (tabelas inteiras, por `schema.tabela`): `dspd_bm.ref_conta_automacao`, `dspd_ac.ref_conta_automacao` e `dspd_core.ref_conta_automacao`. Motivo: ids de contas de serviço. Só `dspd_coletor` lê para coletar; `dspd_ref` cadastra (WS1), sem leitura pela API.
- **Proposta (pedido 105, ADR 0020 R6-4):** `TABELAS_FORA_DA_API` += `dspd_bm.ctl_toque_leitura`. Não tem pessoa; sai porque a API não precisa dela (lê `dim_card.toque_situacao`). `stg_toque_instante` já fica fora pela regra de `stg_`.
- O filtro de `TABELAS_FORA_DA_API` vale também no `dspd_core` (B-K2): as `ref_` do core são concedidas à API uma a uma, menos as da lista. Sem isso, uma tabela fora da API em outro schema voltaria a ficar visível sem falhar teste.
- Regra: entrada nova em qualquer uma das duas listas passa por revisão de modelagem e de segurança, como em §9.
- **Proposta (E1.22, pedido 052; forma final com o security-engineer no pedido 057, E1.3):** `COLUNAS_FORA_DA_API` += `dspd_bm.ref_time.registrado_por` e `dspd_bm.ref_time_workflow.registrado_por` (quem mudou a lista: HMAC do `sub` da sessão, ADR 0009, ou `carga-inicial-057-E3`; nunca nome nem e-mail). A API lê o resto das duas tabelas para o filtro de equipe; `ref_workflow` e `ref_tipo_card` são `na API`.

O teste de grants (CI, job `db`) lê `information_schema.role_table_grants`/`column_privileges` e `has_column_privilege` e compara com `gerarGrants`; verifica também que `dspd_api` não lê nenhuma coluna de `COLUNAS_PESSOA` (nem por view) e não tem nada em `stg_`. Os dois blocos de exclusão têm testes próprios: o bloco "grants: colunas e tabelas fora da API (dspd_api)" de `server/tests/papeis.pg.test.ts` aplica o `aplicarGrants` real em schemas isolados e conecta como cada papel (a API não lê `entregas` nem `ref_conta_automacao`; o coletor lê a ref).

**Guarda `server/tests/guarda-api.pg.test.ts` (K-085, B-K1 e B-K2):** toda tabela `agg_` e `ref_` dos schemas `dspd_bm`, `dspd_core` e `dspd_ac` do banco migrado tem de estar classificada à mão em `CLASSIFICACAO_API` (`na API`, `fora da API` ou `por coluna`); tabela nova sem classificação falha o teste. A guarda não importa `grants.ts`. Ela verifica o privilégio real do `dspd_api` por `information_schema` (`table_privileges` e `column_privileges`): nenhum privilégio no que está `fora da API`, e nenhuma coluna sensível de `agg_` legível pela API, salvo `EXCECOES_REGEX` (`tem_entrega`).

## 9. Dados pessoais (LGPD) e "nenhuma visão individual" no modelo

**Decisões do usuário:** L-1 (2026-10-10, §3): nomes não são pseudonimizados. §8 (2026-10-10 15:14): **nomes também nas tabelas analíticas**, como no modelo 4.5 do briefing (`responsaveis`; `usuario` foi removida em 2026-10-16, K-096); o usuário de banco da API **não lê** essas colunas; nenhuma view, rota, DTO ou tela agrega ou exibe por pessoa. Q-8 = B (2026-10-29, pedido 052): confirma os nomes dos responsáveis, resolvidos por `GET /users` (`fields=user_id,realname`), só em colunas de `COLUNAS_PESSOA`, fora do GRANT do `dspd_api`, nenhuma métrica individual (ADR 0020 revisão 3).

| Dado de pessoa | Onde fica | Quem lê |
|---|---|---|
| Responsáveis do card | **nunca em `stg_`** (ADR 0020 4b): lidos em memória pelo coletor e gravados só em **`dim_card.responsaveis`**, **`dim_card_versao.responsaveis`** (`text[]`, ids da API). **Nomes** (Q-8 = B, dono, 2026-10-29; ADR 0020 revisão 3): resolvidos por `GET /users` (`fields=user_id,realname`, só os ids vistos na execução) e gravados só em colunas de `COLUNAS_PESSOA`; **vigente (F3 do plano 052, migração `0020_bm_dim_responsavel`, modelagem aprovada no review da F3):** `dim_responsavel (responsavel_id, responsavel_nome, atualizado_em)` (§3.3), uma linha por pessoa, escrita só pelo coletor (`SELECT, INSERT, UPDATE`, sem `DELETE`; UPSERT em dois passos, sem `DO UPDATE`); `GET /users` só com `user_ids` dos ids vistos e `fields=user_id,realname`, resposta projetada nesses dois campos; falha de `/users` não derruba a coleta (fica em `ctl_coleta_falha` só como código); nome relido a cada 30 dias só para ids vistos na execução; a reconstrução da projeção não trunca nem recria a tabela; retenção pela I-12, eliminação a pedido do titular por `DELETE` da linha (tabela fora do append-only) | `dspd_coletor`, `dspd_migrador`; **nunca `dspd_api`** |
| Usuário da transição | **não é guardado** (K-096: coluna removida; fora da staging pela ADR 0020) | ninguém |
| Autores de comentário e de revisão, tempo apontado | **não são guardados** (ADR 0020 4a e revisão 6: `logged_times`, `last_comment`, `user_id` da revisão e autor do comentário fora da allow-list; `stg_toque_instante` guarda só `card_id`, `evento_id`, `ocorrido_em` e o booleano `conta_como_toque`, calculado em memória por `contaComoToque`; `stg_comentario_instante` não é criada) | ninguém; horas apontadas nunca viram esforço (7.1) |
| Solicitante, atendente/agente, e-mail (Acelerato) | só staging (o modelo 4.5 não os traz para o analítico; trazer exige nova decisão do usuário) | `dspd_coletor`, `dspd_migrador` |
| Texto livre (título, justificativa de reclassificação) | título projetado (prov., L-2); justificativa só no staging (T5.5, pessoa autorizada); no analítico, apenas o booleano derivado `dim_chamado.justificativa_informada` ("campo não vazio"; o texto nunca é gravado) | — |
| Identidade de quem acessa o painel | sessão | HMAC do `sub`, sem nome (ADR 0009) |

Garantias (cada uma verificada por teste ou privilégio):
1. **Colunas de pessoa só numa lista fechada.** Fonte única em `server/src/plataforma/db/lgpd.ts`: `SEGMENTO_PESSOA` (regex), `COLUNAS_PESSOA` (colunas de pessoa **permitidas** no analítico, por `schema.tabela.coluna`: `dspd_bm.dim_card.responsaveis`, `dspd_bm.dim_card_versao.responsaveis`, `dspd_bm.dim_responsavel.responsavel_id`, `dspd_bm.dim_responsavel.responsavel_nome`), `EXCECOES_PESSOA` (falsos positivos: `dspd_bm.dim_card.area_solicitante`, `dspd_bm.dim_card_versao.area_solicitante`, área organizacional, briefing 4.5) e `violaLgpd`. Fora de `stg_`, qualquer coluna cujo nome, dividido por `_`, tenha segmento casando `^(pessoa|responsav\w*|usuario\w*|user\w*|agente\w*|atendente\w*|solicitante\w*|autor\w*|criador\w*|email\w*|login\w*|assignee\w*|justificativa\w*)$` e não esteja em `COLUNAS_PESSOA` nem em `EXCECOES_PESSOA` reprova. Usada pelo teste estático das migrações (`ddl(S)`), pelo teste do seed e pelo teste de catálogo no CI. Nenhum teste copia a lista. Entrada nova em qualquer das duas listas só com alteração desta seção e revisão de modelagem (arquiteto + tech-lead).
2. **Privilégio:** `dspd_api` não tem `SELECT` em nenhuma coluna de `COLUNAS_PESSOA` (GRANT por coluna) nem em `stg_`; consulta que tente ler a coluna falha com `42501`, mesmo com bug no código. Por isso `SELECT *` é proibido nos repositórios da API.
3. **Views:** todas `security_invoker` e com colunas explícitas; nenhuma `vw_` seleciona, agrupa ou ordena por coluna de pessoa (teste sobre `information_schema.view_column_usage`); `equipe` existe só como filtro, e nenhuma view agrupa por equipe para comparar times (7.1).
4. **Contrato da API:** nenhuma rota, DTO ou schema zod tem campo de pessoa, nem como saída nem como filtro ou agrupamento; entrada `strict` recusa parâmetro desconhecido (ADR 0007); nenhum endpoint agrega por pessoa.
5. **Telas:** nenhuma tela mostra, filtra ou ordena por pessoa (testes de UI e E2E).
6. **Biblioteca:** `DimCard.responsaveis` e `FatoTransicao.usuario` continuam **fora** dos tipos de `@metricas-dspd/metricas` e do mock (nenhuma métrica os usa). O repositório da API não os seleciona. `fato_transicao.usuario` deixou de existir no banco (K-096); o campo `usuario` do tipo em memória da biblioteca é só resíduo de fidelidade ao 4.5, sempre `''` no caminho do banco e nunca persistido.

Uso permitido das colunas de pessoa: reconciliação e auditoria por pessoa autorizada, com o papel `dspd_coletor`/`dspd_migrador`, fora da API. Retenção a definir com o DPO (I-12).

## 10. Testes: um conjunto de schemas por execução (ADR 0014)
- Database `metricas_test`; prefixo `t<6 base36>_` aplicado aos três schemas (`t1a2b3c_dspd_bm`...), pelo mapa `S`. Sem `search_path` (BM e AC têm tabelas homônimas).
- `globalSetup`: migrações com `S` prefixado + `gerarGrants(S)` com os papéis compartilhados do cluster. `globalTeardown`: `DROP SCHEMA ... CASCADE`. Execuções simultâneas não colidem.
- Testes de catálogo obrigatórios no CI: snapshot de esquema; gatilho de imutabilidade presente em toda tabela append-only; `security_invoker` em toda view; grants (§8); LGPD (§9); nenhum objeto criado em schema sem prefixo durante a execução de teste.

## 11. Correções incorporadas no port do MySQL
| # | Problema no SQL MySQL (0006, 0008, 0009) | No Postgres |
|---|---|---|
| C1 | `origem_demanda varchar(40)`: o valor "Processo manual que deveria estar automatizado" tem 46 caracteres | `varchar(80)`, igual a `ref_dominio.codigo`, com teste estático de tipos |
| C2 | `status_sla_r varchar(20)`: "REALIZADO_APOS_VENCIMENTO" tem 25 | `varchar(32)` + `CHECK` com os dois valores do briefing 3.2 |
| C3 | `vw_fechados_sla` comparava `status_sla_r = 'dentro'` (sempre falso) | `CASE` com `REALIZADO_NO_PRAZO`/`REALIZADO_APOS_VENCIMENTO`; nulo não conta como dentro nem fora; `excecao_sla_registro_posterior` explícita |
| C4 | Concorrência na staging dependia do erro 1062 e do sentinela `anterior_sk = 0` | `UNIQUE NULLS NOT DISTINCT` + `ON CONFLICT ON CONSTRAINT ... DO NOTHING RETURNING` + releitura (§3.1), sem abortar a transação |
| C5 | `dim_chamado` sem vários campos de `Chamado` (`status_sla_pa`, `primeiro_atendimento_em`, `restaurado_em`, `excecao_sla_registro_posterior`...) | colunas = campos de `Chamado` (§4), teste de paridade de colunas |
| C6 | Rebuild por `RENAME TABLE` | `DELETE` + `INSERT` em transação (preserva grants por coluna) |

## 12. Perguntas de modelagem para o usuário (não resolvidas por inferência)
| # | Pergunta | Recomendação | Alternativa |
|---|---|---|---|
| L-2 | Título de card pode aparecer nas listas (O2, bloqueados)? | sim, com aviso de não escrever nomes no título | mostrar só o código do card |
| N-3 | Webhook × revision: qual instante vale e qual a tolerância de casamento? | revision é canônica; webhook só antecipa; 120 s | webhook canônico quando houver |
| N-5 | De onde vêm SLE, alocação acordada, limites de frentes e fichas de resultado? **Decidida pelo dono em 2026-10-29 (Q-7c = A, pedido 052):** arquivo versionado no repositório, preenchido pela governança (WS6) | arquivo versionado no repositório, preenchido pela governança (WS6) | campos/cartões no BusinessMap |
| N-6 | Quais classes usam calendário de plantão (4.2)? | nenhuma até definição | lista por classe de serviço |
| L-3 | Nomes de pessoas do Acelerato (solicitante, agente) também no analítico? | não: o §8 citou o modelo 4.5, que só traz `responsaveis` e `usuario` (BM) | trazer para `dim_chamado` com o mesmo GRANT por coluna |
| — | Filtro por agente na sustentação: já registrada; não implementar | — | — |
| — | Card arquivado não entregue conta como aberto: P1 de `regras-metricas.md`; o modelo guarda `arquivado_em` | — | — |
