---
tipo: plano-tecnico
contrato: 1
pedido: 098
estado: vigente
ux: sem protótipo; só o texto do recorte da Sustentação muda (lote A3, revisão do ux-designer)
adrs: [0020, 0023, 0031, 0032]
agentes: [software-architect, node-backend, react-frontend, qa-engineer, security-engineer, tech-lead]
gatilhos_seguranca: [dados-pessoais, banco]
---

# 098: plano técnico de E1, E3 e E4 (E1.3, corrigido na E1.5, atualizado no 113)

- **Base:** `docs/analises/098-discovery.md` (E1.1), `docs/analises/098-recorte-e-dicionario.md` (E1.2) e as decisões 6 a 11 do dono no pedido 098 (2026-11-12, 15:32 a 15:53).
- **Conferência com a develop (só leitura, E1.3):** `origin/develop` em `acb62951`, lida em árvore de trabalho destacada. Nada do 098 existia: nenhuma migração depois da `0041_bm_ref_tipo_card_habilitador`, nenhuma entrada `098:*` em `criterios-acelerato.ts`, recorte do `acelerato-dominio.json` ainda com organização 3 e equipes 7, 9 e 332, `RECORTE_APOIO` fixo em `server/src/apoio/apoio-l9c.ts:15`. **Já feito e fora deste plano:** L7a, L7b e K-287 do 097 (equipe da Sustentação pelo slug do dado, sem enum fixo; CHANGELOG #344 e #401).
- **Constituição:** o projeto não tem `docs/constituicao.md`. Conferência com as regras invioláveis do `CLAUDE.md` no §0: conforme.
- **Fora deste plano:** E1.1 e E1.2 (entregues), E2 (consulta já rodada pelo dono).

## Atualização de 2026-11-25 (pedido 113, E18.193, lote B0 do K-274)
Este plano estava só na branch de documentação do Jarvis e chega à `develop` com o lote B0, junto com a ADR 0032. Base da conferência: `develop` `a72295a1`, worktree `k274`. Lidos `server/src/modulos/businessmap/referencia.ts`, `conferencia.ts`, `coleta.ts`, `coleta-comando.ts`, `normalizador.ts` e `projetor.ts`, a lista de `server/migrations/` e os discoveries `docs/architecture/112-k274-todos-os-times.md` e `docs/architecture/113-k274-todos-os-times.md`. Não rodei nada nem li a base.

| O que mudou | Efeito no plano |
|---|---|
| **P-098-S1 respondida: 52a, o workflow 333 é `correcao`** (pedido 113, 2026-11-25 14:04) | §3.3, B3 e S-1: o operador passa `correcao` no `--motivo-chave`. O código do B2 continua sem escolher o motivo. |
| B1 entrou como **`0045_bm_nomes_times`**, e não como 0043. Está na `develop` e em `homolog` (!95) | §3.2 e §4: o B1 está feito. Falta confirmar a aplicação e a reprojeção na homologação (T0 a T2 do discovery 113 §5). |
| As migrações 0043 a 0048 estão todas ocupadas (a 0044 é o `habilitado` e a 0046 é o `fato_vinculo`) | B2: a migração usa **o próximo número livre na `develop` no dia do lote**. Este plano não reserva número (risco K6 do discovery 113). |
| A1, A2 e o vocabulário (ADR 0031) estão na `develop` e foram publicados na homologação em 2026-11-19 | Trilho A sem lote de código pendente aqui, fora o A3, que não foi conferido (o front fica em outro repositório). |
| Linhas do código andaram | §3.3 cita as linhas da `develop` `a72295a1`. |
| Novo: entre a publicação do B2 e o B3, toda carga da referência sem `--motivo-chave` recusa a referência inteira | Risco R7 (§6). O B3 roda no mesmo passo da release que leva o B2. |

## 0. Regras invioláveis
| Regra | Como o plano cumpre |
|---|---|
| Nenhuma avaliação individual nem comparação entre times | Time e equipe continuam só filtro. Nenhuma rota, série ou tela nova por time. |
| BusinessMap e Acelerato nunca se misturam | Trilho A (Acelerato) e trilho B (BusinessMap) não compartilham arquivo, tabela, versão de critério nem lote. |
| Story, frente e projeto nunca no mesmo histograma | O workflow 333 passa a nível `feature`, que o normalizador projeta como granularidade `frente` (`NIVEL_PARA_GRANULARIDADE`, `normalizador.ts:189`): os cards dele entram só na população de frente (decisão 10). |
| Abaixo de 20 itens, não publicar | Sem mudança na biblioteca. As equipes pequenas do recorte novo, filtradas sozinhas, não publicam. |
| Histórico nunca sobrescrito | Acelerato: a releitura só acrescenta versões. BusinessMap: nome e unificação entram como vigência nova (`correcao`, migração); o nível do 333, como vigência nova com o motivo que o operador informa; o gatilho `proibir_alteracao_vigencia` só deixa fechar a vigência. |
| Cálculo só na biblioteca (T2.5) | Nenhum cálculo novo. Muda a população que entra na biblioteca, não a fórmula. |
| Mudança de critério registrada (T2.6) | `098:recorte-todos-os-times` com as métricas da Sustentação (marca); `098-E4:nomes-dos-times` sem métrica (renomear não muda cálculo); nível do 333 com o motivo que o operador informa na carga (`--motivo-chave`, U-1). Pela 52a, o motivo é `correcao`, sem marca (§3.3). |
| Allow-list do Acelerato | Igual: nenhuma coluna nova, nenhum caminho `json` novo. |
| Dúvida de regra vira pergunta | A P-098-3 e a P-098-S1 foram ao dono e estão respondidas. Nenhuma foi resolvida no código. |

## 1. Decisões que este plano aplica
| Decisão | Efeito no plano |
|---|---|
| P-098-1 = (a) | Tipo 23 "DSPD - SSSC" mantido. Equipes do tipo 23 conforme a ADR 0031 (20 equipes, sem REMOVER EQUIPE e 00. Geral, P-110-40). |
| 6 (6a) | `organizacao_recorte` = organizações 3 e 13; a 8 fica fora. C-AC6 dispensada. |
| 7 (7a) | Workflow 220 passa ao time 10 e o time 25 fica inativo; workflow 127 passa ao time 20 e o time 24 fica inativo. O Falcon fica em dois times, com o nome do quadro como qualificador. |
| 8 | Time 17 = "Falcon (Escritório de Projetos)" (quadro 24, wf 177); time 49 = "Falcon (Marketing e Vendas)" (quadro 79, wf 311). |
| 9 (9a) | Time 22 (wf 65) = "ATO"; time 23 (wf 126) = "EXA Books". Nenhum `[revisar]` sobra. |
| 10 | Workflow 333 (quadro 79) é de features: nível `feature` em `ref_workflow` (granularidade `frente` na projeção), sem linha em `ref_time_workflow`, nunca no histograma de story. ADR 0032. |
| 11 (11a) | A série inteira da Sustentação é recalculada com todos os times do recorte, com a marca `098:recorte-todos-os-times` na data da mudança. |
| P-098-S1 = 52a (pedido 113, 2026-11-25) | O nível do 333 é `correcao`: vale desde o início da vigência do 333 (2026-11-10), sem marca. Quem passa a resposta é o operador do B3, pelo `--motivo-chave`. |

## 2. Trilho A: Acelerato (E1)
**Estado em 2026-11-25:** A1 e A2 estão na `develop` e foram publicados e coletados na homologação (coleta 10, 2026-11-19). A população e o vocabulário estão na ADR 0031. O A3 não foi conferido. O texto abaixo é o desenho original, mantido como registro.

### 2.1 O que muda
- **Dado (sem código):** `docs/architecture/fontes/acelerato-dominio.json`: `organizacao_recorte` ganha a 13; `equipe` passa a ter as chaves do tipo 23; as listas de vocabulário (etapa, prioridade, categoria, `natureza_prefixo`, `descricao_workflow`, `etapa_fluxo`) ganham os valores do recorte novo. O rótulo é conferido contra o valor da fonte (`regra` do arquivo), então o rótulo da organização 13 é o nome exato da saída C-AC2a, não uma grafia escrita à mão.
- **Código, pouco:** a marca T2.6, a consulta de apoio que tinha o recorte fixo, e textos que diziam "SSSC das 3 equipes".
- **Coleta:** nada no coletor nem no SQL versionado. A Q1 já filtra por `IN (<organizacoes>)` e `IN (<equipes>)` (`sql.ts:24`); trocar a lista muda o `recorte_sha256`, a coleta recusa com `parametros-mudaram` até `coleta ac --reconhecer-mudanca`, que relê o recorte inteiro desde `DATA_MINIMA` (P-E3-2). É assim que a decisão 11 se cumpre.
- **Efeito esperado da organização 13:** a Q4 (`Q4_FORA_ORGANIZACOES`, `sql.ts:80-83`) conta `tipo_ticket_key IN (<tipos>) AND equipe_key IN (<equipes>) AND organizacao_key NOT IN (<organizacoes>)`, então as duas listas mudam juntas e **o total da Q4 pode subir**. Só para as equipes 7, 9 e 332 a contagem fora das organizações deve ficar menor que a de antes (igual só se houver 0 chamados delas na organização 13); o QA confere com uma consulta só de leitura do dono, antes e depois. O total novo da Q4 vai ao dono, sem expectativa de queda.

### 2.2 A marca `098:recorte-todos-os-times`
- Entrada em `CRITERIOS_ACELERATO` (`server/src/modulos/referencia/criterios-acelerato.ts`), como a `066:S8-com-resposta`, com as métricas de `METRICAS_SUSTENTACAO` que leem `dim_chamado`.
- **Data:** a do `ac:ref-sync` que troca o recorte em cada ambiente. No runbook A4, `criterios-ac <data do ac:ref-sync>` roda logo depois do `ac:ref-sync` e antes de qualquer outra execução do `criterios-ac` (risco R3).

### 2.3 Rótulo do recorte na tela
O texto fixo de `VisaoSustentacao.tsx:64` ("organização DSPD Sustentação, tipo DSPD - SSSC, equipes SSSC TOTVS, SENIOR e FLUIG") deixa de ser verdade. Texto novo fixo, escrito pelo ux-designer (`docs/ux/098-a3-texto-recorte.md`), sem listar as equipes. Sem endpoint novo.

## 3. Trilho B: BusinessMap (E3 e E4)

### 3.1 E3: dicionário de times e "só SSC"
- A causa foi fechada na E1.2: os 47 nomes provisórios mais o recorte da Sustentação; os 7 quadros têm cards (C-BM4). A coleta já traz todos os workflows dos quadros configurados.
- **Dicionário de times:** o veículo é uma **migração com lista fechada** (via A do discovery §4.1), não um dicionário sincronizado pelo `bm:ref-sync` (via C), que grava só `campos` e `motivo_bloqueio`. **Reabre se:** mais de uma correção de nome de time por mês em dois meses seguidos (R5 do discovery), com ADR. A decisão 23a do dono (pedido 112, 2026-11-22) manteve esse caminho.

### 3.2 E4: os 47 nomes (feito: `0045_bm_nomes_times`)
**Estado em 2026-11-25:** feito como `server/migrations/0045_bm_nomes_times.ts` e `deploy/sql/0045_bm_nomes_times.sql`, na `develop` e em `homolog` (!95). O número previsto (0043) foi tomado antes do merge, e o lote renumerou sem mudar o conteúdo. A aplicação na homologação e a reprojeção depois dela são conferidas pela T0 do discovery 113 (H-1 a H-6). A tabela abaixo é a lista revista pelo dono e pelo `security-engineer`. Ela só traz nomes de time e de produto, nunca de pessoa.

| time_id | wf | nome novo | | time_id | wf | nome novo |
|---|---|---|---|---|---|---|
| 4 | 267 | Desenvolvimento PM100 | | 27 | 266 | Devops |
| 5 | 255 | Sistemas Corporativos Adjacentes e Pequenas Melhorias | | 28 | 212 | Minha Unifique APP |
| 6 | 63 | Protheus | | 29 | 231 | Novo Bilhetador |
| 7 | 222 | Fluxo de Sustentação de Sistemas | | 30 | 250 | Athena |
| 8 | 264 | Squad Casos de IA | | 31 | 248 | Health Check |
| 9 | 245 | Projeto IFRS16 - Parte II | | 32 | 242 | Nova Central do Assinante |
| 10 | 221 | Relatórios e Indicadores - Dir. Financeira | | 33 | 246 | Prometeu (Autenticador) |
| 11 | 269 | Projeto PMS | | 34 | 223 | Novo Migrador |
| 12 | 322 | Projeto WMS | | 35 | 260 | API SIP |
| 13 | 249 | Projeto Faturamento Integrado | | 36 | 262 | Sustentação |
| 14 | 243 | Projeto Argus | | 37 | 263 | IFS |
| 15 | 251 | Projeto Telefonia/TV | | 38 | 208 | Unifique Móvel |
| 16 | 271 | Projeto Hermes - AICC | | 39 | 190 | Plataforma BOSS |
| 17 | 177 | Falcon (Escritório de Projetos) | | 40 | 210 | MVNX |
| 18 | 192 | Projeto Fluxo contratos - Fluig | | 41 | 233 | N3 |
| 19 | 232 | Projeto RGC | | 42 | 76 | Analytics |
| 20 | 105 | 5G BTV | | 43 | 199 | Melhorias |
| 21 | 188 | IFRS16 | | 44 | 202 | DataOps |
| 22 | 65 | ATO | | 45 | 206 | MLOps |
| 23 | 126 | EXA Books | | 46 | 324 | Projeto WebChat |
| 24 | 127 | inativo (unificado no 20) | | 47 | 326 | AI Agent Factory |
| 25 | 220 | inativo (unificado no 10) | | 48 | 205 | Chatbot |
| 26 | 191 | Time de Melhorias / Projetos | | 49 | 311 | Falcon (Marketing e Vendas) |
| | | | | 50 | 328 | Falcon - IA |

- **O que a migração grava (só INSERT e fechamento de vigência):** a versão `098-E4:nomes-dos-times` sem métrica; `ref_time` dos 45 times com vigência nova, `motivo = 'correcao'` e `registrado_por = 'correcao-098-E4'`; os times 24 e 25 inativos; `ref_time_workflow` do wf 127 para o time 20 e do wf 220 para o time 10.
- **Validações, slug único e down:** como no desenho da E1.5 (achados A6 e A7, §8). A mensagem de falha cita só o `time_id`.
- **Depois de migrar:** `bm:projetar --reconstruir` (risco R2).

### 3.3 Decisão 10: workflow 333 como nível feature (ADR 0032)
**Problema.** O nível vem do `type` do workflow na API (`nivelDoWorkflow`, `referencia.ts:43`, H-1). O 333 vem como `type = 0`, por isso é `story`. Sem linha de time, fica fora de todo o fluxo (`normalizador.ts:343` e `:348`). A decisão 10 é uma exceção do dono à H-1 para um workflow.

**Por que o existente não basta:** a tabela da ADR 0032 (mesma seção), com as linhas da `develop` `a72295a1`. A evidência de execução é a C-BM3 do pedido 098 (o 333 vigente como `story` desde 2026-11-10, sem time) e a sonda S1 do review do B0 (`docs/reviews/113-k274-b0.md`: vigente `feature` do 333 com API `type = 0` deu `processo`, `story` e 12 métricas marcadas no head `cd704631`). O QA repete esse caso (T-B2.2, caso 1) no código anterior ao B2, antes de aprovar o B2.

**Desenho:**
- Campo novo `excecoes_nivel_workflow` em `docs/architecture/fontes/businessmap-conferencia.json`: `[{ "quadro_id": "79", "workflow_id": "333", "nivel": "feature", "base": "decisão 10 do dono, pedido 098, 2026-11-12; P-098-S1 = 52a, pedido 113, 2026-11-25" }]`. O schema fica em `conferencia.ts`, com padrão `[]`, par quadro e workflow único, nível do enum de `ref_workflow` e `strict`. `linhasWorkflow` (`referencia.ts:82`) passa a receber a conferência e aplica a exceção depois de `nivelDoWorkflow`. A exceção só troca o nível quando `nivelDoWorkflow` devolve `story` (A4 do review do B0): com `type = 1` a API já dá `feature`, com `type = 2` o nível fica `nenhum` e no quadro 35 fica `projeto`. O `tipo_api` gravado continua o da API. A chamada em `planejar` (`referencia.ts:206`) e os testes que chamam `linhasWorkflow` direto (`server/tests/referencia-businessmap.test.ts`) passam a conferência.
- **O motivo vem do operador, nunca do código (A1).**
  - `ref_workflow` ganha a coluna `motivo` (`processo`/`correcao`, nula), como a 0018 fez em `ref_coluna`. A migração é `NNNN_bm_ref_workflow_motivo`, com **NNNN = o próximo número livre na `develop` no dia do lote** (hoje seria a 0049; não reservar), e com o `deploy/sql/` correspondente (K-439). A ESP de `ref_workflow` (`referencia.ts:165`) passa a `comMotivo: true`.
  - **Regra única (A1 e A2 do review do B0, A1 da segurança), falha fechada.** Em `planejar` (`referencia.ts:205-256`), num **par sob exceção** `tipo_api` e `nivel` são campos `sem` daquela linha (classe `semantica`); em todo outro par continuam `auto`. Par sob exceção é o par listado em `excecoes_nivel_workflow` **ou** o par cuja vigente tem `nivel` diferente de `nivelDoWorkflow(quadro, tipo_api vigente)` (a entrada foi retirada do arquivo). Assim, qualquer mudança de nível ou de tipo do 333 vinda da exceção, da sua retirada ou da API pede `--motivo-chave`. Os efeitos de cada evento estão na tabela de Consequências da ADR 0032 e no T-B2.4.
  - **Sem `--motivo-chave`, a carga recusa e não grava nada.** A chave entra em `pendentes`, e `sincronizarReferencia` lança `ErroReferencia('motivo')` antes de qualquer gravação, citando `ref_workflow:79|333` (`referencia.ts:312-316`). A coleta registra a falha com a chave em `ctl_coleta_falha` (`coleta.ts:325-333`, K-614).
  - No B3, o operador roda `bm:coleta incremental --motivo-chave='ref_workflow:79|333=correcao'` (52a). Com `correcao`, a vigência nova é gravada sem marca, e `vigenteEm` (`referencia.ts:363-372`) aplica o nível desde o início da versão corrigida (2026-11-10). Se o dono um dia trocar para `processo`, o operador passa `processo`, a marca cai em `METRICAS_DO_FLUXO` na data da carga e o código não muda.
  - Fora de par sob exceção, mudança de `tipo_api` ou de nível segue `processo` automático com marca, como hoje.
  - Depois do B3, cada evento do 333 (API com `type = 1` ou `type = 2`, entrada retirada com `type = 0`) recusa a carga até o operador passar o motivo. Qual motivo cabe é pergunta ao dono no dia do evento (`R-DECISAO`); a recomendação para `type = 1` é `correcao`, porque o nível não muda (R8).
  - O projetor lê `motivo` de `ref_workflow` (`projetor.ts:89`, tipo `LinhaWorkflow` de `normalizador.ts`) para o `vigenteEm` distinguir correção de processo.
- **Efeito colateral da `comMotivo`:** mudança só de `nome` ou `habilitado` em `ref_workflow` passa a gravar `motivo = 'correcao'`, como já acontece em `ref_coluna` (`referencia.ts:246`). O nível projetado não muda (ADR 0032, Consequências). O T-B2.5 prova isso.
- **Sem versão de critério nova do arquivo de conferência (A4).** `sincronizarReferencia` só registra a versão do arquivo na carga inicial (`referencia.ts:319`). A referência da exceção fica no campo `base` e na ADR 0032.
- **Granularidade `frente` (A2).** `NIVEL_PARA_GRANULARIDADE = { projeto: 'projeto', feature: 'frente', story: 'story' }` (`normalizador.ts:189`). Os cards do 333 entram com `granularidade = 'frente'` e `equipe` nula: `dentro` não exige equipe fora de story (`normalizador.ts:348`).
- **Nota `workflow_sem_time` (A9).** O card do 333 continua recebendo a nota (`normalizador.ts:343`), contada como hoje (`nota_workflow_sem_time` em `ctl_coleta_contagem`), sem mudar a regra de `dentro`. É o mesmo que acontece com os workflows de frente e projeto do quadro 35. A H-5 do discovery 113 vai continuar contando os cards do 333, o que é esperado.
- Afrouxa? Não. Nenhum texto de regra, de `tests/config.json` ou de controle muda. O campo novo só aceita exceção escrita e revista no PR.

## 4. Lotes por arquivo
O tech-lead dá a classe de cada lote (confirmada por `forge-check classe` no head de cada PR). Cada lote fica em até 150 linhas de código, sem contar testes e dado. **Segurança (A10):** o `gatilhos_seguranca` do frontmatter (`dados-pessoais`, `banco`) vale para todo PR do 098; todo lote leva `revisao-seguranca`, curta onde o diff não tem gatilho próprio.

| Lote | Agente | Arquivos | Depende de | Segurança | Estado em 2026-11-25 |
|---|---|---|---|---|---|
| **B0** | software-architect | `docs/architecture/adr/0032-excecao-de-nivel-de-workflow.md`; este plano na `develop` | — | sim, parecer curto (gatilho do plano): a ADR não abre caminho para o código escolher o motivo | este lote |
| **B1** | node-backend | `server/migrations/0045_bm_nomes_times.ts`, `deploy/sql/0045_bm_nomes_times.sql` e testes | — | **sim**: banco e dados pessoais | feito (`develop` e `homolog`) |
| **B2** | node-backend | `server/migrations/NNNN_bm_ref_workflow_motivo.ts` (NNNN = próximo livre no dia) e `deploy/sql/NNNN_bm_ref_workflow_motivo.sql`; `server/migrations/checksums.json`; `server/src/modulos/businessmap/conferencia.ts`; `server/src/modulos/businessmap/referencia.ts` (`linhasWorkflow`, `planejar`, ESP de `ref_workflow` com `comMotivo`); `server/src/modulos/businessmap/normalizador.ts` (tipo `LinhaWorkflow`); `server/src/modulos/businessmap/projetor.ts:89`; `docs/architecture/fontes/businessmap-conferencia.json`; `server/tests/pg/esquema.snapshot.json`; testes em `server/tests/referencia-businessmap.test.ts`, `server/tests/referencia-businessmap.pg.test.ts` e `server/tests/migracoes.estatico.test.ts` | B0 | **sim**: banco (coluna nova, nenhuma permissão nova) | a fazer |
| **A1** | software-architect | `acelerato-dominio.json`, `acelerato-listas.md`, ADR 0031 e documentos de domínio | D3 e P-098-3 | **sim**: dados pessoais | feito |
| **A2** | node-backend | `criterios-acelerato.ts`, `apoio-l9c.ts`, textos do coletor e testes | — | sim, parecer curto | feito |
| **A3** | react-frontend | `web/src/features/sustentacao/VisaoSustentacao.tsx:64` (texto do ux-designer), teste da visão e `e2e/tests/b3-sust-ei-vg.spec.ts:13` se preciso | texto do ux-designer | sim, parecer curto | não conferido (front em outro repositório) |
| **B3** | dono + tech-lead (DevOps executa) | Operação, homologação e depois produção, **no mesmo passo da release que leva o B2** (R7): migrar; `bm:coleta incremental --motivo-chave='ref_workflow:79\|333=correcao'`; `bm:projetar --reconstruir`; conferir com a H-3 e a H-5 do discovery 113 e com a C-BM3 | B2 publicado no ambiente | não (operação, sem diff) | espera o B2 |
| **A4** | dono + tech-lead | `ac:ref-sync` → `criterios-ac <mesma data>` → `coleta ac --reconhecer-mudanca` → projeção | A1, A2 e A3; P-098-3 | sim | homologação feita em 2026-11-19; produção pela P-098-V0 (ADR 0031) |

- **Ordem do que falta:** B0 → B2 → B3. A T0 do discovery 113 não bloqueia nenhum deles. O QA prepara os casos do B2 desde já.
- **Carga da máquina (para quem executa o B2):** nunca o `pronto` inteiro na estação compartilhada. Vitest com no máximo 2 workers e e2e com 1. Os `.pg` só do lote. O mutante só numa cópia por `git archive`, numa pasta própria criada com `mktemp -d`.

## 5. Testes esperados (o QA prepara em paralelo)
Os testes do B1 e do A2 (T-B1.1 a T-B1.5 e T-A2.1 a T-A2.3) já foram entregues com os lotes. Ficam os do B2 e da operação:

| Id | Lote | O que prova |
|---|---|---|
| T-B2.1 | B2 | Arquivo de conferência com exceção duplicada, nível fora do enum ou campo extra é recusado (mensagem só com o caminho do campo). Arquivo sem o campo vale `[]`. `linhasWorkflow` com a exceção do 333 (A4): `type = 0` dá `feature`; `type = 1` dá `feature` (a exceção não muda nada); `type = 2` dá `nenhum` (a exceção não força); o `tipo_api` da linha é sempre o da API. |
| T-B2.2 | B2 | **Evidência do "por que o existente não basta" (ADR 0032):** (1) **no código anterior ao B2** (base do PR), uma vigência manual `feature` do 333 volta a `story` na carga seguinte, com marca (já visto na sonda S1 do review do B0; depois do B2, o mesmo cenário é o caso (c) do T-B2.4). Com a exceção: (2) **sem `--motivo-chave`, a carga recusa, não grava nada** em nenhuma tabela `ref_` nem em `ref_versao_criterio`, e cita `ref_workflow:79\|333` nas pendências e em `ctl_coleta_falha`; (3) **com `correcao`**, grava `feature` com `motivo = 'correcao'` e nenhuma métrica marcada; (4) **com `processo`**, grava `feature` com `motivo = 'processo'` e a marca em `METRICAS_DO_FLUXO`; (5) nos dois casos, a segunda carga sem opção não muda nada (idempotente). |
| T-B2.3 | B2 | Card do 333 com evento em 2026-11-11, com a vigência gravada como `correcao`, projeta `granularidade = 'frente'`, `equipe` nula, dentro do fluxo e com a nota `workflow_sem_time`; nunca aparece em histograma de story. Com `processo` gravado depois do evento, o mesmo card fica `story` e fora do fluxo. |
| T-B2.4 | B2 | **Par sob exceção, falha fechada (A1 e A2 do review do B0, A1 da segurança).** Partida dos casos (b) a (e): vigente `79\|333` com `nivel = 'feature'`, `tipo_api = 0` e `motivo = 'correcao'`. (a) Outro workflow, fora do arquivo e sem divergência, que muda de `type` na API continua `processo` com marca (comportamento atual preservado). (b) **Evento de reversão:** entrada no arquivo e API com `type = 1`: sem `--motivo-chave`, recusa, nada gravado e `ref_workflow:79\|333` nas pendências; com `correcao`, grava `tipo_api = 1`, `nivel = 'feature'` e nenhuma métrica marcada; com `processo`, a marca em `METRICAS_DO_FLUXO`. (c) **Retirada:** entrada fora do arquivo e API com `type = 0`: sem `--motivo-chave`, recusa e nada gravado; com motivo, grava `story` com o motivo dado. (d) Entrada no arquivo e API com `type = 2`: sem motivo, recusa; com motivo, grava `nenhum`. (e) Vigente `feature` com `tipo_api = 1` e entrada fora do arquivo: nenhuma mudança, nenhuma pendência. Em (b), (c) e (d), a segunda carga sem opção não muda nada. |
| T-B2.5 | B2 | Renomear um workflow (só `nome`) grava `motivo = 'correcao'`, sem marca, e o nível projetado de cards anteriores não muda. Linhas antigas com `motivo` nulo resolvem como hoje no `vigenteEm`. |
| T-B2.6 | B2 | A migração nova tem o `deploy/sql/` correspondente e número único (`migracoes.estatico.test.ts`); `down` remove a coluna só se nenhuma linha tiver `motivo` preenchido e falha sem tocar em nada se tiver. |
| T-B3.1 | B3 (homologação) | Depois do B3: `ref_workflow` `79\|333` vigente com `nivel = 'feature'` e `motivo = 'correcao'`; a H-3 não lista mais o 333; a vigência do 333 aberta no B3 não marca métrica (`motivo = 'correcao'`); a carga seguinte sem `--motivo-chave` termina sem falha de referência do 333. Quem executa e as consultas: abaixo. |

**T-B3.1: quem executa e como (A3 do review do B0).** Quem roda é o dono ou quem tem acesso ao banco da homologação (decisão de 21/11 19:45, discovery 113 §4), depois do B3 e da coleta agendada seguinte. Mesmo cuidado da H-5: papel `dspd_coletor` (lê `ref_*` do `dspd_bm` e do core, `grants.ts:136` e `:157`), `default_transaction_read_only=on`, `BEGIN READ ONLY` … `ROLLBACK`, saída fora do repositório. O resultado vai ao `qa-engineer`, que dá o parecer em `docs/qa/`. Com `DSPD_SCHEMA_PREFIXO`, troque `dspd_` pelo prefixo.

```sql
-- T-B3.1 (a). Vigências do 333, da mais nova para a mais antiga.
-- Espera: 1ª linha vigente_ate nulo, nivel 'feature', motivo 'correcao', tipo_api 0, vigente_de = data do B3;
-- 2ª linha nivel 'story', vigente_ate = data do B3.
SELECT nivel, tipo_api, motivo, vigente_de, vigente_ate
  FROM dspd_bm.ref_workflow
 WHERE quadro_id = '79' AND workflow_id = '333'
 ORDER BY vigente_de DESC;
-- T-B3.1 (b). Falha de referência do 333 depois do B3. Espera: zero linhas.
-- Só a chave do 333: outra pendência de referência no mesmo dia não dá falso vermelho.
-- fim_b3 = instante em que terminou o `bm:coleta ... --motivo-chave` do B3, anotado pelo operador
-- (psql -v fim_b3='AAAA-MM-DD HH:MM:SS-03'). Não use a data do B3: as recusas do mesmo dia antes do B3 são esperadas (R7).
SELECT f.coleta_id, c.iniciado_em, f.erro
  FROM dspd_bm.ctl_coleta_falha f
  JOIN dspd_bm.ctl_coleta c ON c.coleta_id = f.coleta_id
 WHERE f.entidade = 'referencia' AND f.id_origem = 'ref_workflow:79|333'
   AND c.iniciado_em > :'fim_b3'::timestamptz;
```

- **Sem marca do 333:** a marca nasce só de vigência com `motivo = 'processo'` (`referencia.ts:249`). Se a (a) mostra `correcao` na vigência do B3, o 333 não marcou nada, mesmo que exista uma versão `plano-052-F2:processo:<data do B3>` por outra mudança `processo` do mesmo dia. Essa outra versão não reprova o T-B3.1.
- **H-3:** a consulta do 112 §5.1, sem mudança. O 333 não aparece.
- **Vermelho:** a (a) com `motivo` diferente de `correcao` ou nível diferente de `feature`, a (b) com linha, ou a H-3 com o 333. Cada um volta ao tech-lead antes da release para a produção.

## 6. Riscos e decisões em aberto
| Id | Risco ou pendência | Mitigação | Reverter quando (fato observável) |
|---|---|---|---|
| R1 | Vocabulário dos times novos incompleto no Acelerato | ADR 0031 (vocabulário partes 1 e 2); A4 na produção pela P-098-V0 | `fora_dominio_categoria` ou `prioridade_fora_da_escala_p` acima de 5% dos chamados lidos (critério de reversão da ADR 0031) |
| R2 | Renomear sem reprojetar esvazia o filtro | T1 do discovery 113 e B3 rodam `bm:projetar --reconstruir` logo depois da migração | Time ativo com 0 card depois da reprojeção, fora os 3 sem card já conhecidos (23, 27 e 43) |
| R3 | Marca da Sustentação gravada em data errada | Runbook do A4 | `vigente_desde` da `098:recorte-todos-os-times` diferente da data do `ac:ref-sync` no ambiente: a marca passa a ser registrada pelo próprio `ac:ref-sync`, com ADR |
| R4 | Nome de pessoa ou de cliente numa lista | Revisão do dono (feita) e do security-engineer no PR | — (bloqueia o merge) |
| R5 | Correção do 333 errada (o 333 já teve cards de story antes de 2026-11-10) | C-BM3 mostra o 333 vigente desde 2026-11-10, então não há período anterior | Card do 333 com evento antes de 2026-11-10 na base: volta ao dono se esse trecho é story |
| R6 | Mistura de times muito diferentes no percentil da visão padrão | Efeito da decisão 11, não é comparação; marca e nota dizem que a série foi recalculada | — |
| R7 | Entre a publicação do B2 e o B3 num ambiente, toda carga da referência (inclusive a agendada) recusa a referência inteira e não grava outras mudanças de referência. Os cards continuam sendo coletados | O B3 roda no mesmo passo da release que leva o B2, logo depois do `migrar`. A falha fica visível em `ctl_coleta_falha` com a chave | Duas coletas agendadas seguidas, no mesmo ambiente, com `referencia-motivo` na chave `ref_workflow:79\|333`: o B3 está atrasado, e o tech-lead o roda antes da próxima coleta |
| R8 | Depois do B3, um evento do 333 (API com `type = 1` ou `type = 2`, entrada retirada com `type = 0`) recusa a referência inteira até o operador passar o motivo (falha fechada, ADR 0032 Decisão 3). Os cards continuam sendo coletados | A falha aparece em `ctl_coleta_falha` com a chave `ref_workflow:79\|333`; o tech-lead leva a pergunta do motivo ao dono no mesmo dia (`R-DECISAO`) | Duas coletas agendadas seguidas com essa chave depois do B3: a pergunta ao dono está atrasada, e o tech-lead a cobra antes da próxima coleta |
| K6 | Número de migração reservado em documento colide com outro lote (aconteceu com a 0043, a 0044 e a 0046) | Nenhum número é reservado. O B2 usa o próximo livre, e o `migracoes.estatico.test.ts` acusa repetição | — |
| S-1 | **Fechada em 2026-11-25:** P-098-S1 = 52a (`correcao`) | O operador do B3 passa `correcao` em `--motivo-chave`; o código não escolhe | Dono muda a resposta para `processo` antes do B3: o operador passa `processo`, sem mudança de código |
| S-2 | Equipes REMOVER EQUIPE e 00. Geral | Fora pela P-110-40 (ADR 0031) | Dono pede a inclusão |

## Critério de parada
- bloqueia: nome de pessoa ou de cliente em lista de times ou equipes, coluna de pessoa ou texto livre além da allow-list, histórico sobrescrito, permissão nova de banco ou código que escolha sozinho o motivo (`processo` ou `correcao`) de uma mudança de referência.
- CP-pessoa · nome de pessoa ou cliente na tabela do §3.2, nas listas do `acelerato-dominio.json` ou no campo `base` de `excecoes_nivel_workflow` · oráculo: revisão do security-engineer registrada no PR de cada lote, mais T-B1.1 (a lista gravada é exatamente a tabela do §3.2)
- CP-allowlist · coluna ou caminho `json` novo no coletor do Acelerato · oráculo: T-A2.3 (teste de fronteira da allow-list sem alteração)
- CP-historico · linha de referência alterada além de `vigente_ate` · oráculo: T-B1.1, T-B1.5 e T-B2.2 (o gatilho `proibir_alteracao_vigencia` continua ativo)
- CP-permissao · GRANT novo para papel da API ou do coletor · oráculo: `server/tests/papeis.pg.test.ts` e `server/tests/guarda-api.pg.test.ts` verdes sem mudança de expectativa
- CP-motivo · mudança de nível ou de `tipo_api` de par sob exceção (vinda da exceção, da sua retirada ou da API) gravada sem `--motivo-chave` · oráculo: T-B2.2, caso (2), e T-B2.4, casos (b), (c) e (d)
- gatilho · oráculo: portão da CI no PR de cada lote (suíte completa), com o parecer do QA em `docs/qa/`

## 7. Afrouxa alguma regra?
Não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda; a allow-list do Acelerato fica igual. Mecanismo novo: o campo `excecoes_nivel_workflow` e a coluna `ref_workflow.motivo` (§3.3, ADR 0032, com "Por que o existente não basta"). O motivo continua com o operador pelo `--motivo-chave` existente, sem opção nova de comando. A população "DSPD-SSSC" do briefing muda por decisão do dono, registrada na ADR 0031 e na marca T2.6.

## 8. O que mudou na E1.5, por achado (`docs/reviews/098-plano.md`)
| Achado | Onde | O que mudou |
|---|---|---|
| A1 (bloqueante) | §0, §1, §3.3, §4 (B3), T-B2.2, S-1 | `planejar` não grava `correcao` sozinho: a ESP de `ref_workflow` ganha `comMotivo`, a mudança de nível vinda da exceção é `semantica` (pendente) e o motivo vem de `--motivo-chave=ref_workflow:79\|333=<resposta>` no B3. |
| A2 (bloqueante) | §0, §1, §3.3, T-B2.3 | Granularidade `frente`, não `feature`. |
| A3 (bloqueante) | §2.1, T-A4.1 | A Q4 filtra também por equipe: o total pode subir. "Menor que antes" vale só para as equipes 7, 9 e 332. |
| A4 | §3.3 | Sem a versão `098:wf333-nivel-feature`: a referência fica no campo `base` e na ADR 0032. |
| A5 | §3.2, §4 | Números de migração previstos (0043 e 0044), com renumeração se outro lote tomasse o número. Na prática, o B1 virou a 0045, e o B2 não reserva número (atualização de 2026-11-25). |
| A6 | §3.2 | Unicidade do slug por teste unitário em TS (lista da migração + `TIMES_PROPRIOS` da 0019) e checagem SQL no `up` de que os times 1 a 3 seguem com os nomes da 0019. |
| A7 | §3.2 | O down apaga as linhas `correcao-098-E4`, reabre as vigências fechadas com o gatilho desligado só na transação e o religa; falha se houver vigência posterior. |
| A8 | §4 | Caminhos completos de `businessmap/` e `acelerato/` e os testes existentes. |
| A9 | §3.3, T-B2.3 | A nota `workflow_sem_time` fica e é contada; a regra de `dentro` não muda. |
| A10 | §4 | `gatilhos_seguranca` vale para todo PR do 098. |

## 9. O que mudou na volta do K-274 B0 (`docs/reviews/113-k274-b0.md` e `docs/security/113-k274-b0.md`)
| Achado | Onde | O que mudou |
|---|---|---|
| A1 (bloqueante) | §3.3, T-B2.4, ADR 0032 Decisão 3 | Uma regra só: num par sob exceção, `tipo_api` e `nivel` são `sem`; nos demais, `auto`. O §3.3 não diz mais que `tipo_api` continua `auto` para o 333. |
| A2 (bloqueante) e A1 da segurança | §3.3, T-B2.4 (b) e (c), R8, CP-motivo, ADR 0032 (Consequências, tabela de eventos, e Critério de reversão) | Falha fechada (decisão do time): o evento de reversão (`type = 1`) e a retirada da entrada com `type = 0` pedem `--motivo-chave`; sem ele, a carga recusa e não grava. Nenhuma marca T2.6 nasce sem o operador dizer `processo`. |
| A3 | §5 (T-B3.1 e bloco abaixo da tabela) | Quem executa, as duas consultas e o critério de vermelho; a verificação de marca fica restrita à vigência do 333. |
| A4 | §3.3, T-B2.1, T-B2.4 (d), ADR 0032 Decisão 2 | A exceção só troca `story`; com `type = 1` não muda nada, com `type = 2` fica `nenhum`. |
| A5 | ADR 0032, cabeçalho e Consequências | A ADR cita T-B2.1 a T-B2.6 e T-B3.1. |
| Sonda S1 | §3.3 e T-B2.2 (1), ADR 0032 (Por que o existente não basta) | A evidência de execução é a S1; o caso (1) roda no código anterior ao B2. |
