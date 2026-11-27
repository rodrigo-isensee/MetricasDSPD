# Pedido 113, K-623 (b): etapa onde o defeito é achado, pela coluna do BusinessMap

Pedido 113, etapa E18.449 (`software-architect`); **desenho final na E18.473**, com as três decisões do dono de 2026-11-27 09:27 a 09:29 (P-K623b-1 a 3, §6) e os lotes de código; **fechamento com o resultado do L0 na §7** (pedido 118, E6.344, consultas rodadas pelo dono no pod em 2026-11-27 ~12:45). Só desenho, sem código e sem commit. Código lido na worktree do back `/home/rodrigoisensee/MetricasDSPD-wt/k738` (develop); caminhos `server/...`, `packages/...`, `web/...` e `docs/...` abaixo são relativos a ela. Origem: ordem do dono de 2026-11-24 20:08 (cartão K-623) e **decisão do dono K-623b (2026-11-26 22:01)**: a etapa do defeito é a coluna do BusinessMap em que o card estava quando o bug foi aberto, usando todas as etapas que os quadros separarem, com versão de critério datada e marca (T2.6). Este documento não pergunta a regra de novo; as perguntas da §6 só tratam do que a decisão não diz. A parte (a) do K-623 (O18 com e sem bug) fica fora.

Afrouxa regra: não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda. Mecanismo novo: nenhum (mais uma lista de `ref_dominio`, mais uma coluna projetada em `dim_card`, mais um campo opcional no resultado do O15, todos em mecanismos que já existem). BusinessMap só; nenhum dado de pessoa; só histograma de story (o O15 já seleciona `story`).

## Resposta curta

1. **A regra do dono já é a base do O15 de hoje.** Desde o pedido 105 (decisão de 2026-11-15) a fase do bug é a coluna do card da demanda (o pai do bug) no instante em que o bug foi criado, traduzida pela tabela `fase_deteccao_coluna` (347 colunas para 5 fases), em `server/src/modulos/businessmap/fase-deteccao.ts`. As cinco fases já separam **Revisão de código** e **Teste interno** de Desenvolvimento (`packages/contratos/src/comum.ts:110-116`).
2. **Por que o dono vê "só Desenvolvimento" (hipótese, a medir na consulta k623b-a):** só 380 de 3.211 bugs têm pai na base (105, §2.3); repartidos em 5 fases, só Desenvolvimento passa de 20. O cartão (`web/src/features/operacional/components/CartaoO15.tsx:94-118`) mostra barra só para fase com 20 ou mais e lista as demais como "sem contagem"; a contagem de 1 a 19 (`contagemAmostraPequena`, ADR 0039) ainda não chega ao front porque o pin do front é anterior aos contratos que a trazem (Histórico 2026-11-25 13:44, E18.141). Não é erro de cálculo.
3. **O que muda com a K-623b:** uma camada **etapa** abaixo da fase, com as etapas que os quadros separam: 11 etapas de atividade e 11 de espera, 22 no teto (§1, depois das decisões de 27/11). Cada etapa pertence a uma fase só; a fase de cada bug, a contenção e o escape **não mudam**. O resultado do O15 ganha `etapas[]` (campo opcional, contrato aditivo) e o critério ganha versão datada com marca no O15.
4. **Efeito a avisar ao dono:** com até 22 etapas sobre os mesmos ~380 bugs, quase toda etapa fica abaixo de 20. Sem estatística abaixo de 20 (regra inviolável): a etapa sai com o número e o selo de amostra pequena (ADR 0039), nunca com percentual. O ganho real de cobertura está em ligar o bug ao card da demanda no quadro (2.597 bugs sem pai), não na regra.

## 1. Colunas e seções que os quadros separam, e a lista de etapas

**Fontes lidas:** `docs/architecture/fontes/businessmap-conferencia.json` (exceções de papel H-8 a H-11, descarte, tipos), `docs/architecture/fontes/businessmap-dominio.json` (seção `fase_deteccao_coluna`, 347 linhas), `docs/analises/105-o15-o18-o24.md` §2.2 (as 628 colunas com movimento dos 7 quadros no cálculo: 23, 24, 25, 27, 31, 35, 79, com nome, papel e entradas, da consulta o15-b), `server/src/modulos/businessmap/{fase-deteccao,projetor,dominio-businessmap}.ts`, `packages/metricas/src/businessmap/o15.ts`.

**Seções (`ref_coluna.section`, 1 a 5):** as seções 1 e 2 (backlog e pedido/compromisso) são anteriores ao desenvolvimento e ficam sem etapa, como hoje ficam sem fase (P-2 do 105). A seção 3 (em andamento) é onde os quadros separam o trabalho: desenvolvimento, revisão, teste, deploy em HML, homologação, papelada da mudança. A seção 4 (entregue) separa pré-release, beta, publicação e concluído. A seção 5 (arquivo) e o descarte (`colunas_descartado`) ficam fora. Os papéis de `ref_coluna` (`backlog`, `compromisso`, `trabalho`, `homologacao`, `entrega`) seguem mandando primeiro, como na regra 1 do 105.

**Regras de agrupamento (as mesmas do 105, para o dono conferir uma vez):**
- A chave é o `coluna_id` (folha), nunca o nome: os quadros repetem e renomeiam nomes.
- Mesmo nome em quadros diferentes é a mesma etapa ("Code Review" do 23 e do 27).
- **Colunas de espera viram etapas próprias (decisão do dono 2.3, 27/11 09:29, "separadas de espera").** Fila de entrada ("Aguardando Review", "Pronto para QA") vira a etapa de espera "Aguardando <atividade>"; coluna de saída ("Pronto CR", "Construcao Pronta") vira a etapa de espera "<Atividade> pronta". Entrada e saída ficam separadas: a decisão cita "Aguardando Review" e "Pronto CR" como etapas próprias, e são esperas diferentes (antes e depois da revisão).
- Cada etapa de espera fica na **fase que a coluna já tem** na tabela de fases (fila de entrada na fase da atividade que vai começar, saída na fase da que terminou, como o 105 gravou). Por isso ela leva o nome da atividade da mesma fase: "Revisão pronta" (fase Revisão de código) e não "Aguardando teste", que é outra etapa, da fase Teste interno.
- "Pronto" sem complemento vira a etapa de espera "<atividade> pronta" da coluna de trabalho anterior na mesma raia (antes herdava a etapa de trabalho; a fase continua herdada como hoje).
- Cada etapa pertence a uma fase só, e cada coluna da etapa tem, na tabela vigente, a mesma fase. A tabela de etapas é um refinamento da de fases: nenhuma coluna troca de fase. Coluna cuja fase gravada contradiz a etapa de espera acima não é encaixada por inferência: fica fora da lista (nota `etapa_sem_mapa`) e vira pergunta ao dono com o `coluna_id` e o nome.

**Lista de etapas (final, com as decisões de 27/11; ordem do processo; A = atividade, E = espera):**

| # | Etapa (como aparece no painel) | Tipo | Fase (inalterada) | Colunas dos quadros (nomes agrupados, do 105 §2.2) | Quadros |
|---|---|---|---|---|---|
| 1 | Desenvolvimento | A | Desenvolvimento | Em Andamento, Em Progresso, Em Desenvolvimento, In Progress, Em execução, Executando, Desenvolvimento | 23, 24, 25, 27, 31, 35, 79 |
| 2 | Desenvolvimento pronto | E | Desenvolvimento | Pronto (Dev), "Pronto" depois das colunas da etapa 1 | a medir (L0) |
| 3 | Construção com IA | A | Desenvolvimento | Em Construcao Pela IA | 79 |
| 4 | Construção pronta | E | Desenvolvimento | Construcao Pronta (decisão 2.1: fila depois da construção) | 79 |
| 5 | Aguardando revisão | E | Revisão de código | Aguardando Review, Pronto para Revisão | a medir (L0) |
| 6 | Revisão de código | A | Revisão de código | Code Review, Em Revisão | 23, 24, 25, 27, 79 |
| 7 | Revisão pronta | E | Revisão de código | Pronto CR, Pronto (CR), Revisao Pronta, "Pronto" depois das colunas da etapa 6 | a medir (L0) |
| 8 | Aguardando teste | E | Teste interno | Aguardando teste, Pronto para QA | a medir (L0) |
| 9 | Teste interno | A | Teste interno | QA, Em teste, Em Testes, Testes, Teste | 23, 24, 25, 27, 79 |
| 10 | Teste pronto | E | Teste interno | "Pronto" depois das colunas da etapa 9 | a medir (L0) |
| 11 | Teste da equipe da Unifique | A | Teste interno | Testes Unifique (decisão 2.1) | 24 |
| 12 | Aguardando deploy em homologação | E | Homologação do negócio | Aguardando Publicação em Hml | a medir (L0) |
| 13 | Deploy em homologação | A | Homologação do negócio | Em Deploy HML | 23, 24 |
| 14 | Deploy em homologação pronto | E | Homologação do negócio | Deploy Pronto, Pronto Deploy | a medir (L0) |
| 15 | Homologação do negócio | A | Homologação do negócio | Em Homologação, Homologação, Validação (D-5 do 105) | 23, 24, 27, 35, 79 |
| 16 | Homologação pronta | E | Homologação do negócio | Homologação Pronto | a medir (L0) |
| 17 | Aguardando GMUD | E | Produção | Aguardando Gmud | a medir (L0) |
| 18 | Preparação da mudança (RDM e GMUD) | A | Produção | Preparar RDM, Validar RDM, Criação da RDM, RDM, GMUD, Aplicando GMUD | 23, 24, 25, 79 |
| 19 | Pré-release e beta | A | Produção | Pre Release, Pre Release Kerdos, Pre-Release, Em validação (BETA) | 24, 25, 31, 79 |
| 20 | Aguardando publicação | E | Produção | Aguardando Deploy, Aguardando Publicação, Ready to Release, Aguardando produção | a medir (L0) |
| 21 | Publicação | A | Produção | Em Deploy, Release, Publicação APPLE e GOOGLE | a medir (L0) |
| 22 | Em produção | A | Produção | Concluído, Concluídos, Done, Ready to Archive, Em Produção, Reavaliar | todos |

Mudanças contra a proposta de 26/11: as filas e saídas saem das etapas de atividade (2.3); "Construcao Pronta" é a espera depois da construção com IA (2.1); "Testes Unifique" fica em Teste da equipe da Unifique (2.1); a antiga etapa 10 "Aguardando publicação" misturava espera e atividade e se divide em "Aguardando publicação" (E) e "Publicação" (A), pela mesma decisão 2.3. "Ready to Archive" e "Reavaliar" ficam em "Em produção": são colunas finais do card entregue, não espera de uma atividade seguinte.

**Etapa sem coluna não entra.** (Conferido na §7: nenhuma das 22 sai.) O enum final é o desta tabela menos toda etapa de espera que, na consulta k623b-c, não tiver nenhum `coluna_id` nos 7 quadros (a coluna "Quadros" com "a medir" é a lista a conferir). Nenhuma etapa é criada para o futuro: coluna nova de espera depois é mudança de contrato (§3).

Colunas sem fase hoje (backlog, compromisso, descarte, fluxo TO BE/AS IS do quadro 24, análise do fluxo com IA do 79, ponta de build do 25) seguem sem etapa.

Os `coluna_id` de cada etapa saem dos 347 da tabela de fases (anexo do 105 §2.2) cruzados com nome, quadro, raia e ordem de `ref_coluna`, pela consulta k623b-c (§4); a ordem dentro da raia diz de qual coluna de trabalho cada "Pronto" sem complemento é saída. O lote L2a escreve a lista; o review confere que toda coluna da etapa tem a fase certa (o `ref:sync` também recusa, §3).

## 2. Como achar a coluna do card na hora em que o bug foi aberto

Igual ao O15 de hoje; a etapa reaproveita a mesma coluna, calculada uma vez.

- **Vínculo bug e card de origem:** `dim_card.card_pai` do bug, derivado do vínculo `parent` no próprio bug (`normalizador.ts:261-272`; o18-a confirmou `parent` no bug e `child` no card da demanda). Vários pais: o de menor id (nota `varios_pais`). Pai Sprint não vale (`card_pai` nulo, nota `pai_sprint`).
- **Data de abertura:** `dim_card.criado_em` do bug.
- **Coluna em T:** `colunaDoPaiEm` (`fase-deteccao.ts:37-44`) sobre `fato_transicao` com `fonte = 'revision'`: destino da última transição com `ocorrido_em <= T`; se todas são posteriores, a coluna inicial (origem da primeira, ou o destino quando a origem é nula); sem transição, `coluna_atual_id`.
- **Pai já entregue** (`concluido_em <= criado_em`): fase Produção sem olhar a coluna (regra do dono de 2026-11-15, inalterada). Etapa (decisão do dono 2.2, 27/11 09:28, "= recomendação"): a etapa da coluna em T quando ela é de uma etapa da fase Produção (Aguardando GMUD, Preparação da mudança, Pré-release e beta, Aguardando publicação, Publicação ou Em produção); senão, inclusive coluna sem etapa ou sem fase, "Em produção". Assim `FASE_DA_ETAPA[etapa] === 'Produção'` sempre vale para o pai entregue, e contenção e escape não mudam. Quantos caíram em "Em produção" por estar fora de uma etapa de Produção sai como contagem da nota `etapa_pai_entregue_fora_de_producao` (só observabilidade; o bug conta normalmente na etapa).

**Lacunas e o que mostrar:**

| Lacuna | Hoje (105) | Com a etapa |
|---|---|---|
| Bug sem card de origem (2.597 dos 3.211 no o15-a) | sem fase, nota `bug_sem_card_pai`, conta em `bugsSemFase` | igual; fora das etapas, a mesma frase do cartão |
| Pai Sprint | sem fase, nota `pai_sprint` | igual |
| Pai fora da base (234) | sem fase, nota `bug_pai_fora_da_base` | igual |
| Pai sem transição antes da abertura (98 dos 380) | coluna inicial do pai | igual; se a inicial é backlog ou compromisso, sem fase e sem etapa (`fase_pai_antes_do_desenvolvimento`) |
| Pai sem coluna conhecida | sem fase, `fase_pai_sem_coluna` | igual |
| Coluna sem linha na tabela de fases (coluna nova) | sem fase, `fase_sem_mapa` | igual |
| Coluna com fase e sem etapa (só possível se a tabela de etapas atrasar em relação à de fases) | não existe | o bug conta na fase, fica fora das etapas, nota `etapa_sem_mapa`; o resultado diz quantos (`bugsComFaseSemEtapa`) e o cartão escreve "N bugs com fase não têm etapa" |
| Papel da coluna | o vigente no dia do bug (`noDia`, `projetor.ts:404`) | igual |

Nada é inferido: bug que não cai numa etapa fica sem etapa, contado à parte.

## 3. Contrato, critério, lotes e testes

**Contrato aditivo (pacote `@metricas-dspd/contratos`, próxima versão menor depois da 0.7.0, publicada pelo pipeline da ADR 0034):**
- `comum.ts`: `ETAPAS_DETECCAO` (as da §1 que têm coluna, na ordem da tabela), `FASE_DA_ETAPA: Record<EtapaDeteccao, FaseDeteccao>` e `TIPO_DA_ETAPA: Record<EtapaDeteccao, 'atividade' | 'espera'>` (o front agrupa ou distingue as esperas sem lista própria; constante, não campo do resultado). `FASES_DETECCAO` não muda.
- `schemas.ts`, `resultadoO15`: `etapas` opcional, lista de `{ etapa: z.enum(ETAPAS_DETECCAO), fase: z.enum(FASES_DETECCAO), contagem: int | null, contagemAmostraPequena?: amostraPequenaSchema }`, e `bugsComFaseSemEtapa` opcional (int ≥ 0). O `resultadoO15` não é `.strict()`: campo opcional novo é compatível (ADR 0007 §32; ADR 0036 D1 vale só para objeto fechado). Front com pin antigo descarta o campo. Etapa nova no futuro muda o enum: é mudança de contrato, com versão.
- `fases`, `contencao`, `escape`, `serieMensal` e `bugsSemFase` não mudam de forma nem de valor.

**Biblioteca (T2.5; nenhum cálculo fora dela):** `packages/metricas/src/businessmap/o15.ts` conta `etapas` com as mesmas funções das fases (`publicavel`, `amostraPequena`, mínimo de 20 por etapa); a ordem é a de `ETAPAS_DETECCAO`; a fase de cada linha vem de `FASE_DA_ETAPA`. O servidor só projeta o rótulo; não conta.

**Versão de critério (T2.6):**
- `packages/metricas/src/core/criterios.ts`: `VERSAO_CRITERIO_O15_ETAPA_COLUNA`, `id: 'criterio-AAAA-MM-DD-o15-etapa-coluna'`, `afeta: ['O15']`, descrição em linguagem simples: "O O15 passou a mostrar também a etapa em que o bug foi achado: a coluna do quadro em que estava o card da demanda quando o bug foi aberto, agrupada nas etapas que os quadros separam, com as colunas de espera (aguardando e pronto) em etapas próprias; bug aberto depois da entrega fica na etapa de produção em que o card estava; fases, contenção e escape não mudaram". Data = a da primeira projeção com a tabela de etapas na homolog (o dono confirma, como na do 105), nunca a da decisão.
- `businessmap-dominio.json`: `versao_criterio` da carga da lista nova com `afeta: ['O15']` e referência "pedido 113, K-623b, decisão do dono de 2026-11-26 22:01". A marca aparece onde o O15 já desenha `criterios.serie` (série mensal).

**Modelo de dados:** migração aditiva no próximo número livre da develop, `ALTER TABLE dim_card ADD COLUMN etapa_deteccao varchar(80) NULL` e o mesmo em `dim_card_versao`; `down` remove as duas. Lista `ref_dominio campo = 'etapa_deteccao_coluna'` (`codigo` = `coluna_id`, `rotulo` = etapa), sem tabela nova. Gravação como a fase: `UPDATE` só do que mudou e versão nova em `dim_card_versao` (cópia da vigente), nunca `DELETE` nem alteração de versão existente. `data-model.md` ganha o parágrafo ao lado do da fase (linha 101).

**Lotes de código (teto: 10 arquivos cada pela conta do `forge-check classe`; testes e `changelog.d/` fora). As três perguntas da §6 estão respondidas; nada mais espera o dono antes do L1, salvo coluna de fase contraditória achada no L0 (§1):**

| Lote | Agente | Arquivos | Depende de |
|---|---|---|---|
| L0 | `devops-engineer` | consultas k623b-a, b e c da §4 (fora do repositório), resultado ao Jarvis e ao `node-backend` | nada; corre já |
| L1 contrato e biblioteca | `node-backend` | `packages/contratos/src/comum.ts` (`ETAPAS_DETECCAO`, `FASE_DA_ETAPA`, `TIPO_DA_ETAPA`), `schemas.ts`; `packages/metricas/src/businessmap/o15.ts`; `packages/metricas/src/core/criterios.ts`; `packages/mock/src/businessmap/gerador.ts` (etapa coerente com a fase, pai entregue só em etapa de Produção); `docs/api/metricas.md`; fotografia do contrato (`docs:fotografar`) | começa já com as 22 da §1; o enum é fechado no review do L1 contra o L0 (sai etapa sem coluna) |
| L2a domínio | `node-backend` | `server/src/modulos/businessmap/dominio-businessmap.ts` (zod: `codigo` só dígitos, `rotulo` no enum, sem coluna repetida, **toda coluna da etapa está em `fase_deteccao_coluna` com `FASE_DA_ETAPA[rotulo]`**, senão recusa); `docs/architecture/fontes/businessmap-dominio.json` (seção `etapa_deteccao_coluna` com os `coluna_id` do L0 e `versao_criterio`) | L0 (ids, nomes, raia e ordem), L1 (enum) |
| L2b projeção e leitura | `node-backend` | migração nova; `server/src/modulos/businessmap/fase-deteccao.ts` (função pura `etapaDeDeteccao`: mesma coluna em T; pai entregue pela regra 2.2); `projetor.ts` (`projetarFasesDeteccao` grava fase e etapa; notas `etapa_sem_mapa` e `etapa_pai_entregue_fora_de_producao`); `responsaveis.ts` (`COLUNAS_VERSAO`); `normalizador.ts` (tipo e `null` inicial); `server/src/modulos/metricas/repositorio.ts` e `mapa.ts` (leitura); `server/src/plataforma/db/seed.ts`; `docs/architecture/data-model.md` | L2a; parecer do `security-engineer` (migração, coluna lida pelo `dspd_api`) |
| L3 cartão | `react-frontend` | `CartaoO15.tsx` e textos, pela especificação do `ux-designer` (como mostrar até 22 etapas quase todas com menos de 20, e distinguir espera de atividade) | contratos do L1 publicados e pin do front trocado; especificação do UX |

L0 e L1 correm já, em paralelo; L2a quando o L0 devolver os ids; L2b depois de L2a; o `ux-designer` especifica o cartão em paralelo com L1 e L2; o `qa-engineer` prepara os testes em paralelo. Implantação na homolog: `bm:ref-sync` (carrega a lista) e `bm:projetar` (a passada de fases recalcula todos os bugs); só então a data do critério é fixada.

**Testes (oráculos):**
- `fase-deteccao.test.ts`: etapa da coluna em T em cada ramo (transição antes, coluna inicial, coluna atual); fila de entrada na etapa "Aguardando …" e saída na etapa "… pronta", nunca na de atividade (decisão 2.3); "Construcao Pronta" em Construção pronta e "Testes Unifique" em Teste da equipe da Unifique (2.1); pai entregue com coluna de etapa de Produção fica nessa etapa, com coluna de outra fase, sem etapa ou sem fase fica em "Em produção" com a nota `etapa_pai_entregue_fora_de_producao`, e a fase é Produção nos dois (2.2); coluna com fase e sem etapa dá nota `etapa_sem_mapa` e mantém a fase; a etapa devolvida sempre tem `FASE_DA_ETAPA[etapa] === fase`.
- `dominio-businessmap.test.ts`: recusa coluna fora da tabela de fases, fase divergente, coluna repetida, rótulo fora do enum; a versão de critério afeta o O15. `.pg.test.ts`: a lista chega a `ref_dominio`.
- Projeção (`.pg.test.ts`): grava `etapa_deteccao` e uma versão nova; segunda execução sem mudança não grava nada; nenhuma versão antiga é alterada.
- Biblioteca (`o15.test.ts`): soma das etapas (contadas e pequenas) = `base.n − bugsComFaseSemEtapa`; etapa com 1 a 19 bugs sai com `contagem: null` e o irmão; **regressão: com e sem a tabela de etapas, `fases`, `contencao`, `escape` e `serieMensal` são idênticos**.
- Contrato: o classificador diz "compatível"; SIS-INV reconhece `etapas[].contagemAmostraPequena` (caminho terminado em `AmostraPequena`, L3a da ADR 0039).
- QA na homolog: a soma das etapas bate com a soma das fases na consulta k623b-a depois da projeção.

## 4. Consulta de leitura ao DevOps (L0)

Para quê: (a) confirmar a hipótese da Resposta curta, item 2 (quantos bugs por fase o painel vê); (b) medir quantos bugs caem em cada coluna e se alguma etapa chega a 20; (c) dar nome, quadro, seção e papel dos 347 `coluna_id` da tabela de fases para o L2a escrever a lista de etapas. Rodar na homolog, depois em produção se o dono quiser, com o papel de leitura das consultas do 064 (o mesmo do 105). Só `SELECT`, dentro de `BEGIN READ ONLY` ... `ROLLBACK`; só contagens, ids de coluna e nomes de coluna do quadro; nenhuma coluna de pessoa, título nem texto livre. Se o esquema tiver outro nome no ambiente, troque só o prefixo `dspd_bm`.

```sql
BEGIN READ ONLY;

-- k623b-a: bugs por fase gravada (o que o O15 vê), no total e nas últimas 12 semanas
SELECT coalesce(fase_deteccao, '(sem fase)') AS fase,
       count(*) AS bugs,
       count(*) FILTER (WHERE criado_em >= now() - interval '84 days') AS bugs_12_semanas,
       count(*) FILTER (WHERE excluido_em IS NOT NULL) AS excluidos
FROM dspd_bm.dim_card
WHERE tipo IN ('Bug interno', 'Defeito em produção')
GROUP BY 1
ORDER BY 2 DESC;

-- k623b-b: coluna do card de origem na abertura do bug (mesma regra de colunaDoPaiEm), por ramo e coluna
WITH bug AS (
  SELECT card_id AS bug_id, criado_em, card_pai
  FROM dspd_bm.dim_card
  WHERE tipo IN ('Bug interno', 'Defeito em produção') AND card_pai IS NOT NULL
), pai AS (
  SELECT bug.bug_id, bug.criado_em, p.card_id AS pai_id, p.concluido_em, p.coluna_atual_id
  FROM bug JOIN dspd_bm.dim_card p ON p.card_id = bug.card_pai
), antes AS (
  SELECT DISTINCT ON (pai.bug_id) pai.bug_id, t.coluna_destino_id AS coluna_id
  FROM pai JOIN dspd_bm.fato_transicao t
    ON t.card_id = pai.pai_id AND t.fonte = 'revision' AND t.ocorrido_em <= pai.criado_em
  ORDER BY pai.bug_id, t.ocorrido_em DESC, t.coluna_destino_id DESC
), primeira AS (
  SELECT DISTINCT ON (pai.bug_id) pai.bug_id, coalesce(t.coluna_origem_id, t.coluna_destino_id) AS coluna_id
  FROM pai JOIN dspd_bm.fato_transicao t
    ON t.card_id = pai.pai_id AND t.fonte = 'revision'
  ORDER BY pai.bug_id, t.ocorrido_em ASC, t.coluna_destino_id ASC
), coluna AS (
  SELECT pai.bug_id,
         CASE WHEN pai.concluido_em IS NOT NULL AND pai.concluido_em <= pai.criado_em THEN 'pai_entregue'
              WHEN a.bug_id IS NOT NULL THEN 'transicao_antes'
              WHEN f.bug_id IS NOT NULL THEN 'coluna_inicial'
              ELSE 'coluna_atual' END AS ramo,
         coalesce(a.coluna_id, f.coluna_id, pai.coluna_atual_id) AS coluna_id
  FROM pai LEFT JOIN antes a USING (bug_id) LEFT JOIN primeira f USING (bug_id)
)
SELECT c.ramo, rc.quadro_id, c.coluna_id, rc.nome AS coluna, rc.section AS secao, rc.papel,
       d.rotulo AS fase_na_tabela, count(*) AS bugs
FROM coluna c
LEFT JOIN dspd_bm.ref_coluna rc ON rc.coluna_id = c.coluna_id AND rc.vigente_ate IS NULL
LEFT JOIN dspd_bm.ref_dominio d
  ON d.campo = 'fase_deteccao_coluna' AND d.codigo = c.coluna_id AND d.vigente_ate IS NULL
GROUP BY 1, 2, 3, 4, 5, 6, 7
ORDER BY bugs DESC;

-- k623b-c: as colunas da tabela de fases com nome, quadro, raia (coluna mãe), seção, papel e ordem
SELECT d.rotulo AS fase, rc.quadro_id, rc.workflow_id, rc.coluna_mae_id, d.codigo AS coluna_id,
       rc.nome AS coluna, rc.section AS secao, rc.papel, rc.ordem
FROM dspd_bm.ref_dominio d
LEFT JOIN dspd_bm.ref_coluna rc ON rc.coluna_id = d.codigo AND rc.vigente_ate IS NULL
WHERE d.campo = 'fase_deteccao_coluna' AND d.vigente_ate IS NULL
ORDER BY rc.quadro_id, rc.workflow_id, rc.ordem, d.codigo;

ROLLBACK;
```

Leitura: na k623b-b o papel e o nome são os vigentes hoje (o projetor usa os do dia do bug); serve para medir, não para gravar. O ramo `pai_entregue` mostra a coluna mesmo quando a fase é Produção sem olhar a coluna: dá quantos bugs a regra 2.2 põe em cada etapa de Produção e quantos vão para "Em produção" por estar fora delas. Na k623b-c, `secao`, `coluna_mae_id` e `ordem` dizem quais colunas são fila de entrada e quais são saída, e de qual coluna de trabalho cada "Pronto" é saída (§1). Empate de instante pode ordenar diferente da função (texto no banco contra comparação do código); efeito só em contagem de medição.

## 5. Fora deste desenho

- K-623 (a), O18 com e sem bug.
- O texto e o desenho do cartão (do `ux-designer`, antes do L3).
- Cobertura dos bugs sem pai: é prática no quadro (ligar o bug ao card da demanda), não regra de projeção.

## 6. Perguntas ao dono (não reabrem a K-623b): respondidas em 2026-11-27

| Pergunta | Decisão do dono | Onde entra |
|---|---|---|
| P-K623b-1, lista de etapas | 2.1, 09:27: "Construcao Pronta" é fila depois da construção (espera, não atividade); "Testes Unifique" em Teste da equipe da Unifique, como proposto | §1, etapas 4 e 11 |
| P-K623b-2, bug aberto depois da entrega | 2.2, 09:28: a recomendação (a): continua Produção e mostra a etapa da coluna em que o card estava; "Em produção" quando a coluna não é de etapa de Produção | §2, pai já entregue |
| P-K623b-3, colunas de espera | 2.3, 09:29: (b) "separadas de espera": "Aguardando Review", "Pronto CR", "Aguardando teste" e parecidas viram etapas próprias de espera | §1, regras e etapas de espera |

Consequência da 2.3 que o dono precisa ver no cartão: a lista passa de 11 para até 22 etapas, e com ~380 bugs com pai quase todas ficam abaixo de 20 (só o número, com o selo de amostra pequena). Pergunta só se aparecer: coluna cuja fase gravada contradiz a etapa de espera (§1) vai ao dono com o `coluna_id`, nunca é encaixada no código.

Texto original das perguntas (registro):

- **P-K623b-1, a lista de etapas.** A §1 agrupa as colunas dos 7 quadros em 11 etapas, com duas duvidosas. (a) as 11 como estão, com E-D1 em Construção com IA e E-D2 em Teste da equipe da Unifique; (b) as 11, mas com E-D1 em Desenvolvimento e E-D2 em Homologação do negócio; (c) uma barra por nome de coluna, sem agrupar (dezenas de barras, quase todas com menos de 20 bugs). **Recomendo (a)**: é o que os quadros separam, sem repetir barra para o mesmo nome em quadros diferentes.
- **P-K623b-2, bug aberto depois da entrega do card.** Hoje o card já entregue conta como Produção sem olhar a coluna. Na etapa: (a) a etapa da coluna em que o card estava (Pré-release e beta, Preparação da mudança, Aguardando publicação ou Em produção), e "Em produção" quando a coluna não é de uma etapa de Produção; (b) sempre "Em produção". **Recomendo (a)**: é a regra da K-623b (a coluna em que o card estava) e mantém a fase Produção, então contenção e escape não mudam.
- **P-K623b-3, colunas de espera.** "Aguardando Review", "Pronto CR", "Aguardando teste" e parecidas: (a) ficam na etapa da atividade (espera de revisão é Revisão); (b) viram etapas próprias de espera. **Recomendo (a)**: o card não muda de etapa por estar parado, e (b) dobraria a lista com etapas sem 20 bugs.

## 7. Fechamento com o L0 (pedido 118, E6.344)

**Fontes:** resultado das consultas k623b-a e k623b-b (56 linhas), rodadas na homolog em 2026-11-27 ~12:45 e registradas fora do repositório (`pedidos-assistente/k623b-l0-resultado.md`); a **lista completa da k623b-c (347 linhas)**, rodada pelo dono no pod e salva fora do repositório em `pedidos-assistente/k623b-c-completo.md` (base do mapa completo da 7.2, pedido 118, E6.367); a tabela de fases vigente (`docs/architecture/fontes/businessmap-dominio.json`, seção `fase_deteccao_coluna`) e o anexo de `coluna_id` por fase do 105 §2.2. A k623b-c tem as mesmas 347 linhas da tabela de fases, então o conjunto de colunas é o mesmo do 105; só os nomes podem ter mudado (ver 7.3).

**Medição (k623b-a):** 3.342 bugs; 238 com fase (Desenvolvimento 157, Teste interno 40, Produção 30, Homologação do negócio 6, Revisão de código 5) e 3.104 sem fase. Nas últimas 12 semanas, 39 com fase (32, 3, 1, 3 e 0) e 646 sem fase. Confirma a hipótese da Resposta curta, item 2: só Desenvolvimento passa de 20, e nenhuma etapa vai passar de 20 nas 12 semanas fora das de Desenvolvimento. Recado ao `ux-designer` para o L3: quase todas as etapas vão aparecer com o selo de amostra pequena (ADR 0039).

### 7.1 Lista final de etapas: as 22, nenhuma sai

A regra de corte (§1) tira a etapa que não tem nenhum `coluna_id` com a fase dela nos 7 quadros (23, 24, 25, 27, 31, 35, 79). As 22 têm coluna, então o enum `ETAPAS_DETECCAO` do L1 fecha como está, sem trocar ordem, fase ou tipo.

| Etapa | Prova de que tem coluna |
|---|---|
| Desenvolvimento | ids do L0: 410, 485, 690, 1623, 1744, 1835, 1845, 1934, 2236, 2808 |
| Desenvolvimento pronto | id do L0: 1836 (quadro 27); e "Pronto (Dev)" no quadro 23 (105, 8 colunas) |
| Construção com IA | id do L0: 3170 |
| Construção pronta | id do L0: 3171 |
| Aguardando revisão | id do L0: 1935; e "Pronto para Revisão" no quadro 27 (105, 2 colunas) |
| Revisão de código | ids do L0: 1936, 3172 |
| Revisão pronta | ids do L0: 1297, 2261, 2362, 3173 |
| Aguardando teste | id do L0: 1937; e "Pronto para QA" no quadro 27 (105, 1 coluna) |
| Teste interno | ids do L0: 1298, 1563, 1795, 1828 |
| Teste pronto | id da k623b-c: 1564 (quadro 25) |
| Teste da equipe da Unifique | id do L0: 1512 |
| Aguardando deploy em homologação | id da k623b-c: 1592 (quadro 24) |
| Deploy em homologação | ids da k623b-c: 7 colunas no quadro 23 (7.2) |
| Deploy em homologação pronto | ids da k623b-c: 7 colunas no quadro 23 (7.2) |
| Homologação do negócio | ids do L0: 1919, 2313, 2549, 3174 |
| Homologação pronta | ids da k623b-c: 2003, 2401, 2550, 2594 (quadro 23) |
| Aguardando GMUD | id do L0: 1912 |
| Preparação da mudança (RDM e GMUD) | ids da k623b-c: 14 colunas nos quadros 23, 24, 25 e 79 (7.2) |
| Pré-release e beta | ids do L0: 696, 1304 |
| Aguardando publicação | id do L0: 1837 |
| Publicação | ids da k623b-c: 2457 (quadro 23), 2210 e 2027 (quadro 25) |
| Em produção | ids do L0: 411, 486, 1473, 1798, 3154 |

Com a lista completa da k623b-c (E6.367), as sete etapas que antes só tinham coluna pelos nomes do 105 têm `coluna_id` (contagem por etapa na 7.2): o corte não tira nenhuma, e o enum de 22 fica provado por id. O oráculo (a) do L2a continua sendo a conferência executável.

### 7.2 Mapa `coluna_id` para etapa (o que o L2a grava em `etapa_deteccao_coluna`)

**Regra do mapa.** A chave de entrada é o **nome vigente mais a fase gravada**, pela tabela abaixo, aplicada às 347 linhas da k623b-c (`pedidos-assistente/k623b-c-completo.md`); nada fora dela é encaixado:

| Nome da coluna (vigente, sem diferença de maiúscula e acento) | Fase gravada | Etapa |
|---|---|---|
| Em Andamento, Em Progresso, Em Desenvolvimento, In Progress, Em execução, Executando, Desenvolvimento | Desenvolvimento | Desenvolvimento |
| Pronto, Pronto (Dev) | Desenvolvimento | Desenvolvimento pronto |
| Em Construcao Pela IA | Desenvolvimento | Construção com IA |
| Construcao Pronta | Desenvolvimento | Construção pronta |
| Aguardando Review, Pronto para Revisão | Revisão de código | Aguardando revisão |
| Code Review, Em Revisão | Revisão de código | Revisão de código |
| Pronto, Pronto CR, Pronto (CR), Revisao Pronta | Revisão de código | Revisão pronta |
| Aguardando teste, Pronto para QA | Teste interno | Aguardando teste |
| QA, Em teste, Em Testes, Testes, Teste | Teste interno | Teste interno |
| Pronto | Teste interno | Teste pronto |
| Testes Unifique | Teste interno | Teste da equipe da Unifique |
| Aguardando Publicação em Hml | Homologação do negócio | Aguardando deploy em homologação |
| Em Deploy HML | Homologação do negócio | Deploy em homologação |
| Deploy Pronto, Pronto Deploy | Homologação do negócio | Deploy em homologação pronto |
| Em Homologação, Homologação, Validação | Homologação do negócio | Homologação do negócio |
| Homologação Pronto | Homologação do negócio | Homologação pronta |
| Aguardando GMUD | Produção | Aguardando GMUD |
| Preparar RDM, Validar RDM, Criação da RDM, RDM, GMUD, Aplicando GMUD | Produção | Preparação da mudança (RDM e GMUD) |
| Pre Release, Pre Release Kerdos, Pre-Release, Em validação (BETA) | Produção | Pré-release e beta |
| Aguardando Deploy, Aguardando Publicação, Ready to Release, Aguardando produção | Produção | Aguardando publicação |
| Em Deploy, Release, Publicação APPLE e GOOGLE | Produção | Publicação |
| Concluído, Concluídos, Done, Em Produção | Produção | Em produção |

"Pronto" sem complemento vai pela fase gravada, que já é a da coluna de trabalho anterior na raia (regra 3 do 105); por isso não precisa reler raia e ordem. Coluna com nome fora desta tabela, ou com nome nela e fase diferente da linha, **não entra no mapa**: vai para a lista de perguntas da 7.3 com o `coluna_id`, e o bug dela fica com a fase e sem etapa (nota `etapa_sem_mapa`). "Ready to Archive" e "Reavaliar" ficam fora da tabela de propósito (7.3).

**Resultado sobre as 347 linhas:** **304 entram no mapa** e **43 ficam fora**, como pergunta ao dono (7.3): 38 "Ready to Archive", 1 "Reavaliar", 2908 e 2910 (já perguntadas) e duas novas, 2913 "Bloqueado" e 2914 "Aguardando RDM". Nenhuma linha da k623b-c veio sem nome ou sem quadro. Por quadro, mapeadas / linhas: 23 = 101/112, 24 = 64/71, 25 = 60/68, 27 = 26/29, 31 = 31/37, 35 = 6/9, 79 = 16/21.

**Mapa completo** (o que o L2a grava em `etapa_deteccao_coluna`: `codigo` = `coluna_id`, `rotulo` = etapa). Ids na ordem da k623b-c (fluxo e ordem dentro do quadro). A fase de cada id é a gravada hoje na tabela de fases e é igual a `FASE_DA_ETAPA` da etapa em todas as linhas (é a própria chave da regra):

| # | Etapa | Fase | Quadro | coluna_id | Qtd |
|---|---|---|---|---|---|
| 1 | Desenvolvimento | Desenvolvimento | 23 | 1676, 1731, 1744, 1986, 1997, 2099, 2192, 2279, 2393, 2413, 2499, 2518, 2542, 2586, 3077, 1604, 400 | 17 |
| 1 | Desenvolvimento | Desenvolvimento | 24 | 683, 690, 1294, 1410, 1507, 1510, 1780, 1972, 2258, 2332, 2359, 2432, 2627, 405, 410 | 15 |
| 1 | Desenvolvimento | Desenvolvimento | 25 | 1068, 1487, 1525, 1559, 1886, 2036, 2040, 2161, 2236, 2246, 2300, 2304, 2323, 2343, 2438, 2462, 2481, 2486, 2524 | 19 |
| 1 | Desenvolvimento | Desenvolvimento | 27 | 1475, 1945, 1835, 1934, 1823, 1845, 440 | 7 |
| 1 | Desenvolvimento | Desenvolvimento | 31 | 1643, 1711, 1718, 1761, 1764, 1771, 3112, 3115, 3135, 3138, 1623, 1659, 465 | 13 |
| 1 | Desenvolvimento | Desenvolvimento | 35 | 1926, 485 | 2 |
| 1 | Desenvolvimento | Desenvolvimento | 79 | 2808, 2907 | 2 |
| 2 | Desenvolvimento pronto | Desenvolvimento | 23 | 2163, 1998, 2281, 2394, 2500, 2543, 2587, 1605 | 8 |
| 2 | Desenvolvimento pronto | Desenvolvimento | 24 | 684, 691, 1295, 1508, 1511, 2259, 2360 | 7 |
| 2 | Desenvolvimento pronto | Desenvolvimento | 25 | 2041, 2305 | 2 |
| 2 | Desenvolvimento pronto | Desenvolvimento | 27 | 1836 | 1 |
| 2 | Desenvolvimento pronto | Desenvolvimento | 31 | 1712, 1719, 1762, 1765, 3116, 3136, 1624, 1660 | 8 |
| 3 | Construção com IA | Desenvolvimento | 79 | 3170 | 1 |
| 4 | Construção pronta | Desenvolvimento | 79 | 3171 | 1 |
| 5 | Aguardando revisão | Revisão de código | 27 | 1468, 1935, 1824 | 3 |
| 6 | Revisão de código | Revisão de código | 23 | 2165, 2005, 2285, 2396, 2545, 2589, 1691 | 7 |
| 6 | Revisão de código | Revisão de código | 24 | 686, 1296, 2260, 2361 | 4 |
| 6 | Revisão de código | Revisão de código | 25 | 1489, 1887, 2162, 2442, 2301, 2324, 2344, 2439 | 8 |
| 6 | Revisão de código | Revisão de código | 27 | 1936, 1826 | 2 |
| 6 | Revisão de código | Revisão de código | 79 | 2909, 3172 | 2 |
| 7 | Revisão pronta | Revisão de código | 23 | 2166, 2006, 2286, 2397, 2546, 2590, 1692 | 7 |
| 7 | Revisão pronta | Revisão de código | 24 | 689, 1297, 2261, 2362 | 4 |
| 7 | Revisão pronta | Revisão de código | 25 | 1490, 2038, 2443, 2302 | 4 |
| 7 | Revisão pronta | Revisão de código | 27 | 1827 | 1 |
| 7 | Revisão pronta | Revisão de código | 79 | 3173 | 1 |
| 8 | Aguardando teste | Teste interno | 27 | 1946, 1937 | 2 |
| 9 | Teste interno | Teste interno | 23 | 1987, 2280, 2455 | 3 |
| 9 | Teste interno | Teste interno | 24 | 1298, 1973, 2262, 2363 | 4 |
| 9 | Teste interno | Teste interno | 25 | 1563, 2248, 2325, 2345 | 4 |
| 9 | Teste interno | Teste interno | 27 | 1795, 1828 | 2 |
| 9 | Teste interno | Teste interno | 79 | 2911 | 1 |
| 10 | Teste pronto | Teste interno | 25 | 1564 | 1 |
| 11 | Teste da equipe da Unifique | Teste interno | 24 | 1512 | 1 |
| 12 | Aguardando deploy em homologação | Homologação do negócio | 24 | 1592 | 1 |
| 13 | Deploy em homologação | Homologação do negócio | 23 | 2164, 2000, 2282, 2398, 2547, 2591, 1775 | 7 |
| 14 | Deploy em homologação pronto | Homologação do negócio | 23 | 1989, 2001, 2283, 2399, 2548, 2592, 1776 | 7 |
| 15 | Homologação do negócio | Homologação do negócio | 23 | 1745, 1988, 2002, 2284, 2400, 2506, 2549, 2593, 2016, 2456 | 10 |
| 15 | Homologação do negócio | Homologação do negócio | 24 | 1514, 1974, 1416 | 3 |
| 15 | Homologação do negócio | Homologação do negócio | 27 | 2313 | 1 |
| 15 | Homologação do negócio | Homologação do negócio | 35 | 1919 | 1 |
| 15 | Homologação do negócio | Homologação do negócio | 79 | 2809, 3174 | 2 |
| 16 | Homologação pronta | Homologação do negócio | 23 | 2003, 2401, 2550, 2594 | 4 |
| 17 | Aguardando GMUD | Produção | 23 | 2008, 2404, 2553, 2597, 1912 | 5 |
| 18 | Preparação da mudança (RDM e GMUD) | Produção | 23 | 2167, 1991, 2007, 2287, 2288, 2403, 2552, 2596, 1911 | 9 |
| 18 | Preparação da mudança (RDM e GMUD) | Produção | 24 | 2168, 1418, 1513 | 3 |
| 18 | Preparação da mudança (RDM e GMUD) | Produção | 25 | 2531 | 1 |
| 18 | Preparação da mudança (RDM e GMUD) | Produção | 79 | 2917 | 1 |
| 19 | Pré-release e beta | Produção | 24 | 696, 1304, 2610, 2240, 2265, 2365 | 6 |
| 19 | Pré-release e beta | Produção | 25 | 2314, 2326, 2346 | 3 |
| 19 | Pré-release e beta | Produção | 31 | 1721 | 1 |
| 19 | Pré-release e beta | Produção | 79 | 2915, 2916 | 2 |
| 20 | Aguardando publicação | Produção | 24 | 2444 | 1 |
| 20 | Aguardando publicação | Produção | 25 | 2532 | 1 |
| 20 | Aguardando publicação | Produção | 27 | 1837, 1861 | 2 |
| 20 | Aguardando publicação | Produção | 31 | 1766 | 1 |
| 21 | Publicação | Produção | 23 | 2457 | 1 |
| 21 | Publicação | Produção | 25 | 2210, 2027 | 2 |
| 22 | Em produção | Produção | 23 | 1677, 1732, 1746, 1983, 1995, 2100, 2193, 2289, 2405, 2415, 2511, 2519, 2554, 2598, 396, 401 | 16 |
| 22 | Em produção | Produção | 24 | 680, 978, 1305, 1407, 1515, 1781, 1967, 2052, 2266, 2333, 2368, 2433, 2635, 406, 411 | 15 |
| 22 | Em produção | Produção | 25 | 1069, 2534, 1526, 1560, 1866, 2045, 2114, 2237, 2244, 2309, 2327, 2347, 2440, 2464, 2527 | 15 |
| 22 | Em produção | Produção | 27 | 1473, 1798, 1831, 1846, 2188 | 5 |
| 22 | Em produção | Produção | 31 | 1644, 1722, 1767, 2311, 3117, 3140, 461, 466 | 8 |
| 22 | Em produção | Produção | 35 | 1927, 1932, 486 | 3 |
| 22 | Em produção | Produção | 79 | 2810, 2918, 3154 | 3 |

Contagem por etapa (soma 304): Desenvolvimento 75, Desenvolvimento pronto 26, Construção com IA 1, Construção pronta 1, Aguardando revisão 3, Revisão de código 23, Revisão pronta 17, Aguardando teste 2, Teste interno 14, Teste pronto 1, Teste da equipe da Unifique 1, Aguardando deploy em homologação 1, Deploy em homologação 7, Deploy em homologação pronto 7, Homologação do negócio 17, Homologação pronta 4, Aguardando GMUD 5, Preparação da mudança 14, Pré-release e beta 12, Aguardando publicação 5, Publicação 3, Em produção 65.

As 39 linhas confirmadas pelo L0 na versão anterior desta seção (1744, 2549, 1912, 410, 690, 1297, 2261, 2362, 1298, 1512, 696, 1304, 411, 2236, 1563, 1835, 1845, 1934, 1836, 1935, 1936, 1937, 1795, 1828, 2313, 1837, 1473, 1798, 1623, 485, 1919, 486, 2808, 3170, 3171, 3172, 3173, 3174, 3154) estão todas no mapa, com a mesma etapa e o mesmo quadro: a lista completa não contradiz nenhuma.

Leitura para o review (aplicação mecânica, sem pergunta): 2038 "Pronto" (quadro 25, fluxo 223) tem fase Revisão de código e vem logo depois de "Em andamento" (2036) na raia 2035; a coluna de ordem 6, entre as duas, não está na tabela de fases. Pela regra (fase gravada manda) ela é "Revisão pronta". O mesmo vale para 689 "Pronto" (quadro 24, fluxo 105), depois de "Code Review" 686.

**Oráculos novos do L2a** (somam aos da §3): (a) toda etapa de `ETAPAS_DETECCAO` tem pelo menos um `coluna_id` na seção `etapa_deteccao_coluna` (é a regra de corte, executável); (b) a seção tem exatamente os 304 ids da tabela acima, cada um com a etapa da tabela; (c) nenhum dos 43 ids da 7.3 está no mapa enquanto o dono não responder.

### 7.3 Colunas que não cabem na regra: perguntas ao dono

Não encaixadas. Cada uma vai ao dono em texto simples; até a resposta, o bug conta na fase e fica sem etapa.

1. **Coluna 2908, "Aguardando CR", quadro 79 (fluxo 311).** Na tabela de fases ela é de Desenvolvimento, mas o nome diz "esperando a revisão", que no desenho é a etapa "Aguardando revisão", da fase Revisão de código. No 105 ela tinha outro nome (entrou no grupo de Desenvolvimento). Pergunta: o card nessa coluna conta como (a) "Desenvolvimento pronto", espera depois do desenvolvimento, sem mudar a fase; ou (b) "Aguardando revisão", o que muda a fase dessa coluna para Revisão de código (nova versão de critério também nas fases do O15)? Minha recomendação é (a): nenhuma coluna troca de fase e é a mesma espera vista do outro lado.
2. **Coluna 2910, "Aguardando QA", quadro 79 (fluxo 311).** Na tabela de fases é de Revisão de código, mas o nome diz "esperando o teste", que no desenho é a etapa "Aguardando teste", da fase Teste interno. Pergunta: conta como (a) "Revisão pronta", sem mudar a fase; ou (b) "Aguardando teste", mudando a fase dessa coluna para Teste interno (nova versão de critério nas fases)? Recomendo (a), pelo mesmo motivo.
3. **"Ready to Archive" (38 colunas, todos os 7 quadros, fase Produção).** É a coluna em que o card entregue espera ser arquivado. Pergunta: conta como (a) "Em produção"; ou (b) fica sem etapa (o bug conta em Produção e aparece em "N bugs com fase não têm etapa")? Para bug aberto depois da entrega não muda nada: a regra 2.2 já põe em "Em produção" quem está fora de uma etapa de Produção. Recomendo (a). Os 38 `coluna_id` (k623b-c): quadro 23: 1678, 1747, 1984, 1996, 2194, 2290, 2406, 2416, 2512, 397, 402; quadro 24: 1306, 1408, 1782, 2053, 2434, 412; quadro 25: 1070, 1499, 1527, 2046, 2115, 2238, 2491, 2528; quadro 27: 1474, 1799, 1847; quadro 31: 1645, 1705, 1756, 1773, 462, 467; quadro 35: 1928, 1933, 487; quadro 79: 2920.
4. **Coluna 2267, "Reavaliar", quadro 24 (fluxo 243, seção entregue, fase Produção, 1 entrada no 105).** O nome sugere que o card voltou para ser reavaliado, não que está em produção. Pergunta: conta como (a) "Em produção"; ou (b) fica sem etapa? Recomendo (b): o nome não diz que o card está em produção, e com 1 entrada o efeito é nenhum.
5. **Coluna 2913, "Bloqueado", quadro 79 (fluxo 311, seção entregue, papel entrega, fase Produção).** Nova nesta lista (o nome não está na tabela da 7.2). Fica na raia de entrega 2912, ao lado de "Aguardando RDM", "RDM", "Pre Release Kerdos", "Em validação (BETA)" e "Concluído". Pergunta: o card nessa coluna conta como (a) sem etapa (o bug conta em Produção e entra em "N bugs com fase não têm etapa"); ou (b) "Em produção"? Recomendo (a): "bloqueado" diz que o card parou, não em que etapa estava; para bug aberto depois da entrega não muda nada, a regra 2.2 já põe em "Em produção".
6. **Coluna 2914, "Aguardando RDM", quadro 79 (fluxo 311, seção entregue, papel entrega, fase Produção).** Nova nesta lista: o nome não está na tabela da 7.2 (lá só há "Aguardando GMUD"). Pergunta: conta como (a) "Aguardando GMUD", espera antes da papelada da mudança, mesma fase; (b) "Preparação da mudança (RDM e GMUD)", atividade; ou (c) sem etapa? Recomendo (a): é uma espera (decisão 2.3) e vem antes da coluna "RDM" (2917) na mesma raia, que já é Preparação da mudança; nenhuma etapa nova e nenhuma fase muda.

Total fora do mapa: 43 `coluna_id` (38 + 1 + 2908, 2910, 2913, 2914). As perguntas 1 a 4 já foram ao dono; só a 5 e a 6 são novas. Nenhuma outra coluna da k623b-c ficou fora da tabela da 7.2.

**Fora da etapa, para registro (não é pergunta desta etapa):** a coluna 3219, "Em Análise Técnica", quadro 79, papel trabalho, tem 1 bug e não está na tabela de fases (coluna nova, `fase_sem_mapa`); a 1874 aparece sem linha vigente em `ref_coluna` (3 bugs). Mapear coluna nova é mudança da tabela de fases, outra versão de critério, fora da K-623b.

### 7.4 Data do critério para o L2b

A data é um fato a observar, não a escolher: **o dia da primeira `bm:projetar` na homolog com a lista `etapa_deteccao_coluna` carregada pelo `bm:ref-sync`**, confirmada pelo dono (como a do 105). Até lá vale a provisória que o L1 já gravou, `criterio-2026-11-27-o15-etapa-coluna` com `data: '2026-11-27'` (`packages/metricas/src/core/criterios.ts`). O L2b não escolhe outra: grava em `businessmap-dominio.json` a `versao_criterio` com a mesma data do `criterios.ts` (as duas sempre iguais) e, se a primeira projeção cair em outro dia, a correção é uma troca de id e data nos dois arquivos, antes da release `homolog` para `main`. O arquivo da k623b-c chegou (mapa completo na 7.2); o L2a pode gravar os 304 ids já, com os 43 da 7.3 fora (oráculo c), e acrescenta os que o dono mandar encaixar como linha nova, sem versão de critério à parte se ainda não houve projeção na homolog. A primeira projeção não será em 27/11; espere a troca.

## Segurança, observabilidade, testabilidade

- Gatilhos de segurança: **banco** (migração aditiva em `dim_card` e `dim_card_versao`). A coluna nova não é de pessoa; o `dspd_api` passa a lê-la pelo GRANT que já cobre `dim_card` fora de `COLUNAS_PESSOA` (`server/src/plataforma/db/grants.ts`), e `dim_card_versao` segue só com as colunas de `COLUNAS_API_VERSAO`. O `security-engineer` dá parecer no L2b. A consulta do L0 é só leitura e sem pessoa.
- A projeção registra as notas novas (`etapa_sem_mapa`, `etapa_pai_entregue_fora_de_producao`) em `ctl_coleta_contagem`, só contagem, como as da fase.
- A regra da etapa é função pura (sem banco, relógio nem pessoa), testável sem PostgreSQL; a contagem fica na biblioteca.
