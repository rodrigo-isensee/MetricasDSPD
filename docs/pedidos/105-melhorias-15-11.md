# Pedido 105: fechar as melhorias recomendadas até 16/11

- **Modo:** implementar
- **Objetivo:** fechar os cartões de melhoria recomendados pelas revisões nas operacionais, na Sustentação e no Apontamento, e as branches prontas que só esperam a develop, até 16/11, como o dono pediu.
- **Clareza:** 2 confirmado; 2 técnico; 0 suposição; 0 perguntas
- **Depende de:** 099 (dado real), 097 (Apontamento e filtros)

## Escopo
- E1. Recomendados das métricas operacionais e de dados (K-348 O21, K-352 O16, K-353 O8, K-354 D1a e D1b) · `confirmado`
- E2. Branches prontas do 097 que só esperam a develop e o PR (K-341, K-334, K-344) · `confirmado`
- E3. Demais recomendados de tela e de testes (K-329, K-300, K-298, K-351, K-357, K-361) · `técnico`
- E4. Retrospectiva do pedido · `técnico`
- E5. Fechar os PRs do 099 que voltam do CI (O12, PR 451, e os seguintes), porque o brief do 099 não cabe mais no teto · `técnico`

## Fora do escopo
- O14, O15, O18 e O24: dependem de campos no quadro (WS1, pessoas) · `confirmado`
- O22: sem fonte por privacidade; EI_SUST: cálculo a definir com o dono · `confirmado`

## Critérios de pronto
- Cada cartão com review e QA aprovados, CI verde e PR mesclado na develop · `confirmado`

## Etapas
- E1.1 (node-backend): K-348, K-352 e K-353, recomendados do O21, O16 e O8 numa branch só.
- E1.2 (tech-lead): review da E1.1.
- E1.3 (qa-engineer): QA da E1.1, no mesmo head.
- E1.4 (node-backend): CI vermelho da E1.1 (af433a56): cobertura do contratos e caso b do o16 pg.
- E2.1 (jarvis): K-341, K-334 e K-344 trazem a develop pelas etapas E4.162 a E4.164 do pedido 097, onde já estão os pareceres.
- E5.1 (react-frontend): O12 (PR 451, a3eb8ae3) vermelho no e2e: b12-fluxo.spec.ts:231 B3-002 não acha o link "Ver O12" na faixa de atenção do painel semanal.
- E5.2 (node-backend): K-359 (PR 450) traz a develop.

## Decisões

## Decisões do usuário (registro literal)
DECISÃO DO DONO (2026-11-15 10:44): "recibo confirmado: "Computador está livre pra você" (resposta ao recibo das melhorias; pedido literal do dono: "Pode fazer as melhorias a meta é até amanhã tudo acabado")" · atributos: confere=rapido; forge=0.47.0

## Histórico
- 2026-11-15 10:40: pedido aberto pelo Jarvis para as melhorias recomendadas, separado do 099 (o brief do 099 não cabe mais no teto de 10000 caracteres).
- 2026-11-15 10:45: brief selado docs/briefs/105-melhorias-15-11-node-backend-1.md 11bd79860626a6a7a1c6b66458c9613a7e17c78b926cdaad460a9700dd6483b5
- 2026-11-15 10:45: Onda 1 disparada: E1.1 (K-348, K-352, K-353; node-backend, 041), e no pedido 097 as E4.162 a E4.164 (K-341, K-334, K-344 trazem a develop; react-frontend em 041b, 052d e 052h). D1b aprovado no delta; PR em rascunho pedido ao assistente.
- 2026-11-15 10:47: brief selado docs/briefs/105-melhorias-15-11-react-frontend-1.md cc8c7af129ac7f390cc88385398f26028185565d2aa34ad710b73101dc439d7c
- 2026-11-15 10:47: PR 451 (O12) vermelho no e2e B3-002; E5.1 delegado. 448 (K-350) liberado ao assistente (fila7-448-CLEAN.txt). K-344 trouxe a develop (fd23547e), só CHANGELOG; forge-check pr acusa só a conferência. D1b aberto como PR 452 em rascunho.
- 2026-11-15 10:53: entrega conferida af433a562577a0ff181b79ee283dc0fbdbf6e671
- 2026-11-15 10:53: brief selado docs/briefs/105-melhorias-15-11-node-backend-2.md d80bc3064ef61e8fd29e151724c858dfd7b35c73706f6e0010aed8a6e8482863
- 2026-11-15 10:54: brief selado docs/briefs/105-melhorias-15-11-tech-lead-1.md c649f9d4d21f2bd5e84cd1bcdecb93c223fc46707fca0d3ffb66bb618420f977
- 2026-11-15 10:54: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-1.md 89b42fe0157026764ada0eae7fc9735ecc047e1b0fd40ad7825b3170d3ce54b7
- 2026-11-15 10:54: E1.1 entregue (af433a56) e conferido; review E1.2 e QA E1.3 selados com o ponto do superRefine contra o K-359. E5.1 (O12 e2e) entregue (a021a14b): teste velho, tela certa; pareceres do O12 pedem delta (e2e mudou). E5.2 K-359 traz a develop. Deltas do K-341 e do K-334 (097 E4.165 a E4.168) em andamento. 448 (K-350) mesclado.
- 2026-11-15 10:57: brief selado docs/briefs/105-melhorias-15-11-node-backend-3.md 9baac13f6d8d7cd31dc22b93f9b99d70095ac590293f8af7c8ba3289899213ee
- 2026-11-15 10:57: E1.1 vermelho no CI (af433a56): cobertura 100% do contratos (superRefine sem teste no pacote) e caso b do o16 pg (guarda de laço não vazio sem entregas); E1.4 delegada ao autor.
