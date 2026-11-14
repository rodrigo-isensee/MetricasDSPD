<!-- forge-check brief gerar: blocos fixos de 097-resumo-filtro-time.md; complete e apague toda linha com PREENCHER -->
Agente destino: forge:qa-engineer
Pedido: 097-resumo-filtro-time
Tipo: qa
Branch: feature/097-k332-setores   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: qa   Cobre: E4.82
Revisar-sha: 81ae481fe11a665eb81bd999cd21c78c653ffe68

## Entregar
- "E4.82 (qa-engineer): QA do K-332 (feature/097-k332-setores)." (E4.82)
- PREENCHER: o que esta etapa entrega, cada item citando o ID do pedido

## Ler
- comece por `forge-check proximo 097-resumo-filtro-time` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/097-resumo-filtro-time.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (docs/economia-de-tokens.md, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 097-resumo-filtro-time até 4e910217c7d825efdec67d7508ec1cb88396b96883e8879fc042bb4ade944f7e (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/097-resumo-filtro-time.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024, ADR 0013, ADR 0026
- aplicáveis a E4.82 (copiadas literalmente):
- - 2026-11-11 13:42: DECISÃO DO DONO (literal): "sim" e "tudo real". Recibo do 097 confirmado (E1 filtro de time no Resumo, nos dois blocos; E2 Time no lugar de Pessoa no Apontamento, capacidade igual; E3 busca digitando nos filtros de lista) e ESCOPO+: E4, todas as opções de filtro vêm do dado real (o Tipo do Operacional deixa a lista fixa TIPOS_FILTRO; os times da Sustentação deixam a lista fixa das 3 SSSC, junto com o pedido 098). Próximo: discovery com ux-designer e software-architect.
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (ux-designer): discovery da interface de E1 a E4 e protótipo para o dono validar." · etapa de outra delegação; continua no pedido
- "E1.2 (software-architect): viabilidade e dados de E1 a E4 (time no apontamento, opções de (resumo)." · etapa de outra delegação; continua no pedido
- "E1.3 (ux-designer): segunda rodada do protótipo com E5 (recolher cartão e os 10 maiores do AP-PROJETO) e E7 (filtro Setor), rótulo (resumo)." · etapa de outra delegação; continua no pedido
- "E1.4 (node-backend): L4, equipe opcional nas tendências (feito, PR 333)." · etapa de outra delegação; continua no pedido
- "E1.5 (tech-lead): commit e push dos documentos da segunda rodada do UX, que o ux-designer não pode commitar, na branch (resumo)." · etapa de outra delegação; continua no pedido
- "E1.6 (react-frontend): L5, filtro Equipe em cada bloco do Resumo (feito, PR 350)." · etapa de outra delegação; continua no pedido
- "E1.7 (software-architect): plano técnico de E5 (recolher todo cartão de gráfico lembrando a escolha; os 10 maiores com ver todos no (resumo)." · etapa de outra delegação; continua no pedido
- "E1.8 (react-frontend): K-293, ajustes do Resumo depois do L5 (data-testid por bloco, estados vazio e carregando anunciados, nome (resumo)." · etapa de outra delegação; continua no pedido
- "E2.1 (node-backend): L2, a equipe no apontamento, parte servidor (feito, PR 337)." · etapa de outra delegação; continua no pedido
- "E2.2 (security-engineer): parecer de segurança do L2 (banco: permissão por coluna; recorte (resumo)." · etapa de outra delegação; continua no pedido
- "E2.3 (react-frontend): L3, Equipe no lugar de Pessoa no Apontamento (PR 345)." · etapa de outra delegação; continua no pedido
- "E3.1 (react-frontend): L1, busca no FiltroMulti (feito, PR 336)." · etapa de outra delegação; continua no pedido
- "E3.2 (tech-lead): review por lote do 097." · etapa de outra delegação; continua no pedido
- "E3.3 (qa-engineer): QA por lote do 097." · etapa de outra delegação; continua no pedido
- "E3.4 (tech-lead): PR por lote do 097; o merge é do dono." · etapa de outra delegação; continua no pedido
- "E3.5 (ux-designer): revisão da interface implementada, por lote do 097, em docs/ux/097-revisao-<lote>.md." · etapa de outra delegação; continua no pedido
- "E3.6 (react-frontend): K-278, ressalvas da revisão de UX do L1 e o A5 do review (feito, PR 341)." · etapa de outra delegação; continua no pedido
- "E3.7 (react-frontend): K-284, aviso Marcada fora da região viva no clique e no Esc (feito, PR 346)." · etapa de outra delegação; continua no pedido
- "E4.1 (node-backend): L6, parte servidor, tipos reais em opcoes.tipos (feito, PR 330)." · etapa de outra delegação; continua no pedido
- "E4.2 (node-backend): K-279 (feito, PR 335)." · etapa de outra delegação; continua no pedido
- "E4.3 (node-backend): K-280 (feito, PR 339)." · etapa de outra delegação; continua no pedido
- "E4.4 (node-backend): teste do GRANT (feito, PR 340)." · etapa de outra delegação; continua no pedido
- "E4.5 (node-backend): L7a, equipe da Sustentação por slug (feito, PR 344)." · etapa de outra delegação; continua no pedido
- "E4.6 (node-backend): K-282, provas de GRANT pela lista COLUNAS_PESSOA (feito, PR 349)." · etapa de outra delegação; continua no pedido
- "E4.7 (react-frontend): L7b, codec da web por slug (feito, PR 344)." · etapa de outra delegação; continua no pedido
- "E4.8 (react-frontend): L6 web, Tipo e prioridades do dado real (PR 353)." · etapa de outra delegação; continua no pedido
- "E4.9 (node-backend): K-288, nome de equipe estável por slug (PR 352)." · etapa de outra delegação; continua no pedido
- "E4.10 (node-backend): K-283, as demais provas de pessoa à mão nos testes .pg passam ao (resumo)." · etapa de outra delegação; continua no pedido
- "E4.11 (node-backend): K-286, o mapa diário do Apontamento recortado pela Equipe (decisão do (resumo)." · etapa de outra delegação; continua no pedido
- "E4.12 (react-frontend): K-286, parte web: o mapa diário do Apontamento deixa de dizer Não (resumo)." · etapa de outra delegação; continua no pedido
- "E4.13 (tech-lead): PR do K-286 para a develop (portões aprovados em 62a622ab; branch 14 commits atrás), atualização com a develop pelo GitHub e merge com o CI verde e os deltas da junção aprovados." · etapa de outra delegação; continua no pedido
- "E4.14 (tech-lead): delta do review do K-286 na junção com a develop (PR 377, cc79d3fb)." · etapa de outra delegação; continua no pedido
- "E4.15 (qa-engineer): delta do QA do K-286 na junção com a develop (PR 377, cc79d3fb), depois do review, na mesma worktree." · etapa de outra delegação; continua no pedido
- "E4.16 (react-frontend): PR 377 (K-286) vermelho no check testes: cobertura de branches da web em 99,98% (5225/5226, limiar 100%), já no head anterior ff183256." · etapa de outra delegação; continua no pedido
- "E4.17 (tech-lead): delta do review do K-286 depois da correção da cobertura (b0ba260b)." · etapa de outra delegação; continua no pedido
- "E4.18 (react-frontend): lote do Apontamento depois do K-286: K-303 (vazio da aba só para os cartões do período), K-302 (atípico do mapa diário não muda com a Equipe; teste e textos do vazio) e K-289 (ajustes do L3, com o aviso do filtro Pessoa da decisão 2a)." · etapa de outra delegação; continua no pedido
- "E4.19 (tech-lead): triagem das branches do 097 sem PR (feature/097-l8a-recolher, feature/097-l8b-recolher-paineis, feature/097-l9-dez-maiores, feature/097-l10a-setor-dicionario, docs/097-ux-recolher-setor): estado, portões, distância da develop e plano para levar cada uma à develop." · etapa de outra delegação; continua no pedido
- "E4.20 (node-backend): volta do L10a (filtro Setor, dicionário de setores): prettier em packages/contratos/src/referencia.test.ts e junção com a develop (conflito em 4 arquivos do domínio do BusinessMap, pelo C8a, D3 e D3b)." · etapa de outra delegação; continua no pedido
- "E4.21 (tech-lead): delta do review do L8a na junção (PR 383, af73b09f)." · etapa de outra delegação; continua no pedido
- "E4.22 (qa-engineer): delta do QA do L8a na junção (PR 383), depois do review, na mesma worktree." · etapa de outra delegação; continua no pedido
- "E4.23 (tech-lead): delta do review do L9 na junção (PR 384, 6f35a213)." · etapa de outra delegação; continua no pedido
- "E4.24 (qa-engineer): delta do QA do L9 na junção (PR 384), depois do review, na mesma worktree." · etapa de outra delegação; continua no pedido
- "E4.27 (tech-lead): delta do review do L10a na junção com a develop (91403ece; conflitos em 4 arquivos do domínio do BusinessMap)." · etapa de outra delegação; continua no pedido
- "E4.28 (qa-engineer): delta do QA do L10a na junção (91403ece), depois do review, na mesma worktree." · etapa de outra delegação; continua no pedido
- "E4.29 (tech-lead): review do lote do Apontamento (K-303, K-302, K-289) na branch fix/k303-vazio-apontamento (66a11117)." · etapa de outra delegação; continua no pedido
- "E4.30 (qa-engineer): QA do lote do Apontamento (66a11117), depois do review, na mesma worktree." · etapa de outra delegação; continua no pedido
- "E4.31 (ux-designer): revisão da interface do lote do Apontamento (K-303 e K-289), em paralelo ao review." · etapa de outra delegação; continua no pedido
- "E4.32 (tech-lead): delta do review do lote do Apontamento depois da volta 1 (2ed9e701)." · etapa de outra delegação; continua no pedido
- "E4.33 (tech-lead): delta do review do L10a depois da volta 1 (b8894efe)." · etapa de outra delegação; continua no pedido
- "E4.34 (react-frontend): K-299, AP-PROJETO depois do L9 (docs/ux/097-revisao-l9.md: M-1, M-2, B-2, B-3 e o A3 do review), branch fix/k299-ap-projeto-l9." · etapa de outra delegação; continua no pedido
- "E4.35 (react-frontend): K-295, depois do L6 web: T11 por TIPO_ID (A1), mapa de id para rótulo num lugar só (A2), mock sem a opção Incidente (A3), teste do T11 (A4 e A1 do QA), Tipo, Prioridade e Sistema sem opções com mensagem e o T11 explica a aba única (A1 e A2 da UX do L6), branch fix/k295-l6-web." · etapa de outra delegação; continua no pedido
- "E4.36 (react-frontend): K-287, remover o apelido dos ids antigos da Sustentação (totvs, senior, fluig) e as constantes EQUIPES_SUSTENTACAO_ID e NOME_EQUIPE_SUSTENTACAO; o contrato passa a exigir slug (A3 e A4 do review do L7a); idEquipeSustentacao com Object.hasOwn (A6 do review da volta 1 do L7b), branch fix/k287-ids-antigos-sust." · etapa de outra delegação; continua no pedido
- "E4.37 (tech-lead): review do K-299 (fix/k299-ap-projeto-l9, 6279c8a4)." · etapa de outra delegação; continua no pedido
- "E4.38 (ux-designer): revisão da interface do K-299, em paralelo ao review, inclusive o teto de 1200 px da altura do gráfico (B-3), sem commit." · etapa de outra delegação; continua no pedido
- "E4.39 (qa-engineer): QA do K-299, depois do review, na mesma worktree, commitando também a revisão de UX." · etapa de outra delegação; continua no pedido
- "E4.40 (tech-lead): review do K-295 (fix/k295-l6-web, e5efc31c), rodando os 6 specs e2e que citam incidente." · etapa de outra delegação; continua no pedido
- "E4.41 (qa-engineer): QA do K-295, depois do review, na mesma worktree, com a cobertura completa da web." · etapa de outra delegação; continua no pedido
- "E4.42 (tech-lead): review do K-287 (fix/k287-ids-antigos-sust, d3a14b45), inclusive os 3 arquivos de packages/metricas fora do declarado." · etapa de outra delegação; continua no pedido
- "E4.43 (qa-engineer): QA do K-287, depois do review, na mesma worktree." · etapa de outra delegação; continua no pedido
- "E4.44 (tech-lead): delta do review do K-287 depois da volta 1 (f1005198)." · etapa de outra delegação; continua no pedido
- "E4.45 (ux-designer): revisão da interface do K-295 (mensagens de lista vazia e carregando, aba única do T11), sem commit; o tech-lead commita." · etapa de outra delegação; continua no pedido
- "E4.46 (tech-lead): commit e push da revisão de UX do K-295 (docs/ux/097-revisao-k295.md) na branch fix/k295-l6-web." · etapa de outra delegação; continua no pedido
- "E4.47 (react-frontend): L8b refeito sobre o L8a já na develop (PR 383), na branch feature/097-l8b-recolher-paineis (9a410853): trazer a develop, resolver os conflitos (CartaoMetrica, Recolhidos, recolhidos.test, ApontamentoPage) e ligar o recolher nos painéis com as ressalvas da UX do L8a." · etapa de outra delegação; continua no pedido
- "E4.48 (react-frontend): K-320, linha de nomes ocultos (LINHA_NOMES_OCULTOS) na matriz, na qualidade por pessoa e no mapa do Apontamento (A3 da revisão do L3), branch fix/k320-nomes-ocultos." · etapa de outra delegação; continua no pedido
- "E4.49 (tech-lead): review do K-320 (fix/k320-nomes-ocultos, 0e0e41bd)." · etapa de outra delegação; continua no pedido
- "E4.50 (ux-designer): revisão da interface do K-320, sem commit." · etapa de outra delegação; continua no pedido
- "E4.51 (qa-engineer): QA do K-320 depois do review, commitando a revisão de UX." · etapa de outra delegação; continua no pedido
- "E4.52 (tech-lead): review do L8b (feature/097-l8b-recolher-paineis, 50561b92)." · etapa de outra delegação; continua no pedido
- "E4.53 (ux-designer): revisão da interface do L8b, sem commit." · etapa de outra delegação; continua no pedido
- "E4.54 (qa-engineer): QA do L8b depois do review, commitando a revisão de UX." · etapa de outra delegação; continua no pedido
- "E4.55 (tech-lead): delta do review da junção do K-283 (PR 391, affd76f5), depois QA." · etapa de outra delegação; continua no pedido
- "E4.56 (tech-lead): delta do review da junção do K-293 (PR 393, b475e3f8), depois QA." · etapa de outra delegação; continua no pedido
- "E4.57 (qa-engineer): delta do QA da junção do K-293 (PR 393, c9d05584)." · etapa de outra delegação; continua no pedido
- "E4.58 (qa-engineer): delta do QA da junção do K-283 (PR 391, 2ec4af26)." · etapa de outra delegação; continua no pedido
- "E4.59 (react-frontend): junção do K-295 (PR 402) com a develop, conflito em web/src/features/filtros/codec.ts depois do K-287 (PR 401); depois delta do review e do QA." · etapa de outra delegação; continua no pedido
- "E4.60 (tech-lead): delta do review da junção do K-295 (PR 402, d1ea2991)." · etapa de outra delegação; continua no pedido
- "E4.61 (qa-engineer): delta do QA da junção do K-295 (PR 402, d1ea2991)." · etapa de outra delegação; continua no pedido
- "E4.62 (node-backend): K-326, helper provarSemPessoa (server/tests/pg/colunas-pessoa.ts) com guarda de tamanho depois do filtro e teste unitário com pool falso, na branch fix/k326-provar-sem-pessoa (worktree /home/rodrigoisensee/MetricasDSPD-056d); depois review e QA." · etapa de outra delegação; continua no pedido
- "E4.63 (tech-lead): review do K-326 (fix/k326-provar-sem-pessoa, da195dd8)." · etapa de outra delegação; continua no pedido
- "E4.64 (qa-engineer): QA do K-326 (fix/k326-provar-sem-pessoa, da195dd8)." · etapa de outra delegação; continua no pedido
- "E4.65 (node-backend): volta do K-326, brief de volta do E4.62 (A1 bloqueante do review: tirar a guarda nova, código morto; A2: restringir o regex do teste à mensagem de colunasDePessoa); depois deltas de review e QA." · etapa de outra delegação; continua no pedido
- "E4.66 (react-frontend): K-323, filtros depois do K-295: região viva da lista vazia anunciada (N1 da UX), teste do role=status da lista vazia (FiltroMulti.tsx, mutante sobrevivente) e estado de erro da consulta de opções em vez de Carregando para sempre (BarraFiltros.tsx), na branch fix/k323-filtros-web da develop." · etapa de outra delegação; continua no pedido
- "E4.67 (software-architect): K-324, desenho da marca de sem projeto em LinhaDistribuicao (contrato, mock e web) e divisão do resto do cartão (testes do recolher, Restaurar de AP-KPIS, Tentar de novo recolhido) entre os desenvolvedores." · etapa de outra delegação; continua no pedido
- "E4.68 (node-backend): K-324 parte A, constante ID_SEM_PROJETO no contrato e no server, teste e frase da API, na branch fix/k324-recolher; antes, commit do desenho do arquiteto (o papel não tem shell)." · etapa de outra delegação; continua no pedido
- "E4.69 (react-frontend): K-324 parte C, recolher no CartaoMetrica (C1 Restaurar sem AP-KPIS, C2 Tentar de novo recolhido, C3 testes do recolher), na branch fix/k324c-cartao-recolher da develop." · etapa de outra delegação; continua no pedido
- "E4.70 (react-frontend): K-324 parte B, resumo do AP-PROJETO sem contar a linha sem projeto, na branch fix/k324-recolher depois da A." · etapa de outra delegação; continua no pedido
- "E4.71 (ux-designer): K-324, respostas de texto Q-1 (corte dos dez maiores) e Q-2 (só a linha sem projeto) do desenho." · etapa de outra delegação; continua no pedido
- "E4.72 (node-backend): K-324, decisão 1a do dono de 14/11: o achado concentracao-em-projeto e a frase de leitura do AP-PROJETO não escolhem a linha sem projeto; o texto diz à parte as horas sem projeto; na branch fix/k324-recolher depois da parte A (desenho curto do tech-lead no brief: valor novo no achado e se é mudança de critério T2.6)." · etapa de outra delegação; continua no pedido
- "E4.73 (tech-lead): review do K-323 (fix/k323-filtros-web, 7a3436cb)." · etapa de outra delegação; continua no pedido
- "E4.74 (qa-engineer): QA do K-323 (fix/k323-filtros-web, 7a3436cb)." · etapa de outra delegação; continua no pedido
- "E4.75 (ux-designer): revisão de UX do K-323 (região viva da lista vazia, erro e Tentar de novo nos filtros)." · etapa de outra delegação; continua no pedido
- "E4.76 (tech-lead): review do K-324 partes A e B (fix/k324-recolher, 27dfa5d6) e parte C (fix/k324c-cartao-recolher)." · etapa de outra delegação; continua no pedido
- "E4.77 (qa-engineer): QA do K-324 partes A, B e C." · etapa de outra delegação; continua no pedido
- "E4.78 (ux-designer): revisão de UX do K-324 (resumo do AP-PROJETO, Restaurar, Tentar de novo recolhido) com Q-1 e Q-2." · etapa de outra delegação; continua no pedido
- "E4.79 (node-backend): K-332, dicionário de setores do BusinessMap preenchido com os nomes que o dono passou (pedido 099, 12/11 22:15 e 13/11 07:07) e as decisões do 097 sobre os quadros 24, 35 e 79, na branch feature/097-k332-setores; PR próprio com parecer de segurança." · etapa de outra delegação; continua no pedido
- "E4.80 (tech-lead): review do K-332 (feature/097-k332-setores)." · etapa de outra delegação; continua no pedido
- "E4.81 (security-engineer): parecer de segurança do K-332 (fronteira do 069, dicionário versionado)." · etapa de outra delegação; continua no pedido
- "E5.1 (react-frontend): L8a do plano E5 e E7, o mecanismo de recolher cartão (CartaoMetrica e Recolhidos.tsx com a chave (resumo)." · etapa de outra delegação; continua no pedido
- "E5.2 (react-frontend): L9 do plano E5 e E7, os 10 maiores com ver todos no AP-PROJETO (dezMaiores com teste de propriedade, CA-33 a (resumo)." · etapa de outra delegação; continua no pedido
- "E5.3 (react-frontend): L8b, recolher ligado nos painéis com as ressalvas do L8a, branch feature/097-l8b-recolher-paineis a partir do L8a (resumo)." · etapa de outra delegação; continua no pedido
- "E5.4 (ux-designer): K-303, decisão de UX: o vazio da aba do Apontamento esconde o mapa diário mesmo quando a janela própria do mapa tem dados." · etapa de outra delegação; continua no pedido
- "E6.1 (node-backend): K-272, agrupar por categoria no AP-TIPO (feito)." · etapa de outra delegação; continua no pedido
- "E6.2 (tech-lead): review do K-272." · etapa de outra delegação; continua no pedido
- "E6.3 (qa-engineer): QA do K-272." · etapa de outra delegação; continua no pedido
- "E6.4 (tech-lead): PR do K-272 para a develop; o merge é do dono." · etapa de outra delegação; continua no pedido
- "E6.5 (node-backend): K-272, o teste pg do filtro por tipo ajustado ao agrupamento por categoria (feito)." · etapa de outra delegação; continua no pedido
- "E7.1 (node-backend): L10a, dicionário de setores e opcoes.setores, branch feature/097-l10a-setor-dicionario, worktree (resumo)." · etapa de outra delegação; continua no pedido
- "E7.2 (security-engineer): parecer de segurança do L10a (fronteira do arquivo de domínio do (resumo)." · etapa de outra delegação; continua no pedido
- "E8.1 (ux-designer): levantamento das telas em que o filtro Equipe falta ou não pode ser mudado, e a especificação de cada ajuste (CA), em docs/ux/097-equipe-em-todas-as-telas.md. - Cada portão (QA, segurança, review) commita e envia o próprio parecer na branch, como nos pedidos 092 a 096; o PR continua do tech-lead." · etapa de outra delegação; continua no pedido

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)
- Retira do escopo original: "PREENCHER: trecho literal do pedido" · justificativa: PREENCHER · consequência: PREENCHER · decisão: PREENCHER

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-N (cmd): `<comando>` · espera: rc=0 | contém '<t>' | igual '<t>' | linhas=N | linhas>=N · PREENCHER
- PQ-N (arquivo): `test -e <caminho>` · PREENCHER
- PQ-N (push): `git ls-remote origin refs/heads/feature/097-k332-setores` igual ao head local · PREENCHER
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
