# K-567, K-568 e K-569: seguimentos do K-530 (varredura e reconciliação do BusinessMap)

Pedido 112, etapa E1.370 (`software-architect`). Desenho curto, sem código. Li o código nesta worktree (`k530-seguimentos`, branch `docs/112-k530-seguimentos`, base `origin/develop`, que já tem o K-530 do MR !171). Os números de linha são dessa base. Esta sessão não tem terminal: não rodei teste, `git log` nem `forge-check`, e não li banco nem `.env`.

**Decisões do dono que este desenho aplica** (registro literal em `docs/pedidos/112-prontos-e-recomendados.md`, `## Decisões do usuário`):

- **5a** (P-K530-2): o card marcado como excluído que reaparece no BusinessMap volta a contar. Ganha versão nova na base, sem apagar o histórico.
- **6a** (P-K530-3): o card movido para um quadro fora da lista não vira excluído. Ganha a marca "fora do recorte", sai das métricas e volta se o quadro entrar na lista.
- **Complemento da 6a**: o "Como ler" dos cartões afetados explica o que é "fora do recorte".
- **7a** (P-K530-1), com a troca do corte geral de 22/11 06:15: a reconciliação conta arquivados e descartados a partir da data de corte das métricas, hoje 01/01/2025.
- **15a** (corte P6): versão de critério só nas métricas cujo valor muda com o corte.

**Conferência com as regras invioláveis: conforme.** Nada mistura BusinessMap e Acelerato. Nada cria visão por pessoa. O histórico continua append-only: só entram versões novas em `stg_card` e `dim_card_versao`, e eventos novos em `evt_card`. Nenhum cálculo de métrica sai da biblioteca: a marca nova só tira cards da população, no corte único que já existe (`CORTE_CARDS`). As duas dúvidas de regra que apareceram viram perguntas ao dono (seção 5).

**Afrouxa regra? Não.** Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai. A guarda de exclusão em massa (`varredura.ts:231`) e a exigência de todos os quadros lidos por inteiro (`:226`) ficam como estão.

## 1. O que o código faz hoje

| Caso                                                         | Hoje (develop)                                                                                                                                                     | Prova                                                                  |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| Card excluído que reaparece com o mesmo conteúdo             | Continua excluído. A versão marcada copia o `payload_sha256` da anterior. Quando a coleta relê o card, `gravarStgCard` compara só o hash e devolve `ja_existente`. | `varredura.ts:171-172`; `staging.ts:33-35`                             |
| Card excluído que reaparece sem ter mudado                   | A coleta incremental não o relê, porque o `last_modified` é antigo. A varredura só olha cards não excluídos.                                                       | `varredura.ts:158-159`                                                 |
| Card movido para um quadro fora de `BUSINESSMAP_QUADROS_IDS` | Some das listas e vira candidato a excluído.                                                                                                                       | `varredura.ts:226`; runbook `docs/devops/runbook-coleta-diaria.md:127` |
| Card excluído nas métricas                                   | Conta como descartado, salvo quando foi entregue antes da exclusão.                                                                                                | `packages/metricas/src/businessmap/descartado.ts:11`, `indice.ts:179`  |
| Recorte de arquivados e descartados na reconciliação         | Começa no início da última carga inicial ou, sem carga, 12 meses antes de hoje. A base conta tudo o que está no quadro, sem data.                                  | `varredura.ts:109-115`, `:249-252`                                     |

O K-530 está só na `develop`. A varredura não tem agendamento (runbook `:121`) e não rodou na base real. Por isso nenhum valor publicado sai do comportamento que estes cartões trocam (ver T2.6 em cada cartão).

## 2. K-567: o card excluído que reaparece volta a contar (5a)

**Regra única, em dois pontos de entrada:** se a última versão do card está marcada (excluído, ou fora do recorte depois do K-568) e o card foi visto agora num quadro da lista, entra uma versão nova sem a marca. Nada é apagado.

1. **`server/src/modulos/businessmap/staging.ts:33-35` (a coleta relê o card).** A deduplicação passa a comparar o hash e as marcas. O SELECT da última versão também traz `excluido_detectado`. Hash igual com marca diferente vira versão nova (`anterior_sk` = a última). Isso cobre o card que mudou durante a ausência e qualquer carga inicial.
2. **`server/src/modulos/businessmap/varredura.ts` (a varredura vê o card sem que ele tenha mudado).**
   - Depois das leituras, uma consulta traz os cards cuja última versão tem `excluido_detectado` e `quadro_id` num quadro da lista.
   - Os que estão em `vistos` ganham uma versão nova, cópia da última com `excluido_detectado = false`, sob a mesma `uq_stg_card` contra duplicata.
   - Basta o card ter sido visto: não é preciso ler todos os quadros por inteiro, porque ver o card é prova positiva.
   - A guarda de massa não se aplica: ela segura marcas, e esta etapa as tira.
   - Nova contagem `varredura_reaparecido` em `ctl_coleta_contagem` e campo `reaparecidos` em `ResultadoVarredura`.
   - Para a marca e a volta usarem um mesmo INSERT por cópia, `marcarExcluidos` (`:167-180`) passa a receber a marca como parâmetro.
3. **Evento `restaurado` (`normalizador.ts:170, 370`; `projetor.ts:217-219`).** O tipo já é permitido em `evt_card` (`deploy/sql/0005_bm_historico.sql:35`). O projetor deriva o evento da cadeia de versões: cada versão sem marca cuja anterior estava excluída gera um `restaurado`, com `ocorrido_em` = `coletado_em` dessa versão. A derivação é idempotente (`uq_evt_card`) e não depende de a projeção ter rodado entre a marca e a volta.

O `excluido_em` volta a nulo numa versão nova de `dim_card_versao`, porque ele já está em `COLUNAS_VERSAO` (`projetor.ts:296`). A versão anterior fica, e o card sai do descarte automaticamente.

- **Migração:** não.
- **Versão de critério (T2.6):** não. A regra das métricas não muda: excluído continua contando como descartado. O que muda é o dado de presença, e o comportamento corrigido nunca rodou em base publicada. Entra no fragmento de `changelog.d/`.
- **Gatilho de segurança:** sim, de banco. É escrita nova em staging append-only (`stg_card`), no caminho de gravação da coleta. Não há GET novo nem campo novo. O `security-engineer` lê o diff, como no K-530 (`docs/security/112-k530.md`).
- **Testes:**
  - `server/tests/staging.test.ts` e `staging.pg.test.ts`: hash igual com marca vira versão nova; hash igual sem marca continua `ja_existente`.
  - `varredura-businessmap.test.ts` e `.pg.test.ts`: o card excluído visto volta; a volta acontece com leitura parcial; a segunda execução não duplica.
  - `normalizador-businessmap.test.ts`: `restaurado`.
  - `projetor-businessmap.pg.test.ts`: ciclo excluído → restaurado → excluído, com dois eventos e as versões preservadas.
  - Mutantes: a condição da marca no `staging.ts` e o filtro de `vistos`.

## 3. K-568: card movido para quadro fora da lista vira "fora do recorte" (6a e complemento)

### 3.1 Por que o existente não basta (campo novo)

O desenho cria a coluna `fora_do_recorte` no BusinessMap. O que já existe não serve:

- **`excluido_detectado`.** Reusar essa marca faria o card contar como descartado (`descartado.ts:11`). A decisão 6a diz o contrário: o card sai das métricas.
- **Derivar de `quadro_id` fora da lista.** A lista `BUSINESSMAP_QUADROS_IDS` é configuração do coletor, e a API (`dspd_api`) não a tem. A marca derivada também mudaria sozinha quando a lista mudasse, sem versão nem data. Isso quebra o "nunca sobrescrever histórico".

A evidência vem da leitura do código citado e do runbook `:127`, que o QA e o review do K-530 conferiram (`docs/qa/112-k530-varredura-reconciliacao.md:31`, `docs/reviews/112-k530-varredura-reconciliacao.md:43`). Não executei nada.

O precedente é o Acelerato, que já tem `fora_do_recorte` em `stg_chamado`, `dim_chamado` e `dim_chamado_versao` (`deploy/sql/0016`, `0017`) e o corte `CORTE_CHAMADOS` (`server/src/modulos/referencia/cortes.ts:6`). O BusinessMap ganha o mesmo nome e a mesma forma.

### 3.2 Desenho

- **Migração** (próximo número livre; hoje a última da `develop` é a `0047`):
  - `fora_do_recorte boolean NOT NULL DEFAULT false` em `dspd_bm.stg_card`, `dim_card` e `dim_card_versao`. Com default constante, o `ADD COLUMN` só mexe no catálogo. A reversão é `DROP COLUMN` (a `down` da migração).
  - O catálogo de colunas do `ddl.ts` e o `deploy/sql` são gerados por `pnpm run db:sql`.
  - Os GRANTs saem do catálogo (`grants.ts:101-138`). A `dspd_api` ganha a coluna em `dim_card` sem linha nova. Em `dim_card_versao`, a API só lê `COLUNAS_API_VERSAO`, que fica como está.
- **Varredura (`varredura.ts:226-238`).**
  - Os candidatos de hoje continuam exigindo todos os quadros completos e passando pela guarda de massa, com o mesmo limite e o mesmo denominador.
  - Antes de marcar, a varredura confere cada candidato com `GET /cards?card_ids=<até 200>&fields=card_id,board_id&state=<estado>`, nos três estados.
  - Essa forma já é aceita pela lista fechada (`http.ts:42`, `:58-61`; precedente em `toque-coleta.ts:140`). Não há caminho nem parâmetro novo, e `board_id` já está na allow-list do card (`allow-list.ts:19`).
  - **Achado com `board_id` fora da lista:** versão nova, cópia da última com `fora_do_recorte = true`, `excluido_detectado = false` e `stg_card.quadro_id` = o quadro novo. Só o id do quadro é gravado. O payload não muda.
  - **Achado com `board_id` dentro da lista** (o card mudou de quadro durante a leitura): nada é marcado.
  - **Não achado em nenhum estado:** exclusão, como hoje.
  - **Falha de leitura da conferência:** nenhuma marca na execução (`adiadosPorLeituraIncompleta`) e a execução fecha `parcial`.
  - Nova contagem `varredura_fora_do_recorte`.
- **A volta ao recorte se faz pela coleta, não pela varredura.**
  - Quando o card volta a um quadro da lista, ele muda (`last_modified`). A coleta o relê, e a regra do K-567 no `staging.ts` (marca diferente vira versão nova) tira a marca.
  - Quando o quadro entra na lista, os cards dele só chegam por carga inicial. O runbook ganha o passo "ao incluir quadro em `BUSINESSMAP_QUADROS_IDS`, rodar a carga inicial", e é essa carga que tira a marca.
  - A varredura não tira a marca `fora_do_recorte` sozinha porque o payload copiado traria o `board_id` antigo para `dim_card`. Ela só conta, em `varredura_fora_visto`, o card marcado que aparece num quadro da lista, como alerta de carga que faltou.
- **Projeção (`projetor.ts:117, 218, 241, 296`; `normalizador.ts:109, 397`):** a coluna passa de `stg_card` para `dim_card` e `dim_card_versao`. A versão nova registra quando o card saiu e quando voltou.
- **Métricas:** `CORTE_CARDS` (`cortes.ts:5`) ganha `AND fora_do_recorte = false`, a mesma forma do `CORTE_CHAMADOS`. Isso tira o card de `lerCards` e das opções de filtro (`referencia/repositorio.ts:99`), num ponto só.
  - Transições, bloqueios e prazos são lidos sem junção com o corte (`metricas/repositorio.ts:86-123`). A biblioteca os indexa pelos cards lidos.
  - Um teste prova que um card fora do recorte não entra em nenhum agregado. Se algum entrar, a correção é no repositório, não na biblioteca.
- **Reconciliação:** o card fora do recorte não entra na contagem da base, porque o `quadro_id` dele está fora da lista (`varredura.ts:159`). Nada muda aqui.

### 3.3 Como ler (complemento da 6a)

O texto é do `ux-designer`, em `docs/ux/112-k568-fora-do-recorte-textos.md`. Ele entra no campo `comoLer` da nota de cada cartão afetado (`TextoNota`, `web/src/components/ui/NotaMetodologica.tsx:7`), nos arquivos `notas.ts` dos painéis do fluxo:

- `features/operacional`;
- `features/tatico`;
- `features/estrategico`;
- `features/complementares`;
- `features/espera-invisivel`.

**Cartões afetados:** os cartões cuja população vem de `dim_card` pelo `CORTE_CARDS`, que são todos os do BusinessMap no fluxo. Ficam de fora a sustentação, que é do Acelerato, e o Apontamento, que depende da P-K568-2.

Os caminhos acima são do `web/` deste monorepo. Depois da divisão (ADR 0034), o front vive em outro repositório. O `react-frontend` confere lá os mesmos arquivos antes de editar. O texto é estático: não há campo novo no contrato da API e nenhuma versão da biblioteca publicada.

- **Versão de critério (T2.6):** não. A varredura nunca marcou um card movido como excluído na base real (ver a seção 1), então nenhum valor publicado muda. **Condição:** se a varredura for agendada na base real antes de o K-567 e o K-568 entrarem, isso deixa de valer e o caso volta ao arquiteto. O runbook passa a dizer "não agendar a varredura antes do K-568".
- **Gatilho de segurança:** sim, por três motivos:
  - leitura externa nova (a conferência por `card_ids`, ainda que numa forma já aceita);
  - migração com coluna nova e GRANT derivado;
  - escrita em staging.

  O `security-engineer` lê este desenho antes do lote L3b e o diff da migração.

- **Testes:**
  - migração e GRANT: `grants-api-colunas.pg.test.ts`;
  - corte: `cortes` via `metricas` e `referencia`;
  - projeção: `projetor-businessmap.pg.test.ts`, onde a marca passa a `dim_card` e a `dim_card_versao`;
  - varredura, em `varredura-businessmap.test.ts` e `.pg.test.ts`:
    - card achado fora da lista vira fora do recorte, não excluído;
    - card não achado vira excluído;
    - card achado dentro da lista fica sem marca;
    - falha da conferência não marca nada;
    - a guarda de massa conta os candidatos antes da conferência;
  - volta pela coleta: `staging.pg.test.ts`;
  - biblioteca: card fora do recorte em nenhum agregado (transição e bloqueio de card fora não contam);
  - front: o texto aparece no `comoLer` dos cartões listados.

## 4. K-569: a reconciliação conta a partir de 01/01/2025 (7a)

- **`varredura.ts:109-115`:** `inicioDoRecorte` deixa de ler a última carga inicial e passa a usar a data de corte das métricas.
  - **Uma constante só.** Se o lote do corte (inventário da E1.324) já tiver a constante na `develop`, o K-569 a importa. Se não tiver, o K-569 a cria em `server/src/modulos/referencia/cortes.ts`, ao lado de `CORTE_CARDS`, como `INICIO_DOS_DADOS = '2025-01-01'`, e o lote do corte a reusa.
  - O `tech-lead` confere isso no review, para não haver duas datas.
  - `recorte_desde` continua em `ctl_coleta.parametros` (`:199`).
- **Simetria da base (`varredura.ts:155-160`, `:249-252`).** Hoje a base conta todos os cards do quadro, sem data. `cardsDaBase` passa a trazer `payload ->> 'archived_at'` e `payload ->> 'discarded_at'`. A contagem da base aplica a mesma `dentroDoRecorte` (`:74-77`) que a da ferramenta: ativo sempre conta, e arquivado ou descartado conta a partir do corte. Sem isso, um arquivado de 2024 que ainda está na base, porque a primeira carga começou 12 meses antes, apareceria como divergência falsa.
- **Efeito esperado:** até a carga do passado (decisões de 06:16 e 17a), a ferramenta conta desde 01/01/2025 e a base, desde a primeira carga. A divergência aparece e é verdadeira. O runbook (`:124`) diz isso.
- **Migração:** não.
- **Versão de critério (T2.6):** não. `ctl_reconciliacao` é controle, não métrica, e não tem linha na base real.
- **Gatilho de segurança:** não. Não há leitura externa, campo, tabela ou GRANT novo, e a escrita continua a mesma (`ctl_reconciliacao`, append-only). Só muda a data do recorte e a contagem da base.
- **Testes:** em `varredura-businessmap.test.ts`:
  - arquivado de 31/12/2024 fora dos dois lados;
  - arquivado de 01/01/2025 dentro dos dois lados;
  - base sem carga inicial usa a mesma data;
  - mutante na fronteira `>=`.

## 5. Perguntas ao dono (não decididas aqui)

- **P-K568-1 (quadro retirado da lista).** A 6a trata do card que muda de quadro. Ela não diz o que acontece com os cards de um quadro que sai de `BUSINESSMAP_QUADROS_IDS`. Hoje eles ficam na base e continuam nas métricas, porque a varredura só olha os quadros da lista (`varredura.ts:159`). Opções:
  - **a)** [recomendada] [reversível] todos ganham "fora do recorte" na varredura seguinte (a mesma marca, a mesma volta pela carga inicial);
  - **b)** [reversível] ficam como estão até nova decisão;
  - **c)** decidam vocês (segue a).
- **P-K568-2 (Apontamento).** O Apontamento lê o worklog pelos cards (`apontamento/repositorio.ts:42-44`, `:193-205`), com papel e GRANT por coluna próprios (`COLUNAS_API_APONTAMENTO`). "Sai das métricas" inclui o worklog de card fora do recorte? Opções:
  - **a)** [recomendada] [reversível] sim, o Apontamento também o tira e explica no "Como ler";
  - **b)** [reversível] não, o worklog é do time e continua;
  - **c)** decidam vocês (segue a).

  O lote L3c só abre com a resposta.

## 6. Lotes (até 150 linhas cada, contando código e testes) e ordem

| Lote | Cartão | Agente                                | Arquivos                                                                                                                                                                                                                | Linhas (estimativa) | Depende de                           |
| ---- | ------ | ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------- | ------------------------------------ |
| L1   | K-569  | node-backend                          | `varredura.ts`, `referencia/cortes.ts` (se a constante não existir), `varredura-businessmap.test.ts`, runbook `:124`, `data-model.md` (ctl_reconciliacao)                                                               | ~70                 | —                                    |
| L2   | K-567  | node-backend                          | `staging.ts`, `varredura.ts`, `normalizador.ts`, `projetor.ts` e os testes da seção 2; runbook §9                                                                                                                       | ~140                | L1                                   |
| L3a  | K-568  | node-backend                          | migração nova, `ddl.ts`, `deploy/sql` gerado, `normalizador.ts`, `projetor.ts`, `cortes.ts`, testes de projeção, corte e GRANT, `data-model.md`                                                                         | ~130                | L2                                   |
| L3b  | K-568  | node-backend                          | `varredura.ts` (conferência e marca), `staging.ts` (marca `fora_do_recorte` na comparação), testes da varredura e da volta, runbook §9 (`:127` reescrita, passo da carga ao incluir quadro, não agendar antes do K-568) | ~150                | L3a e a leitura do security-engineer |
| L3c  | K-568  | node-backend                          | `apontamento/repositorio.ts`, `grants.ts` (`COLUNAS_API_APONTAMENTO`), testes                                                                                                                                           | ~60                 | P-K568-2 = a, e L3a                  |
| T1   | K-568  | ux-designer                           | `docs/ux/112-k568-fora-do-recorte-textos.md` (texto e lista de cartões)                                                                                                                                                 | —                   | — (em paralelo desde já)             |
| F1   | K-568  | react-frontend (repositório do front) | `notas.ts` dos painéis da seção 3.3 e teste de texto                                                                                                                                                                    | ~40                 | T1                                   |

**Mesmo agente por arquivo em comum.** `varredura.ts` está em L1, L2 e L3b. `staging.ts`, `normalizador.ts` e `projetor.ts` estão em L2 e L3a ou L3b. `cortes.ts` está em L1 e L3a. Por isso L1, L2, L3a, L3b e L3c são do mesmo `node-backend`, em série, na ordem da tabela. A sugestão é uma branch por cartão, cada uma saindo da `develop` depois do merge da anterior: `feature/112-k569-recorte-reconciliacao`, `feature/112-k567-reaparecido` e `feature/112-k568-fora-do-recorte` (L3a e L3b; L3c entra nela se a resposta chegar a tempo, ou numa branch própria).

**Em paralelo:**

- T1 (UX) desde já, e F1 depois dela, em outro repositório;
- o `qa-engineer` prepara os casos das seções 2 a 4 enquanto o back implementa;
- o `security-engineer` lê este desenho (K-567 e K-568) antes de L2 e L3b.

**Portões por branch:** review do `tech-lead`, QA e segurança (K-567 e K-568; K-569 só review e QA). Mutantes sempre numa cópia por `git archive`.

## 7. Riscos

- **Card num quadro em que a chave não tem permissão:** a conferência não o acha, e ele vira excluído, como hoje. O 5a o traz de volta se ele reaparecer.
- **Card fora do recorte que depois é excluído no BusinessMap:** fica fora do recorte para sempre, porque a varredura só olha os quadros da lista. Não afeta as métricas, que já o tiram.
- **Consumidores de `dim_card` fora de `CORTE_CARDS`:** `toque-coleta.ts`, `apontamento/gravacao.ts`, `referencia/repositorio.ts:122` (início do histórico). Não são métricas publicadas, salvo o Apontamento (P-K568-2), e ficam como estão. O teste da biblioteca da seção 3.2 é o oráculo de que nenhum agregado conta o card.
- **Conflito com o lote do corte geral (E1.324)** na constante da data: tratado na seção 4.
