# Pedido 113, K-623 (b): etapa onde o defeito é achado, pela coluna do BusinessMap

Pedido 113, etapa E18.449 (`software-architect`); **desenho final na E18.473**, com as três decisões do dono de 2026-11-27 09:27 a 09:29 (P-K623b-1 a 3, §6) e os lotes de código. Só desenho, sem código e sem commit. Código lido na worktree do back `/home/rodrigoisensee/MetricasDSPD-wt/k738` (develop); caminhos `server/...`, `packages/...`, `web/...` e `docs/...` abaixo são relativos a ela. Origem: ordem do dono de 2026-11-24 20:08 (cartão K-623) e **decisão do dono K-623b (2026-11-26 22:01)**: a etapa do defeito é a coluna do BusinessMap em que o card estava quando o bug foi aberto, usando todas as etapas que os quadros separarem, com versão de critério datada e marca (T2.6). Este documento não pergunta a regra de novo; as perguntas da §6 só tratam do que a decisão não diz. A parte (a) do K-623 (O18 com e sem bug) fica fora.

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

**Etapa sem coluna não entra.** O enum final é o desta tabela menos toda etapa de espera que, na consulta k623b-c, não tiver nenhum `coluna_id` nos 7 quadros (a coluna "Quadros" com "a medir" é a lista a conferir). Nenhuma etapa é criada para o futuro: coluna nova de espera depois é mudança de contrato (§3).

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

## Segurança, observabilidade, testabilidade

- Gatilhos de segurança: **banco** (migração aditiva em `dim_card` e `dim_card_versao`). A coluna nova não é de pessoa; o `dspd_api` passa a lê-la pelo GRANT que já cobre `dim_card` fora de `COLUNAS_PESSOA` (`server/src/plataforma/db/grants.ts`), e `dim_card_versao` segue só com as colunas de `COLUNAS_API_VERSAO`. O `security-engineer` dá parecer no L2b. A consulta do L0 é só leitura e sem pessoa.
- A projeção registra as notas novas (`etapa_sem_mapa`, `etapa_pai_entregue_fora_de_producao`) em `ctl_coleta_contagem`, só contagem, como as da fase.
- A regra da etapa é função pura (sem banco, relógio nem pessoa), testável sem PostgreSQL; a contagem fica na biblioteca.
