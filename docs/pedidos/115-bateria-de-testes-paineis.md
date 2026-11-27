# Pedido 115: bateria de testes nos painéis Operacional, Sustentação, Apontamento e Tático

- **Modo:** verificar (QA exploratório e por cálculo independente; correções viram cartões)
- **Objetivo:** achar erros de cálculo, de texto e de apresentação nas métricas dos painéis Operacional, Sustentação, Apontamento e Tático.
- **Clareza:** 2 confirmado; 1 técnico; 0 suposição; 0 perguntas

ORDEM DO DONO (2026-11-26 08:06): "precisotambem de uma bateria de testes nas metricas operacionais, sustentacao e apontamento e taticas. Buscando erros de calculos, texto etc..."

## Escopo
- E1. Erros de cálculo: cada número dos cards conferido contra um cálculo independente a partir da base de origem (regras do briefing seção de cálculo: horas e dias úteis, P50/P85/P95 em 12 semanas, amostra pequena) · `confirmado`
- E2. Erros de texto: Como ler, Como é calculado, títulos, legendas, dicas, unidades, plural e singular, jargão para leigo · `confirmado`
- E3. Defeitos com passos e evidência; cada um vira cartão de correção agrupado por painel e severidade · `técnico`

## Fora do escopo
- Corrigir o código nesta etapa (as correções vêm depois, por cartão).
- Painel Estratégico e Visão geral (não pedidos).

## Critério de pronto
- Um parecer por painel em docs/qa/115-<painel>.md com o que foi conferido, o que passou e os defeitos com passos, esperado e obtido.

## Etapas
- E1.1 (qa-engineer): bateria do painel Operacional (cálculo e texto).
- E1.2 (qa-engineer): bateria do painel Sustentação (cálculo e texto).
- E1.3 (qa-engineer): bateria do painel Apontamento (cálculo e texto).
- E1.4 (qa-engineer): bateria do painel Tático (cálculo e texto).
- E2.1 (software-architect): desenho dos consertos de cálculo da bateria: K-656 (séries mensais perdem o mês parcial inicial) e K-657 (T4: fila cresce e mínimo de 20), com versão de critério (T2.6).
- E2.2 (react-frontend): K-662: O9 com os relógios certos nos textos (decisão 32a) e front na versão dos pacotes que a API usa.
- E2.3 (tech-lead): review do desenho dos consertos de cálculo (115-consertos-calculo.md) e classe de cada lote.
- E2.4 (software-architect): volta do desenho dos consertos de cálculo pelo review E2.3 (corte dos lotes, A5) e o T2 pela decisão P-115-1.
- E2.5 (node-backend): lote B3 do desenho 115-consertos-calculo: situação da fila do T4 em 3 estados com versão de critério (K-657 D1).
- E2.6 (node-backend): volta do B3: lint do teste t4.situacao-fila.test.ts que barrou o envio.
- E2.7 (react-frontend): K-660, textos da Sustentação da bateria (DEF-4 a DEF-9).
- E2.8 (tech-lead): review dos textos da Sustentação (K-660) no head ee0acd6a.
- E2.9 (qa-engineer): QA dos textos da Sustentação (K-660) no head ee0acd6a.
- E2.10 (ux-designer): revisão de UX dos textos da Sustentação (K-660) no head ee0acd6a.
- E2.11 (react-frontend): volta única dos textos da Sustentação (review A1 e A2, UX A1 a A4, QA A1).
- E2.12 (tech-lead): revalida o review dos textos da Sustentação pela volta única.
- E2.13 (tech-lead): code review do lote B3 (situação da fila do T4) no head 8be75ab8.
- E2.14 (qa-engineer): QA do lote B3 (situação da fila do T4) no head 8be75ab8.
- E2.15 (node-backend): volta única do B3 (review A1 situacaoFila opcional, A2 changelog, A4 valor exato do diminui).
- E2.16 (software-architect): documento do aceite na v1 do campo situacaoFila obrigatório do T4 (B3), pela política de mudança e pela ADR 0036 D1.
- E2.17 (tech-lead): revalida o review do B3 pela volta (changelog, teste do diminui) e aprova ou não o aceite na v1 do situacaoFila.
- E2.18 (node-backend): hash do aceite de uso único do T4 (B3) pelo ciclo da política e A5 do review no documento de aceite.
- E2.19 (react-frontend): K-660, textos do Tático da bateria (sem o T4).
- E2.20 (react-frontend): K-660, textos do Apontamento da bateria (A3 a A8, sem o mapa diário).
- E2.21 (react-frontend): K-661, mapa dia a dia do Apontamento com as células zero da biblioteca e marca do mês em andamento.
- E2.22 (node-backend): lote B1a do desenho 115-consertos-calculo (mesesEntre com o mês parcial e versão de critério), com a exceção da P-115-6.
- E2.23 (react-frontend): K-662, testes quebrados pela troca de metricas e mock para 0.6.0 (calibração e sustentação).
- E2.24 (tech-lead): code review do lote B1a (meses parciais) no head 37424bb6.
- E2.25 (qa-engineer): QA do lote B1a (meses parciais) no head 37424bb6.
- E2.26 (tech-lead): code review de quatro itens de front da bateria (K-662, K-661, textos do Tático, textos do Apontamento), um parecer por item.
- E2.27 (qa-engineer): QA dos mesmos quatro itens de front, um parecer por item.
- E2.28 (ux-designer): revisão de UX dos mesmos quatro itens de front, um parecer por item.
- E2.29 (tech-lead): plano em lotes do K-658 (regra 4a na tela com os pacotes 0.7.0 publicados): F0 subir o front para 0.7.0 e os cartões que faltam.
- E2.30 (react-frontend): voltas únicas do K-662 e dos textos do Tático (review E2.26, QA E2.27, UX E2.28).
- E2.31 (react-frontend): voltas únicas do K-661 e dos textos do Apontamento (QA E2.27 e recomendados baratos de review e UX).
- E2.32 (tech-lead): revalida o review do K-661 (dfc28b1) e dos textos do Apontamento (c9ab3ab) pela volta E2.31.
- E2.33 (qa-engineer): revalida o QA do K-661 e dos textos do Apontamento pela volta E2.31.
- E2.34 (ux-designer): revalida a revisão de UX do K-661 e dos textos do Apontamento pela volta E2.31.
- E2.35 (tech-lead): revalida o review do K-662 e dos textos do Tático pela volta E2.30.
- E2.36 (qa-engineer): revalida o QA do K-662 e dos textos do Tático pela volta E2.30.
- E2.37 (ux-designer): revalida a revisão de UX do K-662 e dos textos do Tático pela volta E2.30 (só leitura).
- E2.38 (react-frontend): volta dos textos do Apontamento pelo lote do front: 4 erros de lint no-unnecessary-condition em textos-plural-telas.test.tsx.
- E2.39 (react-frontend): volta dos textos do Tático pelo lote do front: 1 erro de lint no-unnecessary-type-assertion em plurais-e-rotulos.test.tsx:66.
- E2.40 (node-backend): B1a do 115 junta a develop nova e fecha a cobertura de ramos do pacote metricas (99,95% contra 100% no pronto do lote).
- E2.41 (react-frontend): lote F3 do desenho, K-659: Fila separada no mapa de calor do T2 (P-115-1 = 1b).
- E2.42 (tech-lead): review do F3 (K-659).
- E2.43 (qa-engineer): QA do F3 (K-659).
- E2.44 (ux-designer): revisão de UX do F3 (K-659).
- E2.45 (react-frontend): volta do lote do front de K-662 e textos do Tático: cobertura de ramos 99,98% e três falhas de e2e fora da lista conhecida.
- E2.46 (react-frontend): volta única do F3 (K-659) pelo review E2.42, QA E2.43 e UX E2.44.
- E2.47 (tech-lead): revalida o review do B1a depois da junção com a develop, dos pacotes em 0.8.0 e do teste de cobertura.
- E2.48 (qa-engineer): revalida o QA do B1a no mesmo head.
- E2.49 (tech-lead): revalida o review dos textos do Tático depois da volta E2.45 (rotuloProjeto sem ramo morto).
- E2.50 (qa-engineer): revalida o QA dos textos do Tático no mesmo head.
- E2.51 (node-backend): diagnóstico de 3 testes de T2.6 da pasta core do pacote metricas que falham no head do B1a com arquivos iguais aos da develop (A2 do QA E2.48).
- E2.52 (tech-lead): revalida o review do F3 (K-659) depois da volta E2.46.
- E2.53 (qa-engineer): revalida o QA do F3 no mesmo head.
- E2.54 (ux-designer): revalida a UX do F3 (texto do Como ler).
- E2.55 (node-backend): K-666, a capacidade marca parcialAte quando a última coleta cai no fim do período.
- E2.56 (react-frontend): K-672, o mapa dia a dia distingue dia útil vazio de fim de semana além do tom e da borda.
- E2.57 (tech-lead): review do K-672.
- E2.58 (qa-engineer): QA do K-672.
- E2.59 (ux-designer): revisão de UX do K-672.
- E2.60 (tech-lead): review do K-666.
- E2.61 (qa-engineer): QA do K-666.

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-26 08:03): Dono 26/11 08:06 na sessão; cartão K-653 → "precisotambem de uma bateria de testes nas metricas operacionais, sustentacao e apontamento e taticas. Buscando erros de calculos, texto etc..." · cartão: E1
PERGUNTA AO DONO (2026-11-26 08:37): tipo=duas-leituras → "P-115-1: no mapa de calor do T2 (onde os itens estouram o prazo), a etapa Fila, que fica antes de o relógio do prazo começar, deve contar? 1a) [recomendada] [reversível] não conta: o mapa mostra só as etapas depois do início do relógio, igual ao prazo; custo: pequeno. 1b) conta, mas a Fila aparece separada com a frase antes do relógio começar; custo: pequeno. 1c) fica como está (hoje 129 de 161 estouros da prioridade Média caem na Fila); custo: nenhum."
DECISÃO DO DONO (2026-11-26 09:31): P-115-1, dono 26/11 via assistente 09:30: a Fila conta no mapa de calor do T2, mas aparece separada com a frase antes de o relógio começar. Destrava o K-659 → "1b Conta, separada" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 09:41): Dono 26/11 via assistente 09:41: P-115-2 = 4a (mínimo de 20 do T4 conta itens concluídos no período); P-115-3 = 6a (só corrigir o texto do backlog do T4); P-115-4 = 7a (meta do T4 vale para o período escolhido, sem trimestre); P-115-5 = 8a (T5: nome vira mesmo período, seis meses antes, conta igual) → "4a Concluidos; 6a So corrigir o texto; 7a Periodo escolhido; 8a Trocar o nome" · atributos: confere=seguro; forge=0.47.18
PERGUNTA AO DONO (2026-11-26 09:44): tipo=afrouxa-regra → "P-115-6: o conserto dos meses parciais (K-656, lote B1a) muda uma função comum e 4 arquivos escritos à mão, mas regenera sozinho 21 páginas de documentação do contrato; com elas são 25 arquivos e o teto é 10. 6a) [recomendada] [reversível] vai inteiro, com exceção só para este item: as páginas geradas não contam no teto; custo: pequeno. 6b) mantém o teto: função nova ao lado da antiga, 6 lotes, painel misturando regra velha e nova e 6 marcas de mudança nos gráficos; custo: alto. 6c) adia o conserto; os cards seguem com o total errado; custo: nenhum agora, erro alto continua."
DECISÃO DO DONO (2026-11-26 11:43): P-115-6, dono 26/11 via assistente 11:43: o B1a do K-656 vai inteiro, com exceção à META85 só para este item: as páginas geradas entre gerado:inicio e gerado:fim não contam no teto; os 4 arquivos à mão contam → "2a Vai inteiro" · atributos: confere=seguro; forge=0.47.18
PERGUNTA AO DONO (2026-11-26 20:52): tipo=contradicao → "P-115-1 (confirmação): a decisão gravada às 09:30 foi 1b (a Fila conta no mapa de calor do T2, mas aparece separada, com a frase antes de o relógio começar), e a ordem das 20:45 diz Fila não conta (1a). Qual vale? 1a) [recomendada] fica a 1b gravada: a Fila aparece separada com a frase (já feito, falta só o lote); custo: nenhum. 1b) passa a valer a 1a: o mapa tira a Fila e mostra só as etapas depois do início do relógio; custo: pequeno, refazer o lote do T2."
DECISÃO DO DONO (2026-11-26 21:19): P-115-1 (confirmação), assistente 21:18: a contradição era erro de citação do assistente; segue a 1b de 09:30. K-659 segue como está. → "vale o gravado as 09:30, que e a resposta do dono 1b (a Fila aparece separada, com a frase antes de o relogio comecar). O 1a que escrevi na ordem das 20:45 foi erro meu ao citar a decisao, nao decisao nova do dono." · atributos: confere=seguro; forge=0.47.18

## Histórico
- 2026-11-26 08:06: pedido aberto pela ordem do dono; cartão K-653; E1.1 a E1.4 (qa-engineer) a disparar em paralelo.
- 2026-11-26 08:04: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-1.md ea62257ac1a6b1368ec231f96823f0ff8e3fc13bb447ac7cce2ea4ef4dbf2fc2
- 2026-11-26 08:04: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-2.md bb443647c61734cc9dd2140589e58b0d1e1a2158e7b5f58d873986d228ace1d5
- 2026-11-26 08:04: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-3.md 914b337bbb976f645cb5bb2c1ef812570c865cb7d8997844276d6d3616e63cb5
- 2026-11-26 08:04: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-4.md 30fe3108d31d9f322e06dff17943218d63d7306cae793ae0165f9eb8bdc0d1bb
- 2026-11-26 08:05: Worktrees de leitura qa-115-front (develop 039a6ac2) e qa-115-back (develop e2216dd4) criadas. E1.1 Operacional, E1.2 Sustentação, E1.3 Apontamento e E1.4 Tático disparados em paralelo (qa-engineer).
- 2026-11-26 08:27: E1.3 Apontamento entregue (docs/qa/115-apontamento.md): cálculo sem divergência (oráculo independente em 3 cenários); 8 defeitos recomendados, sem bloqueante: A1 médio mapa diário pinta 0,0 em fim de semana e dia vazio com dado real (fixture omite células zero); A2 médio mês em andamento sem marca quando a coleta é do dia; A4 médio Como ler da capacidade diz dias úteis do mês; A5 médio textos ainda dizem só com 20 ou mais (L4b fora da develop); A3 plural (1 dias, 1 apontamentos); A6 texto das barras somam mais de 100%; A7 KPI pessoas exclui outra-area; A8 atalho de concentração pelo rótulo. Melhoria vista: sem gerador de base fictícia do Apontamento no back. Cartões ao fim das 4 frentes, por painel.
- 2026-11-26 08:27: E1.2 Sustentação entregue (docs/qa/115-sustentacao.md), reprovado: S1 a S7 conferem com cálculo independente nos 4 períodos; 2 altos: DEF-1 S3, S5, S6 e S7 perdem o mês parcial inicial e não somam o período (s3.ts:27 e :59; 4s: base 77 contra 202); DEF-2 regra 4a (valor abaixo de 20 com aviso) não chega à tela de S1 a S6 (K-592 web, K-616). Médios: DEF-3 S4 com % abaixo de 20 e janelas diferentes sem aviso; DEF-4 nota do S1 sobre pendência; DEF-5 frase contraditória de fora do cálculo; DEF-6 S7 promete por quê. Baixos: plural e 1 h úteis, aviso duplicado em S5 e S6, Pede atenção do S1. Melhoria vista: o brief manda flock e o hook barra (vai à retrospectiva).
- 2026-11-26 08:37: E1.4 Tático entregue (docs/qa/115-tatico.md): T1, T2, T3, T4, T5, T7 e T9 sem diferença no cálculo independente; 14 defeitos, 4 altos: D1 T4 diz A fila cresce com razão 1,00; D2 mínimo de 20 do T4 soma chegadas e saídas (Baixa publica com 17 cards); D3 mapa de calor do T2 culpa a Fila, antes do relógio do SLE (regra de negócio, pergunta ao dono); D4 regra 4a não chegou a T1 a T5. Médios D5 a D11 (D10 semestre anterior do T5 é regra de negócio, pergunta ao dono); baixos D12 a D14. Melhoria vista: flock do brief barrado pelo hook (retrospectiva).
- 2026-11-26 08:46: Cartões dos achados (3 de 4 frentes): Pronto para fazer K-656 (S3 a S7 perdem mês parcial), K-657 (T4 fila cresce e mínimo de 20), K-658 (regra 4a na tela de S1 a S6 e T1 a T5); Entrada K-659 (T2 Fila, espera P-115-1), K-660 (textos e plurais), K-661 (mapa diário e mês em andamento do Apontamento). Operacional (E1.1) ainda em curso. Correções começam depois da subida das 09.
- 2026-11-26 08:49: E1.1 Operacional entregue (docs/qa/115-operacional.md): 11 cards conferidos de forma independente, batem com a biblioteca 0.6.0; 3 altos: D1 O9 troca os relógios nos textos (vira K-662 com D10, front preso na 0.5.0), D2 séries mensais perdem o mês parcial (junta ao K-656), D3 regra 4a na tela (junta ao K-658); médios e baixos ao K-660. As 4 frentes do pedido 115 concluídas; correções nos cartões K-656 a K-662.
- 2026-11-26 09:19: brief selado docs/briefs/115-bateria-de-testes-paineis-software-architect-1.md 9a066e564103a0557135c312fc656ce6cdf2510aaf8e883cdf90bfcf4a1ef898
- 2026-11-26 09:24: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-1.md f8ae236dc6676fe5c2963678fb195cdc83ed8c82b4a9b98697e49c52cf871cc1
- 2026-11-26 09:26: E2.1 entregue: docs/architecture/115-consertos-calculo.md. K-656: causa única mesesEntre (core/series.ts:56-66), conserto único com mês parcial marcado (parcial), soma dos meses igual ao período; mudança de critério T2.6 (criterio-AAAA-MM-DD-meses-parciais); contrato aditivo. K-657 D1: fila com 3 estados (cresce, estável, diminui), situacaoFila, versão de critério do T4; D2, D6 e D9 viram P-115-2, P-115-3 e P-115-4 ao dono (na fila depois da P-115-1). Lotes B1 e F1 já; B2 e F2 esperam respostas. Próximo: review do desenho e classe pelo tech-lead.
- 2026-11-26 09:26: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-1.md c628e41bbec0308c7c58eb9baf51addb738458cb086e2680bf2c9652bc5140cc
- 2026-11-26 09:33: E2.3 review do desenho reprovado só na montagem dos lotes: A1 a A3 teto de 10 arquivos e um comportamento por lote (corte B1a, B1b, B1c, B3, F1a, F1b), A4 front depende de B1 publicado e do K-662, A5 12 semanas dão 7 baldes (texto do O7); conteúdo técnico confere; classes N, sem gatilho de segurança. E2.4 (volta do arquiteto, com o T2 pela P-115-1 = 1b) a disparar.
- 2026-11-26 09:33: brief selado docs/briefs/115-bateria-de-testes-paineis-software-architect-2.md 985bb6436e128a9af033694ac91fd2a1bea869fab8a9a2a66d85c9790acee792
- 2026-11-26 09:43: E2.4 volta do desenho: A1 a A12 aplicados; lotes B1a, B3, F1a, F3, F0, F1b-1, F1b-2 e F1c com lista fechada e contagem; A9 aceito (front deriva o mês parcial; B1b e B1c caem); T2 (K-659) vira lote F3 só de front, sem mudança de cálculo nem de contrato (responsável do cartão trocado para react-frontend). B1a passa do teto de 10 arquivos só pelas 21 páginas geradas de docs/contratos (4 à mão): pergunta ao dono P-115-6. Decisões 4a, 6a, 7a e 8a do dono chegaram depois do desenho: vão no brief dos lotes B2 e F2.
- 2026-11-26 09:50: brief selado docs/briefs/115-bateria-de-testes-paineis-node-backend-1.md 37f105a92fe01c84ae2366879caa1d6c4de06ce26e6045a8f313b6da1f5f3ab7
- 2026-11-26 10:09: E2.5 B3 entregue: situacaoFila pela soma exata (cresce, estavel, diminui), versão criterio-2026-11-26-t4-situacao-da-fila, contrato e docs regerados; 26 linhas de produção e 85 de teste; vermelho na base (5 de 7). Desvios: mock também em 0.7.0 (versão única, ADR 0034) e aceite transitório em aceitas.json (campo obrigatório). Atenção: o T12 também leva os pacotes a 0.7.0; ordem e versão ficam com o review. fila2292: commit e push; review e QA a seguir.
- 2026-11-26 10:10: brief selado docs/briefs/115-bateria-de-testes-paineis-node-backend-2.md 3209158833de39091bdfff6b5ba9620b019bbc589b66f1a5232eb958303138fd
- 2026-11-26 10:11: E2.6 entregue: lint do teste do B3 (template strings, mesmos ids), eslint e 7 testes verdes. fila2293: commit e push; review e QA do B3 no sha.
- 2026-11-26 10:39: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-2.md 9790e584da017584237f77fb16b242154dfb898d72757ce4e38ad570f936460e
- 2026-11-26 10:43: E2.7 K-660 Sustentação entregue: DEF-4 a DEF-8 em texto (nota do S1, frase de fora do cálculo, S7 e S6, plurais e 1 h útil, aviso duplicado); DEF-9 só texto (incluir o primeiro atendimento muda a contagem: cartão próprio). Mock do S1 devolve 15 em excecoesForaDaApuracao contra 0 da coleta real (parte do back). 117 testes. fila2301: commit; review, QA e UX a seguir.
- 2026-11-26 10:45: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-2.md 8cba57f8ac81424c4895cb2e8ac006cb76732a7155a699b72094d2d55ef530f1
- 2026-11-26 10:45: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-5.md c5891a6766da114e83c56a7ecfb59ca37dc2e06dd830c0b62a71cfbd40ae3d9f
- 2026-11-26 10:45: brief selado docs/briefs/115-bateria-de-testes-paineis-ux-designer-1.md 25d7c88bdde24340234246a2cb833dea829a3bd7fc2b25db4e5f6d6b0497d0dc
- 2026-11-26 10:47: E2.10 UX dos textos da Sustentação aprovado com recomendados: A1 frase da mediana no Pede atenção (atencao.ts:134), A2 Mediana na tabela contra tempo típico nas notas, A3 Como é calculado do S1 em bloco único, A4 plural foi ou foram no S3, A5 notas de S1 a S6 ainda dizem menos de 20 não mostra (muda com o K-658). Viram a volta única com review e QA, se houver bloqueante, ou cartão.
- 2026-11-26 10:48: E2.9 QA dos textos da Sustentação aprovado (84 testes; nenhum número muda). A1 recomendado plural foi ou foram no S3 (igual ao A4 da UX); A2 S12 e nota do S2 vinda da API ainda com jargão de abertos no sistema depois do atendimento (texto do back). Falta o review E2.8.
- 2026-11-26 10:51: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-3.md 45174f2bbb37119a92170f5520a88d30c992c84f3992756cc868e8a01e944f27
- 2026-11-26 10:51: E2.8 review dos textos da Sustentação reprovado: A1 a nota do S1 diz qualquer pendência, mas o cálculo desconta só Pendente, Aguardando validação e esperas decididas; A2 faltam testes do texto novo (ramo do zero do S1, S7 x S6, singulares, pergunta do S7, CartaoMotivos). Recomendados A3 a A5 viram cartão. E2.11 volta única (react-frontend) com review A1 e A2, UX A1 a A4 e QA A1. O parecer do review ficou no repositório principal (docs/reviews/115-k660-textos-sust.md); vai à worktree do front no commit da volta.
- 2026-11-26 10:56: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-3.md cbf78e5f7483325a9169099d7021085498a74cf89d527cae128dcd85016fa52e
- 2026-11-26 11:01: E2.12 revalidação do review dos textos da Sustentação aprovada no b399b3de; A6 recomendado (Visão geral ainda diz Mediana acima do alvo) vira cartão. Commit do parecer e lote do front depois do K-651 + L11.
- 2026-11-26 11:18: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-4.md a0235e8e5a5a64b414e7309288142a1a78f51f8f15eb1da14a00af4de0dda5e9
- 2026-11-26 11:18: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-6.md 6a477ab72b3c5d08a8e7f5ba85a65d0f34d1ace8d41b0690383ed44b066827e0
- 2026-11-26 11:22: E2.14 QA do B3 aprovado (estável, cresce, diminui, 251 contra 250; Crítica na base fictícia vira estável; 4 mutantes mortos; vermelho na base 6 de 7). A1 recomendado: o front ainda lê só filaCresce (resolve no F1a com situacaoFila). Falta o review E2.13.
- 2026-11-26 11:24: brief selado docs/briefs/115-bateria-de-testes-paineis-node-backend-3.md 5c7eddf34d05a22b66c9734f2fbefa84c43ec767be6939a141f24b026271df09
- 2026-11-26 11:25: E2.13 review do B3 reprovado: A1 situacaoFila obrigatório é incompatível pela política sem o documento de aceite; A2 changelog diz que o B3 leva a 0.7.0. Recomendados A3 front com fila estável escreve semanas 0 (F1a), A4 teste do diminui sem valor exato. DECISÃO DO TIME: situacaoFila opcional (compatível, sem aceite). E2.15 volta única (node-backend) com A1, A2 e A4.
- 2026-11-26 11:29: brief selado docs/briefs/115-bateria-de-testes-paineis-software-architect-3.md d6f16c6d0a4f544996e1e053fc4d9919f30ec4b84ee98c48b9a39a2c11a1ce8f
- 2026-11-26 11:29: E2.15 volta do B3 parcial: A2 (changelog) e A4 (teste do diminui com 2,2) feitos; A1 não: a decisão do time estava errada, opcional em objeto fechado também é incompatível (docs:fotografar recusou). DECISÃO DO TIME corrigida: situacaoFila segue obrigatório e vai com aceite na v1 (ADR 0036 D1, provas A1 a A4 já conferidas pelo review), documento do arquiteto (E2.16) e aprovação do tech-lead, como no L13 do pedido 113.
- 2026-11-26 11:33: E2.16 documento do aceite na v1 entregue (docs/architecture/115-b3-t4-aceite.md na worktree do B3): o valor do T4 é objeto aberto (sem strict nem x-fechado), linha do §2 campo obrigatório novo na resposta, A1 a A4 com arquivo e linha; a recusa do docs:fotografar veio de obrigatório virou opcional contra a fotografia já regravada, não de objeto fechado (a causa no registro das 11:29 estava errada). Recomendação: obrigatório com aceite; trava da release: o F1a trata semanasParaZerar null antes da main. Revalidação do review a seguir.
- 2026-11-26 11:33: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-5.md c18b04c6226e0d73e18933cbc3a93747d1b8a556bfe8683b3652d1eb512d7baa
- 2026-11-26 11:37: brief selado docs/briefs/115-bateria-de-testes-paineis-node-backend-4.md 0c3a1c7d6f4ca12539743124de4e8100e2faaa6ae9a5e230a2686c7ff4917a5a
- 2026-11-26 11:37: E2.17 revalidação do B3 aprovada e aceite na v1 aprovado pelo tech-lead (com o arquiteto; não vai a /api/v2). A3 (front com fila estável) trava a release à main pelo F1a. Hash do aceite: refazer o ciclo (E2.18, node-backend); A5 no documento.
- 2026-11-26 11:39: E2.18 hash do aceite do T4 refeito pelo ciclo (a79694d0...4c1f2f; única diferença situacaoFila; fotografia idêntica; aceitas.json vazio; docs:check rc 0). B3 aprovado em review e QA. fila2313: commits e lote depois do T12 e do L10, com a linha contrato: no MR.
- 2026-11-26 11:42: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-4.md adb57d69828d4926c3971092bf90e51ca7b6ef682d3db12b94fb38cfce81e822
- 2026-11-26 11:42: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-5.md 52ad0b3ec4131ece7951fe2b2d1aa533fa7f9ce2a73547e811bef3ba6c4bf420
- 2026-11-26 11:43: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-6.md 746073f0424f27058924960c7e82e10e05de24c8fd049267fbc9bc4c012e8209
- 2026-11-26 11:44: brief selado docs/briefs/115-bateria-de-testes-paineis-node-backend-5.md a697e72d6a1ba8244bad708731e50775242ea4bcb73eccd4344096187ac23648
- 2026-11-26 11:47: E2.19 textos do Tático entregues sem o T4 (D5, D7 com rotuloProjeto, D8, D10 mesmo período seis meses antes, D11, D12, D13, D14); 68 testes. Pendências: plural do T4 fica no F1a; D7 na dispersão do T7 precisa do projetoId no contrato (back, cartão); conferir o mapeamento do D14 contra o t3.ts no review.
- 2026-11-26 11:50: E2.21 K-661 entregue: célula de faixa zero vale como ausência no mapa e na tabela; fixture com uma célula por dia como a biblioteca; 300 testes. A2 é do back (capacidade.ts:82): cartão K-666. fila2315: commits do K-661 e dos textos do Tático.
- 2026-11-26 11:50: E2.20 textos do Apontamento entregues (A3 plurais com fmtApontamentos, A4, A6, A7, jargão flags); 302 testes. A5 espera os contratos 0.7.0 publicados (o L4b está na develop do back, mas o pacote 0.6.0 não tem o pct); A8 precisa do id do projeto no achado (back, cartão). fila2316: commit.
- 2026-11-26 12:06: E2.22 B1a entregue: mesesEntre corta o primeiro e o último mês no período, Balde com parcial (interno), versão criterio-2026-11-26-meses-parciais com os 21 ids; 25 linhas de produção; 21 páginas geradas (fora do teto, P-115-6 = 2a); sem aceite (schema igual); testes novos com propriedade e as 21 métricas; vermelho na base 122 de 143. Divergências com o oráculo do QA: O12 12s 36 vencidos (não 30), O7 entrou 1.617 (não 1.632, 15 excluídos): o QA refaz no reteste. fila2319: commit; review e QA a seguir.
- 2026-11-26 12:16: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-7.md 18de0434709651ddee325b68b4ae45b1ca129a13a91a00599b59e6e2901abe3e
- 2026-11-26 12:20: Lote do front VERDE: textos da Sustentação (K-660, DEF-4 a DEF-9 com a volta) mesclados (!163, 5c1aa3be); develop do front b4c8465e.
- 2026-11-26 12:20: Homolog do front publicada com os textos da Sustentação (pipeline 193738, homolog 3c428f6b, deploy 12:19). Observação: o bundle informado é o mesmo de antes (index-DKNpQqkx.js); conferir com o assistente se o build pegou o merge.
- 2026-11-26 12:38: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-6.md b3369d9bb8086965fc9a82d7a734df4e9b863cbd2740e09c21bbc856e030c363
- 2026-11-26 12:38: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-7.md 4dd29bf51a232fc4f5107ce88e21d48af680f225dcca07556430738a2cd5cec0
- 2026-11-26 12:48: E2.24 review do B1a aprovado (corte por mês provado por propriedade, 20 chamadas conferidas, recontagem própria confirma O7 1.617 e O12 202 acordos e 36 vencidos, T2.6 com 21 ids, 8 mutantes mortos, teto 66 linhas à mão). A1 e A2 recomendados (data em apuração até do O18; teste do O11 fraco). Falta o QA E2.25.
- 2026-11-26 12:48: E2.25 QA do B1a aprovado (recontagem independente: S3 e S7 4s 202, 12s 575; O12 12s 202 e 36, 4s 109 e 24; O7 1.617; vermelho na base; 11 de 12 mutantes mortos, M12 em campo interno vira A1). B1a aprovado em review e QA; fila2323: commit dos pareceres e lote depois do B3.
- 2026-11-26 12:51: E2.23 K-662: as 4 falhas eram dados novos do mock 0.6.0 (não defeito de tela); testes ajustados sem afrouxar (calibração P2 85 de 98, S1 P1 com 4 itens, S2, S4 com P3); vitest de web/src/features 1867 verdes. fila2325: commits da versão e dos textos do O9; review e QA no sha.
- 2026-11-26 12:54: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-7.md 053f9cf2a06d6a25c42c2f97bcb227c1523fd9ede394408d04fe235e4bca5617
- 2026-11-26 12:54: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-8.md 05e98bb7981c987393f29c53c8d7c6515780d9ce3c5564fece82595019274ddc
- 2026-11-26 12:54: brief selado docs/briefs/115-bateria-de-testes-paineis-ux-designer-2.md ba0be1b28750c51f38aded6df615ed5b5c2edb7170b00bae23598c0546a2944f
- 2026-11-26 12:58: E2.28 UX dos quatro itens de front aprovada com ressalvas, sem bloqueante: K-662 (glossário termos.ts:198 e :201 e meta do O9 ainda com os nomes antigos), K-661 (rótulo de leitor de tela do dia vazio, distinção só por tom, Como ler com a faixa 0 h), Tático (rádio do T3, dispersão do T7, plural do T4 e meta trimestre do T4 ficam para o F1a e o lote do T4), Apontamento (jargão heurística, dicionário e worklog). Viram cartão ou entram na volta se review e QA trouxerem bloqueante.
- 2026-11-26 13:09: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-8.md 0796308d1cbb74018541a5cdacfa58be3a5823c6561d1d7f3257e513d30924e2
- 2026-11-26 13:15: E2.26 review dos quatro itens: K-662 reprovado (A1 contrato-0-6-0.test.ts:84 cai com o mock 0.6.0; A2 pergunta do O9 no catalogo-metricas.ts:90); K-661 aprovado; Tático reprovado (A1 notas-sem-simulado.test.ts:22 com o texto antigo; A2 CartaoT3.tsx:26 compara q === 1 com tempo fracionário, o 1 dias continua); Apontamento aprovado. Os vermelhos estão fora dos arquivos que o autor testou: na volta, vitest inteiro do web. Volta única de K-662 e Tático quando o QA E2.27 sair.
- 2026-11-26 13:28: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-8.md 7ec171c4a15fbf1b01867eee896f0548d1f291d2c2ffa5febced36279602bf1f
- 2026-11-26 13:28: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-9.md 9cb7b321f00830218c196362dab19f0625680892ec965961fa9c68caf88b9b2c
- 2026-11-26 13:28: E2.27 QA dos quatro itens de front: os quatro com defeitos de teste ou texto (K-662 pergunta e meta do O9 e nota sem teste; K-661 tabela alternativa sem teste do zero; Tático plural do T4 e testes dos plurais; Apontamento testes dos plurais do KPI e da matriz). E2.30 (K-662 e Tático) e E2.31 (K-661 e Apontamento) voltas únicas disparadas, com o vitest inteiro do web.
- 2026-11-26 13:41: E2.29 plano do K-658 entregue (docs/architecture/115-k658-regra-4a-0-7-0.md): F0 sobe o front para 0.7.0 (typecheck limpo; 12 falhas de teste por versão e mock), 15 lotes L1 a L15 por cartão, classe N; L1 depende do K-662; O2, S1, T5 e T7 esperam o L10 do back; o F0 do 115-consertos vira F0b para a 0.8.0. Início depois do merge do K-662.
- 2026-11-26 14:22: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-10.md 8451a7f7728405c011f896d385a296afd26bf1ad18129cdbc268c361bac19cd9
- 2026-11-26 14:22: brief selado docs/briefs/115-bateria-de-testes-paineis-ux-designer-3.md 0a7b0f423e87c38cc5972117504f503f2756bbad0af4e98e45c641fe9889fe60
- 2026-11-26 14:22: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-10.md d79542b97e727e1c923a5b1b15706251ea279da56c1837b782e7452d964e4c2d
- 2026-11-26 14:24: E2.31 voltas do K-661 (dfc28b1) e dos textos do Apontamento (c9ab3ab) entregues; revalidações E2.32 (review), E2.33 (QA) e E2.34 (UX) disparadas. Suíte inteira do web dá timeout falso quando roda em paralelo: só os arquivos tocados nas revalidações.
- 2026-11-26 14:26: brief selado docs/briefs/115-bateria-de-testes-paineis-ux-designer-4.md 7f27231d510056bbb9ff2bfc4ccdc1ca85680dde4d260e54f035335096e0f50a
- 2026-11-26 14:26: E2.34 primeira tentativa não cumprida: o brief pedia forge-check e testes a um ux-designer sem Bash (erro do Jarvis no brief). Refeito só por leitura com os deltas extraídos (ux-k661.diff e ux-k660.diff); brief ux-designer-4. Para a retrospectiva: brief de UX nunca pede comando.
- 2026-11-26 14:26: E2.34 UX revalidada: K-661 aprovado (A2 visual do dia útil vazio fica recomendado, vira cartão); textos do Apontamento aprovados. Aguarda review E2.32 e QA E2.33.
- 2026-11-26 14:30: E2.33 QA revalidado: K-661 (dfc28b1) e textos do Apontamento (c9ab3ab) aprovados; mutantes K2 e P2 a P6 morrem. Falta só o review E2.32.
- 2026-11-26 14:34: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-11.md f83ff37d40c76a281fe354d3203e4872c75ba478d93ae3332e31a7abeb1b6b53
- 2026-11-26 14:34: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-11.md aef9ec859ae7d16f4ff11ed02568ced2eed337b27c96e6ae0fa1fe5f445ff128
- 2026-11-26 14:34: brief selado docs/briefs/115-bateria-de-testes-paineis-ux-designer-5.md 1698c3ec62cdbd0e655a999cefb0e6ab8a171a4ae6a9e756f6694b73e180a1ab
- 2026-11-26 14:35: E2.30 voltas entregues: K-662 (42c60f3, com extra: hash da paridade do mock regravado pela 0.6.0) e textos do Tático (23234d5). Revalidações E2.35 review, E2.36 QA e E2.37 UX (só leitura) disparadas.
- 2026-11-26 14:35: E2.32 review revalidado: K-661 (dfc28b1) aprovado; textos do Apontamento (c9ab3ab) aprovado com recomendado (texto acessível do KPI de possível erro com n = 1 sem teste, CartaoKpis.tsx:53, vira cartão K-673). Os dois aprovados nos três portões; lote do front pedido ao assistente.
- 2026-11-26 14:35: E2.37 UX revalidada: K-662 (42c60f3) aprovado; Tático (23234d5) aprovado com ressalvas. DECISÃO DO TIME: o relógio do O9 segue com o nome Ciclo e o glossário explica as duas contagens (não bloqueia; não passa no teste de bloqueante para perguntar ao dono). Recomendados viram cartões: K-674 dispersão do T7 agrupa por título sem aviso; K-675 catálogo do Tático ainda diz no acumulado do trimestre (decisão 7a).
- 2026-11-26 14:38: K-661 (pareceres em c277b849) e textos do Apontamento (2a6e2193) no lote do front pelo assistente, um MR cada.
- 2026-11-26 14:42: E2.35 review revalidado: K-662 (42c60f3) aprovado (hash da paridade conferido: só a extensão muda com o mock 0.6.0); textos do Tático (23234d5) aprovado. Recomendados viram cartões: K-676 testes do texto do T5 e do chip de meta do T7; K-677 leitura do T4 diz saem 1 quando a vazão mediana é 1. Falta o QA E2.36.
- 2026-11-26 14:45: E2.36 QA revalidado: K-662 (42c60f36) aprovado, extras do hash e do contrato aceitos; textos do Tático (23234d56) aprovado, 1 bug baixo (T7 acha a coluna pelo título, CartaoT7.tsx:99; fecha no back, junto do K-674). Os dois aprovados nos três portões; próximo lote do front pedido ao assistente.
- 2026-11-26 14:46: K-662 (pareceres em 3212f182) e textos do Tático (96bcdfab) enviados; entram no próximo lote do front.
- 2026-11-26 15:33: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-11.md 5f8c3c72c5902f374819b7b1214548a0669d781c96ac327930969ce2a3dd6e46
- 2026-11-26 15:34: Lote do front de K-661 e textos do Apontamento vermelho: 4 erros de lint no teste dos textos (volta E2.38) e um timeout de e2e com a máquina carregada. Lote de K-662 e textos do Tático começou.
- 2026-11-26 15:44: E2.38 lint dos textos do Apontamento corrigido (28acae7); lote do front relançado pelo assistente depois do de K-662 e Tático.
- 2026-11-26 19:15: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-12.md a84644995b9cfd6cf6d6b93c968169533d3188de09e8733746edbd8094143efd
- 2026-11-26 19:17: E2.39 lint dos textos do Tático corrigido (16c81b4); lote do front relançado pelo assistente. O e2e anterior caiu por disco cheio no /tmp (limpo).
- 2026-11-26 19:22: B3 do 115 no lote: vermelho só por timeout (16 no pronto, 1 no pg) com a máquina carregada; e2e verde. Relançamento com load baixo; o Jarvis segura agentes com teste pesado enquanto os lotes rodam.
- 2026-11-26 20:12: K-661 (mapa dia a dia) e textos do Apontamento (K-660) na homolog do front (deploy 9674, 85ef4ac6).
- 2026-11-26 20:17: brief selado docs/briefs/115-bateria-de-testes-paineis-node-backend-7.md fdf5e85eff7b3dd6d1a259eabb74215118b34db4650e99d209124aded0994de5
- 2026-11-26 20:34: E2.40 B1a parcial: a develop já estava junta; pacotes passados a 0.8.0 sem commit; cobertura e testes esperam a máquina folgar (load 7 a 10). Retomada quando as frentes abertas terminarem; o limite de load para os testes sobe para 9 com repetição isolada em caso de timeout.
- 2026-11-26 20:47: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-14.md 9e5a70ffc5d0237ded600b3454c1cc89c82b8ff07577fda6031093ae80c782c2
- 2026-11-26 20:48: Backlog antigo conferido a pedido do dono (backlog-dono-jarvis.md): K-659 parado com decisão desde 09:30 (falha do Jarvis); E2.41 F3 despachado ao react-frontend (worktree front-115-f3-t2, develop do front 0ac6217). K-657 2ª parte (B2) começa depois do B3 na develop. K-309, K-371, K-223 e K-619 movidos a Pronto no quadro.
- 2026-11-26 20:56: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-12.md 59a038a92bf8a01be4534f6e1cc8b2889e36a98f557740f859e1a47e3a7b8123
- 2026-11-26 20:56: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-12.md 4ae9d8098de23d148b62b853ad819286004ca3f1f1e14dfc6878e9034347650d
- 2026-11-26 20:56: brief selado docs/briefs/115-bateria-de-testes-paineis-ux-designer-6.md 8012f6eca7e607aacbfca78e96f83cc5e41fc86db41089b62f0144a98a68567c
- 2026-11-26 20:57: E2.44 UX do F3 (K-659) aprovada com ressalvas, sem bloqueante (docs/ux/revisoes/115-f3-k659.md): A1 a A3 recomendados no Como ler (dizer que a Fila entra no mapa mas não faz parte do prazo; relógio traduzido como prazo). Entram na volta se review ou QA pedirem uma; senão viram cartão. Lote só depois da confirmação do dono da P-115-1.
- 2026-11-26 21:04: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-16.md 49ddbd7ea2347f617b5917810b42de0257f0702a14dfdc237754b107ff1542f9
- 2026-11-26 21:06: E2.42 review do F3 (K-659) reprovado só no teste: A1 bloqueante, nenhum teste confere a separação (mutantes sem divisória, divisória em todas e frase em todas sobrevivem). Produção conforme 1b e teto. Volta única ao autor depois do QA E2.43, com os recomendados da UX.
- 2026-11-26 21:22: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-17.md bebd0eadaf1b92333d2320c7b4881bb9f4c001b5cc5d736cf00f9ef36994f254
- 2026-11-26 21:24: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-13.md 91044293c14efe2e13af82d136966bee887c1bef0db8c338f32db3a63fdedf4a
- 2026-11-26 21:24: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-14.md d907c6dc01b8a7c60fb101a902bc2484cb592ad1db4eea0faeab5580e1e15ff6
- 2026-11-26 21:24: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-14.md a01c14ede3745526ebe60867040f076b79187dfbfa4a701b902fa373c3b2d8a5
- 2026-11-26 21:25: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-16.md 58cf2f955245efc652b10102364174efd130c1dc3b28bc1f0225cdb1e3436d65
- 2026-11-26 21:40: brief selado docs/briefs/115-bateria-de-testes-paineis-node-backend-8.md 535d23d43002dc79316ca8e1c44f992687c858c8f13b9c4ffdad4fbf1579f36a
- 2026-11-26 21:42: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-17.md 1f0890b918d6248848988dd2624e49233f275c50cbd62ae71967075244f1c64f
- 2026-11-26 21:42: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-15.md 2a7f1ebc559487b64c16a52891724366a8d44975783e3cadfa37cfb5dadae949
- 2026-11-26 21:42: brief selado docs/briefs/115-bateria-de-testes-paineis-ux-designer-7.md 10e481f35c7a8cdb74a7f26d1267fe09ba45d10f3d56a259029aa7c24fda9404
- 2026-11-26 21:42: E2.46 volta do F3 entregue (80e4396): teste da separação, teste de etapa ausente, Como ler com o texto da UX; mutantes M5, M3, M2 e M3b mortos; teste 85 linhas contra teto 80 (review decide). E2.54 UX revalidada aprovada. Faltam E2.52 review e E2.53 QA.
- 2026-11-26 21:44: E2.49 e E2.50 revalidados aprovados (textos do Tático, 7398fe2; parecer de review 075fc7a; mutantes M1 a M3 mortos). K-662 e textos do Tático voltam ao lote integrado do front (tatico-lote-jarvis.txt). Bug baixo do T7 (CartaoT7.tsx:99) segue como cartão.
- 2026-11-26 21:45: E2.51 diagnóstico: os 3 testes de T2.6 da pasta core passam na develop 5a8ff6b2f de dentro do pacote (229 verdes); falham só com vitest da raiz, sem o setup do marco zero (packages/metricas/vitest.config.ts). A2 do QA E2.48 fechado como falso positivo de método; develop verde. Melhoria para a fábrica: fixar o comando de teste por pacote no roteiro de QA.
- 2026-11-27 04:02: brief selado docs/briefs/115-bateria-de-testes-paineis-node-backend-9.md 263f2828f0adcc12f6c79b7498b76d98ec8992f6e5b9214c0be71b9e01e15cce
- 2026-11-27 04:02: brief selado docs/briefs/115-bateria-de-testes-paineis-react-frontend-18.md 57494c5c1db8966b75834c6126df599b4d445259daec659332057f95eb5e85cf
- 2026-11-27 04:08: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-18.md 41d60aa625ab6dfa5e5990453ecdeb0b0520dfa120ec9a6966a009d67e86819d
- 2026-11-27 04:08: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-16.md 13028cbd27cbd3608310412a2522a443a0bd47aa54539e961bc9e13a74d0bebc
- 2026-11-27 04:08: brief selado docs/briefs/115-bateria-de-testes-paineis-ux-designer-8.md 2032e69bb395ff987b0a0b8df7e69877992d1781ea997d57db01295ab59e2d5a
- 2026-11-27 04:08: E2.56 entregue (K-672, 294e39b no gitlab-front, traço visível no dia não útil). Review E2.57, QA E2.58 e UX E2.59 em paralelo.
- 2026-11-27 04:08: brief selado docs/briefs/115-bateria-de-testes-paineis-tech-lead-19.md cb7cbf0ac5e85a826d7d4bcdd61aa9b6de3b095d1299387c1a9fcaa9b45ac3c5
- 2026-11-27 04:09: brief selado docs/briefs/115-bateria-de-testes-paineis-qa-engineer-17.md 42100ec477a8da8c9c7e3c0cb54c54a43e47cc1fca54407c1bb83627a41bd50c
- 2026-11-27 04:09: E2.59: UX do K-672 APROVADA (docs/ux/115-k672.md na worktree, sem commit; A1 recomendado traço curto). E2.55 entregue (K-666, 8161775af: < vira <= no parcialAte); review E2.60 e QA E2.61.
- 2026-11-27 04:11: E2.57: review do K-672 APROVADO (5de5632 no gitlab-front). Aguarda o QA E2.58.
- 2026-11-27 04:12: E2.61: QA do K-666 APROVADO (3b2f74c93 local; M1 a M3 mortos; A1 recomendado: caso de coleta depois do fim do período com fim no meio do mês, vira cartão). Aguarda o review E2.60.
- 2026-11-27 04:13: E2.60: review do K-666 APROVADO (3dfb3bf6b no origin). À fila do back (k666-lote-jarvis.txt); vai na 0.9.1 se entrar depois da 0.9.0.
- 2026-11-27 04:14: E2.58: QA do K-672 APROVADO (69c1e25 local; M1 a M3 mortos; A1 recomendado aria-hidden no teste). Três portões verdes; ao ciclo do front (k672-lote-jarvis.txt).
