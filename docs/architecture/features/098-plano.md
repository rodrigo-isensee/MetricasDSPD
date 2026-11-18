---
tipo: plano-tecnico
contrato: 1
pedido: 098-acelerato-todos-os-times
estado: proposta
ux: sem protótipo; só o texto do recorte da Sustentação muda (lote A3, revisão do ux-designer)
adrs: [0020, 0023, 0031 (a criar no A1), 0032 (a criar no B0)]
agentes: [software-architect, node-backend, react-frontend, qa-engineer, security-engineer, tech-lead]
gatilhos_seguranca: [dados-pessoais, banco]
---

# 098: plano técnico de E1, E3 e E4 (E1.3, corrigido na E1.5)

- **Base:** `docs/analises/098-discovery.md` (E1.1), `docs/analises/098-recorte-e-dicionario.md` (E1.2) e as decisões 6 a 11 do dono no pedido 098 (2026-11-12, 15:32 a 15:53).
- **Conferência com a develop (só leitura):** `origin/develop` em `acb62951`, lida em árvore de trabalho destacada. Nada do 098 existe: nenhuma migração depois da `0041_bm_ref_tipo_card_habilitador`, nenhuma entrada `098:*` em `criterios-acelerato.ts`, recorte do `acelerato-dominio.json` ainda com organização 3 e equipes 7, 9 e 332, `RECORTE_APOIO` fixo em `server/src/apoio/apoio-l9c.ts:15`. **Já feito e fora deste plano:** L7a, L7b e K-287 do 097 (equipe da Sustentação pelo slug do dado, sem enum fixo; CHANGELOG #344 e #401). A dependência "098 só depois do L7a/L7b" do discovery §5 está cumprida.
- **Constituição:** o projeto não tem `docs/constituicao.md`. Conferência com as regras invioláveis do `CLAUDE.md` no §0: conforme.
- **Fora deste plano:** E1.1 e E1.2 (entregues), E2 (consulta já rodada pelo dono).

## 0. Regras invioláveis
| Regra | Como o plano cumpre |
|---|---|
| Nenhuma avaliação individual nem comparação entre times | Time e equipe continuam só filtro. Nenhuma rota, série ou tela nova por time. |
| BusinessMap e Acelerato nunca se misturam | Trilho A (Acelerato) e trilho B (BusinessMap) não compartilham arquivo, tabela, versão de critério nem lote. |
| Story, frente e projeto nunca no mesmo histograma | O workflow 333 passa a nível `feature`, que o normalizador projeta como granularidade `frente` (`NIVEL_PARA_GRANULARIDADE`, `normalizador.ts:167`): os cards dele entram só na população de frente (decisão 10). |
| Abaixo de 20 itens, não publicar | Sem mudança na biblioteca. As equipes pequenas do recorte novo, filtradas sozinhas, não publicam. |
| Histórico nunca sobrescrito | Acelerato: a releitura só acrescenta versões. BusinessMap: nome e unificação entram como vigência nova (`correcao`, migração); o nível do 333, como vigência nova com o motivo que o operador informa; o gatilho `proibir_alteracao_vigencia` só deixa fechar a vigência. |
| Cálculo só na biblioteca (T2.5) | Nenhum cálculo novo. Muda a população que entra na biblioteca, não a fórmula. |
| Mudança de critério registrada (T2.6) | `098:recorte-todos-os-times` com as métricas da Sustentação (marca); `098-E4:nomes-dos-times` sem métrica (renomear não muda cálculo); nível do 333 com o motivo que o operador informa na carga (`--motivo-chave`, U-1): `processo` grava a marca, `correcao` não (§3.3). |
| Allow-list do Acelerato | Igual: nenhuma coluna nova, nenhum caminho `json` novo. |
| Dúvida de regra vira pergunta | §6: P-098-3 continua com o dono e bloqueia a operação A4, não o código. |

## 1. Decisões que este plano aplica
| Decisão | Efeito no plano |
|---|---|
| P-098-1 = (a) | Tipo 23 "DSPD - SSSC" mantido; todas as 22 chaves de equipe do tipo 23 (lista do `098-recorte-e-dicionario.md` §1.2). |
| 6 (6a) | `organizacao_recorte` = organizações 3 e 13; a 8 fica fora. C-AC6 dispensada. |
| 7 (7a) | Workflow 220 passa ao time 10 e o time 25 fica inativo; workflow 127 passa ao time 20 e o time 24 fica inativo. O Falcon fica em dois times, com o nome do quadro como qualificador. |
| 8 | Time 17 = "Falcon (Escritório de Projetos)" (quadro 24, wf 177); time 49 = "Falcon (Marketing e Vendas)" (quadro 79, wf 311). |
| 9 (9a) | Time 22 (wf 65) = "ATO"; time 23 (wf 126) = "EXA Books". Nenhum `[revisar]` sobra. |
| 10 | Workflow 333 (quadro 79) é de features: nível `feature` em `ref_workflow` (granularidade `frente` na projeção), sem linha em `ref_time_workflow`, nunca no histograma de story. Se é correção ou processo é a P-098-S1, com o dono; responde o operador no B3. |
| 11 (11a) | A série inteira da Sustentação é recalculada com todos os times do recorte, com a marca `098:recorte-todos-os-times` na data da mudança. |

## 2. Trilho A: Acelerato (E1)

### 2.1 O que muda
- **Dado (sem código):** `docs/architecture/fontes/acelerato-dominio.json`: `organizacao_recorte` ganha a 13; `equipe` passa a ter as 22 chaves; as listas de vocabulário (etapa, prioridade, categoria, `natureza_prefixo`, `descricao_workflow`, `etapa_fluxo`) ganham os valores do recorte novo. O rótulo é conferido contra o valor da fonte (`regra` do arquivo), então o rótulo da organização 13 é o nome exato da saída C-AC2a, não uma grafia escrita à mão.
- **Código, pouco:** a marca T2.6, a consulta de apoio que hoje tem o recorte fixo, e textos que dizem "SSSC das 3 equipes".
- **Coleta:** nada no coletor nem no SQL versionado. A Q1 já filtra por `IN (<organizacoes>)` e `IN (<equipes>)` (`sql.ts:24`); trocar a lista muda o `recorte_sha256`, a coleta recusa com `parametros-mudaram` até `coleta ac --reconhecer-mudanca`, que relê o recorte inteiro desde `DATA_MINIMA` (P-E3-2). É assim que a decisão 11 se cumpre: a releitura traz o passado dos times novos e a projeção recalcula a série inteira.
- **Efeito esperado da organização 13:** a Q4 (`Q4_FORA_ORGANIZACOES`, `sql.ts:80-83`) conta `tipo_ticket_key IN (<tipos>) AND equipe_key IN (<equipes>) AND organizacao_key NOT IN (<organizacoes>)`, então as duas listas mudam juntas: a organização 13 tira chamados da contagem e as 22 equipes trazem chamados novos fora das organizações 3 e 13. **O total da Q4 pode subir.** Só para as equipes 7, 9 e 332 a contagem fora das organizações deve ficar menor que a de antes (igual só se a mesma consulta mostrar 0 chamados delas na organização 13); o QA confere com uma consulta só de leitura do dono, antes e depois, restrita a essas três equipes. O total novo da Q4 vai ao dono como número novo, sem expectativa de queda, antes de publicar (aviso de `entradas/coleta.ts:32`).

### 2.2 A marca `098:recorte-todos-os-times`
- Entrada nova em `CRITERIOS_ACELERATO` (`server/src/modulos/referencia/criterios-acelerato.ts`), como a `066:S8-com-resposta`: descrição "Sustentação passa a todos os times do tipo DSPD - SSSC nas organizações 3 e 13; a série inteira é recalculada pelo recorte novo"; motivo com as decisões P-098-1 (a), 6 e 11; métricas = as de `METRICAS_SUSTENTACAO` (`packages/contratos/src/metricas.ts:172`) que leem `dim_chamado`. O node-backend confere cada uma no código; nenhuma é tirada por suposição.
- **Data:** a do `ac:ref-sync` que troca o recorte em cada ambiente. O `criterios-ac` grava **todas** as entradas que faltam com a data que recebe; por isso, no runbook A4, `criterios-ac <data do ac:ref-sync>` roda logo depois do `ac:ref-sync` e antes de qualquer outra execução do `criterios-ac`. O QA confere `vigente_desde` = data do `ac:ref-sync` (risco R3).

### 2.3 Rótulo do recorte na tela
O texto fixo de `VisaoSustentacao.tsx:64` ("organização DSPD Sustentação, tipo DSPD - SSSC, equipes SSSC TOTVS, SENIOR e FLUIG") deixa de ser verdade. Texto novo fixo, escrito pelo ux-designer, sem listar as 22 equipes (a lista de equipes já vem do dado no filtro, 097 L7). Sem endpoint novo: o recorte muda por PR, junto com o arquivo.

## 3. Trilho B: BusinessMap (E3 e E4)

### 3.1 E3: dicionário de times e "só SSC"
- A causa foi fechada na E1.2: os 47 nomes provisórios mais o recorte da Sustentação; os 7 quadros têm cards (C-BM4). A coleta já traz todos os workflows dos quadros configurados; nada muda nela.
- **Dicionário de times:** o conteúdo é a tabela do §3.2 e o veículo é uma **migração com lista fechada** (via A do discovery §4.1), não um dicionário novo sincronizado pelo `bm:ref-sync` (via C). O `bm:ref-sync` hoje grava só `campos` e `motivo_bloqueio` (`entradas/ref-sync-businessmap.ts`); levar os times para ele seria mecanismo novo sem evidência de necessidade: os nomes mudam uma vez, por correção. **Reabre se:** mais de uma correção de nome de time por mês em dois meses seguidos (R5 do discovery), com ADR.

### 3.2 E4: os 47 nomes (migração `0043_bm_nomes_times`)
Número: **0043** para o B1 e **0044** para o B2. A 0042 já é `0042_bm_sprint.ts` em três branches do 105 (`feat/105-t8-sprint-real`, `feat/105-tamanho-sprints`, `test/105-k412-k414-t15-texto`); a 0043 é a primeira livre depois dela. A ordem de chegada na `develop` e o `server/migrations/checksums.json` saem do `forge-check sobreposicao` na abertura de cada PR; se outro lote tomar o número antes, o lote do 098 renumera para o próximo livre sem mudar o conteúdo (como o E7.514 do 105). Lista fechada `time_id → nome`, com validações que falham antes de gravar.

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

- **O que a migração grava (só INSERT e fechamento de vigência):**
  1. `ref_versao_criterio`: `dominio = 'businessmap'`, referência `098-E4:nomes-dos-times`, **sem métrica** (renomear não muda cálculo; sem marca, como a de partida da 0019).
  2. `ref_time`, 45 times: fecha a vigência atual e abre a nova com o nome da tabela, `ativo = true`, `motivo = 'correcao'`, `registrado_por = 'correcao-098-E4'`.
  3. `ref_time` 24 e 25: vigência nova com o nome atual e `ativo = false`, `motivo = 'correcao'`. Nenhum card muda (os dois têm 0 card na C-BM1).
  4. `ref_time_workflow` wf 127 → time 20 e wf 220 → time 10: vigência nova, `situacao = 'time'`, `motivo = 'correcao'`.
  - `vigente_de` = data da migração; por `vigenteEm` (`referencia.ts:361`), a correção vale desde o início da versão corrigida, então o nome novo vale para todo o período coletado.
- **Validações (falha fechada; a mensagem cita só o `time_id`, nunca o nome):** os 47 `time_id` estão vigentes com nome `Workflow <wf>` e com o workflow da tabela; nome não vazio, até 80 caracteres, sem `[revisar]`; nenhum time ativo com nome `Workflow <id>` depois de gravar.
- **Slug único (A6):** o slug do filtro (`packages/metricas/src/slug.ts`) é TypeScript e não roda dentro do SQL da migração. Por isso a unicidade é provada em duas partes: (1) **teste unitário em TS** sobre a lista constante da migração somada aos nomes dos times 1 a 3 de `TIMES_PROPRIOS` da `0019_bm_carga_inicial_times.ts`, chamando a função de `slug.ts` (todos os 47 ativos com slug distinto); (2) **checagem SQL no `up`**: os times 1 a 3 continuam vigentes e ativos com os nomes exatos da 0019; se não, a migração aborta sem gravar (mensagem só com o `time_id`). Assim a lista conferida no teste é a mesma que está no banco.
- **Down (A7):** apaga as linhas com `registrado_por = 'correcao-098-E4'` em `ref_time` e `ref_time_workflow` e a versão `098-E4:nomes-dos-times`, e reabre (`vigente_ate = NULL`) as vigências que a migração fechou. Reabrir é o que o gatilho `proibir_alteracao_vigencia` recusa; o down o desliga só dentro da própria transação e o religa antes de terminar, como a `server/migrations/0019_bm_carga_inicial_times.ts:81`. Antes de desfazer, confere que não há vigência posterior à da migração nessas chaves; se houver, falha com mensagem e não toca em nada. Consequência: depois da 0043, o down da 0019 passa a falhar (já falhava com qualquer vigência posterior).
- **Depois de migrar:** `bm:projetar --reconstruir`. `dim_card.equipe` guarda o nome e o filtro usa `slug(nome)`; sem reprojetar, o filtro lista o nome novo e os cards têm o antigo (filtro vazio, R2 do 097). Links guardados com `equipe=workflow-105` caem no aviso de valor inválido que já existe.

### 3.3 Decisão 10: workflow 333 como nível feature
**Problema.** O nível vem do `type` do workflow na API (`nivelDoWorkflow`, `referencia.ts:41`, H-1). O 333 vem como `type = 0`, por isso é `story` e, sem linha de time, fica fora de todo o fluxo (`normalizador.ts:318-326`). A decisão 10 é uma exceção do dono à H-1 para um workflow.

**Por que o existente não basta** (leitura do código na `develop`; a evidência de execução é o teste T-B2.2, que o QA roda antes de aprovar o lote, e que tem de falhar sem a mudança):
| Caminho existente | Por que não serve |
|---|---|
| Migração com vigência nova em `ref_workflow` (`nivel = 'feature'`) | `nivel` é coluna `auto` da carga da referência (`referencia.ts:163`). Na coleta seguinte, `planejar` compara com o nível calculado do `type` (story), vê diferença, fecha a vigência e grava `story` de novo como processo, com marca em todas as `METRICAS_DO_FLUXO` (`referencia.ts:236-249`, `334-339`). A correção se desfaz sozinha. |
| `ref_time_workflow` com `situacao = 'fora'` | Tira os cards de todo cálculo; a decisão diz que são features e entram. |
| Linha de time para o 333 | A decisão 10 diz que não é time. |
| `--motivo-chave=tabela:chave=processo\|correcao` (`server/src/modulos/businessmap/coleta-comando.ts:26`) sozinho | Dá o motivo de uma mudança que a carga já detecta; não muda o nível calculado. Sem a exceção, o nível desejado do 333 continua `story` e não há mudança a qual dar motivo. **É usado** (abaixo) para o motivo, que é de quem opera (U-1, `referencia.ts:152` e `184`). |
| Constante no código (`nivelDoWorkflow`) | Exceção a regra H do dono mora no arquivo de conferência revisto por ele (`businessmap-conferencia.json`: exceções de papel de coluna, de compromisso, de entrega, mapa de tipos); constante esconderia a decisão do PR de dado. |

**Desenho (ADR 0032, lote B0):**
- Campo novo `excecoes_nivel_workflow` em `docs/architecture/fontes/businessmap-conferencia.json` (`[{ "quadro_id": "79", "workflow_id": "333", "nivel": "feature", "base": "decisão 10 do dono, pedido 098, 2026-11-12" }]`), com schema em `conferencia.ts` (padrão `[]`, par quadro e workflow único, nível do enum de `ref_workflow`). `linhasWorkflow` aplica a exceção depois de `nivelDoWorkflow`.
- **O motivo vem do operador, nunca do código (A1).** Processo ou correção é decisão de quem opera (U-1; `referencia.ts:152`, `184` e `302-304`), e a P-098-S1 está com o dono. O código não escolhe:
  - `ref_workflow` ganha a coluna `motivo` (`processo`/`correcao`, nula), como a 0018 fez em `ref_coluna`, na migração `0044_bm_ref_workflow_motivo`, e a ESP de `ref_workflow` passa a `comMotivo: true`.
  - Em `planejar`, a mudança de `nivel` **causada pela exceção** é classe `semantica`: sem motivo informado, entra em `pendentes` e nada é gravado; a carga recusa citando `ref_workflow:79|333`.
  - No B3, o operador roda a carga com `--motivo-chave=ref_workflow:79|333=<resposta do dono à P-098-S1>`. Com `correcao`, grava a vigência nova sem marca e o `vigenteEm` (`referencia.ts:361`) aplica o nível desde o início da versão corrigida (2026-11-10); com `processo`, grava com a marca em `METRICAS_DO_FLUXO` na data da carga, e os cards de antes ficam `story` fora do fluxo.
  - Qualquer outra mudança de `tipo_api` ou de nível (sem exceção) segue `processo` automático com marca, como hoje.
  - O projetor lê `motivo` de `ref_workflow` (`server/src/modulos/businessmap/projetor.ts:83`, tipo `LinhaWorkflow` de `normalizador.ts`) para o `vigenteEm` distinguir correção de processo.
- **Sem versão de critério nova do arquivo de conferência (A4).** `sincronizarReferencia` só registra a versão do arquivo na carga inicial (`referencia.ts:317`), e a correção de `ref_coluna` também não grava versão hoje. A referência da exceção fica no campo `base` da própria exceção e no ADR 0032; a marca, quando houver (`processo`), é a da carga, como em qualquer mudança de referência.
- **Granularidade `frente` (A2).** O nível `feature` de `ref_workflow` vira `granularidade = 'frente'` na projeção (`NIVEL_PARA_GRANULARIDADE = { projeto: 'projeto', feature: 'frente', story: 'story' }`, `normalizador.ts:167`); não existe granularidade `feature`. Os cards do 333 entram com `granularidade = 'frente'` e `equipe` nula: `dentro` não exige equipe fora de story (`normalizador.ts:326`). Uma feature com mais de um time não muda nada, porque frente não tem equipe.
- **Nota `workflow_sem_time` (A9).** O card do 333 continua recebendo a nota `workflow_sem_time` (`normalizador.ts:321`), contada como hoje, sem mudar a regra de `dentro`. É o mesmo que já acontece com os workflows de frente e projeto do quadro 35, que também não têm linha de time na 0019; tirar a nota pediria regra nova para todos eles, fora do escopo. A nota segue só como contagem de qualidade, não exclui o card.
- Afrouxa? Não. Nenhum texto de regra, de `tests/config.json` ou de controle muda; o campo novo só aceita exceção escrita e revista no PR.

## 4. Lotes por arquivo
O tech-lead dá a classe de cada lote (a do review `docs/reviews/098-plano.md`, confirmada por `forge-check classe` no head de cada PR). Cada lote fica em até 150 linhas de código, sem contar testes e dado. **Segurança (A10):** o `gatilhos_seguranca` do frontmatter (`dados-pessoais`, `banco`) vale para todo PR do 098 (o `forge-check` soma ao diff o que o plano marca); todo lote leva `revisao-seguranca`, curta onde o diff não tem gatilho próprio. A coluna abaixo diz o foco da revisão.

| Lote | Agente | Arquivos | Depende de | Segurança |
|---|---|---|---|---|
| **B0** | software-architect | `docs/architecture/adr/0032-excecao-de-nivel-de-workflow.md` (§3.3, com "Por que o existente não basta", critério de reversão e leituras) | — | sim, parecer curto (gatilho do plano): o ADR não abre caminho para o código escolher o motivo |
| **B1** | node-backend | `server/migrations/0043_bm_nomes_times.ts` (§3.2); `server/migrations/checksums.json`; `server/tests/referencia-times.pg.test.ts` (migração, validações e down); teste unitário do slug em `server/tests/` (A6); `server/tests/pg/esquema.snapshot.json` se mudar | — | **sim**: banco e dados pessoais; o security-engineer revisa a lista no PR |
| **B2** | node-backend | `server/migrations/0044_bm_ref_workflow_motivo.ts`; `server/src/modulos/businessmap/conferencia.ts` (schema de `excecoes_nivel_workflow`); `server/src/modulos/businessmap/referencia.ts` (`linhasWorkflow`, `planejar`, `carregarVigentes`, ESP de `ref_workflow` com `comMotivo`); `server/src/modulos/businessmap/normalizador.ts` (tipo `LinhaWorkflow`); `server/src/modulos/businessmap/projetor.ts:83`; `docs/architecture/fontes/businessmap-conferencia.json`; `server/src/plataforma/db/grants.ts` só se a coluna nova pedir; `server/tests/pg/esquema.snapshot.json`; testes em `server/tests/referencia-businessmap.test.ts` e `server/tests/referencia-businessmap.pg.test.ts` | B0 | **sim**: banco (coluna nova, nenhuma permissão nova) |
| **A1** | software-architect | `docs/architecture/fontes/acelerato-dominio.json` (recorte do §2.1 e vocabulário de D3); `acelerato-listas.md` §4 a §6 e §12; `docs/architecture/adr/0031-sustentacao-todos-os-times.md` (revê a D-8 e a população "DSPD-SSSC" do briefing); `docs/especificacao/domain/support/support-team.md`; `docs/architecture/ddd/01-linguagem-ubiqua.md` (linha "Equipe de sustentação") | D3 e P-098-3 | **sim**: dados pessoais (nomes de domínio); revisão do security-engineer |
| **A2** | node-backend | `server/src/modulos/referencia/criterios-acelerato.ts` (§2.2); `server/src/apoio/apoio-l9c.ts` (lê tipo, organizações e equipes de `ref_dominio`, `organizacao_key IN (<organizacoes>)` no lugar de `= ?`); `server/src/entradas/coleta.ts:32`; `server/src/modulos/acelerato/coletor.ts:57`; comentário de `server/src/modulos/acelerato/sql.ts:79` ("SSSC das 3 equipes" → "do recorte"); `server/src/modulos/acelerato/normalizador.ts:46` (`FAMILIAS_D12`) **só** se P-098-3 mapear famílias novas; testes | — (o FAMILIAS_D12 espera P-098-3) | sim, parecer curto (gatilho do plano): sem coluna nova, sem permissão nova, allow-list igual (T-A2.3) |
| **A3** | react-frontend | `web/src/features/sustentacao/VisaoSustentacao.tsx:64` (texto do ux-designer); `web/src/features/operacional/visoes.test.tsx`; `e2e/tests/b3-sust-ei-vg.spec.ts:13` se o texto novo não tiver "SSSC" | texto do ux-designer | sim, parecer curto (gatilho do plano): o texto não lista equipe nem nome de pessoa |
| **B3** | dono + tech-lead | Operação, homolog e depois produção: migrar (0043, 0044, ou os números finais do merge); `bm:coleta incremental --motivo-chave=ref_workflow:79\|333=<resposta do dono à P-098-S1>` (a carga da referência aplica a exceção do 333 com o motivo do operador; sem a opção, recusa citando a chave); `bm:projetar --reconstruir`; de novo C-BM1, C-BM3 e C-BM5 | B1, B2 na `develop`; P-098-S1 respondida | não (operação, sem diff) |
| **A4** | dono + tech-lead | Operação, homolog e depois produção: `ac:ref-sync` → `criterios-ac <mesma data>` → `coleta ac --reconhecer-mudanca` → projeção; conferir contagens fora do domínio e `fora_organizacoes_recorte` | A1, A2, A3 na `develop`; P-098-3 | sim: lista revista pelo security-engineer antes do `ac:ref-sync` |

- **Paralelo:** trilhos A e B não dependem entre si. node-backend (1 cartão): B1 → B2 → A2. B0 e o texto do A3 rodam já, em paralelo ao B1. A1 espera D3 (o dono roda C-AC5, 12a, 12b e §11 com organizações 3 e 13 e as 22 equipes). O QA prepara os casos de B1 e A2 desde já.
- **D3 (dono):** continua pendente; sem ela, o vocabulário dos times novos fica nulo e contado (R1).

## 5. Testes esperados (o QA prepara em paralelo)
| Id | Lote | O que prova |
|---|---|---|
| T-B1.1 | B1 | Depois da 0043: 45 times ativos com o nome da tabela, 24 e 25 inativos, nenhum ativo com `Workflow <id>`; versões antigas intactas, só com `vigente_ate` preenchido. |
| T-B1.2 | B1 | Falha fechada: banco com um dos 47 já renomeado, um dos times 1 a 3 com nome diferente do da 0019 ou inativo, nome com mais de 80 caracteres ou `[revisar]` → a migração aborta sem gravar nada (mensagem só com o `time_id`). |
| T-B1.2a | B1 | Unitário em TS (A6): a lista constante da migração somada aos times 1 a 3 de `TIMES_PROPRIOS` da 0019 dá 47 slugs distintos por `packages/metricas/src/slug.ts`; uma lista com dois nomes de mesmo slug falha. |
| T-B1.3 | B1 | `vigenteEm` num dia anterior à migração devolve o nome novo (correção vale para todo o período). |
| T-B1.4 | B1 | Card do wf 127 ou 220 projeta com o time 20 ou 10; nenhum número de métrica muda com a unificação (base de teste com cards nesses workflows a 0). |
| T-B1.5 | B1 | Down (A7): sem vigência posterior, apaga as linhas `correcao-098-E4` e a versão, reabre as vigências fechadas e o gatilho `proibir_alteracao_vigencia` volta ativo ao fim (um UPDATE de `vigente_de` depois do down é recusado); com vigência posterior, falha sem tocar em nada. |
| T-B2.1 | B2 | Arquivo de conferência com exceção duplicada, nível fora do enum ou campo extra é recusado (mensagem só com o caminho do campo). |
| T-B2.2 | B2 | **Evidência do "por que o existente não basta":** sem a exceção, uma vigência manual `feature` do 333 volta a `story` na carga seguinte, com marca. Com a exceção (A1): **sem motivo**, a carga recusa, não grava nada e cita `ref_workflow:79\|333` nas pendências; **com `correcao`**, grava `feature` com `motivo = 'correcao'` e nenhuma métrica marcada; **com `processo`**, grava `feature` com `motivo = 'processo'` e a marca em `METRICAS_DO_FLUXO`; nos dois casos, a segunda carga sem opção não muda nada (idempotente). |
| T-B2.3 | B2 | Card do 333 com evento em 2026-11-11, com a vigência gravada como `correcao`, projeta `granularidade = 'frente'` (A2), `equipe` nula, dentro do fluxo e com a nota `workflow_sem_time` (A9); nunca aparece em histograma de story. Com `processo` gravado depois do evento, o mesmo card fica `story` e fora do fluxo. |
| T-B2.4 | B2 | Outro workflow que muda de `type` na API continua processo com marca (comportamento atual preservado). |
| T-A2.1 | A2 | `criterios-ac <data>` grava `098:recorte-todos-os-times` uma vez, com a data recebida e as métricas da Sustentação; rodar de novo não duplica. |
| T-A2.2 | A2 | `apoio-l9c` monta a consulta com as listas de `ref_dominio` (duas organizações, 22 equipes) e nenhum número de recorte fixo no código. |
| T-A2.3 | A2 | Teste de fronteira da allow-list do coletor passa **sem alteração** (nenhuma coluna nova). |
| T-A4.1 | A4 (homolog) | Depois do `--reconhecer-mudanca`: chamados das equipes novas na base com o histórico inteiro; marca na data do `ac:ref-sync`; para as equipes 7, 9 e 332, a contagem fora das organizações menor que antes (consulta só de leitura do dono, antes e depois; igual só com 0 chamados delas na organização 13); o total novo de `fora_organizacoes_recorte` (Q4) registrado e levado ao dono, sem expectativa de queda (A3); filtro de uma equipe pequena não publica estatística (regra de 20). |
| T-A3.1 | A3 | Texto novo do recorte na tela; e2e da Sustentação verde. |

## 6. Riscos e decisões em aberto
| Id | Risco ou pendência | Mitigação | Reverter quando (fato observável) |
|---|---|---|---|
| R1 | P-098-3 sem resposta: natureza, prioridade P1 a P5 e etapas finais e de espera dos times novos saem nulas | A4 não roda em produção sem D3 e P-098-3; contagem de fora do domínio vista pelo dono | `fora_dominio_categoria` ou `prioridade_fora_da_escala_p` acima de 5% dos chamados lidos na primeira coleta: `ac:ref-sync` com o recorte anterior até completar o vocabulário |
| R2 | Renomear sem reprojetar esvazia o filtro | B3 roda `bm:projetar --reconstruir` logo depois da migração | Time ativo com 0 card na C-BM1 depois do B3, fora os 3 sem card já conhecidos (27, 43 e o 23, renomeado) |
| R3 | Marca da Sustentação gravada em data errada (outro `criterios-ac` antes do recorte) | Runbook do A4 roda `criterios-ac` com a data do `ac:ref-sync`; T-A4.1 confere | `vigente_desde` da `098:recorte-todos-os-times` diferente da data do `ac:ref-sync` no ambiente: a alternativa é registrar a marca pelo próprio `ac:ref-sync` (campo `afeta` no `versao_criterio` do arquivo, como o `businessmap-dominio.json` já faz), com ADR |
| R4 | Nome de pessoa ou de cliente numa lista | Revisão do dono (feita) e do security-engineer no PR | — (bloqueia o merge de B1 e A1) |
| R5 | Correção do 333 errada (o 333 já teve cards de story antes de 2026-11-10) | C-BM3 mostra o 333 vigente desde 2026-11-10, então não há período anterior | Card do 333 com evento antes de 2026-11-10 na base: volta ao dono se esse trecho é story |
| R6 | Mistura de times muito diferentes no percentil da visão padrão | Efeito da decisão 11, não é comparação; marca e nota dizem que a série foi recalculada | — |
| S-1 | Não é mais suposição do código: o motivo do nível do 333 é a P-098-S1, com o dono (recomendação: correção, pela frase "esses cards são de features" e porque o 333 só existe desde 2026-11-10). O B2 é o mesmo para as duas respostas | O operador do B3 passa a resposta em `--motivo-chave`; sem resposta, a carga recusa e nada é gravado | Dono responde `processo`: o B3 passa `processo`, a marca cai nas métricas do fluxo na data da carga; o código não muda |
| S-2 | Equipes 10 ("REMOVER EQUIPE") e 1 ("00. Geral") entram pela literalidade de "todos" | Sem chamado em 12 meses; nenhum número muda | Dono pede a retirada: sai da lista no A1 |

## Critério de parada
- bloqueia: nome de pessoa ou de cliente em lista de times ou equipes, coluna de pessoa ou texto livre além da allow-list, histórico sobrescrito ou permissão nova de banco.
- CP-pessoa · nome de pessoa ou cliente na tabela do §3.2 ou nas listas do `acelerato-dominio.json` · oráculo: revisão do security-engineer registrada no PR de B1 e de A1, mais T-B1.1 (a lista gravada é exatamente a tabela do §3.2)
- CP-allowlist · coluna ou caminho `json` novo no coletor do Acelerato · oráculo: T-A2.3 (teste de fronteira da allow-list sem alteração)
- CP-historico · linha de referência alterada além de `vigente_ate` · oráculo: T-B1.1, T-B1.5 e T-B2.2 (o gatilho `proibir_alteracao_vigencia` continua ativo)
- CP-permissao · GRANT novo para papel da API ou do coletor · oráculo: `server/tests/papeis.pg.test.ts` e `server/tests/guarda-api.pg.test.ts` verdes sem mudança de expectativa
- gatilho · oráculo: `pnpm run pronto` na branch de cada lote, com o parecer do QA em `docs/qa/`

## 7. Afrouxa alguma regra?
Não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda; a allow-list do Acelerato fica igual. Mecanismo novo: o campo `excecoes_nivel_workflow` e a coluna `ref_workflow.motivo` (§3.3, ADR 0032); o motivo continua com o operador pelo `--motivo-chave` existente, sem opção nova de comando. A população "DSPD-SSSC" do briefing muda por decisão do dono, registrada no ADR 0031 e na marca T2.6.

## 8. O que mudou na E1.5, por achado (`docs/reviews/098-plano.md`)
| Achado | Onde | O que mudou |
|---|---|---|
| A1 (bloqueante) | §0, §1 (decisão 10), §3.3 (tabela e "O motivo vem do operador"), §4 (B3), T-B2.2, S-1 | `planejar` não grava `correcao` sozinho: a ESP de `ref_workflow` ganha `comMotivo`, a mudança de nível vinda da exceção é `semantica` (pendente) e o motivo vem de `--motivo-chave=ref_workflow:79\|333=<resposta>` (`coleta-comando.ts:26`) no B3. T-B2.2 prova recusa sem motivo, `correcao` sem marca, `processo` com marca e idempotência. |
| A2 (bloqueante) | §0, §1, §3.3 ("Granularidade `frente`"), T-B2.3 | Granularidade `frente`, não `feature` (`normalizador.ts:167`). |
| A3 (bloqueante) | §2.1, T-A4.1 | A Q4 filtra também por equipe (`sql.ts:80-83`): o total pode subir. "Menor que antes" vale só para as equipes 7, 9 e 332 (consulta de leitura do dono, antes e depois); o total novo vai ao dono sem expectativa de queda. |
| A4 | §3.3 ("Sem versão de critério nova") | Tirada a versão `098:wf333-nivel-feature`: `sincronizarReferencia` só grava versão na carga inicial (`referencia.ts:317`); a referência fica no campo `base` e no ADR 0032. |
| A5 | §3.2, §4 (B1, B2, B3), T-B1.1 | Migrações **0043** (`bm_nomes_times`, B1) e **0044** (`bm_ref_workflow_motivo`, B2): a 0042 é `0042_bm_sprint.ts` em três branches do 105. Ordem final e `checksums.json` pelo `forge-check sobreposicao`; renumera sem mudar conteúdo se perder o número. |
| A6 | §3.2 ("Slug único"), §4 (B1), T-B1.2, T-B1.2a | Unicidade do slug por teste unitário em TS (lista da migração + `TIMES_PROPRIOS` da 0019) e checagem SQL no `up` de que os times 1 a 3 seguem com os nomes da 0019. |
| A7 | §3.2 ("Down"), T-B1.5 | O down apaga as linhas `correcao-098-E4`, reabre as vigências fechadas com o gatilho desligado só na transação (como a 0019:81) e o religa; falha se houver vigência posterior. |
| A8 | §4 (B1, B2, A2) | Caminhos completos de `businessmap/` e `acelerato/` e os testes existentes (`referencia-times.pg.test.ts`, `referencia-businessmap.test.ts`, `referencia-businessmap.pg.test.ts`). |
| A9 | §3.3 ("Nota `workflow_sem_time`"), T-B2.3 | A nota fica e é contada, como nos workflows de frente e projeto do quadro 35; a regra de `dentro` não muda. |
| A10 | §4 (parágrafo e coluna "Segurança") | `gatilhos_seguranca` vale para todo PR do 098: B0, A2 e A3 passam a "sim, parecer curto"; B3 é operação sem diff. |
