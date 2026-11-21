# Pedido 111: continuação do 110 (táticas e estratégicas, telas do K-074 e lotes abertos)

- **Modo:** implementar
- **Objetivo:** continuar, com as etapas abertas, o que o pedido 110 deixou em andamento: o plano das métricas táticas e estratégicas (lotes L1 a L13), as telas do K-074 ainda fora da develop do front e os lotes do back aprovados depois da 0.4.0.
- **Clareza:** 2 confirmado; 1 técnico; 0 suposição; 0 perguntas
- **Depende de:** pedido 110 (decisões do dono Q-1 a Q-17, D-T7 e as do K-074; plano docs/architecture/110-plano-taticas-estrategicas.md aprovado em 9db633f0).

## Escopo
- E1. Plano das táticas e estratégicas, lotes L1 a L13, na ordem e com as decisões do pedido 110 · `confirmado`
- E2. Telas do K-074 e K-075 que faltam integrar no front (F2b/K-445, F8 e a fila F9c, F10a, F7b, F13, K-440, K-448, F5) e os cartões recomendados que elas abriram · `confirmado`
- E3. Lotes do back aprovados (B1, K-447, K-449, K-439, o plano em docs) e correções de teste herdadas (CA-20 do sustentacao-no-operacional) · `técnico`
- E4. Gráficos de barras com muitas categorias ilegíveis (S12 Volume por sistema e outros casos que o dono viu: nomes do eixo sobrepostos) e a frase de leitura do S12 sem o nome do sistema ("é o sistema com mais chamados no período: 165") · `confirmado`

## Etapas
- E1.1 (node-backend): lote L3 do plano, parte do back (segmento único), retomada depois da queda da sessão.
- E1.2 (react-frontend): L3, o web do back acompanha o contrato novo do E1, E9 e EI_FL3.
- E1.3 (node-backend): L3, lint do server nos testes alterados (pre-push barrou).
- E1.4 (react-frontend): L3, quatro erros no-unnecessary-condition no e9.test.ts e em estrategicas.tsx.
- E1.5 (tech-lead): review dos lotes L1 a L3.
- E1.6 (qa-engineer): QA dos lotes L1 a L3.
- E1.7 (ux-designer): textos das notas das métricas do lote L3 com segmento único.
- E1.8 (node-backend): L3, fotografias de contrato refeitas e documentação da API.
- E1.9 (react-frontend): L3, telas do lote com segmento único e os textos da UX.
- E1.10 (tech-lead): delta do review dos lotes L1 a L3 depois da volta.
- E1.11 (qa-engineer): delta do QA dos lotes L1 a L3 depois da volta.
- E1.12 (react-frontend): L3, o e2e ET-06 segue o segmento único.
- E1.13 (qa-engineer): QA final dos lotes L1 a L3, o ET-06.
- E1.14 (node-backend): lotes L1 a L3, prettier e o teste pg do painel real.
- E1.15 (node-backend): lotes L1 a L3, cobertura do pacote de métricas e o caso (d) do teste pg.
- E1.16 (node-backend): lote L4, T12 conta a volta do compromisso para qualquer coluna anterior (Q-4).
- E1.17 (node-backend): lotes L1 a L3, caso (d) do pg de novo e um ramo do web sem cobertura.
- E1.18 (tech-lead): review do L4 (T12, Q-4).
- E1.19 (qa-engineer): QA do L4 (T12, Q-4).
- E1.20 (node-backend): volta do L4, o teste da menor ordem de compromisso cai sem a regra.
- E1.21 (tech-lead): delta do review do L4.
- E1.22 (node-backend): lote L5, E4 com manter e evoluir pelas fatias do T3 (Q-9, Q-13 C, Q-13b).
- E1.23 (node-backend): lote L6, E6 com a data do compromisso pela coluna Comprometido (Q-10 refeita, Q-16).
- E1.24 (tech-lead): review do L5.
- E1.25 (qa-engineer): QA do L5.
- E1.26 (node-backend): lote L7, T13 conta o vínculo predecessor anterior à primeira coleta (Q-12).
- E1.27 (node-backend): volta do L5, o E4 sai do mapa real até a tela estar pronta.
- E1.28 (tech-lead): review do L6.
- E1.29 (qa-engineer): QA do L6.
- E1.30 (tech-lead): delta do review do L5, o E4 fora do mapa real.
- E1.31 (qa-engineer): regravar o parecer de QA do L6 na worktree.
- E1.32 (tech-lead): review do L7.
- E1.33 (qa-engineer): QA do L7.
- E1.34 (security-engineer): parecer de segurança do L7 (fato_vinculo, GRANT por nome, projetor).
- E1.35 (node-backend): L4 com a develop que já tem o L1 a L3, conflitos.
- E1.36 (tech-lead): delta do review da resolução do merge do L4 com a develop.
- E1.37 (node-backend): L4, a data da versão de critério do T12 passa para o dia do merge (21/11).
- E1.38 (react-frontend): os 2 e2e que ficaram atrás do L1 a L3 (EST-02 e SIS-CONS-03).
- E1.39 (tech-lead): review dos 2 e2e ajustados ao segmento único do L3.
- E1.40 (qa-engineer): QA dos 2 e2e ajustados ao segmento único do L3.
- E1.41 (node-backend): L5 com a develop, conflitos e a data da versão do E4 para 21/11.
- E1.42 (tech-lead): delta do review do merge da develop no L5 e da data da versão do E4.
- E1.43 (node-backend): L6 com a develop, conflitos e a data da versão do E6 para 21/11.
- E1.44 (tech-lead): delta do review do merge da develop no L6 e da data da versão do E6.
- E1.45 (node-backend): L7 com a develop, conflitos e a data da versão do T13 para 21/11.
- E2.1 (react-frontend): K-445, F2b, marcadores de ocultas nas Preferências, retomada depois da queda da sessão.
- E2.2 (tech-lead): review da K-445 (F2b).
- E2.3 (qa-engineer): QA da K-445 (F2b).
- E2.4 (ux-designer): revisão de UX da K-445 (F2b).
- E2.5 (qa-engineer): QA da F8 no head final, retomado (o do 110 caiu com a sessão), e as falhas de e2e contra a develop do front.
- E2.6 (react-frontend): F5, o e2e F2-A1 de ocultar-lembrado cai na branch da F5 (faixa de ocultas segue depois de Mostrar todas).
- E2.7 (tech-lead): review do ajuste do e2e F2-A1 na F5.
- E2.8 (qa-engineer): delta do QA da K-445 depois do merge da F5 corrigida.
- E2.9 (react-frontend): K-440, trazer a develop do front e resolver o conflito.
- E2.10 (react-frontend): F9c, trazer a develop do front e resolver o conflito.
- E2.11 (react-frontend): F8, trazer a develop do front (base 20 commits atrás).
- E2.12 (react-frontend): K-448, trazer a develop do front e resolver o conflito.
- E2.13 (react-frontend): F10a, trazer a develop e o cabeçalho a 200% em 375 px sem rolagem horizontal.
- E2.14 (tech-lead): review do merge da develop e da correção do rodapé na F10a.
- E2.15 (react-frontend): K-463, a Visão geral do front mostra as partes de semDadoReal com aviso em vez de escondê-las.
- E2.16 (react-frontend): F5 com a develop do front, resolver os conflitos do merge.
- E2.17 (tech-lead): review do merge da develop na F5.
- E2.18 (tech-lead): review do K-463.
- E2.19 (qa-engineer): QA do K-463.
- E2.20 (ux-designer): revisão de UX do K-463.
- E2.21 (react-frontend): volta do K-463, S1 sem dado real no cartão Sustentação e a faixa de atenção.
- E2.22 (tech-lead): delta do review do K-463.
- E2.23 (qa-engineer): delta do QA do K-463.
- E2.24 (ux-designer): delta da revisão de UX do K-463.
- E2.25 (react-frontend): F5, fechar a cobertura de 100% do web que o lote acusou.
- E2.26 (react-frontend): K-445 com a develop do front que já tem a F5, conflitos do merge.
- E2.27 (tech-lead): delta do review do merge da develop na K-445.
- E2.28 (react-frontend): K-463, fechar a cobertura de ramos do web.
- E2.29 (react-frontend): K-445, fechar a cobertura de 100% do web.
- E3.1 (node-backend): K-447, cobertura de tools/docs-contratos de volta a 100% (1 ramo, 1 linha e 1 statement descobertos na integração).
- E3.2 (tech-lead): review do teste novo do K-447 (conflito aninhado).
- E3.3 (qa-engineer): CA-20 do sustentacao-no-operacional segue a regra dos alvos da F9b (44 px só com toque, 24 px sem toque).
- E3.4 (tech-lead): review da correção do CA-20 e do CT-51.
- E3.5 (agile-coach): retrospectiva parcial da noite de 20 para 21/11 (pedidos 110 a 112).
- E4.1 (ux-designer): padrão para gráfico de barras com muitas categorias (S12 e os demais), com o que a pessoa lê no gráfico e na tabela.
- E4.2 (react-frontend): S12, a frase de leitura volta a nomear o sistema; inventário dos gráficos de barras com categorias demais para o espaço.
- E4.3 (tech-lead): review da frase do S12.
- E4.4 (qa-engineer): QA da frase do S12.
- E4.5 (react-frontend): padrão 10 maiores + Outros num componente só, em todos os gráficos afetados, e a volta da frase do S12.
- E4.6 (qa-engineer): filtros da Sustentação não carregam (relato do dono), reproduzir e diagnosticar.
- E4.7 (react-frontend): front sobe contratos, metricas e mock para 0.4.0 (filtros da Sustentação quebrados na homolog).
- E4.8 (react-frontend): pacotes 0.4.0 instalados pelo assistente; tipos, teste do recorte e verificação.
- E4.9 (tech-lead): review dos gráficos com muitas categorias.
- E4.10 (qa-engineer): QA dos gráficos com muitas categorias.
- E4.11 (ux-designer): revisão de UX dos gráficos com muitas categorias.
- E4.12 (react-frontend): volta única dos gráficos (review A1 a A3, CA-19, UX A1, A2 e A6).
- E4.13 (node-backend): O14, a API devolve a lista inteira para o padrão 10 + Outros (depois da E4.12).
- E4.14 (tech-lead): review dos pacotes 0.4.0 no front (filtros da Sustentação).
- E4.15 (tech-lead): delta do review dos gráficos.
- E4.16 (qa-engineer): delta do QA dos gráficos.
- E4.17 (ux-designer): delta da revisão de UX dos gráficos.
- E4.18 (tech-lead): review do O14 com a lista inteira, e a ordem das versões com a fix/110-o14-mapa-real.
- E4.19 (qa-engineer): QA do O14 com a lista inteira.
- E4.20 (node-backend): O14 por Origem da demanda (fix/110-o14-mapa-real) com a develop, versões 0.5.0 e o aceite do contrato.
- E4.21 (react-frontend): volta dos gráficos, review A5 e UX A7 (o total da frase soma a categoria fixa no fim).
- E4.22 (react-frontend): O14 no front lê porOrigem (pacotes 0.5.0), depois da E4.20 publicada; leva o A3 do QA dos gráficos.
- E4.23 (tech-lead): delta do review do O14 por Origem depois do merge da develop.
- E4.24 (qa-engineer): delta do QA do O14 por Origem depois do merge da develop.
- E4.25 (tech-lead): delta do review dos gráficos, o total com a categoria fixa.
- E4.26 (qa-engineer): delta do QA dos gráficos, o total com a categoria fixa e a suíte de features.
- E4.27 (qa-engineer): fechar o parecer de QA dos gráficos e o frontmatter de dois pareceres.
- E4.28 (react-frontend): gráficos, fechar a cobertura de 100% do web que o lote acusou.
- E4.29 (tech-lead): delta do review dos gráficos, a cobertura de 100%.
- E4.30 (node-backend): O14 com a develop que já tem o L1 a L3, os 2 conflitos de teste.
- E4.31 (tech-lead): delta do review da resolução do merge do O14 com o L1 a L3.
- E4.32 (react-frontend): gráficos, o pacote dos gráficos dentro do orçamento de 135 KB (ADR 0003).
- E4.33 (software-architect): orçamento F8 dos gráficos, a saída técnica como emenda do ADR 0003.
- E4.34 (node-backend): K-468, recomendados do O14 por Origem (textos de teste e constante sem uso).
- E4.35 (node-backend): K-468, conferência do commit com o escopo de arquivos certo.
- E4.36 (node-backend): K-468, diff mínimo no qa-f6-painel.test.ts (só o título).
- E4.37 (react-frontend): K-469, E4 com n fracionário e a contagem à parte (Q-13b), pacotes 0.5.0.
- E4.38 (tech-lead): review do K-468.
- E4.39 (qa-engineer): QA do K-468.
- E4.40 (node-backend): volta do K-468 (A1 comentário da paridade; A2 constante restaurada como deprecated).
- E4.41 (tech-lead): delta do review do K-468.
- E4.42 (react-frontend): front no contrato 0.5.0, L3 e O14 por Origem (E4.22), na branch do K-469.
- E4.43 (qa-engineer): delta do QA do K-468 no head da volta.
- E4.44 (tech-lead): review do front no contrato 0.5.0 com o K-469.
- E4.45 (qa-engineer): QA do front no contrato 0.5.0 com o K-469.
- E4.46 (security-engineer): revisão de segurança do lock (0.5.0).
- E4.47 (ux-designer): revisão de UX do front no contrato 0.5.0 com o K-469.
- E4.48 (react-frontend): volta única do front no contrato 0.5.0 (E1 no L3, notas, textos e testes).
- E4.49 (react-frontend): K-488 no web do back, textos do O14 por Origem da demanda.

## Fora do escopo
- O que o pedido 110 já fechou (0.4.0, F2, F9a, F9b e os portões já dados); a retrospectiva do 110 é dele.

## Suposições

## Perguntas na fila

## Decisões do usuário (registro literal)
- As do pedido 110 valem por referência (Depende de).
- Copiadas literalmente do pedido 110 (as que valem para o escopo):
DECISÃO DO DONO (2026-11-20 10:04): Q-1 das táticas e estratégicas (E2.624): o time amplia o diagnóstico do BusinessMap para listar só as opções dos campos 41 (Gerência) e 50 (Objetivo Estratégico) e o catálogo das etiquetas SISTEMA -, sem conteúdo de card nem dado de pessoa, com parecer do security-engineer antes de rodar → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:04): Q-1 refeita: troca a decisão das 10:04 (A) por B; o próprio dono roda a consulta do roteiro do 099 para listar as opções dos campos 41 e 50 e as etiquetas SISTEMA -; o time não amplia o diagnóstico → "quero refazer eu rodo a consulta" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:05): Q-2 das táticas e estratégicas: recoleta completa fora do horário, primeiro na homologação e depois na produção, para os cards antigos ganharem o valor dos campos 41, 50 e etiquetas SISTEMA - (mesmo caminho da P-110-48) → "2 - A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:06): Q-3 das táticas e estratégicas: card com várias etiquetas SISTEMA - conta inteiro em cada sistema, com nota de que a soma passa de 100% e o total de cards únicos ao lado (T5, E7, E8, T14) → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:10): Q-4 do T12: nenhum dos 11 motivos de bloqueio vale como faltou informação na entrada; o T12 conta o card que volta do compromisso para qualquer coluna anterior ao compromisso (não só o backlog), até os times terem um motivo próprio → "A, mas volta do compromisso para qualquer coluna antes decompromisso" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:15): Q-6 (E2): o campo 50 Objetivo Estratégico ganha as opções Manutenção, Obrigação legal e Sem objetivo estratégico além dos objetivos, como pede o briefing; a configuração no BusinessMap é do dono ou de quem administra o quadro → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:17): Q-7 (E3): a ficha de resultado de cada iniciativa fica em campos novos no card de projeto do BusinessMap (não em arquivo no repositório nem em tela própria); criar os campos no quadro é do dono ou de quem administra o BusinessMap, e a coleta passa a lê-los depois → "B" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:18): Q-8 (T14): o T14 conta só as stories, com o time vindo do board (quadro) de cada time; as frentes, que moram no quadro do coordenador, ficam fora → "A, vem dos boards dos times." · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:19): Q-9 (E4): manter x evoluir vem das fatias do T3 das entregas filhas de cada projeto (Correção em produção e Saúde técnica = manter; Produto e Habilitador = evoluir), já na primeira publicação, sem passar pela fase só iniciadas x concluídas → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:21): Q-10 (E6): a data comprometida passa a ser a primeira data vista pela coleta no card; os projetos concluídos antes dela ficam sem data (escolha do dono, contra a recomendação B) → "A" · atributos: confere=mede; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:22): Q-10 (E6) refeita: troca a decisão das 10:21; a data do compromisso é a data em que o card do projeto entrou na coluna Comprometido do board do Gerente (transição real, não a primeira data vista pela coleta) → "paraa 10 voce pode considerar a data em que o projeto entrou na coluna comprometido que e a data do compromisso no board do Gerente" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:24): Q-11 (E8), parte 1: a concentração de conhecimento conta o responsável de cada card da menor granularidade (User Story, débito, enabler, item de trabalho e equivalentes), não o do projeto ou da frente; a janela no tempo (foto atual já ou histórico de 12 meses) foi perguntada de novo → "Use o responsavel por cada card da granularidade menor, por exmplo User Story, debito, enabler, item detrabalho etc." · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:30): Q-11 (E8), parte 2: usa já o responsável atual de cada card da menor granularidade (foto atual da coleta), sem esperar 12 meses do histórico de responsáveis → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:31): Q-12 (T13): vínculo predecessor que já existia antes da primeira coleta conta como dependeu (escolha do dono, contra a recomendação B e a D-T13) → "A" · atributos: confere=mede; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:31): K-446 A2: cartão oculto no padrão, mostrado só nesta visita, ocultado de novo e depois Mostrar no marcador sai também do padrão (comportamento atual mantido, sem desfazer com estado anterior) → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 10:50): F10a: entre 1024 e 1359 px, tema, Preferências e Ajuda ficam no botão Mais opções e o cabeçalho segue com uma linha; o texto dos MOB-CA-9 e 10 é ajustado a isso → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 11:00): review E2.677 A2 e UX E2.679 A1; segue a especificação aprovada, não é escolha nova de produto → "Compartilhar da F13 só no toque (pointer coarse), como a MOB-CA-22 especifica; no mouse fica o Copiar link" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 12:02): Q-13 (E4, L5): projeto com entregas filhas das duas naturezas fica com a natureza da maioria das filhas entregues; empate = misto, contado à parte; sem filha = sem natureza, contado à parte; natureza de hoje, não a da data de início → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 12:03): Q-13 (E4, L5), substitui a resposta A das 12:02: o projeto aparece nas duas naturezas, proporcional às entregas filhas (Evoluir = Produto e Habilitador); natureza de hoje, não a da data de início → "Q-13 quero mudar para C a decisao" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 12:05): Q-13b (E4, L5): projeto sem nenhuma entrega concluída fica fora da conta de Evoluir e Manter, numa contagem à parte (sem entrega concluída), visível no painel → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 12:09): Q-14a (E2, L10): projeto com o campo 50 Objetivo Estratégico vazio vira não informado, fora do denominador e contado à parte, visível no painel; Sem objetivo estratégico é a opção explícita do campo → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 12:34): Q-15 (E3, L13): o universo do E3 é todos os projetos; a métrica mostra a fração com Ganho previsto preenchido (sai o filtro de tipo Iniciativa de e3.ts:14) → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 12:45): Q-16 (E6, L6): a entrada na coluna Comprometido é o momento do compromisso; a data comprometida é o prazo do card nesse momento; o deslize é conclusão menos esse prazo → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 13:07): Q-17a (E8, L11): subtarefas (eh_subtarefa) não entram na E8; só os cards de granularidade story → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 13:07): Q-17b (E8, L11): bugs internos não entram na E8, como em ehDemanda no resto do painel → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 13:23): !55 (release 0.4.0 homolog -> main): opção B, promover agora para a homolog os lotes aprovados do back e do front; o !55 cresce e o dono valida e sobe para a main depois → "foque tudo na hml / depois subimos para a main" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 16:11): G-1 (E4, gráficos de barras com muitas categorias): até 12 categorias mostra todas; com 13 ou mais, as 10 maiores e uma barra Outros (N) com a soma, sempre por último; total preservado; lista completa em Ver como tabela → "A" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 16:11): G-3 (E4): o padrão 10 maiores + Outros vale para todos os gráficos de barras afetados, inclusive apontamento e E7, num componente só; G-2 (teto de altura) fica na recomendação da UX (480 px), ajustável → "mas sao varios graficos com o mesmo problema" · atributos: confere=seguro; forge=0.47.10
DECISÃO DO DONO (2026-11-20 21:32): escopo da ausência de um dia: fazer o grupo 1 (tudo o que já está feito e na fila chega à homolog: gráficos, O14, F5, F10a, K-463, F8, K-445, F13, L1 a L7) e o grupo 3 (os 11 cartões prontos para fazer e os cartões de recomendados K-465 a K-471), sem parar; o grupo 2 (L8 a L13) espera a configuração do BusinessMap → "faca o 1 e 3, sem parar, vou ficar fora por um dia" · atributos: confere=seguro; forge=0.47.10
PENDENTE DO DONO (2026-11-20 21:32): Q-18 (E6): prazo que some e volta conta como replanejamento? Recomendação A (não conta; só troca de data por data). Não trava: o E6 só vai ao mapa real com o K-471.
PENDENTE DO DONO (2026-11-20 23:55): Q-19 (gráficos, orçamento F8 do ADR 0003, que veio da P-110-32 = B, 135 KB): o pacote dos gráficos ficou em 135,77 KB; quase tudo é a biblioteca. A) dividir a medida: biblioteca até 130 KB e código próprio até 10 KB, soma até 140 KB (recomendada pelo arquiteto); B) teto único de 140 KB; C) exceção só para esta entrega até 27/11. Trava a entrada dos gráficos na develop; o resto segue.

## Histórico
- 2026-11-20 13:15: aberto pelo Jarvis como continuação do 110 (PEDIDO-TETO-BRIEF: o esqueleto do brief do 110 passou de 10000 caracteres só com o Fora do escopo). Etapas abertas migradas: L3 (E2.718 do 110) e K-445 (E2.719 do 110), as duas interrompidas pela queda da sessão das 13:08 com trabalho parcial sem commit nas worktrees te-lotes e front-f2b.
- 2026-11-20 13:14: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-1.md bf1994b000db174ae85330a20d832b54aa41ae6b1bad8246a8f4e7691f483dc6
- 2026-11-20 13:18: E2.1 K-445 feita (2d890f8, sem push): fieldset Marcadores de métricas ocultas, chave própria no localStorage, valor ausente = mostrar; 4 unitários, 2 de fonte e e2e PREF-16; vitest 95, e2e preferencias 19/19. Push pedido na fila995 (o assistente não responde desde 12:57). Portões E2.2 a E2.4 no head local.
- 2026-11-20 13:19: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-1.md 340d2dd972272db8aac071d5c42e75027b8dab227f7bb597ad4c0890d54a8aa0
- 2026-11-20 13:19: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-1.md a91d9cc258bcd7b0b3dd7961e9aa9b31efff33006479f778392c27c51cde9945
- 2026-11-20 13:19: brief selado docs/briefs/111-taticas-estrategicas-e-telas-ux-designer-1.md 4f9b220d5dbaaffd4895765e27c3896ebcba23142bd1dc7f3fb158423f329155
- 2026-11-20 13:23: K-445 no remoto do front (2d890f86). E2.2 review aprovado (A1 a A3 recomendados; pergunta ao dono: o Restaurar padrão volta os marcadores para mostrar?) e E2.4 UX aprovado com A1 a A5 recomendados (A5: cartão oculto sem âncora quebra o link direto). Falta o QA E2.3. O QA da F8 do 110 caiu com a sessão: retomado como E2.5.
- 2026-11-20 13:23: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-2.md e81cfb96602e2aacd6618f11679b8a1b658d460eb97fefbda689b226fffb3356
- 2026-11-20 13:25: E2.3 QA da K-445 reprovado só pelo F2-A1 (ocultar-lembrado-k074-f2.spec.ts:79: depois de Mostrar todas a faixa de ocultas segue com 1), que já cai na F5 sem a K-445; PREF-16 passa e o mutante morre. Decisão técnica do Jarvis: a F5 fica segura na fila até a correção (fila998), E2.6 na branch da F5; o spec entra no e2e dos lotes do front.
- 2026-11-20 13:25: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-2.md 49835afae57398ca61daa2c8533e0bbb7fecb6ffdd3d77455bbf0f09f8c509d2
- 2026-11-20 13:30: E2.6 feita (b78bf32, sem push): o teste estava velho, a F5 pôs diálogo de confirmação no Mostrar todas (pedido na revisão de UX da F5); F2-A1 confirma no diálogo; 30 e2e verdes; web sem mudança. Push e merge da F5 na K-445 pela fila999; review E2.7.
- 2026-11-20 13:30: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-2.md e5fe615e16d540b899582a85e656a8794dbf4d750b8416b5bf1eeca8bbc4ab83
- 2026-11-20 13:31: fila999: F5 no remoto (b78bf32a); F5 trazida à K-445 por merge sem conflito (a997451d). Delta do QA da K-445 E2.8.
- 2026-11-20 13:31: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-3.md 75a255d1170641e3e92d08d6a0d18fb29ad8a8ef78259480552d5d522bbe0958
- 2026-11-20 13:35: E2.7 ajuste do F2-A1 aprovado (b78bf32); pareceres da F5 em 5acb83a9; F5 liberada na fila depois do K-448. E2.8 QA da K-445 aprovado em a997451 (23 verdes; bug do F2-A1 fechado). K-445 aprovada: pareceres e fila pela fila1001, depois da F5. Recomendados do review (A1 a A3) e da UX (A1 a A5) no cartão K-458.
- 2026-11-20 13:37: fila987: lote do back (B1 + K-447 + K-449) com pg 397/397, mas o pronto caiu na cobertura de tools/docs-contratos (ramos 531/532, linhas 99,86%), do K-447; não mesclado. E3.1. fila1001: pareceres da K-445 em 1d08b028.
- 2026-11-20 13:37: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-1.md db1e53f87c6a090636d708260215e98e03acabe130a40413ed6084402f59562e
- 2026-11-20 13:37: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-1.md 49b0cea1ae5ddf4447afd5d2c2325a2d0a43b79e43a1bec5ba82621582a10932
- 2026-11-20 13:40: E3.1 feita: teste do throw de conflito aninhado em blocos.test.ts, cobertura do pacote 532/532; commit e99e41e2 pela fila1002; lote do back refaz e espera o OK do review E3.2.
- 2026-11-20 13:40: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-3.md 1eb1e4f3c6b1dbb93811285bf90e4d19cf02bdef259350f49120a45fb4cb624a
- 2026-11-20 13:45: E3.2 review do teste do K-447 aprovado (e99e41e2; parecer em 002c78de); lote do back segue para develop e homolog (fila1003), K-439 depois (fila1004). fila993: CA-20 cai igual na develop do front (altura 32 contra 43,5, desde o !49 da F9b); K-436 + F2 mesclados (!51 e !52, develop do front b11c587), promoção e publicação em curso. Worktree front-ca20 (fix/ca20-alvo-sem-toque); E3.3.
- 2026-11-20 13:45: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-4.md 502116c97859a2ef3d241a81a69cc921d683ae6bdaaad41ab3928e5799fc7b4c
- 2026-11-20 13:59: K-436 + F2 publicados na homolog do front (pipeline 192489). E2.5 QA da F8 aprovado em 18c39f8: das 13 falhas, 12 também na develop do front (9 em b12-fluxo, LV-10, CT-51, CA-20) e a 13a (CA-4) some com a develop; a F8 precisa trazer a develop. A develop do front tem 12 e2e vermelhos herdados: cartão K-459. Os merges squash quebram as branches empilhadas: K-440 (fila948) e F9c (fila983) dão conflito com a develop. Decisão técnica do Jarvis: cada branch traz a develop por merge e o autor resolve o conflito (E2.9 a E2.11), em paralelo.
- 2026-11-20 13:59: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-3.md 7f20784da90c9301da1dbfaa8a35a67e10e73d3fb068d3c2dcb36fb1088dd354
- 2026-11-20 13:59: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-4.md cfc1949d67bca76e083c887674feb72266dbe5f4474a0b628ee029e2a6be9e09
- 2026-11-20 13:59: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-5.md cea581b3d846509cb8641b3e6150fb6279aa6b511356d83f215ff9a2dd6edc1a
- 2026-11-20 14:00: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-6.md 3d7717531ab5cfe98664a2083f070ecbe0e4ba20f63b7eddc8fae62f1b1d5967
- 2026-11-20 14:00: F9c e K-448 também em conflito com a develop do front (squash da F9b e da F2); F10a sem conflito segue o lote (fila1007). E2.10 F9c e E2.12 K-448; F5 e K-445 esperam o K-448 entrar.
- 2026-11-20 14:00: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-7.md 988d0a2041d73ca4e0ea03049b924ed1dea9cdf6d287b34401d4a372636cf51e
- 2026-11-20 14:09: E2.10 F9c com a develop (2e20c32, 47 verdes); push e lote pela fila1010. Lote do back B1 + K-447 + K-449 verde (pronto 532/532, pg 397): merge na develop; promoção única depois do K-439 e do plano. E3.3 feita (cbe3191): CA-20 em dois testes e CT-51 com a regra da F9b; 85 verdes no chromium; o projeto celular só existe depois da F9c. Push pela fila1011; review E3.4.
- 2026-11-20 14:09: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-4.md d93d8ed6fe693df66968ff9acbe0a36455868ce6bd608563fd7e9cb0afe78a9f
- 2026-11-20 15:52: Dono (com imagem): "estou com varios casos deste problema" / "onde a visualizacao fica impossivel": S12 Volume por sistema com dezenas de barras e nomes sobrepostos no eixo, e a frase começa com "é o sistema com mais chamados" sem o nome. Recibo dado; E4 aberto; E4.1 (ux-designer) e E4.2 (react-frontend) em paralelo. Assistente: F9c mesclada (!54, develop do front 852d3f0) e publicada na homolog (pipeline 192494); K-448 (0e79cd7e) e CA-20 (5c422504) no remoto; F10a com 8 e2e vermelhos (cabecalho-fonte-200 a 375 px), não mesclada; plano com prettier nos 3 docs. E2.9 K-440 (4d1a50d) e E2.11 F8 (2eda175) com a develop, só o CA-20 e o CT-51 caem, que a correção do CA-20 resolve.
- 2026-11-20 15:53: brief selado docs/briefs/111-taticas-estrategicas-e-telas-ux-designer-2.md 6bbf0a501db5ac86ff2da217e5d67dc1fba7759a4bf78501e715544e00a857f0
- 2026-11-20 15:53: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-2.md c48a168c5baafff3ec3d1b0cbbed467711c9f69d0a7c8ac3e2d92d42e493953a
- 2026-11-20 15:57: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-8.md cdd477d767f499f69e875b1787d57e39a89baf7c15268792f7e19f5fd20f9882
- 2026-11-20 15:57: E4.1 UX: especificação 111-graficos-muitas-categorias.md (19 CA; causa em Barras.tsx: altura fixa 260 e interval 0; 11 gráficos afetados); G-1 (10 maiores + Outros acima de 12) perguntada ao dono; E4.2 frase do S12 disparada (worktree front-graficos, 852d3f09). F8 com pareceres em 30bceded; K-440 (4d1a50d8) e F8 no remoto; ordem CA-20, K-440, F8. cabecalho-fonte-200 já cai na develop do front (4 falhas) e a F10a dá conflito com a develop depois da F9c: E2.13.
- 2026-11-20 15:57: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-9.md 0a90b62514af45f17764cc598de93fd50f9bbd590fd83512878dad0a83c4cd52
- 2026-11-20 16:03: E4.2 feita (81fa382, sem push): o maior grupo do S12 (165) é de chamados sem sistema (nome vazio no contrato), somado como se fosse um sistema; trim antes da soma, rótulo Sem sistema informado e frase que diz isso; 405 vitest. Contrato aceita sistema vazio: cartão K-460. Portões E4.3 e E4.4.
- 2026-11-20 16:03: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-5.md d9844ecfbdb099e370f6fe73f7700b0e9446343fe7f831194026f3f30c34795f
- 2026-11-20 16:03: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-5.md 7c07725f77f62e00f81d9314e980108605743c9f7d1005a2c30f6d15a94f7e4f
- 2026-11-20 16:05: E2.13 feita: merge da develop na F10a (53a868a) e correção 21c6c88: o estouro do SNO-001 era o rodapé (Rodape.tsx, links sem quebra a 200%), não o cabeçalho; flex-wrap; spec sem o Catálogo no menu (F6a). E2e 47 + 14 verdes. Push pela fila1018; review E2.14.
- 2026-11-20 16:06: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-6.md 58275b80b112c8850c2de215d1a38531f345b03f5fcef86adfdc073be47609b6
- 2026-11-20 16:06: E4.3 review da frase do S12 reprovado: A1 bloqueante (nenhum teste afirma o rótulo Sem sistema informado, sustentacao.tsx:388), A2 e A3 recomendados (comentário fora do lugar; tabela de reincidência com célula vazia). Volta única ao autor junto com o resultado do QA E4.4.
- 2026-11-20 16:10: E1.1 L3 feito sem commit (te-lotes): E1, E9 e EI_FL3 em segmento único, contrato com segmentoPor todos e referenciaP85 única, regras, testes do server defasados desde o L1/L2 corrigidos, openapi regenerado; contratos 241 e metricas 1533. O web do back quebra no typecheck (estrategicas.tsx): E1.2. K-448 mesclado na develop do front (!56, aed2e8b). F10a aprovada no head 21c6c88 (E2.14; parecer em c3aa6035), na fila. Mapa real repetido à mão em testes do server: cartão K-461.
- 2026-11-20 16:10: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-10.md b2fc2b4bdefa623dc46dacaf44749a315d6cbd2c8dfc58e045d7b6ee56710a23
- 2026-11-20 16:11: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-11.md 01d652a63ffbb08dca8d9b2b8460fd898211dbccd20f59c7e63b60d4589fab6b
- 2026-11-20 16:12: Dono: "Filtros de sustentacao nao estao carregando". Recibo dado; E4.6 (qa-engineer) reproduz e diagnostica; pergunta ao dono o que aparece no lugar.
- 2026-11-20 16:12: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-6.md 74bbc8aeacf6ac19e75155ceebde93bf72ffbaa8636b37c79a76cedd9135d031
- 2026-11-20 16:16: Dono sobre os filtros da Sustentação: "aparecia que nao era possivel carregar o filtro" (mensagem de erro da carga, não caixa vazia): aponta para a resposta da API dos filtros na homologação (back 0.4.0), não só para o front. K-448 publicado na homolog do front (pipeline 192501).
- 2026-11-20 16:18: E4.4 QA da frase do S12 reprovado pelo mesmo A1 do review (rótulo Sem sistema informado sem teste; mutante sobrevive); frase e trims provados por mutante; 111 e2e verdes, só CA-20 e CT-51 (já corrigidos na branch do CA-20). O A1 já está na E4.5.
- 2026-11-20 16:18: E4.6 diagnóstico: o back 0.4.0 (12da5aa6, K-215) manda recorte nas opções do Acelerato; o front fixa os pacotes em 0.3.0 e o schema .strict recusa a chave (RESPOSTA_INVALIDA), a barra mostra erro; o mock não manda recorte, por isso os testes passavam. Severidade alta. Decisão técnica do Jarvis: o front sobe os três pacotes para 0.4.0 na frente da fila (E4.7, worktree pela fila1020). Lição para a retrospectiva: versão do back na homolog sem o front acompanhar o contrato.
- 2026-11-20 16:19: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-12.md 05c910461e5cafe9be3657b5e1c4fd82118d5dfc85213b81560a85d1aa9f5316
- 2026-11-20 16:21: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-3.md d4b91e0f264ce587051fa5fd5bab921198fd0259f138dd741fc08fa843d36832
- 2026-11-20 16:25: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-13.md c8d5397d64b204d79db2275c998fa02ac4f3f98c70ac992d1905a40742e02540
- 2026-11-20 16:27: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-14.md b8886d99228f08e4583d84c79b8dc5bd8f9acd016804cbbc62f45e9908679cf6
- 2026-11-20 16:29: L3 no remoto (35defd4c; lint corrigido por cima de a6e31c42). Portões dos lotes L1 a L3: E1.5 e E1.6. Pacotes 0.4.0 do front instalados pelo assistente (18e81715); E4.8 em curso, os lotes do front esperam.
- 2026-11-20 16:30: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-7.md 7423c36b8fdb2d5ed624edbb182151b5a05d08cb88284e5961749cdf8d47bd02
- 2026-11-20 16:30: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-7.md c2186e154d9799a4309a8e5203904e70b8bb33ceaeccae7a13bd0bbef1f12e73
- 2026-11-20 16:34: E1.5 review dos lotes L1 a L3 reprovado: cálculo certo; A1 snapshots de contrato sem refazer (docs:check INCOMPATÍVEL), A2 CartaoEI e espera-invisivel ainda com abas por tipo, A3 seletor de tipo no CartaoE1, A4 notas contrárias à Q-5; A5 e A6 recomendados. Volta única depois do QA E1.6; o texto do A4 vem da UX (E1.7).
- 2026-11-20 16:35: brief selado docs/briefs/111-taticas-estrategicas-e-telas-ux-designer-3.md a2c6f5498d4e27cc1274116f7c1a29033022bea13d7ae50769f9151f1d229740
- 2026-11-20 16:35: E1.6 QA dos lotes L1 a L3 aprovado (contratos 241, metricas 1533, server 231, web 413; mutante do filtro por tipo derruba 2). Volta do review em paralelo: E1.8 (A1 e A5, node-backend) e E1.7 (texto da UX para o A4); o A2 a A4 do web vão ao react-frontend com o texto da UX.
- 2026-11-20 16:35: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-4.md 3ccb7ee02aa8ce7dc61f0d5f080c1318742d815e0ce33db720ecfe8ef57bb733
- 2026-11-20 16:36: Plano em docs mesclado na develop do back (!94, develop 7c3a7a49). E1.7 textos da UX gravados (te-lotes docs/ux/111-te-l3-textos.md): sai o seletor de tipo do CartaoE1 e a aba Tipo do EI no FL3. E1.9.
- 2026-11-20 16:36: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-15.md 1530ac1b8123ae53850830094addbc75a6dfbfab0a0eaf64f8f5e36c4357ac8a
- 2026-11-20 16:44: Back promovido (!95, homolog 9e6b5e81: B1 + K-447 + K-449, K-439) e publicado (pipeline 192504, /health/live 200). Volta do L3 feita: E1.8 (fotografias e docs:check rc=0) e E1.9 (telas e notas; 432 vitest); commits 7d7100c4 e 24999aa7 no remoto. Delta E1.10.
- 2026-11-20 16:44: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-8.md fe805855aec58ef720511cdc96b135344e33991c1bd45a5661982a764c181bbb
- 2026-11-20 16:47: E1.10 delta do review dos lotes L1 a L3 aprovado em 24999aa7 (A1 a A5 resolvidos; A6, data das versões, ajustar se o merge for noutro dia; A7 e A8 recomendados no K-462). Plano confirmado na develop e na homolog do back. Decisão técnica do Jarvis: os lotes L1 a L3 entram já na develop e na homolog (a feature/110-te-lotes vira lote), e o L4 em diante sai de branch nova a partir da develop. Delta do QA E1.11 antes.
- 2026-11-20 16:47: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-8.md 64613efa4bf546dc1d6cde39249323f7cacce7daabb70f3bcdb77b1cbc056302
- 2026-11-20 16:53: E1.11 delta do QA do L3 reprovado só pelo e2e ET-06 (estrategico-011-lote1.spec.ts:75 espera abas no E9); docs:check ok, 432 vitest, link antigo ?e1= sem erro. Volta curta E1.12.
- 2026-11-20 16:53: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-16.md 159273ec0d2d0ecf85bc24eabd37961c14b08f710642a473f40429bdc6529037
- 2026-11-20 16:55: E4.5 feita (982c15e, sem push): padrão 10 + Outros no Barras (agruparMaiores), migrados S12, O17, motivos, O19, T5, T7, E7 e AP-PROJETO; review do S12 atendido; 413 vitest. Pendentes declarados: O14 (o back já corta em 10, precisa da lista inteira na API), E2 (eixo trimestre), teste do CartaoMotivos, CA-19 e rolagem do CA-9. Portões E4.9 a E4.11.
- 2026-11-20 16:55: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-9.md 3b91d7aadcff48204e8a49f65e81ed2ddc92725636d979bf2a88f737534ff1e1
- 2026-11-20 16:55: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-9.md eeafc81fdfb0c64f13e3a9b759afeb209c1c5322eafbd00d1f95d31807a12fb0
- 2026-11-20 16:55: brief selado docs/briefs/111-taticas-estrategicas-e-telas-ux-designer-4.md a4e8ab54363a0e728278a007d4ece8610acd84082d37a24ef67d5b74971b6804
- 2026-11-20 16:59: E1.12 ET-06 reescrito (0582d9a4) e pareceres em bd081297 no remoto. E4.11 UX dos gráficos aprovada sem bloqueante (A1, A2, A3 = CA-19, A4, A5 = O14 na API, A6). QA final E1.13.
- 2026-11-20 16:59: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-10.md e0f76f548da7ac13b5f1d05fd15c62015d467368b42c2c8706704fc40aed26aa
- 2026-11-20 17:03: E1.13 QA final dos lotes L1 a L3 aprovado em bd081297 (34 e2e verdes). Lote do back com a te-lotes e worktree do L4 pela fila1030. E4.9 review dos gráficos reprovado: A1 (frase do E7 não fecha com o total por causa das categorias abaixo de 20), A2 (teste do CA-12 não pega soma de percentuais), A3 (rótulo Sem sistema informado ainda sem teste firme; reincidiu); A4 O19 Não classificado: decisão técnica do Jarvis, fica por último e fora de Outros, como antes. Volta única depois do QA E4.10.
- 2026-11-20 17:18: E4.10 QA dos gráficos reprovado: A1 CA-19 não feito, A3 O14 fora do padrão; 854 vitest e 173 de 177 e2e (4 alvos de toque já na develop); S12 com 40 sistemas conferido em jsdom; mutante da barra Outros derruba 7. Volta única E4.12; O14 em sequência (E4.13, a API devolve a lista inteira), não é corte de escopo.
- 2026-11-20 17:18: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-17.md 894a10fe61fcd96e5cc21c3566078fd2a844fa73f95fe6ff9f455e490d52b8db
- 2026-11-20 17:20: E4.8 feita (5d3dbe5): typecheck sem erro com 0.4.0; teste do recorte; 7 testes com expectativas do mock antigo ajustadas; cobertura 2067; e2e 278 de 280 (CA-20 e CT-51, já corrigidos na fix/ca20). Lote pacotes + CA-20 pela fila1031; review E4.14.
- 2026-11-20 17:20: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-10.md 67619cc73c075641d87e0c3917398c0cf01a407a7373e21a97ef7ebad73545d2
- 2026-11-20 17:21: fila1030: lote L1 a L3 sobre a develop b040fb7e: pronto caiu no prettier de 2 arquivos; pg 395 de 397 (painel-real-f6.pg (d) e (d0) esperam T7 sem dado real); e2e 34 verdes. Não mesclado. E1.14.
- 2026-11-20 17:21: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-5.md df6a184e6de4d6d3be120e97e7efb19a4e37994fe2268e9fa3cbdf925aa0bd44
- 2026-11-20 17:26: E4.14 review dos pacotes 0.4.0 aprovado em 5d3dbe5 (teste novo cai com o 0.3.0; números novos iguais à semente do mock do back); A1 e A3 recomendados; A2: a Visão geral do front ignora semDadoReal (parte de front da E2.321 nunca portada): cartão K-463. Lote pacotes + CA-20 liberado (fila1033). O14 na API: cartão K-464 (etapa E4.13).
- 2026-11-20 17:36: E4.12 volta dos gráficos feita (3490a36): E7 fecha o total, planejarBarras testado, rótulo do S12 firme, CA-19, Total só quando soma, margem do valor medida, O19 com Não classificado por último; 1673 vitest. Deltas E4.15 a E4.17.
- 2026-11-20 17:36: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-11.md b0f3f30a2471257abed7f528f30afa6e4dbcd3582a768d1fccaaf2dfbb6d2ecd
- 2026-11-20 17:36: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-11.md cebc57120e38633e7242dc124c4c6965e7216e34426271fc585c1d330d13d108
- 2026-11-20 17:36: brief selado docs/briefs/111-taticas-estrategicas-e-telas-ux-designer-5.md 74bcf3b64e87eb9d4cdafa66dffa855cfdb57d8fdf4ec47ea7b4862c33bc22f7
- 2026-11-20 17:41: fila1032: lote L1 a L3 (943a7dac) caiu na cobertura do packages/metricas (1 ramo de 2099) e no pg (d) T7 com corpo igual ao do mock; e2e não rodou (porta 4173 ocupada pelo outro lote, ambiente). Não mesclado. E1.15.
- 2026-11-20 17:41: fila1031: lote pacotes 0.4.0 + CA-20 com e2e verde (98) e pronto caído só no prettier de um teste e2e do CA-20; fila1035 manda formatar, commitar e refazer.
- 2026-11-20 17:41: E4.15 review delta dos gráficos reprovado: A5 bloqueante, o total da frase não soma a categoria fixa no fim (O19), igual ao A7 da UX. Volta única espera o QA E4.16.
- 2026-11-20 17:41: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-6.md e0e0a5cdbc6e97ab1711d574fae4b92b03bd33a3980fde59de9f18dddb9e2d60
- 2026-11-20 17:42: fila1035: prettier do teste e2e do CA-20 commitado (81fa3a5d, só formatação conferida); lote pacotes 0.4.0 + CA-20 relançado.
- 2026-11-20 17:46: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-7.md 3806b2c5f95011c79d83c268f1b0fc41ed98094a335fc1aa4317636726ee47eb
- 2026-11-20 17:47: fila1036: worktree back-o14-lista (feature/111-o14-lista, b040fb7e). E4.13 disparada: O14 devolve a lista inteira de forma aditiva no contrato.
- 2026-11-20 17:47: E1.15 feita sem commit (te-lotes): teste novo visaoGeral.eiSemFonte cobre visaoGeral.ts:336 (metricas 2099/2099, 1534 testes); pg (d) exige corpo diferente do mock só quando o mock tem dado, portão do mapa igual; tsc do server rc 0. Commit e lote pela fila1037.
- 2026-11-20 17:55: E4.13 feita sem commit (back-o14-lista): porArea.todas e porSistema.todas aditivos, itens e demais iguais; pacotes 0.5.0; contratos 241, metricas 1531, server 3056. A 0.5.0 estava reservada à fix/110-o14-mapa-real (mesmo blocoOrigem): ordem com o tech-lead na E4.18. Commit pela fila1038.
- 2026-11-20 17:59: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-12.md 4677e4d79c4bd8c7a3624c38c1dca93f3c6a59550cac7b93a9a18011771b5d9e
- 2026-11-20 17:59: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-12.md 79e84bd34265683013760e1e516d28e154e9c658f31f09977262bb5559b6cdea
- 2026-11-20 18:00: fila1038: O14 lista commitada (7cd4a54f). fila1037: E1.15 commitada (e6c1080f), lote L1 a L3 em curso. Review E4.18 e QA E4.19 do O14 disparados em paralelo.
- 2026-11-20 18:03: fila1031: lote pacotes 0.4.0 + CA-20 verde (pronto rc 0, e2e 98). OK do Jarvis pela fila1039 (reviews E4.14 e E3.4; 81fa3a5d só formatação): MR, merge, promoção e publicação.
- 2026-11-20 18:04: E4.18 review do O14 lista reprovado: A1 todas obrigatório quebra o gate de contrato (docs:check INCOMPATÍVEL); A2 contraria a DECISÃO DO DONO de 2026-11-19 20:45 (pedido 110: O14 pelo campo 49 Origem da demanda, 6 opções, em vez de área e sistema). ERRO-JARVIS: a E4.13 foi aberta sem conferir as decisões do dono do 110 sobre o mesmo contrato. Decisão técnica do tech-lead: a fix/110-o14-mapa-real (aprovada em review e QA) entra primeiro e leva a 0.5.0; a feature/111-o14-lista não entra (E4.13 e E4.19 superadas); no front o O14 passa a ler porOrigem (6 categorias, a G-1 mostra todas). fila1040: merge da develop na o14-real; E4.20 a seguir.
- 2026-11-20 18:06: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-8.md fc7b89f84bebd599a1f2278e8aee529e761f7d0cac2287219742b148a2a5ce7d
- 2026-11-20 18:06: E4.16 QA delta dos gráficos: A1 CA-19 resolvido (mutante do limite de 40% derruba 2), E7 e S12 fecham o total, Total só quando soma, O19 com Não classificado por último; 1673 vitest; 18 de 20 e2e a 375 px (2 alvos de toque já conhecidos da develop). Resta só o A3 (O14), que sai desta branch para a E4.22 (O14 por Origem, decisão de 19/11 20:45). E4.19 QA do O14 lista aprovado, mas superado pela E4.18. Volta E4.21 com o A5 do review e o A7 da UX.
- 2026-11-20 18:07: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-18.md d9aebbab7cd983a7e2d33eb4d3b8be88ba304f7c15cb8fab4fb32279e4bf369e
- 2026-11-20 18:18: K-457 não reproduz na develop do back (forge-check docs rc 0 na worktree k457-docs-antigos): fechado sem mudança.
- 2026-11-20 18:23: E4.20 feita sem commit (o14-real): 11 conflitos resolvidos (porOrigem com semCampo; listas de sem-dado da develop), hashes novos do mock (base 1e620137), pacotes 0.5.0, changelog de mudança que quebra, aceitas.json vazio; contratos 241, metricas 1532, mock 271, server 3057, web/src/data 81; docs:check ok. Hash pelo gerador, commit do merge e push pela fila1043; depois delta de review e QA.
- 2026-11-20 18:27: fila1043: merge da develop concluído na fix/110-o14-mapa-real (48318273), hashes pelo gerador (base 1e620137, BusinessMap 8e8e31a8). Deltas E4.23 e E4.24. fila1044: worktree te-l4 a partir da te-lotes, para o L4 não esperar o merge do L1 a L3.
- 2026-11-20 18:28: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-13.md 9ed14d345eb0c7e6cd2dc2f6026007bba1c9f7f6eed2c20c3f46da97370c0a0a
- 2026-11-20 18:28: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-13.md b20f7b4d896ff04cbc24fbd594474f024525c5f56e2f959b814e1b0d6f31cc90
- 2026-11-20 18:31: E4.23 delta do review do O14 por Origem aprovado em 48318273 (conflitos, hashes, 0.5.0, changelog e aceitas conferidos); A6 e A7 recomendados (comentário da base anterior no nucleoMock.paridade e título do qa-f6-painel) viram cartão; parecer sem commit na worktree o14-real. Espera o QA E4.24.
- 2026-11-20 18:31: fila1031: pacotes 0.4.0 (!58) e CA-20 (!59) mesclados na develop do front (22963b5); promoção e publicação em curso. fila1044: worktree te-l4 (feature/111-te-l4, e6c1080f). E1.16 L4 disparada.
- 2026-11-20 18:31: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-9.md 858738e1385eb2c84b8b326a816e5e590831fe9b10175944eafe1e5aacda3d9c
- 2026-11-20 18:32: fila1034: worktree front-k463 (fix/111-k463-visao-geral-sem-dado, 22963b5f). E2.15 K-463 disparada.
- 2026-11-20 18:33: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-19.md 5ef1da0e199793c0ccadf3f44be84c07cc8cf399e9d315555085c425b6a7f798
- 2026-11-20 18:34: fila1037: lote L1 a L3 (e6c1080f) caiu de novo: pg (d) T7 com corpo igual ao do mock (a correção da E1.15 não resolveu), cobertura de ramos do web 5921/5922, e2e 33 de 34 (espera-invisivel Operacional a 1280 px estourou 30 s, provável carga). Não mesclado. E1.17.
- 2026-11-20 18:35: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-10.md afbe28291461734b1f4508168a06a3b80a94ea7500068ac25f13bf8d95e7fc1f
- 2026-11-20 18:35: E4.21 feita (7d881b4 no front-graficos): volumeFixas no planejarBarras, a frase do O19 fecha com 1.722; teste cai sem a correção; charts 72 verdes; a suíte de features não terminou no tempo do agente. Deltas E4.25 e E4.26. E1.17 disparada.
- 2026-11-20 18:39: fila1031: FILTROS DA SUSTENTAÇÃO NO AR na homolog (pacotes 0.4.0 !58 e CA-20 !59 na develop do front 22963b5; promoção !60, homolog 71c20d3b, pipeline 192513, deploy 9419 18:36; bundle conhece a chave recorte; /api/v1/filtros/acelerato 200). fila992: F5 em conflito com a develop do front (5 arquivos); merge em andamento pela fila1045, react-frontend resolve. Briefs E4.25 e E4.26 sem selo (Revisar-sha da branch do front): carimbo pela fila1045.
- 2026-11-20 18:40: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-20.md 24868f9ea89e7f3a3446b0a7c93f4a565c41f92e050c80bb4480a9c9734bcb01
- 2026-11-20 18:42: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-14.md 514ce1f25fad3a817f9764088ce3ddce6a173d345f51d8aa57512701e4043aee
- 2026-11-20 18:42: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-14.md 063dfc782f75cacc1aeef6944845540b3c4083f30af0eac9a90c03cb88873006
- 2026-11-20 18:43: E2.15 K-463 feita (03f0421 no front-k463): a Visão geral mostra cada parte de semDadoReal no lugar, com EstadoSemDadoReal e motivo, sem número; 219 vitest; e2e b3-sust-ei-vg 19 de 20 (SUS-17 recorte da Sustentação, fora do que mudou: assistente confere na develop). A parte S1 do semDadoReal não tem lugar na Visão geral: vai à revisão de UX. Push e carimbo pela fila1046. E2.16 F5 conflitos disparada. Deltas E4.25 e E4.26 dos gráficos disparados (carimbo fix/111-graficos-muitas-categorias no back).
- 2026-11-20 18:44: E4.25 delta do review dos gráficos aprovado em 7d881b4 (A5 resolvido; A4 recomendado vira cartão). forge-check docs acusa sem frontmatter docs/qa/110-e2e-develop-vermelho.md e docs/qa/111-filtros-sustentacao.md (diagnósticos do QA na worktree front-graficos): acerto do QA antes do commit dos pareceres. Espera o QA E4.26.
- 2026-11-20 18:45: E4.24 delta do QA do O14 por Origem aprovado em 48318273 (contratos 241, metricas 1532, mock 271, server 3057, web/src/data 81; hash da base conferido). Lote do O14 pela fila1047 (pareceres, pronto, pg, e2e, MR, promoção, publicação e pacotes 0.5.0).
- 2026-11-20 18:48: E1.16 L4 feita sem commit (te-l4): t12 conta a volta do compromisso para coluna de ordem menor no mesmo quadro, trabalho para backlog não conta, sem área em Área não informada por último, versão criterio-2026-11-20-t12-retorno-antes-do-compromisso; T12 fora do mapa real; metricas 1543 com 100%, server 3024. Commit pela fila1048; review E1.18 e QA E1.19 depois.
- 2026-11-20 18:48: E2.16 F5 conflitos resolvidos (4 arquivos com git add; provedor igual ao HEAD da F5 sem a duplicata do persistirId; texto do PV1 da develop; spec com o lado F5); preferencias e percepcao 113 verdes; e2e ocultar-lembrado 4 verdes. Parecer da F2 fica com a develop. Commit do merge pela fila1049; review E2.17.
- 2026-11-20 18:56: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-15.md 2e4ae617d32e5a7da48fb2e3e27cfc380deb07a126a8df7b0cb15e753540ee5b
- 2026-11-20 18:56: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-15.md e17e9a6b13acc240b90c91e71d0606e5e0c91554c4e1f291e4740cc1584fcc56
- 2026-11-20 18:56: brief selado docs/briefs/111-taticas-estrategicas-e-telas-ux-designer-6.md 7d3b3f97e2767b16044e6d2090eb12e7e77a79218a1b67395ee4ba6d69e62dd2
- 2026-11-20 18:57: fila1046: K-463 no remoto do front (03f04213); carimbo no back. Review E2.18, QA E2.19 e UX E2.20 disparados em paralelo. fila1050: worktree te-l5 depois do commit do L4.
- 2026-11-20 18:57: E1.17 feita sem commit (te-lotes): caso (d) compara com um terceiro app sem as extensões do seed (o mock e o real leem o mesmo banco; o T7 não lê extensão); teste novo cobre CartaoEI.tsx:172; tsc do web e do server rc 0; a cobertura completa do web não fechou com a máquina em carga 14 a 17 (dois testes de outras telas estouraram tempo). Commit pela fila1051; lote do L1 a L3 depois do O14 e do merge da develop, sem outro lote junto.
- 2026-11-20 18:58: E2.20 UX do K-463: aviso claro (mesmo EstadoSemDadoReal); S1 fica coberto pelo cartão do nível Sustentação, sem lugar próprio. A1 bloqueante: a FaixaAtencao diz Nada pede atenção agora com partes sem dado real (passar estado parcial ou sem-dado-real). A2 a A4 recomendados. Revisão gravada por engano no repositório do Jarvis: o assistente move para a worktree front-k463 (fila1052). Volta única depois do review e do QA.
- 2026-11-20 18:58: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-16.md 0ae427139a3d657cafee73fcd7ab6780cb035982f53ae28f59ab66898235c4fc
- 2026-11-20 19:00: fila1048: L4 commitado (2efb7c22); review E1.18 disparado (QA E1.19 espera a máquina aliviar). fila1049: merge da develop na F5 concluído (2ed2dda); review E2.17 espera o carimbo (fila1053). fila1050: worktree te-l5 (push a repetir).
- 2026-11-20 19:04: E2.18 review do K-463 reprovado em 03f0421: A1 bloqueante, o back tira o S1 do cartão Sustentação sem escala_p (visaoGeral.ts:61) e manda só a parte S1, que o front não lê (o S1 some sem aviso); correção: EstadoSemDadoReal no cartão Sustentação com teste. A2 a A4 recomendados (A4: exportação ignora semDadoReal, cartão). Teste cai sem a correção (mutante HEAD~1). Volta única com a UX A1 (FaixaAtencao) espera o QA E2.19.
- 2026-11-20 19:05: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-21.md 2d842f284f6195534a435d45282c7b382ab6527fc7fdb500abf0504015c4799e
- 2026-11-20 19:05: E2.19 QA do K-463 aprovado (19 vitest; e2e b3-sust-ei-vg e a11y 34 de 34, o SUS-17 passou; mutante morto); A1 recomendado (falta e2e com semDadoReal na Visão geral). Parecer gravado no repositório do Jarvis por engano: fila1054 move. Volta E2.21 disparada (review A1 S1 + UX A1 faixa de atenção). fila1051: E1.17 commitada (e54fd809), push falhou (rede do GitDev sem rota).
- 2026-11-20 19:06: fila1052/1054: revisão de UX e parecer de QA do K-463 movidos para a front-k463. fila1019: lote da F10a com pronto rc 0 e e2e 79 de 81 (COMP-01 estourou 30 s nos dois tamanhos, carga alta): refaz só o spec com a máquina livre (fila1055).
- 2026-11-20 19:07: E1.18 review do L4 reprovado em 2efb7c22: regra conforme à Q-4; A1 bloqueante, o teste da menor ordem de compromisso sobrevive a 2 mutantes; A2 recomendado (data da versão de critério muda se o merge for outro dia). Volta E1.20; QA E1.19 no head da volta.
- 2026-11-20 19:07: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-11.md 260e1800fad317e0479014100f2222f81a1177d2de8b86b5db22823783956bcb
- 2026-11-20 19:07: E1.20 volta do L4 disparada. E4.26 QA delta dos gráficos: delta escrito (features 1.601 verdes, charts 72, mutante do volumeFixas morto, A3 do O14 fora desta branch), sem bloqueante aberto; o campo parecer do topo ainda diz reprovado, à espera do fim do agente.
- 2026-11-20 19:09: E2.21 volta do K-463 feita (594c238): S1 com EstadoSemDadoReal VG-S1 no cartão Sustentação; FaixaAtencao parcial ou sem-dado-real; 4 testes no formato real da API; mutante derruba 3; 223 vitest. Deltas E2.22 a E2.24.
- 2026-11-20 19:09: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-18.md 3d5ec201b001a03c74038efd68e10136a7fe44d981d9941b0d4aa19d925403f9
- 2026-11-20 19:09: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-16.md 62c0495d7aae91b1ba59dabead1e7b65436f84a73bc4639fb1b463bcc0b18df3
- 2026-11-20 19:09: brief selado docs/briefs/111-taticas-estrategicas-e-telas-ux-designer-7.md f20817c2568b8c7f4a41c6ec6111093da9dab27cf587711ee8d4cda6ed6e3fe4
- 2026-11-20 19:11: E2.24 delta de UX do K-463: A1 resolvido (faixa parcial ou sem-dado-real); S1 claro; A5 (rótulo S1 sem nome) e A6 (S1 fora da lista; motivo técnico escala_p) recomendados, viram cartão.
- 2026-11-20 19:15: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-19.md 0c8c36bbcbabbe70c05f3994acaa12a3b3bef7f4ab5cf68a3ea752ff6d3ee8e0
- 2026-11-20 19:16: fila1053: rede voltou; carimbo da F5, te-l5 (2efb7c22) e te-lotes (e54fd809) no remoto. Review E2.17 do merge da F5 disparado. E1.20 volta do L4 feita sem commit (t12.test.ts com it.each; os 2 mutantes caem; 25 testes; metricas rc 0): commit pela fila1056.
- 2026-11-20 19:16: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-17.md c9274e9f983d5c90e074e4ed8b027a96c6e7cab241e683adcc5a3c69b308772c
- 2026-11-20 19:17: E2.22 delta do review do K-463 aprovado em 594c238 (S1 e faixa resolvidos; A2 parcial, A5 novo, A3 e A4 recomendados viram cartão). Espera o QA E2.23.
- 2026-11-20 19:17: E2.23 delta do QA do K-463 aprovado em 594c238 (23 vitest, 34 e2e, mutante da faixa morto; A2 e A1 recomendados). K-463 aprovado nos três portões: pareceres, lote, MR e homolog pela fila1057.
- 2026-11-20 19:18: E4.27 parecer de QA dos gráficos aprovado (sem bloqueante; frontmatter em 110-e2e-develop-vermelho e 111-filtros-sustentacao). Gráficos aprovados nos três portões: pareceres, merge da develop, lote, MR e homolog pela fila1058, com prioridade. fila1056: teste do L4 commitado (8120fdbe); QA E1.19 e delta do review a seguir.
- 2026-11-20 19:19: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-20.md f88f5e65714b8bf88128a24e9ac89a7c1998157cad4df41786a5be3509738351
- 2026-11-20 19:19: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-18.md ccc311209efed14ba53bf1258832a8f6abdade4554f554d510783061024ed4c4
- 2026-11-20 19:19: E2.17 review do merge da develop na F5 aprovado (2ed2dda; resolução igual a um dos lados em cada arquivo). OK pela fila1059. Delta do review E1.21 e QA E1.19 do L4 disparados no 8120fdbe.
- 2026-11-20 19:22: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-12.md cbe76f54b75c09454bf79816b2c4098144835bbc922c122b512fad2c52ccdae0
- 2026-11-20 19:22: E1.21 delta do review do L4 aprovado em 8120fdbe (os 2 mutantes caem); A2 recomendado (data da versão de critério). Espera o QA E1.19. E1.22 L5 disparada na te-l5.
- 2026-11-20 19:27: E1.19 QA do L4 aprovado em 8120fdbe (metricas 1545, server 3024; mutante menor ou igual morto; fronteiras de mesma ordem e volta dupla sondadas). L4 aprovado: pareceres e lote na cadeia do back depois do L1 a L3 (fila1061).
- 2026-11-20 19:28: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-13.md b066f6e5144fcd57f535c5e158af9b4baee6876d4748c1e37baab022f4c2a2e2
- 2026-11-20 19:28: fila1060: worktree te-l6 (feature/111-te-l6, 8120fdbe). E1.23 L6 disparada, em paralelo ao L5.
- 2026-11-20 19:34: E1.22 L5 feita sem commit (te-l5): E4 deriva Evoluir e Manter das filhas concluídas por fatiaT3De, proporcional (Q-13 C), sem filha concluída em iniciadosSemEntregaConcluida (Q-13b); constante NATUREZA_DA_FATIA_T3; versão de critério; contrato aditivo (campo opcional, n fracionário); E4 entra no mapa real (primeira publicação, Q-9: o review confere); metricas 1550 com 100%, contratos 242, server sem pg verde. Front precisa tratar n fracionário e a contagem à parte (previsao.tsx): etapa do front depois. Commit pela fila1062; review E1.24 e QA E1.25. Worktree te-l7 pedida.
- 2026-11-20 19:37: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-21.md 225f0b90649b8804f4ea56e307d378198e65caf2a9f45154c3a1282174cfb464
- 2026-11-20 19:37: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-19.md 5f6fc6c1919cf048a971095c36131efae2cc6aea1761999b20b57a745cf05839
- 2026-11-20 19:37: fila1062: L5 commitado (583c177a). Review E1.24 e QA E1.25 disparados.
- 2026-11-20 19:40: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-14.md 9e863469231fe0671f45cdeb21361022f3e2b5c9dc4b7fac038bd0b3244c65dc
- 2026-11-20 19:40: fila1062: worktree te-l7 (feature/111-te-l7, 92026ee9). E1.26 L7 disparada (migração e GRANT: portão de segurança na revisão).
- 2026-11-20 19:42: E1.24 review do L5 reprovado em 583c177a: regra conforme Q-9, Q-13 C e Q-13b; A1 bloqueante, o E4 entra no mapa real mas o front publicado mostra n fracionário arredondado e não mostra a contagem à parte. Decisão técnica do Jarvis com o tech-lead (opção a do review): o E4 fica fora do mapa real neste lote; entra numa etapa própria depois que os pacotes com iniciadosSemEntregaConcluida forem publicados e o front mostrar o n com casas decimais e a contagem à parte (o front não lê o campo novo sem o pacote novo, então a opção b não fecha). A2 e A3 recomendados viram cartão. Volta única com o QA E1.25.
- 2026-11-20 19:44: E1.25 QA do L5 aprovado em 583c177a (metricas 1550, contratos 242, server 3057; 5 de 5 mutantes mortos); A1 recomendado (soma com frações de 1/3) vira cartão. Volta E1.27 com o A1 do review (opção a).
- 2026-11-20 19:44: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-15.md 2cf7b33e9e8a8f1cf2e0303772f9f4c67100f5f5ffc229bf3e99fd5c7b65afb1
- 2026-11-20 19:54: E1.23 L6 feita sem commit (te-l6): marco entrada_compromisso_em sem fallback; prazo pela versão vigente na entrada; replanejamentos depois dela; semEntradaNoCompromisso opcional no contrato; versão de critério; leitura nova do prazo por versão no server; mock com histórico (hashes da extensão mudaram); metricas 1557 com 100%, server 3029. O E6 fica fora do mapa real: para entrar, precisa de GRANT por coluna em dim_card_versao para a API (card_id, vigente_de, data_acordada; nunca responsaveis), com o security-engineer (cartão K-471), e da confirmação em ref_coluna de que a coluna Comprometido do quadro do Gerente tem papel compromisso (consulta do dono na homolog). Commit pela fila1063; review E1.28 e QA E1.29.
- 2026-11-20 19:56: E1.27 volta do L5 feita sem commit: E4 fora de METRICAS_ORIGEM_REAL, testes do mapa desfeitos; campoDisponivel do E4 segue true (o cálculo não usa mais a extensão; a origem é que segue sem dado); contratos 241, metricas 1550, server 3024. Commits pela fila1064; delta do review a seguir.
- 2026-11-20 19:57: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-22.md 154b458d5acee32e37ce4bec8921b4b357ca38118b8622e0f1f05663f8dad3c5
- 2026-11-20 19:57: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-20.md f11d16e422ae741a3df65621600e0240d48f576129f13bfa6f72f7b1d1edacf8
- 2026-11-20 19:57: fila1063: L6 commitado (7fc4729b). Review E1.28 e QA E1.29 disparados.
- 2026-11-20 21:32: E1.29 QA do L6 aprovado em 7fc4729b (metricas 1557, contratos 242, mock 271, server 3029; 4 mutantes mortos). Espera o review E1.28.
- 2026-11-20 21:32: E1.28 review do L6 aprovado em 7fc4729b (Q-10 refeita e Q-16 cumpridas; leitura nova não roda na base real enquanto o E6 está fora do mapa); A1 a A5 recomendados: A1 vira pergunta ao dono antes do K-471 (prazo que some conta como replanejamento?), A2 o front precisa mostrar semEntradaNoCompromisso antes do mapa real (entra no K-471), A3 a A5 cartão. L6 aprovado: pareceres e lote na cadeia do back (fila1065).
- 2026-11-20 21:32: Dono: "faca o 1 e 3, sem parar, vou ficar fora por um dia". Recibo dado; decisão gravada; Q-18 pendente, sem travar.
- 2026-11-20 21:34: fila1064: L5 com a volta (5740c451) e os pareceres (d15b706a) no remoto. Delta do review E1.30.
- 2026-11-20 21:35: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-23.md ba2afca9e8716ff2015cdd41853a95e9a23637ac457733012a98ed4ce5b7317f
- 2026-11-20 21:35: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-21.md 84d91e317929f9bab1832ff437802aeedd4ad48a6617bb727aa7fb9e79a8b294
- 2026-11-20 21:36: fila1065: o parecer de QA do L6 não está na worktree te-l6 (a instância relatou, o arquivo não ficou): E1.31 regrava. fila1066: o push do L5 travou com a máquina suspensa (cerca de 20:00 a 21:25), sem erro de hook; refeito. Delta do review E1.30 do L5 disparado.
- 2026-11-20 21:38: fila1058: lote dos gráficos (d99bf0fb, com pareceres e merge da develop 8fa51d08) caiu na cobertura do web (ramos 99,79%) e em 2 e2e de alvo de toque do apontamento a 375 px (24 e 34 px contra 44), já vermelhos na develop (QA E4.10). Não mesclado. Volta E4.28 para a cobertura; os 2 e2e o assistente confere na develop.
- 2026-11-20 21:38: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-22.md b42b4c7f674b4731442a7ef8ef64abee063f35de75609c3ef6a585da86cb7480
- 2026-11-20 21:39: E4.28 disparada (cobertura do web nos gráficos); fila1070: os 2 e2e de alvo de toque do apontamento conferidos na develop. fila1068: pareceres do L6 commitados (ed9d4e3a). E1.30 delta do review do L5 aprovado (fila1069).
- 2026-11-20 21:39: E1.26 L7 feita sem commit (te-l7): anterior_a_coleta (opcional, ausente = falso, para não mudar o hash do mock); migração 0046_bm_fato_vinculo com chave de idempotência, só predecessor, sem coluna de pessoa; GRANT por nome como projeção (API só SELECT; projetor sem DELETE); projetor deriva do linked_cards do staging sem recoleta; versão de critério; T13 fora do mapa real (decisão separada); nota do cartão no front fica para o react-frontend (cartão). pg não rodado. Commit pela fila1071; review E1.32, QA E1.33 e segurança E1.34.
- 2026-11-20 21:44: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-24.md be44158d3a1e42b301fbc5e08be0780362864b1c2429dcb82853e0ccaf5bc67f
- 2026-11-20 21:44: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-22.md 2f88c826be37c5b8e4d4246a2bba080661631eeb91e31ebd1895d921c8e49cf3
- 2026-11-20 21:44: brief selado docs/briefs/111-taticas-estrategicas-e-telas-security-engineer-1.md fd609bdc028a17af0578e164a9858dc33055e45351549e56ff4f205666d3a08f
- 2026-11-20 21:44: fila1071: L7 commitado (efc87564, 25 arquivos, sem a cópia do plano). Review E1.32, QA E1.33 e segurança E1.34 disparados em paralelo.
- 2026-11-20 21:47: E1.34 segurança do L7 aprovada em efc87564, sem achado (sem coluna de pessoa; GRANT por nome ancorado; allow-list intacta; SQL parametrizado; nunca sobrescreve histórico); depende do pg verde no lote. Observação ao arquiteto: DELETE do coletor em fato_vinculo sem uso (defesa em profundidade, igual ao fato_bloqueio). Esperam o review E1.32 e o QA E1.33.
- 2026-11-20 21:51: E1.33 QA do L7 aprovado em efc87564 (metricas 1548, mock 271, server 3037; mutante de anterior_a_coleta morto; projetor-vinculo.pg fica para o pg do assistente). Espera o review E1.32.
- 2026-11-20 21:52: E1.32 review do L7 aprovado em efc87564 (13 de 16 mutantes caem; 2 guardas sem teste); A1 a A5 recomendados viram o cartão K-473; A6 teto excedido (232 linhas) registrado no MR; A7 data da versão. L7 aprovado nos três portões: pareceres e lote pela fila1077.
- 2026-11-20 22:41: E4.28 feita (36528a8): cobertura do web 100% nos quatro eixos; testes novos e código morto removido; 6 testes de outras telas falharam na suíte completa com a máquina carregada (fora do diff). Push pela fila1093; delta do review E4.29 antes do lote.
- 2026-11-20 22:41: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-25.md 9970e4a5eb9525322d6aee4ade06c0d99fca110b5673b847aba77ebbec528f42
- 2026-11-20 22:44: E4.29 delta do review dos gráficos aprovado em 36528a87 (nenhuma remoção muda a tela; A6 recomendado: teste da categoria sem valor não afirma a ausência do 0). Lote pela fila1095. O parecer de QA tem o A3 com mais de 300 caracteres (forge-check docs do front): cartão K-465.
- 2026-11-20 23:12: fila1051: lote L1 a L3 verde (pronto 100%, pg 397, e2e 34) e MESCLADO na develop do back (!97, 3f1b3afd). Promoção e publicação na cadeia. O14 em conflito com a develop nova (2 testes do server): fila1104 prepara o merge, node-backend resolve.
- 2026-11-20 23:13: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-16.md 76f553a91c275956b5fc3fc2a706a729236db19585f583613f1ef904d5f0105b
- 2026-11-20 23:13: fila1104: merge da develop 3f1b3afd na o14-real em andamento com 2 conflitos de teste; E4.30 disparada.
- 2026-11-20 23:17: E4.30 conflitos do O14 resolvidos sem git add (o sandbox barra o índice): qa-f6-painel com a lista da branch mais T7, EI_FL2, E5, E1, E9 e EI_FL3; painel-real-f6 com sem dado real T12, O26 e E2; server 3057. Commit do merge e lote pela fila1107; delta do review E4.31.
- 2026-11-20 23:19: publicar-back: L1 a L3 NO AR na homolog (pipeline 192525, deploy 9424, homolog 6227eb00; /health/live 200). fila1044: merge da develop na te-l4 com 3 conflitos (squash do L1 a L3); E1.35.
- 2026-11-20 23:19: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-17.md 5abd42ffd21bb0600c01fe196aed7004dd6f63e39fef0604139466a153ecd540
- 2026-11-20 23:20: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-26.md 4875a0ca2ef1f5bf23f2eb2c589f03d51ecec645e2c184c163361782d881efef
- 2026-11-20 23:20: fila1107: merge da develop concluído no O14 (df4f8231); lote quando a máquina estiver livre; delta do review E4.31 disparado. fila1061 e fila1065: L4, L5 e L6 esperam a E1.35 (conflitos do L4 com a develop).
- 2026-11-20 23:21: fila992: lote da F5 com e2e 60 verdes, pronto caído só na cobertura do web (instruções 99,95%, ramos 99,93%). Não mesclado. E2.25.
- 2026-11-20 23:22: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-23.md 87236865d589a9d4e6fdca9c937bdf88a4be457a788f0c71032810d2f1f9269b
- 2026-11-20 23:22: E4.31 delta do review do merge do O14 aprovado em df4f8231 (58 ids iguais a METRICAS_ORIGEM_REAL; sem achado novo). OK pela fila1108: lote, merge, promoção, publicação e pacotes 0.5.0. E2.25 F5 cobertura disparada.
- 2026-11-20 23:25: E1.35 conflitos do L4 resolvidos sem git add (criterios.ts e o teste com a versão do T12 do L4 sobre a develop; o pg do painel real com o lado da develop); metricas 1545 com 100%, server 3056. Commit do merge pela fila1109; delta E1.36 depois do sha.
- 2026-11-20 23:27: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-27.md 9c1c3a282fb4289a814a73964fd2b5b5cfcc1f0a9be4233d4498b75f6f85ba76
- 2026-11-20 23:28: fila1061: merge da develop concluído no L4 (9631b8c9); delta do review E1.36 disparado.
- 2026-11-20 23:29: E1.36 delta do review do merge do L4 aprovado em 9631b8c9 (cada arquivo igual a um dos lados; diff contra a develop é só o L4). OK pela fila1111, com a guarda da data da versão de critério (não mesclar depois da meia-noite sem ajustar).
- 2026-11-20 23:37: fila1058: lote dos gráficos (9b16779a, sozinho): e2e 177 de 179 (os 2 de alvo de toque já corrigidos no K-459); pronto caiu só no orçamento de tamanho F8 gráficos 135,77 KB contra 135 KB (ADR 0003). Não mesclado. E4.32.
- 2026-11-20 23:38: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-24.md a6eedc93fd178b361e7404229f3b9883561892184bcb92bc77b483c30b84670f
- 2026-11-20 23:45: fila1071: pg do L7 em c4d5fe7c com 382 de 383; a falha é o caso (d) antigo do L1 a L3, já corrigido na develop; some no merge da develop na te-l7 (fila1114).
- 2026-11-20 23:47: E4.32 não cumprida: refatorar o código próprio dos gráficos sem mudar comportamento ganha 0,04 KB; o F8 soma a biblioteca recharts e d3 (cerca de 127 KB) e o código próprio (8,4 KB) num teto só. Saídas: revisar o teto no ADR 0003, tabela sob demanda, alias de d3-time-format, ou cortar texto aprovado (descartada). E4.33 ao arquiteto decidir como emenda do ADR.
- 2026-11-20 23:48: brief selado docs/briefs/111-taticas-estrategicas-e-telas-software-architect-1.md 212bbb217c5a92e545187e34c6169b0f6b6e218e521d60a2fb7991047218df2c
- 2026-11-20 23:51: E4.33 arquiteto: emenda do ADR 0003 proposta em docs/adr/0003-emenda-111-f8-graficos.md (worktree front-graficos): F8a biblioteca 130 KB e F8b código próprio 10 KB; recusa o stub de d3-time-format, a tabela sob demanda e o corte de texto. Afrouxa a P-110-32 = B: vira Q-19 ao dono; os gráficos não entram na develop até a resposta.
- 2026-11-21 00:00: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-18.md 7a09ec0f5a4adfc55e6df2a31455cab32bc4cf93db588695375973d24adda70c
- 2026-11-21 00:00: passou da meia-noite: E1.37 troca a data da versão de critério do T12 para 2026-11-21 antes do merge do L4 (A2 do review); fila1116 segura o merge. L5, L6 e L7 seguem a mesma regra no dia do merge.
- 2026-11-21 00:02: E1.37 feita sem commit: versão do T12 para criterio-2026-11-21-t12-retorno-antes-do-compromisso (criterios.ts e o teste); metricas 1545 com 100%. Commit e lote pela fila1117 (o OK do review vale: é o A2 cumprido).
- 2026-11-21 00:05: E2.25 F5 com cobertura 100% (2315f4e, teste novo nas guardas do provedor de preferências; 2080 testes). Push e lote pela fila1118. Melhoria vista: node_modules defasado do package.json (cartão K-479).
- 2026-11-21 00:12: fila1107: lote do O14 com pronto 100% e pg 397; e2e 200 de 202: EST-02 (E1 3 de 20 juntos) e SIS-CONS-03 (aba Todos os projetos do EI-FL3) vêm do L1 a L3 (Q-5) já na develop, não do O14. fila1119: o assistente confirma na develop e, se cair igual, mescla o O14; correção dos 2 testes em item próprio (E1.38).
- 2026-11-21 00:21: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-25.md 82b7f2f003bbc0824be94b77bdd85fb9c12844b84b1bdb9978bf76781f320409
- 2026-11-21 00:21: forge-check bloqueou (0.47.10 atrás do repositório); o assistente atualizou o Forge para 0.47.12 pela regra do dono e recarregou os plugins (branch forge/upgrade-0.47.12 só local, com o pre-push.local religado num commit à parte: decisão do tech-lead). E1.38 disparada.
- 2026-11-21 00:45: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-28.md 2b754bd2128f22cf3f9d082ad79ec7284fe9c57061207e2394043542d4f0d754
- 2026-11-21 00:46: fila1098: K-459 MESCLADO na develop do front (!70, 175 e2e verdes). fila1121: E1.38 commitada (f06714fe); review E1.39 disparado; o assistente roda os 2 specs.
- 2026-11-21 00:48: E1.39 review dos 2 e2e aprovado em f06714fe (nada afrouxado; EST-02 com N menor que 20, sem abas e sem percentil; SIS-CONS-03 com ramo do FL3); A1 e A2 recomendados, cartão K-480. QA E1.40 disparado.
- 2026-11-21 00:48: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-23.md 16ced6abf4cc7b2060efe26acd83818ec1bb2f9a3cf2acfecfb0b150a65ff4c7
- 2026-11-21 00:48: QA E1.40 dos e2e do L3 disparado. fila1113: K-471 pg 398/398; lote pela fila1123. fila1122: pareceres do K-476 commitados; o K-476 roda na frente dos gráficos (que esperam a Q-19).
- 2026-11-21 01:11: fila1124 e fila1125: a trava da suíte não estava órfã; das 00:50 às 01:09 os lotes do assistente esperaram os e2e do QA E1.40 na l3-e2e. O L4 roda agora; ordem: O14, K-471, K-174 l1 e l2, F5, K-463, K-476, L3 e2e. Lição para a retro: e2e de agente disputa a fila do assistente; disparar e2e de agente só com a cadeia parada. O L3 e2e do assistente sai da fila (o QA prova).
- 2026-11-21 01:12: E1.40 QA dos 2 e2e do L3 aprovado em f06714fe (105 de 105; mutante de abas no EI-FL3 e de percentil no E1 abaixo de 20 morrem). Pareceres e lote pela fila1127.
- 2026-11-21 01:22: brief selado docs/briefs/111-taticas-estrategicas-e-telas-agile-coach-1.md 5cf9312fa1821f2303d6794d82238c84907587e8c0dccf7a4de5bdc12790d45e
- 2026-11-21 01:22: E3.5 retrospectiva parcial da noite disparada (agile-coach, só documento, sem testes).
- 2026-11-21 01:24: E3.5 retrospectiva parcial escrita (docs/retros/111-parcial-21-11-madrugada.md): 6 publicações na homolog com 10 itens; 8 lições (4 ERRO-JARVIS de premissa; pareceres no repositório errado; índice da worktree no sandbox; squash e branches empilhadas; e2e de agente parando a fila; orçamento F8; data da versão à meia-noite; e2e herdados por 11 h); 3 ações e 6 sugestões ao Forge.
- 2026-11-21 01:49: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-26.md 633f041d3e06eaccefae1250b4d29764c61623d714ac9d3b782ee8df7417a892
- 2026-11-21 01:49: fila1131: merge da develop do front na K-445 em andamento (pareceres com a versão da develop); E2.26 disparada para os 8 conflitos de código.
- 2026-11-21 01:51: E2.26 merge da develop na K-445 concluído (50d3126): fontes com o lado da K-445, texto do PV1 da develop, testes das duas; 332 vitest. Push pela fila1132; delta E2.27.
- 2026-11-21 01:54: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-29.md 81c2beb325e02a5a8c2fe0ec4ae7f09f5abee2c7b4ffbce4194626fc82e2e5e9
- 2026-11-21 01:54: fila1132: K-445 no remoto do front (50d31260) e carimbo no back; delta do review E2.27 disparado.
- 2026-11-21 01:55: fila1057: lote do K-463 (com a develop ab891ba3) com e2e 34 verdes e cobertura de ramos 99,96%. Não mesclado. E2.28.
- 2026-11-21 01:55: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-27.md dcec704629cba2d48e91557af6d9c083d0c3ad7927a9ea9a1c6e7251c7bcb7af
- 2026-11-21 01:56: E2.27 delta do review do merge da K-445 aprovado em 50d31260 (união exata dos testes; nada da F5 perdido). OK pela fila1134. Melhoria vista: o brief de delta de merge deve usar git show --remerge-diff, não --cc (vai à retro).
- 2026-11-21 02:15: E2.28 K-463 com cobertura de ramos 100% (50ce401, teste dos ramos sem nível e sem espera no DTO). Push e lote pela fila1137. fila1122: K-476 MESCLADO na develop do front (!73). fila1136: o L4 espera a vez na trava (soltou entre o teste e o MR); entra depois do K-174 l2.
- 2026-11-21 02:29: fila1061: L4 MESCLADO na develop do back (!104, e625462a); promoção e publicação levam também K-120, K-475, K-462, K-174 l1 e K-471. fila1139: merge da develop na te-l5 (data do L5 vira 2026-11-21 na resolução).
- 2026-11-21 02:30: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-19.md 537926af39e9aac126e65b554a80512dca67cea825ef698e2e7b6864be48adb7
- 2026-11-21 02:30: fila1139: merge da develop e625462a na te-l5 com 5 conflitos; E1.41 resolve e troca a data da versão do E4 para 2026-11-21.
- 2026-11-21 02:36: E1.41 conflitos do L5 resolvidos (lado da develop no L1 a L3, L4 e K-462; L5 por cima) e versão do E4 para criterio-2026-11-21-e4-natureza-pelas-fatias-t3; metricas 1552 com 100%, server 3058. O autor editou também o parecer do review (não é dele): o assistente desfaz essa edição (fila1141) e conclui o merge; delta do review depois.
- 2026-11-21 02:37: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-30.md d34c6e3a64c5687f5fa0d87658162d8f8daeabc3fd182f2fa19d904977808968
- 2026-11-21 02:37: fila1141: merge da develop na te-l5 concluído (bf2b0288; edição indevida no parecer desfeita). Delta do review E1.42 disparado. publicar-back: L4, K-471, K-462, K-174 l1, K-120 e K-475 NO AR na homolog (pipeline 192529, deploy 9426).
- 2026-11-21 02:39: E1.42 delta do review do merge do L5 aprovado em bf2b0288 (diff contra a develop é só o L5; E4 fora do mapa; versão de 21/11). OK pela fila1142; depois o merge na te-l6.
- 2026-11-21 02:48: fila1134: lote da K-445 com e2e 31 verdes e cobertura do web abaixo de 100% (linhas 99,98%). Não mesclado. E2.29.
- 2026-11-21 02:49: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-28.md a0510b9bd2a30bcf69757169a894ddb1a8cfea0709a117f9cb05581f00fb4d76
- 2026-11-21 03:10: E2.29 K-445 com o trecho descoberto coberto (732ee8a, .catch da leitura dos marcadores e fonte sem salvarMarcadores). Push e lote pela fila1144. fila1127: L3 e2e MESCLADO na develop do back (!107). fila1139: K-478 pg 398/398. Cartão K-481 (reporter de cobertura).
- 2026-11-21 03:24: fila1142: L5 MESCLADO na develop do back (!108, 0278ca86; pronto 100%, pg 398, e2e 10); promoção e publicação em curso. Próximo: merge da develop na te-l6. K-470 aberto (fila1146).
- 2026-11-21 03:31: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-20.md 089eff35be5a5b5e7cc556fb3b118b3694315768de0d70c8a19e924a3ed10b12
- 2026-11-21 03:31: publicar-back: L5, K-174 l2 e L3 e2e NO AR na homolog (pipeline 192530, deploy 9427). fila1142: merge da develop 0278ca86 na te-l6 com 4 conflitos; E1.43 resolve e troca a data do E6 para 2026-11-21.
- 2026-11-21 03:36: E1.43 conflitos do L6 resolvidos (develop em tudo do L1 a L5 e K-462; L6 por cima) e versão do E6 para criterio-2026-11-21-e6-compromisso-coluna-comprometido; metricas 1664 com 100%, contratos 242, mock 271, server 3063. Merge pela fila1149; delta do review depois. fila1143: K-463 MESCLADO na develop do front (!74), publicação com o K-476.
- 2026-11-21 03:38: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-31.md bfd5c701ec8e905005aae823c8884219df36d6b47cacfd577444036f25a51c4b
- 2026-11-21 03:38: fila1149: merge da develop na te-l6 concluído (39f22607); delta do review E1.44 disparado. fila1148: pareceres do K-470 commitados (e75309e6).
- 2026-11-21 03:40: E1.44 delta do review do merge do L6 aprovado em 39f22607 (diff contra a develop é só o L6; E6 fora do mapa; versão de 21/11). OK pela fila1151; depois o merge na te-l7.
- 2026-11-21 04:05: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-21.md 07ceac54118a0696f7fa9cf84af8724275bc5a3dc01deeb8839ac83adbea9164
- 2026-11-21 04:08: O14 no ar na homolog (pipeline 192532, homolog 347dd5b1) e pacotes 0.5.0 publicados. E4.34 (K-468) feito pelo node-backend sem commit (sandbox); commit pedido ao assistente (fila1161). K-469 liberado (worktree pedida na fila1161).
- 2026-11-21 04:12: K-468 commitado pelo assistente (f28495f0, push sem MR). ERRO-JARVIS: o brief E4.34 declarou o escopo em pastas que não batem com os 3 arquivos pedidos no Entregar; a conferência recusou. Conserto: E4.35, conferência pelo mesmo papel com o escopo certo, sem mudar código.
- 2026-11-21 04:12: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-22.md 48922fb17a9ba8f45689c74aaca403eed769bd41d92a0dca7dd16f31a9146ec1
- 2026-11-21 04:13: E4.35 parou: qa-f6-painel.test.ts reformatado inteiro no commit f28495f0 (+316 -120). ERRO-JARVIS: a liberação de prettier na fila1161 valia para teste dentro do format:check; o server não entra nele. Decisão do Jarvis (técnica, diff mínimo): opção b, E4.36 restaura o arquivo e reaplica só o título.
- 2026-11-21 04:13: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-23.md 08b51357d465416c73a226b33fb260e7710f029ae4b25a983ac35c26d0456096
- 2026-11-21 04:14: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-29.md 94108e86f25b349ec3ea5bb5d56b835c87a809acfee5f30822f22eadc2534c6f
- 2026-11-21 04:15: E4.36 (K-468) feita sem commit: qa-f6-painel.test.ts +1 -1 contra a base, testes verdes; commit pedido ao assistente (fila1166), sem prettier no server.
- 2026-11-21 04:17: entrega conferida cd21511decae1f8d395228493aceb4818333218e
- 2026-11-21 04:17: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-32.md b07cb40306f9b8c1b2a7ac1718acca1a837a0b780537d01af87c54fd6048a628
- 2026-11-21 04:17: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-24.md 311614cac07c4ea23fba9ab3cc8611efcaec4cd4e650322263ee6864aad90aaf
- 2026-11-21 04:19: E4.39 QA do K-468 aprovado sem achados (docs/qa/111-k468-o14-recom.md na worktree, head cd21511d). Aguarda o review.
- 2026-11-21 04:20: E4.38 review do K-468 reprovado em cd21511d: A1 (comentário da paridade sem os dois passos; ERRO-JARVIS: o brief E4.34 resumiu o A6 em vez de copiar o achado) e A2 (export retirado dos contratos 0.5.0 publicados pede 0.6.0). Decisão do Jarvis (técnica, menor custo): restaurar a constante como @deprecated em vez de subir para 0.6.0; volta única E4.40 ao node-backend; o delta do review confirma. Nota ao lote do K-482: o tipo ExtensaoBM do pacote metricas também perde um campo (o front não o usa; grep vazio); o tech-lead decide no lote se pede fragmento.
- 2026-11-21 04:21: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-24.md 2199b869f1ffcecf3a90c7b852937ec8a5e4bf61447d42a664c49a5d16436679
- 2026-11-21 04:22: E4.40 volta do K-468 feita sem commit (A1 com os dois passos; A2 constante restaurada como deprecated; testes verdes); commit pedido (fila1167); depois, delta do review.
- 2026-11-21 04:24: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-33.md 8452770847d193f644e981f6789c8f6bf985f8aaa61cb89f9e965cd92f4d99f6
- 2026-11-21 04:27: E4.37 (K-469) commitada pelo react-frontend (d038f15 (outro repositório)): E4 com uma casa decimal e a contagem à parte; tsc e cobertura vermelhos porque a 0.5.0 também traz o L3 (referenciaP85, segmentoPor) e o O14 (porOrigem), que o front ainda não lê. ERRO-JARVIS: o brief não avisou que a 0.5.0 carrega o L3 e o O14. Decisão do Jarvis (corte por arquivo, um bump só): E4.42 na mesma branch, com a adaptação do L3 e a E4.22 (O14 por Origem no front).
- 2026-11-21 04:27: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-30.md 1bc80aaa63ff7e98f0c654f616d953ec428c6d57b9fbee7778eefb97a0c0abf9
- 2026-11-21 04:28: E4.41 delta do review do K-468 aprovado em 5d4c1a91 (A1 e A2 resolvidos sem versão nova; A3 recomendado: fragmento em Alterado, vira cartão). QA revalida no head novo (E4.43).
- 2026-11-21 04:28: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-25.md cd2e21b0380199f77a163cf7b3495e362d25c1a70fbb1aac0831bf623c1c8ba3
- 2026-11-21 04:30: E4.43 delta do QA do K-468 aprovado em 5d4c1a91. Review e QA no mesmo head; lote da develop pedido (fila1169), depois do K-482. A3 do review (fragmento em Alterado) vira o cartão K-485.
- 2026-11-21 04:38: K-445 (F2b, preferências) integrado na develop do front (MR !76, cc3f4098; pronto e e2e verdes). Segue a promoção e a publicação do front.
- 2026-11-21 04:44: K-445 no ar na homolog do front (pipeline 192533, homolog e3520ceb).
- 2026-11-21 05:13: lote do L6: pg e e2e verdes; pronto do server com 3 falhas de tempo sob carga (load 15 a 29, agentes com cobertura); repetir com a máquina livre (fila1181); não mesclado.
- 2026-11-21 05:22: E4.42 commitada pelo react-frontend (a00979a (outro repositório)): L3 no front (referenciaP85 única, E9 sem seletor, EI_FL3 em segmento único) e O14 por porOrigem; tsc limpo, cobertura 100% com 4 workers (2125 testes); ET-06 do e2e reescrito, sem rodar. Fora do recorte, por efeito da 0.5.0: CartaoEI.tsx e testes de espera-invisivel, coleta/origem e paridade do mock. Textos antigos do O14 em notas.ts:94 e catalogo-metricas.ts:424 nos dois webs viram o cartão K-488. Push pedido (fila1182); depois review, QA e UX.
- 2026-11-21 05:23: brief selado docs/briefs/111-taticas-estrategicas-e-telas-tech-lead-34.md 119bb73c66a64f5c8ee2c68a941f71cc3c7d3d3e72e36b7b4589dbdc1ec61d70
- 2026-11-21 05:23: brief selado docs/briefs/111-taticas-estrategicas-e-telas-qa-engineer-26.md ea8189203cad33f04f14a7c4bad34401722ebac06a26f46ecf07a2cc0cd599b8
- 2026-11-21 05:23: brief selado docs/briefs/111-taticas-estrategicas-e-telas-security-engineer-2.md e32a51f3c658145506d36b8f0ba28a26434f54ff6957677e91c1f0795e9c0ed5
- 2026-11-21 05:23: brief selado docs/briefs/111-taticas-estrategicas-e-telas-ux-designer-8.md df9ac8b15af6e71855eb08a57d4a9a68c1efb60ab854acd958a0ba13ddd36aa7
- 2026-11-21 05:25: E4.46 segurança do lock 0.5.0 aprovada em a00979a4 (outro repositório), sem achado novo. Aguarda review, QA e UX.
- 2026-11-21 05:25: E4.47 revisão de UX reprovada em a00979a4 (outro repositório): A1 e A2 bloqueantes (o E1 do front não acompanhou o L3: seletor e nota de um tipo por vez, contrário à Q-5), A3 bloqueante (nota do E9 falsa com a referência única); A4 a A11 recomendados (A10 e A11 também no web do back, juntam ao K-488). Volta única ao react-frontend quando review e QA fecharem.
- 2026-11-21 05:26: E4.44 review aprovado em a00979a4 (outro repositório), A1 recomendado (CartaoEI.tsx:173, texto projetos sem teste) entra na volta. Aguarda o QA para a volta única.
- 2026-11-21 05:27: E4.45 QA aprovado em a00979a4 (outro repositório), 578 testes; A1 e A2 recomendados (origens do O14 sem teste; e2e frouxos). Volta única E4.48 ao react-frontend com os bloqueantes A1 a A3 da UX, os recomendados de UX do front, o A1 do review e os A1 e A2 do QA.
- 2026-11-21 05:27: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-31.md 6a38746170147e2826fce607f804e3ea10dca3eed392110df40dfcd58150ef1d
- 2026-11-21 05:33: L6 integrado na develop (MR !114, develop 8de0e42b; pronto do server 3066 verdes na segunda rodada com a máquina livre, pg e e2e verdes). Segue a promoção do back com K-478 e K-470; o assistente junta a develop na te-l7 (L7).
- 2026-11-21 05:39: brief selado docs/briefs/111-taticas-estrategicas-e-telas-react-frontend-32.md 9773867299f37b8de3bfdb85e1889bdc699721f1275ad216c04539e61c390a07
- 2026-11-21 05:39: L6, K-478 e K-470 no ar na homolog (pipeline 192534, homolog ae82970e). Risco: os pacotes mudaram desde a 0.5.0 publicada (16 arquivos em packages/, inclusive contratos) e a versão segue 0.5.0; perguntado ao assistente se a publicação sobrescreveu ou pulou (fila1188); a decisão de versão é do tech-lead.
- 2026-11-21 05:40: pacotes: a publicação de 05:38 pulou (nenhum pacote novo); o registro tem só a 0.5.0 de 04:07, sem sobrescrita. As mudanças de packages/ do L6, K-478 e K-470 (e as que vêm com K-482 e K-468) não estão em pacote publicado; a versão sobe uma vez, depois que K-482 e K-468 entrarem, com o tech-lead (cartão K-485 ampliado).
- 2026-11-21 05:42: brief selado docs/briefs/111-taticas-estrategicas-e-telas-node-backend-25.md 2c9618546f4ddc08b9032067c5a9dae6c5af1c3a0cfddebd50a0baac11c2cb0d
- 2026-11-21 05:42: L7 com a develop: 13 arquivos em conflito; o parecer do L4 fica com a versão da develop (assistente, fila1190); os outros 12 e a data da versão do T13 com o node-backend (E1.45).
- 2026-11-21 05:42: E4.49 (K-488 no web do back) feita sem commit: nota, catálogo (inclusive a pergunta do O14) e aviso de sem origem por Origem da demanda; rótulos a 220 px; 396 testes. Decisões do Jarvis (técnicas): o aviso fica com o que o contrato garante (semCampo sem total; N de M pediria mudar o contrato); 220 px mantido nos dois webs por paridade, e o risco de truncar o nome mais longo (cerca de 34 caracteres) vai ao cartão K-490 com a medida a 375 px; o T12 por área solicitante é outra métrica e não muda sem pergunta. Commit pedido (fila1191).
