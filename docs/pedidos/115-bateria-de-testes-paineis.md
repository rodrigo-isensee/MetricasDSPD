# Pedido 115: bateria de testes nos painéis Operacional, Sustentação, Apontamento e Tático

- **Modo:** verificar (QA exploratório e por cálculo independente; correções viram cartões)
- **Objetivo:** achar erros de cálculo, de texto e de apresentação nas métricas dos painéis Operacional, Sustentação, Apontamento e Tático.
- **Clareza:** 2 confirmado; 1 técnico; 0 suposição; 0 perguntas
- **Depende de:** nada; roda sobre a develop atual do front (039a6ac2) e do back (e2216dd4), com a base fictícia.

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

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-26 08:03): Dono 26/11 08:06 na sessão; cartão K-653 → "precisotambem de uma bateria de testes nas metricas operacionais, sustentacao e apontamento e taticas. Buscando erros de calculos, texto etc..." · cartão: E1
PERGUNTA AO DONO (2026-11-26 08:37): tipo=duas-leituras → "P-115-1: no mapa de calor do T2 (onde os itens estouram o prazo), a etapa Fila, que fica antes de o relógio do prazo começar, deve contar? 1a) [recomendada] [reversível] não conta: o mapa mostra só as etapas depois do início do relógio, igual ao prazo; custo: pequeno. 1b) conta, mas a Fila aparece separada com a frase antes do relógio começar; custo: pequeno. 1c) fica como está (hoje 129 de 161 estouros da prioridade Média caem na Fila); custo: nenhum."
DECISÃO DO DONO (2026-11-26 09:31): P-115-1, dono 26/11 via assistente 09:30: a Fila conta no mapa de calor do T2, mas aparece separada com a frase antes de o relógio começar. Destrava o K-659 → "1b Conta, separada" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 09:41): Dono 26/11 via assistente 09:41: P-115-2 = 4a (mínimo de 20 do T4 conta itens concluídos no período); P-115-3 = 6a (só corrigir o texto do backlog do T4); P-115-4 = 7a (meta do T4 vale para o período escolhido, sem trimestre); P-115-5 = 8a (T5: nome vira mesmo período, seis meses antes, conta igual) → "4a Concluidos; 6a So corrigir o texto; 7a Periodo escolhido; 8a Trocar o nome" · atributos: confere=seguro; forge=0.47.18
PERGUNTA AO DONO (2026-11-26 09:44): tipo=afrouxa-regra → "P-115-6: o conserto dos meses parciais (K-656, lote B1a) muda uma função comum e 4 arquivos escritos à mão, mas regenera sozinho 21 páginas de documentação do contrato; com elas são 25 arquivos e o teto é 10. 6a) [recomendada] [reversível] vai inteiro, com exceção só para este item: as páginas geradas não contam no teto; custo: pequeno. 6b) mantém o teto: função nova ao lado da antiga, 6 lotes, painel misturando regra velha e nova e 6 marcas de mudança nos gráficos; custo: alto. 6c) adia o conserto; os cards seguem com o total errado; custo: nenhum agora, erro alto continua."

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
