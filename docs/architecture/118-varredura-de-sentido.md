# Pedido 118: varredura de sentido. Inventário dos agrupamentos e roteiro só de leitura da API da homolog

Pedido 118, etapa E1.1 (`software-architect`). Só documento, sem código e sem commit. Cobre E1 (inventário), E2 (roteiro da API), E3 (suspeitos pela leitura do código) e E4 (só leitura).

Origem: ordem do dono de 2026-11-26 13:41 (bloco Decisões do pedido 118), depois do K-668 (AP-PROJETO com 2.129 "projetos" e Outros com 79% das horas). A bateria 115 conferiu a conta, mas não o significado. Este documento confere o significado: de onde vem cada grupo e se o dado real cabe nele.

Código lido (outros repositórios, só leitura):
- back: `/home/rodrigoisensee/MetricasDSPD-wt/qa-115-back`, develop `e2216dd4` (`server/src`, `packages/contratos/src`, `packages/metricas/src`);
- front: `/home/rodrigoisensee/MetricasDSPD-wt/front-115-k661`, develop `a8f62b82` (`web/src`).

Os caminhos `server/...`, `packages/...` e `web/...` abaixo são relativos a esses repositórios.

Afrouxa regra: não. Mecanismo novo: nenhum. Regras invioláveis valem em tudo: nenhuma visão por pessoa (o roteiro nunca grava nome nem `pessoaRef`), e BusinessMap e Acelerato nunca se misturam (cada URL lê uma fonte só; a Visão geral junta as duas só dentro da biblioteca, cada indicador da sua fonte).

## 0. Como ler

Coluna **Escrito em**:
- **D**: decisão do dono citada no código (pedido, rótulo e data como o código escreve). Não reli o texto literal de cada decisão: a citação é a do comentário do código, e a QA confere a fonte na etapa E3 só quando o dado parecer implausível.
- **B**: briefing (`docs/briefing-execucao-metricas.md`), citado pelo número da seção no código.
- **A**: ADR (número).
- **P052**: tabela de decisões do plano `docs/architecture/features/052-integracao-businessmap.md` (H-1 a H-26, respondidas pelo dono em 2026-10-30).
- **S**: suposição do código. Não achei registro, ou o próprio código escreve "suposição".

Coluna **Estado**: `real` = a métrica está em `METRICAS_ORIGEM_REAL` (`packages/contratos/src/origem.ts`) e calcula sobre a base real. `sem dado` = a API responde 200 com `{estado: 'sem-dado-real', motivo}` e não calcula nada. O roteiro confere essas também, porque a resposta tem de ser mesmo "sem dado".

## 1. Dimensões de base (definições compartilhadas)

Cada cartão agrupa por uma destas dimensões. Defino uma vez aqui, e o inventário (seção 2) aponta para cá.

### 1.1 BusinessMap (projeção `dspd_bm.dim_card`, `server/src/modulos/businessmap/normalizador.ts`, `projetarCard`)

| Dimensão | Definição no código hoje | Escrito em |
|---|---|---|
| **Granularidade** (story, frente, projeto) | Pelo nível do workflow do card (`ref_workflow.nivel`) no instante do evento medido (entrega; sem entrega, a última transição; sem transição, a criação). `type=0` = story; `type=1` de quadro de coordenador = frente; **quadro 35 = projeto**. Card de tipo que não é item (Sprint), de workflow `fora` (H-7) ou story sem time fica com granularidade **nula**: sai de **todas** as métricas, sem contagem pública | P052 H-1, H-2, H-7, U-2 |
| **Tipo** (9 rótulos de `TIPOS_CARD`) | `ref_tipo_card.categoria` pelo `type_id` → `TIPO_DA_CATEGORIA`. Mapa H-17: Bug, Bug de Equipe, Bug Interno = Bug interno; Bug de Produção, Incidente de Produção = Defeito em produção; Chamado = Requisição; Débito técnico = Dívida técnica; Kaizen, Processos, Otimização processo = Melhoria; **"os demais" = Trabalho de produto**. Sem categoria fica fora do contexto, contado em log (ADR 0024). "Incidente" e "Iniciativa" nunca saem do mapa | P052 H-17; A 0024 |
| **Projeto** (biblioteca) | `projetoId` = o primeiro ancestral (o próprio card e até 3 níveis acima, por `card_pai`) com granularidade `projeto` (= card do quadro 35); sem ele, `null` ("Sem projeto") (`packages/metricas/src/businessmap/indice.ts`, `raiz`) | P052 H-1 e vínculo pai e filho (14:35) |
| **Projeto** (T9 e E5) | Só a frente cujo `card_pai` é **diretamente** o card de projeto (`t9.ts`, `e5.ts`) | D-T9 "A" (105) |
| **Projeto** (aba Apontamento) | `fato_apontamento.iniciativa_card_id` = `dim_card_raiz.raiz_card_id`: o primeiro card de granularidade projeto **ou, sem ele, o card mais alto alcançado pela cadeia de pais** (`server/src/modulos/businessmap/apontamento/hierarquia.ts`, `gravacao.ts`). Sem raiz de iniciativa, só liga o bit `sem-iniciativa`, e a linha **continua com o próprio card raiz como "projeto"**. `ID_SEM_PROJETO` só quando o card (e o pai) não está em `dim_card` | Plano 059 §3.5, C-5 e C-9; a queda para "o mais alto" é **S** (ver SUS-1) |
| **Frente** | `frenteId` = primeiro ancestral de granularidade frente (`indice.ts`) | P052 H-1 |
| **Equipe** (time) | Time do **workflow** do card no instante do evento: `ref_time_workflow` (situação `time`) → `ref_time.nome`. Frente e projeto não têm time (nulo). O filtro usa o slug do nome | P052 H-1, H-6, H-21, U-2 |
| **Setor** | `ref_dominio campo = 'setor_quadro'`: `quadro_id` → nome do setor (lista fechada de 6 quadros, `server/src/modulos/referencia/setor.ts`). **Quadro 35 fora** até a P-097-10. Card de quadro sem setor = "Sem setor" | D P-097-9, P-110-50 (K-342); P-097-10 pendente |
| **Sistema** | Coluna de lista `dim_card.sistema`, preenchida só se o `field_id` estiver no mapa `campo_customizado`. O domínio versionado (`docs/architecture/fontes/businessmap-dominio.json`) mapeia **só os campos 48, 49 e 51**: **sistema nunca é preenchido** na base real | **S** (ver SUS-2) |
| **Área solicitante**, **objetivo estratégico**, **fornecedor** | Mesmo mecanismo do sistema: nenhum campo mapeado, sempre nulos na base real | WS1 pendente (B, H-13) |
| **Prioridade BM** (Crítica, Alta, Média, Baixa) | `priority` nativo do card → mapa `prioridade_severidade` (1 Critical, 2 High, 3 Average, 4 Low), gravado na coluna **`severidade`** e lido como `prioridade` (`server/src/modulos/metricas/mapa.ts`, `cardDe`). Nulo = "sem prioridade", contado à parte, nunca Média | D E7.100 (105, 2026-11-16), C8a, Q-099-33 |
| **Severidade** (O16) | A **mesma coluna** da prioridade BM, com o rótulo "severidade"; nulo = "Sem severidade" | D C8a (099) |
| **Classe de serviço** | Etiquetas do card (`classes_tag`), 4 classes; 0 ou 2+ = nula. Nenhuma métrica real separa por ela desde o E7.100 | D E7.3 (105) |
| **Tamanho** (O8) | `size` nativo → régua por time (`tamanho_regua`); sem régua = nulo | D E7.102 (105) |
| **Origem da demanda** (O14) | Campo 49 (dropdown, 6 opções, "Demanda nova" inclusive); vazio = `semCampo` | D E2.398 (110) |
| **Responsabilidade do atraso** (O12) | Campo 51 (Interno, Solicitante, Terceiro); conta desde 16/11/2026 | D E7.214 (105) |
| **Causa raiz do bug** (O27) | Campo 48 (12 opções) | D E7.86, D1 a D4 (105) |
| **Fase de detecção** (O15) | Coluna do **card pai** do bug na criação do bug → mapa `fase_deteccao_coluna` (5 fases do briefing 4.4) | D E7.5 (105), B 4.4 |
| **Entrega do bug** (O18) | `origem_bug`: vínculo `parent`, ou `relative` só sem pai, com card item que não é bug; várias = menor id | D O18 = c, 36b (2026-11-24) |
| **Motivo de bloqueio** | `reason_id` → 11 motivos habilitados; sem mapa = "não classificado" | D decisão B (2026-11-16) |
| **Coluna, papel e tipo de coluna** (etapa) | `ref_coluna` vigente no dia (papel backlog, compromisso, trabalho, homologação, entrega; tipo fila ou execução pelo `flow_type`, com exceções) | P052 H-8 a H-12, H-23, H-26 |
| **Ativo** | Nem excluído (salvo entregue antes), nem subtarefa, nem descartado. Arquivado sem desfecho segue na base | B 4.2; D O25(b) = B |

### 1.2 Acelerato (projeção `dspd_ac.dim_chamado`, `server/src/modulos/acelerato/normalizador.ts`)

| Dimensão | Definição no código hoje | Escrito em |
|---|---|---|
| **Recorte** | Organizações 3 e 13, 20 equipes, tipos do recorte (`ref_dominio`: `organizacao_recorte`, `tipo_recorte`, `equipe`) | D P-098-1, P-098-6 (2026-11) |
| **Equipe** | Texto `equipe` do chamado; só filtro, nunca série | B 7.1 (sem comparação entre times) |
| **Prioridade P1 a P5** | `P<n> - ...` como está; famílias SSSC/DSPD INCIDENTE e REQUISIÇÃO pelo mapa URGENTE = P1 … BAIXA = P5; três "PADRÃO" = P4; o resto fica nulo | D D-12 (2026-11-01), P-098-V1 = A (2026-11-19) |
| **Escala** (S1) | `escala_p`: verdadeiro só para `P<n> - ...`; o S1 mede só essa escala | D S1 "B" (E7.238, 105) |
| **Natureza** | Prefixo da categoria (`naturezaDaCategoria`) | D (099) |
| **Sistema** (S12, O17) | **A categoria inteira** (`categoria_sistema` = `p.categoria`), sem cortar o prefixo de natureza; vazia = `semSistema` | D B' da Q-099-7 (099), K-460 |
| **Nível de resolução** (S4) | **O nível mais alto de atendimento** por onde o chamado passou (tempo ou passagem maior que zero). "Fornecedor" nunca é derivado | **S** escrita no código: "SUPOSIÇÃO a confirmar com o dono" (ver SUS-5) |
| **Motivos** de escalação e de encerramento (S5, S6) | Campo da etapa → domínio fechado; preenchido sem par = "Outro"; vazio = "Não informado". Só nos 5 fluxos do PROC | D D2, P1 a P3 (105) |
| **Motivo de pendência** (S9) | Esperas decididas (Solicitante, Suporte Terceiros, Fornecedor, Janela de Mudança); Pendente = não classificado | D D5a (099) |
| **Fluxo** | O único `descricao_workflow` das etapas; mais de um = nulo | D D1 (099) |
| **Com agente** | Os chamados sem agente saem do S2 e da tendência de SLA | D D-9 (plano 056) |

### 1.3 Aba Apontamento (`server/src/modulos/apontamento/servico.ts`, `repositorio.ts`)

Linha = um lançamento de horas do BusinessMap. As dimensões do card vêm do **card ou do pai** (`COALESCE(c.x, p.x)`):
- **projeto**: ver 1.1, "Projeto (aba Apontamento)";
- **tipo**: categoria do card; sem categoria, "Sem tipo no BusinessMap", que entra nas somas e não é opção de filtro;
- **equipe**: `dim_card.equipe`; nulo = "Sem time" (frente, projeto e card fora do escopo caem aqui);
- **setor**: quadro do card → setor; fora do dicionário = "Sem setor" (quadro 35 inteiro);
- **subgrupo**: classificação do comentário pelo dicionário `ref_apontamento_subgrupo`; residuais "Execução técnica" e "Sem comentário";
- **subtarefa**: em subtarefa ou direto no card.

Pessoa: só `pessoaRef`. Quem não é do time (sem card do escopo nos últimos 12 meses) entra somado em "Outra área" (D 2026-11-02). Equipe e setor só fazem recorte, nunca agrupam (contrato `consultaApontamentoSchema`).

## 2. Inventário por cartão

**Seleção padrão** (BusinessMap): `selecionar(ctx, f, granularidade, opções)` (`packages/metricas/src/businessmap/comum.ts`), que aplica os filtros equipe, setor e sistema, e o filtro tipo só em story. "semTipo" quer dizer que o filtro de tipo não atua; "semEquipe/semSetor", que o filtro de equipe ou de setor não atua. **Demanda** = story que não é Bug interno (`ehDemanda`, B 4.2).

### 2.1 Operacional (FL1)

| Cartão | Estado | População | Agrupamentos e dimensões | Escrito em |
|---|---|---|---|---|
| O1 WIP e limite | real | story, inativos incluídos, sem subtarefa nem excluído | `porTipoColuna` (fila, execução); `porColuna` só com 1 equipe. Limite = soma dos `limite_wip` das colunas de trabalho e homologação dos times do recorte; **só existe se todos os times do recorte tiverem limite** (sem isso, 0 = sem aderência). O limite "2 por pessoa" depende de `pessoas_por_time`, que o servidor **não lê** nesta develop | P052 H-12; D 12a, 20a (113) |
| O2 Idade do WIP | real | story ativa em WIP | `tipos[]` (tipo); `etapas` = colunas (1 equipe) ou Fila/Execução; `bloqueioMotivo` | B 4.2; H-8 |
| BLOQUEADOS | real | story com bloqueio aberto | item: `tipo`, `etapa`, `motivo` (1.1) | D decisão B |
| O3 Tempo de ciclo | real | demanda entregue na janela | `classes[]` por tipo; faixas de dias | B 4.2, regra 7 |
| O4 Vazão | real | demanda entregue | semana × `porTipo` | B |
| O7 Entrada × saída | real | story, inativos incluídos | `porTipo` × mês | B |
| O9 Três relógios | real | demanda entregue | `classes[]` por tipo; relógios cliente (criação), equipe (saída do backlog), ciclo | D E18.51 (113) |
| O10 Backlog | real | story não iniciada, inativos incluídos, sem subtarefa | histograma empilhado por tipo; **visão do time** = tudo; **visão do cliente** = `area_solicitante` fora de `areas_internas` | B P5; SUS-2 |
| O12 Acordos e vencidos | real | story que passou pelo compromisso, com prazo nativo (semTipo) | mês; `porResponsabilidade` (campo 51) | D Q-099-23 = AAA, E7.214 |
| O15 Onde os bugs são encontrados | real | Bug interno e Defeito em produção com fase (semTipo) | `fases[]` (5) e grupo (contido, negócio, produção); `bugsSemFase` | D E7.5 |
| O18 Entregas com e sem bug | real | demanda entregue e bugs ligados (semTipo) | mês; `bugsSemEntrega`, `bugsForaDaJanela`, `bugsEntregaNaoConcluida`, `bugsEntregaForaDoRecorte` | D O18 = c, 36b |
| O5 Eficiência | real | demanda entregue | `tipos[]` | B |
| O6 Previsibilidade | real | demanda entregue | `classes[]` por prioridade BM; `semPrioridade` | D E7.100 |
| O8 Tamanho | real | demanda entregue | `tipos[]` × `porTamanho` (régua) | D E7.102, Q-099-4 |
| O11 Composição do backlog | real | story ativa | mês × `porTipo` × (definição = papel backlog; prontos = papel compromisso) | D (regras-metricas.md) |
| O13 Vazão de defeitos | real | story entregue (semTipo) | mês; Defeito em produção ÷ vazão | B |
| O14 Origem da demanda | real | demanda (semTipo) | `porOrigem.itens[]` (6 opções do campo 49) × `porTipo`; `semCampo` | D E2.398 |
| O16 Estoque de bugs | real | bugs (semTipo) | mês; `abertosPorSeveridade` (= prioridade BM) | D C8a; SUS-6 |
| O19 Bloqueios por causa | real | bloqueios encerrados de story | `motivos[]` (11 e "não classificado") | D decisão B |
| O20 Fluxo cumulativo | real | story, inativos incluídos | faixa = coluna (1 equipe) ou papel | D O20-destaque = A |
| O21 Fluxo reverso | real | demanda entregue | matriz origem → destino (coluna ou papel); `comparacoes` por tipo | D 34a (24/11) |
| O22 Primeiro toque | real (com portão de carga) | demanda | `porTipo[]` | D B8, P2 = A (105) |
| O24 Ordem de chegada | real | story, fila da prioridade **Média** por equipe × tipo | mês; `custo.porTipo`; `semPrioridade` | D E7.100, P-1, D-6' = A |
| O25 Descarte | real | story, inativos incluídos | mês; `porMotivo` = null | D R-2' = A, CA-44 |
| O26 Passagens de mão | sem dado | — | (por tipo, quando houver dado) | D E7.55 (até 01/02/2027) |
| O27 Causa raiz dos bugs | sem dado | — | por tipo × 12 causas (campo 48) | D E7.218 |
| EI_FL1 | real | demanda entregue | `segmentos[]` por tipo | D P-EI (105) |
| TENDENCIA_FLUXO (Resumo) | real | demanda | mês × `p85PorTipo` | A 0019 |

### 2.2 Tático (FL2)

| Cartão | Estado | População | Agrupamentos e dimensões | Escrito em |
|---|---|---|---|---|
| T1 Lead time | real | demanda entregue | `classes[]` por prioridade BM; blocos fila, espera, execução, homologação; `semPrioridade` | D E7.100, P-3 |
| T2 Aderência ao SLE | real | demanda entregue | prioridade BM; `estouros.porEtapa` | D E7.100, D-T2 |
| T3 Alocação | real | demanda entregue (semTipo) | 4 fatias **pelo tipo**: Produto = Trabalho de produto e Iniciativa; Habilitador; **Correção em produção = Defeito em produção, Incidente e Requisição**; Saúde = Dívida técnica e Melhoria | D T3 = A (E7.496) só para "Correção = Defeito em produção"; **Requisição e Incidente: S** (SUS-4) |
| T4 Demanda × capacidade | real | demanda | prioridade BM × semana | D E7.100 |
| T5 Demanda de falha | sem dado | — | `porSistema`, `porArea` | depende de sistema e área (SUS-2) |
| T7 Fluxo de frentes | real | frente (semTipo; **filtros de equipe e setor atuam**) | `porProjeto` (projeto da biblioteca, até 4 níveis; "Sem projeto") | D-T7 (110); SUS-8 |
| T9 Avanço e escopo | real | projeto com frentes filhas diretas | por projeto; `projetosSemInicio` | D-T9 "A" |
| T6 Previsão | real | demanda (semTipo) | prioridade BM | D E7.100 |
| T8 Sprint | real | story (semTipo) com vínculo a Sprint | por sprint; `foraDaConta` | D-T8 "A" |
| T15 Tamanho das sprints | real | sprints do recorte | — (estatística única) | D E7.504 |
| T10 Tempo de terceiros | real | bloqueios encerrados de story com motivo de fornecedor | linha total; `fornecedores` vazia | D E7.77 opção A |
| T11 Sazonalidade | real | demanda criada (arquivados entram) | ano × mês | D-T11 "A" |
| T12 Qualidade da entrada | sem dado | — | `porArea` | P-075-12 "B" |
| T13 Dependências | sem dado | — | `porGranularidade` | (lê `fato_vinculo`, mas está fora do mapa real) |
| T14 Participação do time | sem dado | — | por projeto × outros times | R-1 = B |
| EI_FL2 | real | frente | segmento único (sem tipo) | D-T7 |

### 2.3 Estratégico (FL3)

| Cartão | Estado | População | Agrupamentos e dimensões | Escrito em |
|---|---|---|---|---|
| E1 Lead time de projetos | real | projeto (filtros de equipe, setor e tipo não atuam) | segmento único "todos" | D Q-5 (110) |
| E2 Objetivo estratégico | sem dado | — | objetivo (campo nunca preenchido) | SUS-2 |
| E3 Entrega × resultado | sem dado | — | ficha | — |
| E4 Iniciadas × concluídas | real | projeto (sem equipe, setor nem tipo) | trimestre; natureza Evoluir (Produto e Habilitador das filhas) × Manter (o resto, **inclusive Requisição**); `iniciadosSemEntregaConcluida` | D Q-13, Q-13b (111); herda SUS-4 |
| E5 Previsão de término | real | frente (sem equipe, setor nem tipo) | por projeto (filhas diretas) | D K-376 (110) |
| E6 Datas do portfólio | sem dado | — | por projeto | — |
| E7 Entregas por sistema | sem dado | — | por sistema | SUS-2 |
| E8 Concentração de conhecimento | sem dado | — | faixas | — |
| E9 Projetos aguardando início | real | projeto sem início nem entrega | faixas de idade | D Q-5, R-6 |
| EI_FL3 | real | projeto | segmento "todos" | D Q-5 |

### 2.4 Sustentação (Acelerato; nunca soma com o BusinessMap)

| Cartão | Estado | População | Agrupamentos e dimensões | Escrito em |
|---|---|---|---|---|
| S1 Primeiro atendimento e restauração | real (portões: alvos e escala) | fechados na janela, escala P | prioridade × (PA, R); `foraDaMatriz` (outras escalas, sem prazo) | D S1 "B", D4 |
| S2 Aderência ao SLA | real | fechados com agente | prioridade × (PA, R) | D D-9 |
| S3 Volume | real | abertos | mês × prioridade; P1+P2 | D (056) |
| S4 Onde foi resolvido | real | fechados | prioridade × **nível** (N1, N2, N3, Fornecedor) | **S** (SUS-5) |
| S5 Escalação | real (fluxos PROC) | escalados | 5 motivos e "Outro"; `naoInformado`; `foraDoFluxo` | D D2 |
| S6 Encerramento | real (fluxos PROC) | fechados | 5 motivos e "Outro"; `naoInformado`; `foraDoFluxo` | D D2 |
| S7 Reclassificação | real (fluxos PROC) | — | mês; ajuste de prioridade; reclassificação de tipo | D D2 |
| S8 Reabertura | real | incidentes encerrados | mês; `cobertura`, `semResposta` | D D-10 (066) |
| S9 Pendência | real | — | `porMotivo` | D D5a |
| S10 Fila de atribuição | real | — | prioridade | D (056) |
| S11 Avaliação de Problema | real (fluxos PROC) | escopo P1, P2, contorno | `porGrupo`; `semFluxo` | D D6a, 18b |
| S12 Volume por sistema | real | abertos | mês × sistema (categoria); `semSistema`; reincidência por sistema | D D9 (099), K-460 |
| O17 Causa raiz e concentração | real (só a parte por sistema) | incidentes encerrados | `porSistema` (categoria); `semSistema`; `porCausa` = null | D B' Q-099-7, K-372 |
| EI_SUST | real | fechados | segmento por prioridade; `composicao` | D P-EI-1 a 3 |
| TENDENCIA_SUST | real | — | mês × prioridade | A 0019 |
| PV1 | real (fonte pesquisa) | respostas | `porArea` com "Outras áreas" | D 24, 26, 30 |

### 2.5 Apontamento (`GET /api/apontamento`; exceção de visão por pessoa da ADR 0020, que o roteiro **não** lê)

| Bloco | Agrupamento | Definição | Escrito em |
|---|---|---|---|
| `distribuicao.porProjeto` (AP-PROJETO) | projeto da aba (1.3) | raiz mais alta quando não há iniciativa | **S** (SUS-1, K-668) |
| `distribuicao.porTipo` | tipo do card ou do pai | 1.3 | K-272 |
| `distribuicao.porSubgrupo` | subgrupo do comentário | dicionário versionado | D 089 D3 |
| `qualidade.geral.porFlag` | 5 flags, não excludentes | bits de `flags_qualidade` | plano 059 §3.4 |
| `capacidade.mensal` | mês | capacidade por pessoa-dia útil, somada | C-8, Q-A9 |
| `opcoes.equipes`, `opcoes.setores` | só recorte | "Sem time" e "Sem setor" incluídos | 097 L2, K-337 |
| `capacidade.porPessoa`, `qualidade.porPessoa`, `matriz`, `diario`, `opcoes.pessoas` | **pessoa: fora do roteiro** | — | ADR 0020 |

### 2.6 Visão geral

`VISAO_GERAL` (real): um indicador por métrica de origem (O1, O2, O10, O12, T2, T4, T9, S1, S2 por prioridade…), cada um da sua fonte, mais `esperaInvisivel` (FL1 por tipo, FL2 sem segmento, FL3 todos, SUST por prioridade) e `semDadoReal[]` com as partes sem dado. Não tem agrupamento próprio: herda os de cada métrica.

## 3. Roteiro só de leitura da API da homolog (para o assistente)

### 3.1 Regras do roteiro (E4)

1. **Só GET**, por `curl -s` ou pelo navegador. Nada de `.env`, de banco, de `psql` nem de log do servidor.
2. **Base**: `$H` = endereço da homolog **com dado real**, o mesmo que o dono usa no navegador. O ambiente local `docker-compose.homolog.yml` (127.0.0.1:18080) sobe com o seed **mock**: não serve para esta varredura. Prova de que a base é a real: em `GET $H/api/v1/fontes/businessmap/estado` e `.../acelerato/estado`, a última coleta tem data recente, e `GET $H/api/v1/referencia` traz a data de referência de hoje ou de ontem.
3. **Rotas**: métricas em `$H/api/v1/metricas/<ID>`. A aba Apontamento fica em `$H/api/apontamento`, sem `/v1`. Essa rota só responde se o `Host` for um dos nomes oficiais (`APONTAMENTO_HOSTS`); fora deles, devolve 421 sem corpo. Use o mesmo nome do navegador.
4. **Período padrão**: sem parâmetro, o fluxo e a sustentação usam `periodo=12s`, e a percentil usa a janela de 12 semanas. Rode cada URL **sem parâmetro**. Nos cartões mensais ou trimestrais (O7, O11, O12, O13, O16, O18, O24, O25, S3, S7, S8, S12, E4, T11), rode também com `?periodo=12m`. Na aba Apontamento, o padrão são 84 dias.
5. **Cabeçalhos a anotar** em toda resposta: `x-data-referencia`, `x-versao-criterio` e `x-estado-dado` (`sem-dado-real` quando houver).
6. **O que se grava** em `docs/qa/118-<painel>.md`: contagens, somas, percentuais e rótulos de grupo que **não** sejam pessoa (tipo, prioridade, motivo, fase, origem, faixa, coluna, papel, setor, sistema do Acelerato). **Nunca se grava**: `titulo` de card, `nome` de iniciativa, `cardId` em lista longa, nada de `opcoes.pessoas`, `porPessoa`, `matriz`, `diario` ou `pessoaRef`. Rótulo de projeto da aba Apontamento é título de card e pode conter nome de pessoa: grave **só o id do card** e as horas, nunca o rótulo.
7. Processe a resposta em memória e grave só o recorte. O jeito recomendado é `jq` direto do `curl`, sem salvar o corpo cru em disco.

### 3.2 Medida padrão de um agrupamento

Para cada lista de grupos `L`, com medida `m` (contagem, horas ou itens), grave:
- `grupos` = quantos grupos;
- `total` = soma de `m`;
- `top10` = os 10 maiores, com `m` e a fatia `m ÷ total`;
- `outros` = soma de `m` fora dos 10 maiores e a fatia dela. É o que o front mostra como "Outros" quando há 13 grupos ou mais (`web/src/components/charts/agruparMaiores.ts`: até 12, mostra todos; com 13 ou mais, 10 e "Outros");
- `sem` = o campo explícito de "sem" do cartão (`semPrioridade`, `semCampo`, `semSistema`, `naoInformado`, `bugsSemFase`…) e a fatia dele sobre o universo.

Molde `jq` (troque `LISTA`, `M` e `ROTULO`):

```
curl -s "$H/api/v1/metricas/S12" | jq '[.meses[].porSistema[]] | group_by(.sistema) | map({g: .[0].sistema, m: (map(.n)|add)}) | sort_by(-.m) | {grupos: length, total: (map(.m)|add), top10: .[:10], outros: (.[10:] | map(.m) | add // 0)}'
```

### 3.3 Conferência inicial (uma vez)

| URL | Extrair | Conferir |
|---|---|---|
| `$H/api/v1/referencia` | data de referência, última coleta por fonte, versão de critério | base real e recente |
| `$H/api/v1/fontes/businessmap/estado`, `$H/api/v1/fontes/acelerato/estado` | selo, fim da última coleta ok | coleta das duas fontes em dia |
| `$H/api/v1/criterios` | quantidade e as 5 versões mais recentes (id, data, `afeta`) | nenhuma mudança de critério sem marca |
| `$H/api/v1/filtros/businessmap` | quantos `equipes`, `setores`, `tipos`, **`sistemas`** | `sistemas` vazio = SUS-2 confirmado; `setores` = 6 |
| `$H/api/v1/filtros/acelerato` | quantas `equipes`, `prioridades`, `recorte` | 20 equipes; P1 a P5 |

### 3.4 Operacional

| URL (sem parâmetro) | Extrair | Plausibilidade a conferir |
|---|---|---|
| `metricas/O1` | `hoje.total`, `hoje.limite`, `hoje.bloqueados`, `equipesConsideradas`, `porTipoColuna[]` | `limite = 0` sem filtro confirma SUS-7; WIP de todos os times contra limite |
| `metricas/O2` | `tipos[]` (tipo, abertos, acimaP85, acimaP95); `etapas` (quantas); `itensMeta.total` | fatia de "Trabalho de produto" nos abertos (SUS-3) |
| `metricas/BLOQUEADOS` | quantos itens; contagem por `motivo` e por `tipo` (nunca o `titulo`) | fatia de "não classificado" |
| `metricas/O3` | `classes[]`: tipo, n, P50, P85 | soma dos n por tipo; tipo dominante |
| `metricas/O4` | soma de `semanas[].porTipo` por tipo | idem |
| `metricas/O7` (e `?periodo=12m`) | `porTipo[]`: entrou, saiu | idem |
| `metricas/O9` | `classes[]`: tipo, n | — |
| `metricas/O10` | `time.n`, `cliente.n`, `acimaDe180`, faixas empilhadas por tipo | **`cliente.n == time.n`** confirma SUS-2 (área nunca preenchida) |
| `metricas/O12` (e `12m`) | `totais` (acordos, vencidos, `porResponsabilidade`), `motivoResponsabilidade` | quantos vencidos com campo 51 preenchido |
| `metricas/O15` | `fases[]` (contagem ou amostra pequena), `bugsSemFase`, `base.n` | `bugsSemFase ÷ (base.n + bugsSemFase)` |
| `metricas/O18` (e `12m`) | `totais`: entregues, comBug, bugs, bugsSemEntrega, bugsForaDaJanela, bugsEntregaNaoConcluida, bugsEntregaForaDoRecorte | quanto dos bugs fica fora da conta |
| `metricas/O5`, `O8`, `O22` | `tipos[]` ou `porTipo[]`: tipo, n; O8 `porTamanho` e `motivoPorTamanho` | O8: "Sem tamanho" ÷ n |
| `metricas/O6` | `classes[]`: nível, n; `semPrioridade` (n, total) | **`semPrioridade.n ÷ total`** (SUS-6) |
| `metricas/O11` (e `12m`) | último mês: definicao, prontos, `porTipo` | — |
| `metricas/O13`, `O16` (e `12m`) | O13: defeitos ÷ vazão por mês; O16: `abertosPorSeveridade[]` | O16: fatia "Sem severidade" |
| `metricas/O14` | `porOrigem.itens[]` (nome, entregues, criados) ou `itensAmostraPequena`; `semCampo` | `semCampo ÷ (semCampo + Σentregues)`; fatia de "6. Demanda nova" |
| `metricas/O19` | `motivos[]`: motivo, bloqueios, diasUteis; `abertosForaDaSoma` | fatia de "não classificado" |
| `metricas/O20` | `agrupamento`, quantas `faixas`, `destaque` | — |
| `metricas/O21` | `entregas` (k de n), `reaberturas`, quantas células da matriz | — |
| `metricas/O24` (e `12m`) | `inicios`, `semPrioridade`, `custo.porTipo[]` (tipo, ultrapassados) | `semPrioridade.n ÷ total` |
| `metricas/O25` (e `12m`) | `encerrados` (k de n), `porMotivo` (deve ser null) | — |
| `metricas/O26`, `O27` | `estado`, `motivo` | têm de vir `sem-dado-real` |
| `metricas/EI_FL1` | `segmentos[]`: chave, n, `estatistica.status` | soma dos n por tipo |
| `metricas/TENDENCIA_FLUXO` | por mês: concluídos e quantos tipos com P85 | — |
| `metricas/O10/cards`, `metricas/O12/cards` | só `itensMeta.total` | igual ao `time.n` do O10 e aos `vencidos` do O12 |

### 3.5 Tático

| URL | Extrair | Plausibilidade a conferir |
|---|---|---|
| `metricas/T1`, `T2`, `T4`, `T6` | `classes[]`: nível, n; `semPrioridade` (n, total); T2 `estouros.porEtapa` | `semPrioridade.n ÷ total`; distribuição Crítica/Alta/Média/Baixa (Média dominante = "Average" padrão do BusinessMap?) |
| `metricas/T3` | `naturezas[]`: fatia, `itens.quantidade`, `tempo.quantidade` | fatia Produto (SUS-3); fatia "Correção em produção" com Requisição dentro (SUS-4). Compare com O4 por tipo: Requisição + Defeito em produção = Correção |
| `metricas/T7` | `kpis`, `porProjeto[]` (só `projetoId` e `abertas`), linha `projetoId = '-'` | fatia "Sem projeto"; quantos projetos |
| `metricas/T7?equipe=<um slug de filtros/businessmap>` | `kpis.frentesEmAndamento` | **0** confirma SUS-8 |
| `metricas/T9` | quantos projetos; `projetosComEscopoCrescido`; `projetosSemInicio` | — |
| `metricas/T8`, `T15` | `sprintsNoRecorte`, `foraDaConta` | — |
| `metricas/T10` | `base.n`, `fornecedores` (vazia) | — |
| `metricas/T11` | anos × meses (contagens) | — |
| `metricas/T5`, `T12`, `T13`, `T14` | `estado`, `motivo` | têm de vir `sem-dado-real` |
| `metricas/EI_FL2` | n, status | — |

### 3.6 Estratégico

| URL | Extrair | Plausibilidade a conferir |
|---|---|---|
| `metricas/E1` | segmento "todos": n, P50, P85 | n de projetos concluídos em 12 semanas |
| `metricas/E4` (e `12m`) | por trimestre: iniciados, concluídos, `iniciadosPorNatureza`, `iniciadosSemEntregaConcluida` | fatia Manter (herda Requisição, SUS-4) |
| `metricas/E5` | `vazaoSemanal.n`; quantos projetos (só ids) | — |
| `metricas/E9` | quantos projetos por faixa | — |
| `metricas/EI_FL3` | n, status | — |
| `metricas/E2`, `E3`, `E6`, `E7`, `E8` | `estado`, `motivo` | têm de vir `sem-dado-real` |

### 3.7 Sustentação

| URL | Extrair | Plausibilidade a conferir |
|---|---|---|
| `metricas/S1` | por prioridade: n de PA e de R; `foraDaMatriz` | `foraDaMatriz ÷ (Σn + foraDaMatriz)` |
| `metricas/S2` | por prioridade: taxa k de n (PA, R) | — |
| `metricas/S3` (e `12m`) | `janela.total`; por mês, `porPrioridade[]` n | fatia de cada P; quanto o recorte deixa sem prioridade (S3 total contra a soma das P) |
| `metricas/S4` | por prioridade: `niveis[]` n | **Fornecedor = 0** sempre confirma SUS-5; N3 alto? |
| `metricas/S5`, `S6` | `motivos[]` n; `naoInformado`; `foraDoFluxo`; fatia de "Outro" | `naoInformado ÷ total`; `foraDoFluxo` grande? |
| `metricas/S7` | totais dos dois blocos | — |
| `metricas/S8` | `cobertura` (n de total), `semResposta` | cobertura baixa |
| `metricas/S9` | `porMotivo[]`: motivo, n | fatia "não classificado" (Pendente) |
| `metricas/S10` | por prioridade: n | — |
| `metricas/S11` | `escopo`, `porGrupo`, `semFluxo` | — |
| `metricas/S12` (e `12m`) | grupos de sistema (todos os meses somados), top10, outros, `semSistema` | **quantos grupos**: rótulo com prefixo de natureza ou duplicado (SUS-11) |
| `metricas/O17` | `porSistema[]` top10, outros, `semSistema`; `porCausa` (deve ser null) | idem |
| `metricas/EI_SUST` | segmentos por prioridade: n; `composicao` | — |
| `metricas/TENDENCIA_SUST` | por mês: volume | — |
| `metricas/PV1` | `status`, `participacao`, `porArea.status` | — |

### 3.8 Apontamento (`$H/api/apontamento`, padrão 84 dias)

Grave **só** isto (filtro de gravação obrigatório):

```
curl -s "$H/api/apontamento" | jq '{periodo, nomesReais,
  base: .distribuicao.base,
  projeto: (.distribuicao.porProjeto | {grupos: length, semProjeto: (map(select(.id=="sem-projeto"))|.[0].segundos // 0),
            total: (map(.segundos)|add), top10: (map(select(.id!="sem-projeto")) | .[:10] | map({id, segundos, foraDoEscopo}))}),
  tipo: (.distribuicao.porTipo | map({rotulo, segundos})),
  subgrupo: (.distribuicao.porSubgrupo | map({rotulo, segundos})),
  flags: (.qualidade.geral.porFlag | map({flag, apontamentos})),
  meses: (.capacidade.mensal | map({mes, capacidadeSegundos, realizadoSegundos})),
  opcoes: {equipes: (.opcoes.equipes|length), setores: (.opcoes.setores|length), tipos: (.opcoes.tipos|length), projetos: (.opcoes.projetos|length)}}'
```

Conferir:
- `projeto.grupos` (2.129 no print do dono) e a fatia dos 10 maiores;
- quantos apontamentos têm a flag `sem-iniciativa` em `flags`, e as horas deles numa rodada com `?qualidade=sem-iniciativa` (grave só `kpis.segundos`, `kpis.apontamentos` e `distribuicao.porProjeto | length`). Esse é o tamanho real do "não é projeto" que hoje aparece como projeto (SUS-1);
- fatia de "Sem tipo no BusinessMap" e de "Trabalho de produto" em `tipo`;
- fatia de "Sem comentário" e "Execução técnica" em `subgrupo`.

Faça também uma rodada só com o recorte `?setor=sem-setor` e uma com `?equipe=sem-time`, e anote só `base.n` e as horas totais. Isso dá o tamanho das horas fora de time e de setor.

### 3.9 Visão geral

`$H/api/v1/metricas/VISAO_GERAL`: por nível, `status` e quantos indicadores; `semDadoReal[]` (parte, motivo); `alertas[]` (código, valor). Conferir se cada indicador bate com o valor do cartão de origem lido acima, como `O1_WIP_ACIMA_LIMITE` contra o O1.

## 4. Suspeitos só pela leitura do código (E3)

Ordem: do mais provável de enganar o leitor ao menos provável. Cada um traz o que o roteiro mede e a pergunta provável ao dono (a QA formula a pergunta final, uma por vez, com recomendação).

**SUS-1. AP-PROJETO conta como projeto o card mais alto da cadeia, mesmo quando não é projeto (K-668).** `calcularRaizes` devolve o primeiro card de granularidade projeto ou, sem ele, "o card mais alto alcançado". Assim, cada atividade de sustentação, tarefa administrativa, drop ou ciclo sem pai vira o seu próprio "projeto", e o bit `sem-iniciativa` só marca a linha, sem trocar o grupo. A biblioteca (T7, E4) usa outra definição: ancestral de granularidade projeto, ou `null`. Há **três** definições de projeto no sistema: aba (raiz mais alta), biblioteca (até 4 níveis) e T9/E5 (pai direto). Medida: `projeto.grupos` e as horas com `sem-iniciativa`. Pergunta: "projeto" na aba é só card do quadro 35 (iniciativa), e o resto vai para "Sem iniciativa"?

**SUS-2. Sistema, área solicitante, objetivo estratégico e fornecedor nunca são preenchidos no BusinessMap.** O mapa `campo_customizado` só tem os campos 48, 49 e 51. Efeitos:
- (a) o filtro `sistema` do fluxo zera qualquer cartão, porque todo card tem sistema vazio;
- (b) o O10 "visão do cliente" é igual à "visão do time", porque nenhum card tem área, e então nenhum é interno;
- (c) T5, T12, E2 e E7 estão fora do mapa real, coerentes com isso.

Medida: `filtros/businessmap.sistemas` e O10 `cliente.n` contra `time.n`. Pergunta: o O10 deve esconder a visão do cliente até existir o campo de área, em vez de mostrar uma cópia da visão do time?

**SUS-3. "Trabalho de produto" é a vala comum do tipo.** H-17 diz "os demais = produto", H-16 põe a sustentação feita no BusinessMap (workflows 222 e 262) no painel operacional, e H-4 conta "Agrupador" e "Tarefas gerais" como story. Atividades de sustentação, administrativas e de agrupamento podem cair em "Trabalho de produto" e inflar O3, O4, O7, a fatia Produto do T3 e a natureza Evoluir do E4. Medida: fatia de Trabalho de produto em O4, O7, T3 e AP-TIPO. Pergunta: quais tipos do BusinessMap (por nome de tipo, não de card) são sustentação ou administrativos e não deveriam ser "produto"?

**SUS-4. O T3 põe Requisição e Incidente em "Correção em produção".** O comentário da decisão T3 = A (`packages/contratos/src/comum.ts`, `FATIAS_T3`) diz "Correção em produção = Defeito em produção", e o código (`t3.ts`) inclui também Requisição (H-17: Chamado) e Incidente. Requisição é pedido de serviço, não correção. O E4 herda isso, e Requisição vira "Manter". Medida: T3 "Correção em produção" contra O4 por tipo. Pergunta: Requisição entra em qual fatia?

**SUS-5. O nível de resolução do S4 é suposição escrita no código.** `nivelDeResolucao` diz "SUPOSIÇÃO a confirmar com o dono": vale o nível mais alto por onde o chamado passou, e "Fornecedor" nunca é derivado (sempre 0). Medida: S4 Fornecedor = 0 e a distribuição N1, N2, N3. Pergunta: o nível de resolução é o último nível que atendeu ou o mais alto? Como se identifica o fornecedor?

**SUS-6. A prioridade do BusinessMap mora na coluna `severidade`, e o O16 a chama de "severidade".** É um campo só com dois nomes. Se o time deixa o `priority` no padrão, quase tudo cai em Média (Average) e a separação de T1, T2, T4, T6, O6 e O24 diz pouco. Medida: distribuição por nível e `semPrioridade`. Pergunta: só quando a Média passar de cerca de 80%.

**SUS-7. O limite do O1 sem filtro tende a 0.** O limite só existe se **todos** os times do recorte tiverem limite nas colunas. A regra "2 por pessoa" (decisões 12a e 20a) depende de `pessoas_por_time`, que o servidor desta develop não lê (`RefBM.pessoasPorTime` nunca é preenchido em `carregarBM`). Medida: O1 `hoje.limite` sem filtro e com uma equipe. É defeito de ligação, não pergunta ao dono: vira cartão.

**SUS-8. Os filtros de equipe e de setor zeram T7, T9 e EI_FL2.** Frente e projeto não têm equipe (H-1), e o quadro 35 está fora do dicionário de setores. A seleção de frente do T7 aplica os dois filtros, porque só ignora o tipo. Medida: T7 com `?equipe=` de um slug. Se o front envia o filtro do painel, o cartão some. É defeito de recorte: vira cartão.

**SUS-9. Card sem time some em silêncio.** Story de workflow sem time, ou com situação `fora`, fica com granularidade nula e sai de todas as métricas sem contagem pública (só nota interna `workflow_sem_time`). A API não mede isso. Fica para o dono decidir se quer a contagem no cartão (pergunta só se a QA achar sinal, como uma vazão baixa contra o quadro).

**SUS-10. Setor depende do quadro, e o 35 está fora (P-097-10 aberta).** Na aba Apontamento, todas as horas de frente e projeto caem em "Sem setor" e "Sem time". Medida: rodada com `sem-setor` e `sem-time` (3.8).

**SUS-11. O "sistema" do Acelerato é a categoria inteira.** O S12 e o O17 agrupam por `categoria` sem cortar o prefixo de natureza. O mesmo sistema pode aparecer em vários grupos (um por natureza ou subcategoria), e "Outros" fica grande. Medida: quantos grupos e a fatia de Outros no S12 e no O17. Pergunta: "sistema" é a categoria inteira ou só o trecho do sistema?

**SUS-12. Faixas "sem" que podem dominar.** São elas: O14 `semCampo` (campo 49 recente), O15 `bugsSemFase`, O18 `bugsSemEntrega`, O19 e BLOQUEADOS "não classificado", S5 e S6 `naoInformado`/`foraDoFluxo` e S9 "não classificado". A regra está registrada, mas uma faixa "sem" acima de cerca de 30% muda a leitura do cartão. Medida: as fatias da seção 3.

**SUS-13. A Iniciativa no T3 é inalcançável.** `FATIA_DO_TIPO` tem "Iniciativa → Produto", mas nenhuma categoria produz "Iniciativa" (`TIPO_DA_CATEGORIA`). Não engana o leitor: só registro.

## 5. Divisão para a etapa seguinte

- **Assistente** (dono das credenciais de rede, não do `.env`): roda a seção 3 contra `$H` e entrega os números crus por painel, sem pessoa.
- **`qa-engineer`**: monta `docs/qa/118-<painel>.md` com a tabela por cartão e agrupamento (definição da seção 2 e números do assistente), marca o implausível pelos critérios da seção 4 e formula as perguntas ao dono, uma por vez, com recomendação.
- **`software-architect`**: diagnóstico do K-668 (SUS-1), já em curso.
- **Cartões prováveis**, sem pergunta: SUS-7 e SUS-8 (defeitos de ligação e de recorte).
