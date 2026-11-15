# Pedido 105: fechar as melhorias recomendadas até 16/11

- **Modo:** implementar
- **Objetivo:** fechar os cartões de melhoria recomendados pelas revisões nas operacionais, na Sustentação e no Apontamento, e as branches prontas que só esperam a develop, até 16/11, como o dono pediu.
- **Clareza:** 2 confirmado; 2 técnico; 0 suposição; 0 perguntas
- **Depende de:** nenhum

## Escopo
- E1. Recomendados das métricas operacionais e de dados (K-348 O21, K-352 O16, K-353 O8, K-354 D1a e D1b) · `confirmado`
- E2. Branches prontas do 097 que só esperam a develop e o PR (K-341, K-334, K-344) · `confirmado`
- E3. Demais recomendados de tela e de testes (K-329, K-300, K-298, K-351, K-357, K-361) · `técnico`
- E4. Retrospectiva do pedido · `técnico`
- E5. Fechar os PRs do 099 que voltam do CI (O12, PR 451, e os seguintes), porque o brief do 099 não cabe mais no teto · `técnico`
- E6. Motivos da Sustentação com dado real depois do D1b: D2 (S5, S6, S7), D6 (S11) e D5b (motivo da Pendente no S9), conforme docs da noite do 099 e as decisões L15 a L20 da lista da manhã · `confirmado`

- E7. O15, O18 e O24 com caminho para dado real: O15 pela coluna do card pai na abertura do bug (regra do dono), O18 pelo tipo de vínculo, O24 pelas etiquetas de classe de serviço (decisão do dono); análise e consulta primeiro · `confirmado`

## Fora do escopo
- O14: depende de campos no quadro (WS1, pessoas) · `confirmado`
- O22: sem fonte por privacidade; EI_SUST: cálculo a definir com o dono · `confirmado`

## Critérios de pronto
- Cada cartão com review e QA aprovados, CI verde e PR mesclado na develop · `confirmado`

## Etapas
- E1.1 (node-backend): K-348, K-352 e K-353, recomendados do O21, O16 e O8 numa branch só.
- E1.2 (tech-lead): review da E1.1.
- E1.3 (qa-engineer): QA da E1.1, no mesmo head.
- E1.4 (node-backend): CI vermelho da E1.1 (af433a56): cobertura do contratos e caso b do o16 pg.
- E1.5 (node-backend): superRefine do resultadoO8 alinhado à L24 (a) do K-359.
- E1.6 (node-backend): format:check vermelho em 07c534d6 (dois arquivos do contratos).
- E1.7 (node-backend): Recomendados trazem a develop (com o K-359) e o caso d2 do pg segue a regra por tipo.
- E1.8 (tech-lead): delta do review dos recomendados (91043934).
- E1.9 (qa-engineer): delta do QA dos recomendados (91043934).
- E1.10 (node-backend): Recomendados (PR 457) trazem a develop com o O12.
- E1.11 (node-backend): Recomendados (PR 457) trazem a develop de novo.
- E2.1 (jarvis): K-341, K-334 e K-344 trazem a develop pelas etapas E4.162 a E4.164 do pedido 097, onde já estão os pareceres.
- E3.1 (react-frontend): K-362: teste do destino do item O12 da faixa de atenção.
- E3.2 (tech-lead): review do K-362.
- E3.3 (qa-engineer): QA do K-362.
- E3.4 (react-frontend): K-329: Catálogo com 62 métricas no parágrafo e contador N de 65 linhas (decisão 30a do dono).
- E3.5 (tech-lead): review do K-329.
- E3.6 (qa-engineer): QA do K-329.
- E3.7 (ux-designer): UX: K-357, A1 do QA do K-329 e K-361 (especificações).
- E3.8 (tech-lead): Commit e envio das especificações de UX da E3.7.
- E3.9 (react-frontend): K-361: nota do tipo sem tamanho no O8, pela especificação docs/ux/105-k361-o8-sem-tamanho.md.
- E3.10 (react-frontend): K-329 (PR 458) vermelho no e2e COMP-03: o teste ainda espera "65 de 65 métricas".
- E3.11 (tech-lead): delta do review do K-329 (bc33d5ea).
- E3.12 (qa-engineer): delta do QA do K-329 (bc33d5ea).
- E3.13 (react-frontend): K-362 (PR 456) traz a develop com o O12.
- E3.14 (tech-lead): review do K-361.
- E3.15 (qa-engineer): QA do K-361.
- E3.16 (ux-designer): revisão de UX do K-361.
- E3.17 (react-frontend): K-361 volta 1: A1 bloqueante do QA, R-1 a R-3 do UX e A1 do review.
- E3.18 (tech-lead): delta tech-lead do K-361 (9183853f).
- E3.19 (qa-engineer): delta qa-engineer do K-361 (9183853f).
- E3.20 (ux-designer): delta ux-designer do K-361 (9183853f).
- E3.21 (tech-lead): Commit da atualização do parecer de UX do K-361.
- E3.22 (react-frontend): K-363 (CA-19 instável) e K-364 (legenda de Barras sem série vazia).
- E3.23 (tech-lead): tech-lead do K-363 e K-364.
- E3.24 (qa-engineer): qa-engineer do K-363 e K-364.
- E3.25 (react-frontend): K-364 volta 1: teste da série só com zero (A1 bloqueante do QA) e do padrão recalculado (A2 do review).
- E3.26 (tech-lead): delta tech-lead do K-363 e K-364 (ee8d42c8).
- E3.27 (qa-engineer): delta qa-engineer do K-363 e K-364 (ee8d42c8).
- E5.1 (react-frontend): O12 (PR 451, a3eb8ae3) vermelho no e2e: b12-fluxo.spec.ts:231 B3-002 não acha o link "Ver O12" na faixa de atenção do painel semanal.
- E5.2 (node-backend): K-359 (PR 450) traz a develop.
- E5.3 (tech-lead): delta do review do O12 depois do conserto do e2e (a021a14b).
- E5.4 (qa-engineer): delta do QA do O12 depois do conserto do e2e (a021a14b).
- E5.5 (node-backend): O12 (PR 451) traz a develop com o K-359.
- E5.6 (node-backend): D1b (PR 452) traz a develop.
- E6.1 (node-backend): D2: S5, S6 e S7 com dado real sobre os domínios do D1b.
- E6.2 (node-backend): D2 com as respostas do dono às P1 a P3.
- E6.3 (tech-lead): review do D2 (S5, S6, S7).
- E6.4 (qa-engineer): QA do D2 (S5, S6, S7).
- E6.5 (node-backend): CI vermelho do D2 (aebccf9b): cobertura do server e paridade do acelerato-l9c pg.
- E6.6 (node-backend): CI do D2 (c0f5d0d7): docs de contratos e fotografias desatualizadas.
- E6.7 (ux-designer): Revisão de UX da tela do D2 (S5, S6, S7).
- E6.8 (node-backend): D2: ajustes do UX (U1 a U6), nota do S3 (A2) e limpeza (A3, A4) numa rodada só.
- E6.9 (tech-lead): delta do review do D2 (8c494dcb).
- E6.10 (qa-engineer): delta do QA do D2 (8c494dcb).
- E6.11 (node-backend): D2 traz a develop (com o D1b mesclado) e corrige o A5 de docs/api.
- E7.1 (node-backend): Análise para O15, O18 e O24: proposta coluna para fase e consulta só leitura de etiquetas e vínculos.
- E7.2 (node-backend): O15: tabela proposta coluna para fase com as colunas reais.
- E7.3 (node-backend): O24: coleta das etiquetas de classe de serviço e O24 real.
- E7.4 (node-backend): O18: entregas com e sem bug pelos vínculos pai e filho e relacionado.
- E7.5 (node-backend): O15 com dado real pela coluna do card da demanda na abertura do bug, com a tabela aprovada pelo dono.
- E7.6 (node-backend): CI do O18 (043842a3): cobertura de ramos do server abaixo de 100%.
- E7.7 (tech-lead): tech-lead do O24 (79b4b442).
- E7.8 (qa-engineer): qa-engineer do O24 (79b4b442).
- E7.9 (security-engineer): security-engineer do O24 (79b4b442).
- E7.10 (ux-designer): ux-designer do O24 (79b4b442).
- E7.11 (ux-designer): UX do cartão O15 com dado real (contagem nula abaixo de 20, bugsSemFase).
- E7.12 (react-frontend): Cartão O15 pela especificação docs/ux/105-o15-cartao.md.
- E7.13 (node-backend): CI do O24 (79b4b442): cobertura do server abaixo de 100%.
- E7.14 (tech-lead): tech-lead do O18 (f7e6a76a).
- E7.15 (qa-engineer): qa-engineer do O18 (f7e6a76a).
- E7.16 (node-backend): CI do O15 (d8803179): cobertura do server e dois testes pg.

## Decisões

## Decisões do usuário (registro literal)
DECISÃO DO DONO (2026-11-15 10:44): "recibo confirmado: "Computador está livre pra você" (resposta ao recibo das melhorias; pedido literal do dono: "Pode fazer as melhorias a meta é até amanhã tudo acabado")" · atributos: confere=rapido; forge=0.47.0
PERGUNTA AO DONO (2026-11-15 11:05): "P1 (D2): quais valores de fluxo do chamado seguem o PROC (SSVO)? Recomendação: os três de agosto (INCIDENTES -DSPD SSVO, PROBLEMAS - DSPD SSVO, PEQUENAS MELHORIAS - DSPD - SSSC); SSVO - INCIDENTE e DSPD SSVO MELHORIAS/PROJETOS de fora até confirmar."
DECISÃO DO DONO (2026-11-15 11:18): "P1 do D2, dono em 15/11: "B" = os cinco fluxos seguem o PROC: INCIDENTES -DSPD SSVO SUSTENTAÇÃO VENDAS/OPERAÇÕES / SISTEMAS CORPORATIVOS; PROBLEMAS - DSPD SSVO SUSTENTAÇÃO VENDAS/OPERAÇÕES / SISTEMAS CORPORATIVOS; PEQUENAS MELHORIAS - DSPD - SSSC - SUSTENTAÇÃO SISTEMAS CORPORATIVOS; SSVO - INCIDENTE; DSPD SSVO MELHORIAS/PROJETOS." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 11:24): "P2 do D2, dono em 15/11: "A" = de-para dos motivos de encerramento junta só os pares óbvios (caixa e vírgula: Contorno Aplicado, Reclassificado não é incidente, Resolução definitiva, Encerrado sem retorno, Duplicado); Solução Definitiva Validada, Encerrado com Contorno e Plano de Ação e Não é Problema ficam como outro até o dono dizer onde entram." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 11:25): "P3 do D2, dono em 15/11: "A" = no S5 e no S6, motivo preenchido sem par vira uma faixa própria Outro, separada de Não informado; contrato muda sem convivência (como a L22 a)." · atributos: confere=seguro; forge=0.47.0
PERGUNTA AO DONO (2026-11-15 12:01): "Dono em 15/11 sobre o O15: "O de os campos são encontrados e pego da coluna que o card pai está no momento da abertura do bug". Leitura: a fase de detecção do O15 não vem de campo novo; vem da coluna em que estava o card pai do bug no instante em que o bug foi criado. Recibo pendente; falta o de-para coluna -> fase (Desenvolvimento, Revisão de código, Teste interno, Homologação do negócio, Produção)."
DECISÃO DO DONO (2026-11-15 12:30): "O15, dono em 15/11: "O de os campos são encontrados e pego da coluna que o card pai está no momento da abertura do bug" e "O bug e amarado como filho do card da demanda". Regra: a fase de detecção do bug é a coluna em que estava o card da demanda (pai do bug na relação pai e filho do BusinessMap) no instante em que o bug foi criado; sem campo fase_deteccao. Falta o de-para coluna -> fase." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:30): "O24, dono em 15/11: "É uma etiqueta por classe" = a classe de serviço vem de uma etiqueta (tag) do BusinessMap por classe, pelo desenho já pronto (docs/analises/099-classe-por-tag.md: dicionário tag para classe em businessmap-dominio.json, hoje vazio). Falta saber as etiquetas de cada classe." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:31): "O15, dono em 15/11: "A decisão faça sua recomendação" = opção (a): o time propõe a tabela coluna para fase a partir das colunas reais dos quadros e traz para o dono aprovar." · atributos: confere=rapido; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:33): "O24, dono em 15/11: "Urgente, Prioritario, PrazoFixo e Padrao são as etiquetas das clasees de serviço". De-para direto: Urgente = Urgente; PrazoFixo = Prazo fixo; Padrao = Padrão. Prioritario não existe no domínio do projeto (Urgente, Prazo fixo, Padrão, Intangível): pergunta ao dono." · atributos: confere=seguro; forge=0.47.0
PERGUNTA AO DONO (2026-11-15 12:35): "Dono em 15/11, sobre Prioritario: "E a mesma classe pode considerar ambos". Duas leituras: (1) Prioritario e Intangível são a mesma classe; (2) Prioritario e Urgente são a mesma classe. Recibo pendente. K-361: QA reprovou por teste vazio (A1); E3.17 ao autor com A1, R-1 a R-3 do UX e A1 do review."
DECISÃO DO DONO (2026-11-15 12:36): "Classes de serviço, dono em 15/11: "Nenhuma das duas intengivel não é classe considere classe so no que mandei ou as variações das escritas dessas classes" = as classes são só Urgente, Prioritário, Prazo fixo e Padrão (etiquetas Urgente, Prioritario, PrazoFixo, Padrao e variações de grafia); Intangível deixa de ser classe no domínio do projeto. Muda o domínio que veio do briefing (decisão do dono prevalece)." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:37): "O15, dono em 15/11: "A" = publicar o O15 só com os bugs que têm card da demanda (pai) na base (hoje 380 de 3211), com nota de quantos ficaram de fora; abaixo de 20 não publica." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:42): "O18, dono em 15/11: "Os dois" = opção (c): o bug é desta entrega quando ligado a ela por vínculo pai e filho OU relacionado (relative) do BusinessMap; vínculo de bug com bug não conta como entrega." · atributos: confere=seguro; forge=0.47.0
DECISÃO DO DONO (2026-11-15 12:49): "O15, dono em 15/11: "A" = aprova a tabela coluna para fase proposta em docs/analises/105-o15-o18-o24.md (branch docs/105-analise-o15-o18-o24, d6e6778a), inclusive as escolhas D-1 a D-9 e as regras P-1 (pai Sprint sem fase), P-2 (pai em backlog sem fase, com nota) e P-3 (Aguardando Gmud em Produção); mínimo de 20 por fase." · atributos: confere=seguro; forge=0.47.0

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
- 2026-11-15 10:59: brief selado docs/briefs/105-melhorias-15-11-node-backend-4.md c7b1a46019cc2fb227ab51719508af66e6456b9cd1df8a8de4b8e90d2ed5de4e
- 2026-11-15 10:59: E1.4 entregue (76b39ab2): cobertura do contratos em 100% e caso b do o16 pg. O autor confirmou que o superRefine novo recusaria o resultado do K-359 (L24 a do dono); E1.5 delegada: motivo obrigatório só quando nenhum tipo publica.
- 2026-11-15 11:00: entrega conferida 07c534d6a0002eaadbc314df540d3a52dfccabec
- 2026-11-15 11:03: brief selado docs/briefs/105-melhorias-15-11-node-backend-5.md 150eb6b9573c522de4a400d54224460528b3f8551203dadbf49f73f882b899e8
- 2026-11-15 11:03: E6.1 D2 (S5, S6, S7) delegado ao node-backend na branch feature/099-d2-motivos-sust, criada da feature/099-d1b-dominios (PR 452), worktree 052c.
- 2026-11-15 11:05: E6.1 D2 parou antes de codar: faltam regras do dono. Perguntas ao dono, uma a uma: P1 quais fluxos são SSVO (PROC); P2 de-para dos motivos de encerramento duvidosos; P3 L11, valor sem par vira outro. O time decide (técnico): S5 risco de estouro n=0 com nota; base só SSVO com nota dos fora; S7 sem separar Não de vazio, com nota. ERRO-JARVIS: o brief citou L15 a L20 como se L10 e L11 estivessem respondidas.
- 2026-11-15 11:08: brief selado docs/briefs/105-melhorias-15-11-tech-lead-2.md 037933993d12be34666233745d20a0ab93a1b2582e44da29fa1b6e2bd9b64233
- 2026-11-15 11:08: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-2.md f45ccf0f9d1bf2201b54fac36dfade8b4e583d78ccd852502b33902ced63227f
- 2026-11-15 11:09: brief selado docs/briefs/105-melhorias-15-11-node-backend-6.md f302c39c8641350ce998743193b358822a3422a35ff084ac4bda7b7bbfda9541
- 2026-11-15 11:10: E1.6 parou: o cabeçalho Depende de (099, 097, escrito como contexto) virou bloqueio no forge-check proximo; corrigido para nenhum e E1.6 relançada. ERRO-JARVIS: dependência de contexto escrita como bloqueio no cabeçalho do pedido.
- 2026-11-15 11:11: entrega conferida e7bd8dfa34d20440c6f63764d7df1d4fea590046
- 2026-11-15 11:16: O12: review (d35a9fff) e QA (b26e3368) aprovados em a021a14b; A6/A3 viram K-362. Pedido ao assistente: update-branch do 451.
- 2026-11-15 11:17: 451 atualizado pelo assistente (b9debb2b), CI em vigia. Dado para a retrospectiva (assistente): três vezes hoje (K-314 F1, S1, O12) um teste de tela ou de lista quebrou porque a métrica saiu de mock para dado real.
- 2026-11-15 11:17: 450 (K-359) CLEAN em d43c1795, CI verde com e2e; liberado ao assistente (fila8-450-CLEAN.txt).
- 2026-11-15 11:21: brief selado docs/briefs/105-melhorias-15-11-react-frontend-2.md d1cecae0ac8b833ac680df752350db858c11f25dd044f22fad791485c45563a6
- 2026-11-15 11:21: 450 (K-359) mesclado. Disparados: K-344 traz a develop (097 E4.170, 041b) e E3.1 K-362 (052d).
- 2026-11-15 11:22: entrega conferida b95bf1f9c758ed6c3f7c29f5ac851400fc9fd472
- 2026-11-15 11:25: brief selado docs/briefs/105-melhorias-15-11-node-backend-7.md 2a206668f21d568a9074ad5e6c75606c08bb74d27000d53e0da301e8a51b7b0e
- 2026-11-15 11:25: E6.2 D2 relançado ao node-backend com as respostas do dono (P1 B, P2 A, P3 A) e as decisões técnicas do time.
- 2026-11-15 11:29: brief selado docs/briefs/105-melhorias-15-11-node-backend-8.md 897f6c6cf27ec1e968a8224f6f3139f55fc8db3a8cfa59edad0fdb83c20eabdb
- 2026-11-15 11:29: E1.2 review (3e7416b2) e E1.3 QA (76c87ee2) aprovados em e7bd8dfa; o contrato aceita o resultado do K-359. E1.7: traz a develop e ajusta o d2 do pg (A1, A2); PR com teto: excedido, 179 linhas (reindentação do schema).
- 2026-11-15 11:30: brief selado docs/briefs/105-melhorias-15-11-node-backend-9.md 7076095ea32513d7a8f9fb01d531dc646f69bcecffbad54de5422b5be878808e
- 2026-11-15 11:30: 451 (O12) DIRTY depois do 450: E5.5 traz a develop. 453 e 454 BEHIND, aprovados: update-branch pedido ao assistente. K-341 CI verde em 89868fa6.
- 2026-11-15 11:31: brief selado docs/briefs/105-melhorias-15-11-tech-lead-3.md 59c5e23f25b73e9ec168be7c585f7d31e9e8f3659f1b985260416afcd81e3be5
- 2026-11-15 11:32: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-3.md c3e6add8f8b0db644ee5a3b074ab6031e5df86ba1c2b23afa2d714b9ec13ba0e
- 2026-11-15 11:32: 453 (45b821de) e 454 (cb37ac38) atualizados pelo assistente; 455 (K-344) aberto. K-362 CI verde em b95bf1f9; E3.2 e E3.3 disparados.
- 2026-11-15 11:33: brief selado docs/briefs/105-melhorias-15-11-tech-lead-4.md 8ee573df266dc2095d944de91eb6a95068d9bea771a4d4cbcd37b7760826cf51
- 2026-11-15 11:33: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-4.md 7f00595ef6ced936c72e623e3f7f112a6d917aaa45ace5633aa0b6bd68df5e7b
- 2026-11-15 11:33: E5.5 O12 trouxe a develop (6e9e7a79), só CHANGELOG; forge-check pr acusa só a conferência; CI em vigia para liberar o 451. E1.7 recomendados trouxeram a develop (91043934) com o d2 por tipo; deltas E1.8/E1.9 selados.
- 2026-11-15 11:34: K-362: review (a439de9f) e QA (d414d491) aprovados em b95bf1f9; PR pedido ao assistente (k362-abrir-pr.txt).
- 2026-11-15 11:39: brief selado docs/briefs/105-melhorias-15-11-react-frontend-3.md 9963b2f1e2b268683c7ff6f35dcead64829d2e7a997995468aa15ccaa7d6474a
- 2026-11-15 11:39: E3.4 K-329 (Catálogo, decisão 30a do dono) delegado ao react-frontend (041b).
- 2026-11-15 11:41: entrega conferida 62d39db6db49b4cf71a303e1fca0a8393ea6ab67
- 2026-11-15 11:41: brief selado docs/briefs/105-melhorias-15-11-tech-lead-5.md e36af5b27f6ad2655778364ca346a13aaabb6b5d0058e6594d91e746fcaf27a0
- 2026-11-15 11:41: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-5.md b3b817e7d13ffb8ea1f7b30a64f57369c4b51b3e0d7d68f62741026e79810a0f
- 2026-11-15 11:41: K-329 entregue (62d39db6) e conferido; decisão 30a bate com o catálogo (65 linhas, 62 códigos). E3.5 e E3.6 selados, esperam o CI.
- 2026-11-15 11:44: entrega conferida aebccf9b99a495914904fa6553636da8be0c448c
- 2026-11-15 11:45: brief selado docs/briefs/105-melhorias-15-11-tech-lead-6.md 582674ac9e1235dfcab1882c63a25a5009f3736f28cc076759ee66cd2d4438d8
- 2026-11-15 11:45: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-6.md 8353832f87d4aaa2f7908e34e31a299c6844d033190d2e7d440cd011ea0963de
- 2026-11-15 11:45: Recomendados: review (af832fd4) e QA (5f1b2d70) revalidados em 91043934; PR pedido ao assistente (recomendados-abrir-pr.txt). E6.2 D2 entregue (aebccf9b) e conferido, classe N; E6.3 e E6.4 selados, esperam o CI; três escolhas do autor vão ao review (fluxo_proc no JSON do domínio, nota excecao-sla desacoplada, S3 sem a nota Não igual a vazio).
- 2026-11-15 11:50: brief selado docs/briefs/105-melhorias-15-11-node-backend-10.md 5e8a8128d00209f4a43a75d3186651950e6fb046b433252c5e247da797ad2443
- 2026-11-15 11:50: D2 vermelho no CI (aebccf9b): cobertura do server e paridade do l9c pg (constante de ajuste agora verdadeira); E6.5 ao autor. 455 (K-344) CLEAN, liberado ao assistente (fila9-455-CLEAN.txt).
- 2026-11-15 11:56: K-329: review (74212997) e QA (00c55989) aprovados; PR pedido. 451 (O12) CI verde em 6e9e7a79, liberado com update-branch e CI verde (fila11-451.txt). D2 corrigido (c0f5d0d7): cobertura do server 100% e paridade do l9c; CI em vigia. K-341 traz a develop de novo (097 E4.171).
- 2026-11-15 11:57: 454 (K-341) vermelho no e2e em cb37ac38: sustentacao-no-operacional.spec.ts:314, cada asserção recebe o título da aba seguinte (navegação por posição?). Assistente suspeita de gatilho de outro PR. Investigação depois do merge da develop em curso (E4.171). Quarta quebra de teste de tela por estado ou ordem antiga hoje (retrospectiva).
- 2026-11-15 12:06: brief selado docs/briefs/105-melhorias-15-11-ux-designer-1.md 733d509937ed67caf46bc3c181d474c7c76925b6275e1be658dae668ea17bd82
- 2026-11-15 12:06: E3.7 UX (K-357, A1 do QA do K-329, K-361) delegado ao ux-designer na branch docs/105-ux-ajustes (052h), sem commit; o tech-lead commita depois.
- 2026-11-15 12:07: brief selado docs/briefs/105-melhorias-15-11-node-backend-11.md df79cdb3de5f2b19886f35542cf8a76e52e24d909e4137489b6c579d945abdf2
- 2026-11-15 12:07: D2 vermelho de novo (c0f5d0d7): docs-contratos (páginas geradas e fotografias; mudança incompatível sem registro); E6.6 ao autor. E3.7 UX entregue na worktree 052h sem commit: K-357 corrigido, CA-1/CA-2 do Catálogo atualizados à decisão 30a (com frase proposta para explicar 62 métricas e 65 linhas, a validar pelo dono na tela), especificação nova docs/ux/105-k361-o8-sem-tamanho.md (CA-1 a CA-7). Falta commitar (tech-lead) e implementar o K-361 e a frase do Catálogo.
- 2026-11-15 12:11: brief selado docs/briefs/105-melhorias-15-11-tech-lead-7.md 07f18bf0b6440de38e7ab5b70104932a4c535f948e9dd5d04b76a414f24afb61
- 2026-11-15 12:12: brief selado docs/briefs/105-melhorias-15-11-react-frontend-4.md 204916b55e5c73343555efba827062f10e0af15493ac3a2214f4a2a05c54c2cb
- 2026-11-15 12:13: E3.8 especificações de UX commitadas (docs/105-ux-ajustes, 81dbeb2a). E3.9 K-361 delegado ao react-frontend (feature/105-k361-o8-sem-tamanho, 052f).
- 2026-11-15 12:16: brief selado docs/briefs/105-melhorias-15-11-react-frontend-5.md 9408aa4eaf37229bbdab0ee8cb57e8e04426657e19cd7c756e060e6b11d493ee
- 2026-11-15 12:16: 451 (O12) mesclado pelo assistente (update-branch, CI verde em 715dd10c); develop dcd1a3fb. Do 099 sobram os motivos (S5, S6, S7 no D2; S11 no D6) e o D5b. 458 (K-329) vermelho no e2e COMP-03 (teste espera métricas, tela diz linhas pela decisão 30a); E3.10 ao autor. Retrospectiva: quinta quebra de teste por texto ou estado antigo hoje; proposta: procurar os testes que afirmam o texto antigo antes de abrir o PR.
- 2026-11-15 12:19: brief selado docs/briefs/105-melhorias-15-11-tech-lead-8.md bfc5d74e92174be89fdd3be4dcd33ef5aaa73998252f73440cb95671794249ab
- 2026-11-15 12:19: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-7.md 73f64610a50c13d3ec087af3b8d67582616c16b3b06d6ca065a98e4e78755268
- 2026-11-15 12:19: E3.10 K-329: testes do Catálogo (COMP-03, LV-14, TT-16, catalogo.test) derivam o total e dizem linhas (bc33d5ea); deltas E3.11/E3.12 selados, esperam o CI. E3.9 K-361 entregue (9bc48a00); conferência acusa só os docs de UX da base empilhada; portões depois do CI.
- 2026-11-15 12:20: K-341 CI verde em 91bd3784 (o CA-19 passou: instabilidade, cartão K-363); 454 segue pela regra do fila10 (update-branch, CI, merge). D2 CI verde em 03ad3399; E6.3 e E6.4 disparados.
- 2026-11-15 12:24: brief selado docs/briefs/105-melhorias-15-11-react-frontend-6.md 0dfb889f77ca9aee9cd131c107d925a06acb77bd8915d47e93c24b7e187f7b51
- 2026-11-15 12:24: brief selado docs/briefs/105-melhorias-15-11-node-backend-12.md a173af4321868095d294830fed6a2d94877fcae99feb11f65ef9cc5871564842
- 2026-11-15 12:24: D2 QA aprovado (ceece92d), A1 recomendado: nota do S3 por coerência com o S7; A2: UX da linha nova. 456 (K-362) e 457 (recomendados) DIRTY depois do O12: E3.13 e E1.10 trazem a develop.
- 2026-11-15 12:26: brief selado docs/briefs/105-melhorias-15-11-ux-designer-2.md 6b5eb2c56b174f8f98ba37d600f34d730545d9eaf37e4904deeb49ee1ac197c4
- 2026-11-15 12:26: D2 review aprovado (8636ed59, head 7b4ddb00): decisões do dono conferidas; A1 texto de fora do fluxo (UX), A2 nota do S3, A3/A4 limpeza; teto excedido (801 linhas). E6.7 revisão de UX disparada. K-362 trouxe a develop (6587e0b3), CI em vigia.
- 2026-11-15 12:27: brief selado docs/briefs/105-melhorias-15-11-node-backend-13.md ffb7da289f9892085e4d49a69e7bb1961de0debeaa51664ec4df4e5535c87f3e
- 2026-11-15 12:27: E6.7 UX do D2: aprovado com ajustes (U1 a U6; nota do S3). E6.8 delegada: aplicar U1 a U6 (U3 só a primeira frase; a segunda é decisão do dono e fica de fora), A2 nota do S3, A3 e A4; commitar o parecer de UX. 457 (recomendados) trouxe a develop (75df1e98), CI em vigia.
- 2026-11-15 12:28: brief selado docs/briefs/105-melhorias-15-11-tech-lead-9.md 14225f9821e8fcc22d831b077a8a586b08ec0459e8320fd6f09dab06283446b6
- 2026-11-15 12:29: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-8.md c5496b49dffcb6247434f8644b5e97c05bc410458cc6341f385119a2d36223c4
- 2026-11-15 12:29: brief selado docs/briefs/105-melhorias-15-11-ux-designer-3.md 20086ecf6a6b408ee2af2428815ec2883ce1e8955ba5a9027a5db434eef0ded3
- 2026-11-15 12:31: brief selado docs/briefs/105-melhorias-15-11-node-backend-14.md bdb5d73fac09a67e9ddf727398c77b12297fbde1ccc927766378dfe915537b48
- 2026-11-15 12:31: E7 aberto (O15, O18, O24 com as regras do dono); E7.1 análise e consulta delegadas (052d). K-361: review aprovado (b80ee749, A1 recomendado); UX aprovado com ressalvas (R-1 título do gráfico por tamanho, médio; R-2 a R-4 baixos), parecer sem commit em 052f; QA em andamento.
- 2026-11-15 12:34: brief selado docs/briefs/105-melhorias-15-11-react-frontend-7.md 5958f61aa335199d3616e259e4735167c0e362b5689e03cc819271b9a23492b3
- 2026-11-15 12:35: E7.1 análise entregue (docs/105-analise-o15-o18-o24, 7f31b197): O15 tem pai (card_pai) e histórico; falta de-para coluna para fase (proposta por papel e nome; 3 perguntas: pai Sprint, pai em backlog, Aguardando Gmud). O18: vínculos no staging, falta projetar e escolher o tipo. O24: as etiquetas não são coletadas (tag_ids fora do EXPAND); precisa de código. Consulta só leitura pedida ao assistente.
- 2026-11-15 12:36: brief selado docs/briefs/105-melhorias-15-11-tech-lead-10.md 7d969d68d24f6183100e271464369fd48b824a8fa1a536f53a8dad6c7c5c2a34
- 2026-11-15 12:36: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-9.md 6d5bea972250d5e56beec9dff0768e5686e00032240f54133e2c8935ce513b0d
- 2026-11-15 12:36: E6.8 D2 ajustado (8c494dcb): U1, U2, U3 parcial, U5, U6, nota do S3, A3, A4; U4 não aplicado (o texto seria falso). Mudança incompatível do enum de notas do S3 registrada. Deltas E6.9 e E6.10 selados, esperam o CI. Consulta O15, O18, O24 pedida ao assistente.
- 2026-11-15 12:39: E3.17 K-361 volta 1 entregue (9183853f): A1 do QA (vi.mock de Barras, mutante cai), R-1 título, R-2, R-3, A1 do review; parecer de UX commitado. CI em vigia; depois, deltas de review, QA e UX.
- 2026-11-15 12:40: brief selado docs/briefs/105-melhorias-15-11-node-backend-15.md f85e7baf4999b252314ef1fec2acd62d8c8939e64e131f6df56f3997dbe25149
- 2026-11-15 12:40: brief selado docs/briefs/105-melhorias-15-11-node-backend-16.md 63fca879d82fba84d56edd6bdc677cf6bc4af6908387fd2752fa43037055b2ff
- 2026-11-15 12:40: Consulta O15, O18, O24 rodada pelo assistente (resultado-o15-o18-o24.txt): o24-a 0 linhas (etiquetas não coletadas); o18-a relative 595, parent/child 246; o15-a 3211 bugs, 380 com pai na base, 28 com pai entregue antes. Dono: O15 = A (só bugs com pai, com nota). Disparados E7.2 (tabela proposta do O15, 052d) e E7.3 (O24 pelas etiquetas, 052h). Pergunta do O18 (tipo de vínculo) aberta ao dono.
- 2026-11-15 12:42: brief selado docs/briefs/105-melhorias-15-11-node-backend-17.md d5eb753b010dc448fa0cc0b48c0fdf6d272b089bc792643bceee08909f735fd4
- 2026-11-15 12:42: E7.4 O18 delegado ao node-backend (feature/105-o18-vinculos, 056) com a decisão do dono (pai e filho ou relacionado).
- 2026-11-15 12:44: 456 (K-362) CLEAN em 6587e0b3, CI verde, forge-check pr aprovado; liberado (fila12-456-CLEAN.txt). D2 CI verde em 8c494dcb; deltas E6.9/E6.10 disparados. K-329 review do delta aprovado (638615f5).
- 2026-11-15 12:44: K-329 QA do delta aprovado (e5ef7bfe); 458 liberado pela regra do fila10 (fila13-458.txt).
- 2026-11-15 12:48: brief selado docs/briefs/105-melhorias-15-11-node-backend-18.md 293d436ca54d37f93330cb992683dd7325cf13a31cd8a81bccc862d732ac648a
- 2026-11-15 12:48: D2 aprovado nas duas revalidações (review 650c7868, QA 57ca6081); A5 de docs/api fica para o merge da develop. D1b (452) DIRTY: E5.6 traz a develop; depois o D2 traz a develop com o D1b e o A5. E7.2 tabela do O15 pronta (d6e6778a): pergunta de aprovação ao dono.
- 2026-11-15 12:48: brief selado docs/briefs/105-melhorias-15-11-tech-lead-11.md 300d2742267141c0a82cbe628ff669cc888336b6931bdf9252605bbc8860cdb2
- 2026-11-15 12:49: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-10.md e76963af48f09fd52c32469418fa4801efd2242d57cf4966f9e4b17027c95e79
- 2026-11-15 12:49: brief selado docs/briefs/105-melhorias-15-11-ux-designer-4.md 0244cdfb65b88d75a63efb77552e5bb981d44051caec2268dba24d1a7232524f
- 2026-11-15 12:49: brief selado docs/briefs/105-melhorias-15-11-node-backend-19.md fd2d7ec13054c801c6639ac8a4d72f2681efa5fe3c17b3c7518304e93b7a6ee4
- 2026-11-15 12:50: Dono aprovou a tabela do O15 (A); E7.5 O15 delegado (feature/105-o15-fase-deteccao, 052d). D1b trouxe a develop (40673366), CI em vigia. K-361 UX do delta: R-1 a R-3 resolvidos, R-4 baixo (legenda Sem tamanho sem barra) fica como cartão.
- 2026-11-15 12:51: entrega conferida 043842a34d11074ce50565155c51e12db6d3f051
- 2026-11-15 12:51: E7.4 O18 entregue (043842a3): origem_bug pelo vínculo parent ou relative do lado do bug; bug conta pelo tipo (ehBug exigia fase_deteccao, nula); versão de critério. A dúvida do autor (vínculo gravado só do lado da entrega) é respondida pelo o18-a: os vínculos aparecem dos dois lados com a mesma contagem; não vai ao dono. Atenção para o O15: o teste web de origem passou a usar o O15 como exemplo de sem dado real; conflita quando o O15 ficar real.
- 2026-11-15 12:52: brief selado docs/briefs/105-melhorias-15-11-tech-lead-12.md 3204be74fb2011a565edf9db1ac0d8bfae389d92258db9572534fe7f43f57769
- 2026-11-15 12:52: K-361: review (7fd9860d) e QA (1097e211, 5d779a73) aprovados no delta; UX resolve R-1 a R-3; R-4 vira K-364. Commit do parecer de UX atualizado (E3.21) antes do PR.
- 2026-11-15 12:58: brief selado docs/briefs/105-melhorias-15-11-react-frontend-8.md 37bc074b89a4932c1b2e132508e3bf205cf6d0786bae0b0576aadf54286f1116
- 2026-11-15 12:58: E3.22 K-363 e K-364 delegados ao react-frontend (fix/105-k363-k364, 041). 456 (K-362) mesclado; 453 e 458 em atualização pelo assistente.
- 2026-11-15 13:00: brief selado docs/briefs/105-melhorias-15-11-node-backend-20.md 8a892febaafaef3f71432dec08099c19ecd821683aa508cec3c475fcbdfea7af
- 2026-11-15 13:00: O18 vermelho no CI (043842a3): cobertura de ramos do server 99,95%; E7.6 ao autor.
- 2026-11-15 13:02: entrega conferida 24a8117ad145e1edf6b8b7589243f6e006dd70f8
- 2026-11-15 13:06: brief selado docs/briefs/105-melhorias-15-11-tech-lead-13.md 6693fc1bc40787085904da27097191e4458c6ee87dc0fadc715178e2a7d119bc
- 2026-11-15 13:07: brief selado docs/briefs/105-melhorias-15-11-security-engineer-1.md e39d15a36b9365e04f6ffa065aeade23abd4fd959fa284b70100df8242babac5
- 2026-11-15 13:07: brief selado docs/briefs/105-melhorias-15-11-ux-designer-5.md 59d7bb3b4ee7d92a5a41f846ebcd7f87b6e36d0f59882730a309eaf4d481b233
- 2026-11-15 13:07: E7.3 O24 entregue (79b4b442) e conferido (o e2e b12 fora do escopo declarado, necessário pela classe Prioritário); classe N com gatilho de segurança (server/package.json). Portões E7.7 a E7.10 (review, QA com regravação do hash do mock, segurança, UX) selados, esperam o CI. Tarefas do dono depois do merge: leitura completa do BusinessMap e bm:criterios-classe-servico. O18 cobertura em 100% (f7e6a76a), CI em vigia.
- 2026-11-15 13:07: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-11.md 6989a2f41fc1d56782b4640c62c144d37bc55cf6bdf25805d5ff0444f732a5ae
- 2026-11-15 13:08: entrega conferida 248e81556881cb3a771c4a3907444d0c3ef393eb
- 2026-11-15 13:08: brief selado docs/briefs/105-melhorias-15-11-ux-designer-6.md 2228e2b4cb68699cd05b724117d6f39803945d90b0680834762c78e2bfbc16bc
- 2026-11-15 13:08: E7.5 O15 entregue (248e8155) e conferido: tabela aprovada no domínio, projeção de fase_deteccao sem sobrescrever histórico, contagem nula abaixo de 20, bugsSemFase; contrato incompatível registrado (ratificar no review). Decisão técnica do time: bug aberto antes da primeira transição do pai usa a coluna inicial do pai (segue a regra do dono). Conflito previsto com o O18 nos testes de exemplo de sem dado real (O15 e O18 trocados): resolver no merge com O14. E7.11 UX do cartão O15 disparado. Tarefas do dono depois do merge: bm:ref-sync e bm:projetar.
- 2026-11-15 13:09: D1b CI verde em 40673366; 452 liberado ao assistente (fila14-452.txt: ready, update-branch, CI verde, merge travado).
- 2026-11-15 13:09: brief selado docs/briefs/105-melhorias-15-11-tech-lead-14.md 98b891a4916cf45495a7a822e00265bf86bdbfa5c00920dbf02166193fc82710
- 2026-11-15 13:10: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-12.md 941c04767723d5c8d93ade817a36da80473e4904b797100d8a99652b4bd7a974
- 2026-11-15 13:10: brief selado docs/briefs/105-melhorias-15-11-react-frontend-9.md bd2f21fb91c85202008dfa3564e18b4360c16756b860dafdd65938c2bda8246b
- 2026-11-15 13:10: K-363/K-364 CI verde; E3.23 e E3.24 disparados. E7.11 UX do cartão O15 entregue (CA-1 a CA-11); E7.12 cartão O15 delegado ao react-frontend na mesma branch.
- 2026-11-15 13:12: brief selado docs/briefs/105-melhorias-15-11-node-backend-21.md 94272309e908a472d4c955531731967c8e716e72e01b9e1944e71d569597f4b7
- 2026-11-15 13:12: O24 vermelho no CI (79b4b442): cobertura do server (E7.13 ao autor) e gate do e2e pelo hash do mock (fica com o QA no E7.8).
- 2026-11-15 13:18: brief selado docs/briefs/105-melhorias-15-11-tech-lead-15.md 8b89e60973d8ea46ca98acc21633341dc7df63495178ecb0f9223afcb1de5336
- 2026-11-15 13:18: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-13.md d750684199265cc848df0a1635a5270d3908556bf3d5e94519abb0e2bbba7a54
- 2026-11-15 13:18: O18 CI verde em f7e6a76a; E7.14 e E7.15 disparados. 458 (K-329) e 456 (K-362) mesclados; 452 no CI depois do update-branch.
- 2026-11-15 13:20: E7.12 cartão O15 entregue (d8803179): CA-1 a CA-11; caso base.n = 0 cai no vazio geral (K-365). A1 do review do K-364 vira K-366. CI do O15 em vigia; depois, review, QA e UX.
- 2026-11-15 13:21: brief selado docs/briefs/105-melhorias-15-11-react-frontend-10.md 0794fc3ff269ec9740774ecd0f17889d6897e62b3b4f0d4a526a8646ab77fbe2
- 2026-11-15 13:21: K-363/K-364: QA reprovou por falta de teste da série só com zero (A1); E3.25 ao autor com A1 e A2 do review. O24 cobertura em 100% (5ccf4239), CI em vigia para os quatro portões. O18 review aprovado (8e77dae4), A1 e A2 recomendados (A2: trocar o exemplo do teste web para O14 no merge com o O15).
- 2026-11-15 13:22: O18 QA aprovado (80d9a364, ponta 882d7e63): mutantes mortos; entra na rodada de merge da develop e PR.
- 2026-11-15 13:23: brief selado docs/briefs/105-melhorias-15-11-tech-lead-16.md 7883df4577bc33d51adca65ef3ee7553930d06a2db6c8638f43a40d5d319f0d0
- 2026-11-15 13:23: brief selado docs/briefs/105-melhorias-15-11-qa-engineer-14.md c492828ad9b787baa3bb7cabd4caa0bb2a94c1063ecafbb40c09c452f0d9aa80
- 2026-11-15 13:27: brief selado docs/briefs/105-melhorias-15-11-node-backend-22.md daa9c3c8d7cbf2030c208da9594a80a21584ca63d03953f5b8112461095f3d35
- 2026-11-15 13:27: brief selado docs/briefs/105-melhorias-15-11-node-backend-23.md c314d0b73a7ca084ceba7bd21c2b54bc76d54b3ce1a2c94aa9af25501c2cf88a
- 2026-11-15 13:28: 452 (D1b) mesclado pelo assistente (beece234); develop ad243395. E6.11 D2 traz a develop com o A5 (041); E1.11 recomendados trazem a develop (052c).
- 2026-11-15 13:28: brief selado docs/briefs/105-melhorias-15-11-node-backend-24.md af4be8e1527541088d4f155952c45df995b6689d94ea7cc4deef0646ca84ab8c
- 2026-11-15 13:28: O15 vermelho no CI (d8803179): cobertura do server e dois testes pg (contagem do ref-sync com a tabela nova; caso da fase de detecção); E7.16 ao autor.
- 2026-11-15 13:30: E1.11 recomendados trouxeram a develop (939bce16), só CHANGELOG; forge-check pr só com a conferência; 457 liberado pela regra do fila10 (fila15-457.txt).
