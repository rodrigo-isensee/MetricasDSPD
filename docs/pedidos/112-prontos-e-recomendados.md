# Pedido 112: cartões prontos para fazer e recomendados das revisões de 20/11

- **Modo:** implementar
- **Objetivo:** tocar, sem parar e sem depender do dono, os cartões da coluna Pronto para fazer que têm trabalho do time e os cartões de recomendados abertos pelas revisões do pedido 111 (K-465 a K-471), enquanto o dono está fora por um dia.
- **Clareza:** 1 confirmado; 1 técnico; 0 suposição; 0 perguntas
- **Depende de:** pedido 111 (K-465, K-466, K-468, K-469 e K-470 só começam depois que o item de origem entrar na develop; K-469 depois dos pacotes do L5 publicados).

DECISÃO DO DONO (2026-11-20 21:32): escopo da ausência de um dia: fazer o grupo 1 (tudo o que já está feito e na fila chega à homolog) e o grupo 3 (os 11 cartões prontos para fazer e os cartões de recomendados K-465 a K-471), sem parar; o grupo 2 (L8 a L13) espera a configuração do BusinessMap → "faca o 1 e 3, sem parar, vou ficar fora por um dia" · atributos: confere=seguro; forge=0.47.10
PENDENTE DO DONO (2026-11-20 22:00): K-274: P-098-S1 (o workflow 333 é correcao ou processo, aberta desde 18/11); P-112-K274-1 (em que tela e ambiente o dono viu Workflow com um id); consultas H-1 a H-4 do discovery, só leitura, para o dono rodar na homologação. Não trava o resto do 112.
PENDENTE DO DONO (2026-11-20 22:03): K-472: o .gitlab-ci.yml diz que o pipeline é do time DevOps da Unifique (devops/pipelines) e que mudança se pede a ele; o job test-trava ficou pronto só na worktree k472-ci-trava, sem commit e sem MR. Opções: o dono leva o pedido ao DevOps (recomendado) ou autoriza o job local. Bloqueio não se contorna (R-CONFORMIDADE).

## Escopo
- E1. Cartões prontos com trabalho do time: K-142 (README do Chromium), K-120 (preview órfão na porta 4173), K-229 (seção Não publicado do CHANGELOG), K-175 (trava de suíte única), K-174 (timeout do teste de docs-contratos sob carga, com plano do arquiteto antes) e K-274 (todos os times no BusinessMap e no Acelerato, discovery) · `confirmado`
- E2. Recomendados das revisões de 20/11: K-465 a K-473 e o K-459 (e2e herdados na develop do front) · `confirmado`
- E3. Fora do produto: K-187 é do Forge e segue a regra de contribuição (o projeto só sugere); K-403, K-367, K-368 e K-360 já estavam prontos sem código e foram para Pronto na triagem · `técnico`

## Etapas
- E1.1 (software-architect): K-174, plano para o custo da biblioteca de tempo e do gerarBaseMock no teste de docs-contratos, sem aumentar timeout nem retry.
- E1.2 (software-architect): K-274, discovery de todos os times no BusinessMap e no Acelerato e dos nomes reais dos 47 times Workflow.
- E1.3 (tech-lead): K-120, K-229 e K-142, conferir se a mitigação da porta basta, se a proposta do CHANGELOG ainda vale e corrigir o comando do Chromium no README.
- E1.4 (node-backend): K-175, endurecer a trava de suíte única.
- E2.1 (node-backend): K-471, GRANT por coluna em dim_card_versao para a API, com parecer de segurança.
- E2.2 (security-engineer): parecer de segurança do K-471.
- E2.3 (node-backend): K-467, motivo do S1 sem dado real em linguagem do usuário.
- E2.4 (react-frontend): K-459, e2e vermelhos herdados na develop do front (b12-fluxo, LV-10, CT-51 e alvos de toque de 44 px no apontamento a 375 px).
- E2.5 (tech-lead): review do K-459.
- E2.6 (qa-engineer): QA do K-459.
- E2.7 (node-backend): K-475, o cache .vitest fora do controle de versão.
- E2.8 (react-frontend): K-476, o min-h-11 sem efeito no AvisoRegistroIncompleto.
- E2.9 (tech-lead): review do K-475.
- E2.10 (qa-engineer): QA do K-475.
- E2.11 (tech-lead): review do K-476.
- E2.12 (qa-engineer): QA do K-476.
- E1.5 (tech-lead): review do K-120 (E2E_REUSAR) e dos documentos da E1.3, por outra instância.
- E1.6 (qa-engineer): QA do K-120.
- E1.7 (tech-lead): review do plano do K-174.
- E1.8 (devops-engineer): K-472, o test:trava num job da CI.
- E1.9 (software-architect): volta do plano do K-174, inteiros seguros no lote 2.
- E1.10 (tech-lead): delta do review do plano do K-174 e review do discovery do K-274.
- E1.11 (software-architect): volta 2 do plano do K-174, o limite de 8,64e15 não é equivalente.
- E1.12 (tech-lead): delta 2 do review do plano do K-174.
- E1.13 (node-backend): K-174, lote 1 do plano (conferir os schemas antes de gerar a base).
- E1.14 (tech-lead): review do lote 1 do K-174.
- E1.15 (qa-engineer): QA do lote 1 do K-174, com a medida do caso.
- E1.16 (node-backend): K-174, lote 2 do plano (horasUteisEntre sem percorrer os dias do meio).
- E1.17 (tech-lead): review do lote 2 do K-174 e decisão se ele entra.
- E1.18 (qa-engineer): QA do lote 2 do K-174, com a medida M0c das métricas de idade.

## Histórico
- 2026-11-20 21:36: aberto pelo Jarvis a partir da decisão do dono das 21:32. Triagem: K-403, K-367, K-368 e K-360 para Pronto (sem código); K-187 fica para a contribuição ao Forge.
- 2026-11-20 21:36: brief selado docs/briefs/112-prontos-e-recomendados-node-backend-1.md bf99026dc8f46b2845c9cf013918791e91e60dc42e2e83b3757daa674e70ea25
- 2026-11-20 21:37: brief selado docs/briefs/112-prontos-e-recomendados-node-backend-2.md 47e6c2f8516ca4fa364f7f357945d0bd54f5ed6af1ca89a6b6e8f102ad06ee5d
- 2026-11-20 21:37: brief selado docs/briefs/112-prontos-e-recomendados-node-backend-3.md c899f2af692c8a77adc81ead3268fb700bcd2e3ee48def48849993c3a7d59f5f
- 2026-11-20 21:39: E2.3 K-467 não implementado: o texto técnico é a constante MOTIVO_ESCALA_NAO_PROJETADA em packages/contratos/src/origem.ts:152, usada também pelo S1 isolado, e o web do back já traduz o motivo por mapa. ERRO-JARVIS: o brief apontou visaoGeral.ts:61 sem conferir onde o texto nasce. Decisão técnica: o front separado mostra o motivo cru no K-463; a tradução vai para o front, no K-466 (mapa motivo para frase, como o web do back faz), e o K-467 fecha sem código no back.
- 2026-11-20 21:40: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-1.md 2f742207a1c50d31f14f54d5742f652d36b9550cc978901ffbda883d8453a5b7
- 2026-11-20 21:41: E2.1 K-471 feito sem commit (k471-grant-e6): COLUNAS_API_VERSAO com card_id, vigente_de e data_acordada de dim_card_versao, GRANT por nome só no schema bm; testes unitários e pg (API lê as 3; responsaveis, area_solicitante e SELECT * dão 42501); deploy/sql por regenerar (o db:sql precisa do docker; o script apaga os arquivos ao falhar: melhoria vista). Assistente pela fila1073; depois review e segurança E2.2.
- 2026-11-20 21:45: E1.3 feita sem commit (o sandbox barra o índice da worktree): K-142 já feito (f79c3795; guia ajustado para pnpm exec); K-120 corrigido (reuseExistingServer só com E2E_REUSAR=1 fora da CI, teste novo no test:trava, 3 mutantes caem); K-229 não vale mais (0c91fe34 publicou a 0.4.0). Commit pela fila1074; review E1.5 e QA E1.6.
- 2026-11-20 21:46: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-2.md 08063b8e0b34273385affa3b2253ba92f7fd170b2fc782bcea09a9bafd492aff
- 2026-11-20 21:47: brief selado docs/briefs/112-prontos-e-recomendados-qa-engineer-1.md 1d406ba1858280bc00eb42a97317364d511c1871b284a8be6e49394dba4604fa
- 2026-11-20 21:47: fila1074: E1.3 commitada (660647bd). Review E1.5 e QA E1.6 disparados.
- 2026-11-20 21:50: E1.5 review do K-120 aprovado em 660647bd, sem achado (5 mutantes da guarda caem; CI segue com REUSAR falso; lotes do assistente não quebram). Melhoria vista: test:trava fora da CI, cartão K-472. Espera o QA E1.6.
- 2026-11-20 21:51: E1.6 QA do K-120 aprovado em 660647bd (5 casos; 3 mutantes caem; prova em navegador na porta 4391: para sem E2E_REUSAR, reaproveita com ele). K-120 aprovado: pareceres e lote pela fila1075.
- 2026-11-20 21:52: brief selado docs/briefs/112-prontos-e-recomendados-software-architect-1.md 770f5650389ec5b205bd91d5c7d3af4587b053c056a3d8e5f27dafe253a0bc8f
- 2026-11-20 21:53: fila1076: worktree arq-112. E1.1 K-174 (plano do arquiteto) disparada; E1.2 K-274 na mesma branch depois. fila1075: K-120 com pareceres (abe01fc0), na cadeia do back.
- 2026-11-20 21:55: E1.1 K-174 plano escrito (arq-112, docs/architecture/112-k174-docs-contratos-carga.md): o caso que estoura é insumos-removida.test.ts (carregarInsumos dentro do it); lote 0 medida, lote 1 conferir schemas antes de gerar a base, lote 2 forma fechada de horasUteisEntre com igualdade bit a bit, lote 3 opcional; sem timeout, retry ou cache. E1.2 K-274 disparada na mesma branch.
- 2026-11-20 21:55: brief selado docs/briefs/112-prontos-e-recomendados-software-architect-2.md a8fbeec4de83f9696d7ff0f7cfb48033130f3560f87a7b8e9504ee7d7cf67f8f
- 2026-11-20 21:59: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-3.md fca118fd4dd6038517de2fa1ba53dd7d00b5405cef3da2c1354b87142ea3b06a
- 2026-11-20 21:59: review E1.7 do plano do K-174 disparado; fila1078 worktree do K-472 (E1.8). fila1014: F8 mesclada na develop do front (!64, bdec22a).
- 2026-11-20 22:00: brief selado docs/briefs/112-prontos-e-recomendados-devops-engineer-1.md 873666f1748bce882757e1d847871e682a250a18c39ebbe07aa4d4e14af6fb83
- 2026-11-20 22:00: fila1078: worktree k472-ci-trava. E1.8 K-472 disparada (só a CI do GitLab interno; nada que gaste dinheiro).
- 2026-11-20 22:01: E1.2 K-274 discovery escrito (arq-112, docs/architecture/112-k274-todos-os-times.md): a 0045_bm_nomes_times já está na develop e na homolog (!95); os 47 nomes provisórios saem com a 0045 aplicada e uma projeção depois (sem mudar o BusinessMap); Acelerato sem falta de nome; nunca entraram B0 (ADR 0032), B2 (exceção do 333, renumerar) e B3 (depende da P-098-S1); lotes T0 a T2 com consultas e comandos prontos para o dono. ERRO-JARVIS: o brief citou a 0045 como fora da develop sem conferir. Perguntas pendentes gravadas; review do discovery junto com o do plano do K-174.
- 2026-11-20 22:02: E1.8 K-472: job test-trava escrito na worktree, sem commit; parado porque a CI do GitLab é do DevOps da Unifique (cabeçalho do .gitlab-ci.yml); vira pendência do dono. GitHub congelado, sem gasto.
- 2026-11-20 22:02: E1.7 review do plano do K-174 reprovado: A1 bloqueante, a exatidão do lote 2 com Number.isInteger não segura valores extremos (sonda divergiu); ordem e donos aprovados (QA lote 0; node-backend lotes 1 e 2); A2 e A3 recomendados. fila1014: K-440 e F8 publicadas na homolog. Volta E1.9.
- 2026-11-20 22:03: brief selado docs/briefs/112-prontos-e-recomendados-software-architect-3.md 699d3941922383e1d045b6942d8f23d2b09e6e66fafaebfd540f7bed38df108e
- 2026-11-20 22:05: E1.9 volta do plano do K-174 feita (inteiros seguros, limites, guarda final, sorteios extremos, mutantes com dois equivalentes; função interna combinarParcelas testada contra BigInt, desenho novo); linhas 133 e 135 ficaram com referência antiga. E1.10 disparada.
- 2026-11-20 22:05: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-4.md 2dee5e0370d645de8dbfe53ddfd30947bb553ccabf0dcdb201a3214b2ff6afe9
- 2026-11-20 22:08: E2.4 K-459 aberta (pronto para fazer, sem depender do dono); worktree pela fila1079.
- 2026-11-20 22:09: E1.10: discovery do K-274 aprovado (A1 e A2 recomendados); plano do K-174 com o A1 resolvido e A4 bloqueante novo (o limite de 8,64e15 não é mutante equivalente, sonda S5); A5 e A6 recomendados. Volta 2 E1.11.
- 2026-11-20 22:09: brief selado docs/briefs/112-prontos-e-recomendados-software-architect-4.md bfb398872abc322aaea7f96d3a9b8e04c6124d3fbd338b2afa592f274c00b3a3
- 2026-11-20 22:09: brief selado docs/briefs/112-prontos-e-recomendados-react-frontend-1.md 997a640e6f9b41f71d1fe9f5853566764a5fa95200ee4c5ab9a83299dd2fd762
- 2026-11-20 22:10: E1.11 volta 2 do plano do K-174 feita (o limite de 8,64e15 é necessário; S5 nos casos fixos e como teste do ramo de falha). Delta 2 E1.12. fila971: F13 mesclada na develop do front (!66, feff7b0).
- 2026-11-20 22:10: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-5.md 5bd5838ce195aefa6e63a120d79790f7cb7cceda8b6a13b97a30fef331253fcd
- 2026-11-20 22:12: E1.12 delta 2 aprovado: plano do K-174 aprovado (A2, A5 e A6 recomendados, cartão K-474). Plano e discovery com reviews: commit, docs:check e merge pela fila1080. Próximo: lotes do K-174 (QA lote 0; node-backend lotes 1 e 2).
- 2026-11-20 22:13: brief selado docs/briefs/112-prontos-e-recomendados-node-backend-4.md aa9b98acdc2530f51182bc0eddf714588a654582407db2701ea4e9236b92e384
- 2026-11-20 22:14: fila1080: plano e discovery commitados (2b85560e). fila1081: worktree k174-lote1. E1.13 lote 1 do K-174 disparado.
- 2026-11-20 22:15: E1.13 lote 1 do K-174 feito sem commit: exigirSchemasResultado antes do gerarBaseMock; teste com espião (mutante derruba); caso de 631 ms para 19 ms (um processo); 111 testes. Commit pela fila1083; review E1.14 e QA E1.15.
- 2026-11-20 22:16: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-6.md 8f2762db5b92017d86a2bcfc1f0a85d0b5c04ee7f45154da2bd81f96a986bf72
- 2026-11-20 22:16: brief selado docs/briefs/112-prontos-e-recomendados-qa-engineer-2.md 009fb6063fb1247b03ed368f7f21be4eb33abf5f0d015e1f47bec9c7ed5fb0b7
- 2026-11-20 22:17: fila1084: lote 1 do K-174 commitado (30742d71); .vitest fora do .gitignore, cartão K-475. Review E1.14 e QA E1.15 disparados.
- 2026-11-20 22:19: E1.14 review do lote 1 do K-174 aprovado em 30742d71 (A1 recomendado: cast sem comentário em insumos.ts:113). Espera o QA E1.15 (os arquivos -antes na worktree são das medidas do QA e não entram).
- 2026-11-20 22:21: E1.15 QA do lote 1 do K-174 aprovado em 30742d71: caso de 559,8 ms para 22,05 ms (mediana de 10, 3,9% da base; critério abaixo de 10%); mutante morto; 111 testes. M0d (estouros sob carga) não rodada: fila ocupada por um pronto do assistente; refazer com a fila livre. Pareceres e lote pela fila1086.
- 2026-11-20 22:22: brief selado docs/briefs/112-prontos-e-recomendados-node-backend-5.md 5ff4b5907b8374a4bd5a308ec692a5a7bd33da0f93f658011cfbde9b100f6685
- 2026-11-20 22:23: fila1086: pareceres do lote 1 commitados (f4edd5b8), lote na cadeia. fila1087: worktree k174-lote2. E1.16 lote 2 disparado.
- 2026-11-20 22:27: E2.4 K-459 feito (6e792e1 no front-k459, só testes): b12-fluxo (9) e LV-10 ficaram atrás da P-110-41 (cartão grande abre recolhido): o teste expande antes de afirmar; CT-51 já passa; alvos de toque do apontamento: a regra F9a (MOB-CA-1 e 2) dá 44 px com ponteiro de toque e 24 px sem, a tela cumpre; os testes de 375 px passam a simular toque. ERRO-JARVIS: o brief mandou corrigir a tela sem conferir a regra decidida. 128 e2e verdes. Melhoria vista: min-h-11 inútil no AvisoRegistroIncompleto (cartão). Push e carimbo pela fila1089; review E2.5 e QA E2.6.
- 2026-11-20 22:30: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-7.md 6eeca47ec2b2f6f32a115a29a7c503b45776bd4a8cf0c679a14b931ceeb69bc3
- 2026-11-20 22:30: fila1089: K-459 no remoto do front (6e792e17) e carimbo no back. Review E2.5 disparado; QA E2.6 (e2e) depois, com a máquina mais leve. fila1051: L1 a L3 com merge da develop (3c20de2f), lote em curso.
- 2026-11-20 22:32: E1.16 lote 2 do K-174 feito sem commit: caminho rápido com as condições, limites e guarda do plano, igual bit a bit nos sorteios e nos casos S1 a S5; metricas 1630 com 100%; 9 de 9 mutantes caem, inclusive o M1 que o plano dava como equivalente (corrigir a nota); sem ganho mensurável no gerarBaseMock (mediana 311 a 325 contra 334 a 339 ms, ruído maior); ganho esperado nas métricas de idade (M0c) não medido. Commit pela fila1091; review E1.17 decide se entra; QA E1.18 mede o M0c.
- 2026-11-20 22:33: E2.5 review do K-459 aprovado em 6e792e17, sem achado (só acréscimos; LV-10 ficou mais forte; hasTouch corresponde ao any-pointer coarse e o caso sem toque segue coberto). Parecer gravado no repositório do Jarvis por engano: fila1092 move. QA E2.6 a seguir.
- 2026-11-20 22:33: brief selado docs/briefs/112-prontos-e-recomendados-qa-engineer-3.md 60d4223570b58b449e8ff53fd218b1bcef2d3b1d2ba61fa343744268e50d76ac
- 2026-11-20 22:34: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-8.md fa5b67127ef82a14d85257a62c3801cf7d7eab2113ffbc1293d66ec1d9d2b421
- 2026-11-20 22:34: brief selado docs/briefs/112-prontos-e-recomendados-qa-engineer-4.md 2dffaf8bf7d21102cdde7fe56bb16b3d39caef0a45b165f57064928cd64146d7
- 2026-11-20 22:34: fila1091: lote 2 do K-174 commitado (436c4313); review E1.17 e QA E1.18 disparados. fila1092: parecer do K-459 movido para a front-k459. fila1055: F10a mesclada na develop do front (!68, complementares 30 verdes sozinho).
- 2026-11-20 22:36: E1.17 review do lote 2 do K-174: código aprovado em 436c4313; entra só se o QA medir pelo menos 30% de queda na M0c ou 20% no gerarBaseMock (critério ganho-lote-2 do plano); se não, a branch é descartada e o K-174 fecha pelo lote 1. A1 e A2 recomendados (vão ao K-474).
- 2026-11-20 22:42: E1.18 QA do lote 2 do K-174 aprovado em 436c4313: M0c de 73,2 para 13,75 ms a frio (-81%) e de 67,0 para 7,1 ms a quente (-89%), faixas sem sobreposição, soma das horas idêntica; gerarBaseMock sem ganho (dentro do ruído); hashes do mock iguais; 8 de 9 mutantes mortos (o da condição 2 sobrevive: A1 recomendado). Critério ganho-lote-2 atendido: lote 2 entra (fila1094).
- 2026-11-20 22:44: fila1094: push do lote 2 do K-174 recusado: o remoto da branch está em 269ac1ba, não em 436c4313; sem force; o assistente investiga (fila1095).
- 2026-11-20 22:49: brief selado docs/briefs/112-prontos-e-recomendados-node-backend-6.md 2d4638ea340af5ed587111f9a4cb327dc4d11f74e52e9da0a5feacbce85c1dd5
- 2026-11-20 22:49: brief selado docs/briefs/112-prontos-e-recomendados-react-frontend-2.md e0a4e3b53f1963d29f0ffc515a1cd013525382b1a3289987204a44600c14c6b0
- 2026-11-20 22:50: E2.7 K-475 feito sem commit (.vitest/ no .gitignore da raiz; check-ignore confere em qualquer pacote). Commit pela fila1097. E2.8 K-476 disparado. fila1070: os 2 e2e de alvo de toque caem igual na develop do front (corrigidos no K-459).
- 2026-11-20 22:50: E2.6 QA do K-459 aprovado em 6e792e17: 175 de 175 (2 axe repetidos isolados por atropelo em test-results); mutante do cartão que não expande derruba 4; mutante do botão de 24 px em tela de toque derruba o 063. K-459 aprovado: pareceres e lote pela fila1098. Melhoria vista: duas rodadas de playwright na mesma worktree se atropelam (cartão no K-472).
- 2026-11-20 22:52: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-9.md 37c0949d63e90c1aa6dfd88c506b51ef38e315500e41a5b8dc0d05df232fd9b2
- 2026-11-20 22:53: E2.9 review do K-475 aprovado em 63a9b98b (check-ignore em todos os pacotes; nada versionado escondido); A1 recomendado (o comentário diz cache, mas é também a saída json). QA curto E2.10 porque o CLAUDE.md exige QA em toda entrega.
- 2026-11-20 22:53: brief selado docs/briefs/112-prontos-e-recomendados-qa-engineer-5.md 462a0ab28f7b6b32c495e6829c50bea919f9678557f5d46c99650eed5be815ba
- 2026-11-20 22:54: brief selado docs/briefs/112-prontos-e-recomendados-tech-lead-10.md adc5d79ec80cf1bacd3d6ec72c3ea9d9be6e9d1e7ae10ce1aa6e1c17d1bf6a6e
- 2026-11-20 22:54: brief selado docs/briefs/112-prontos-e-recomendados-qa-engineer-6.md 77234fd4eb4f622637eb23c51b41d6cabb4694403b9d4962bd4a9c2af131f961
- 2026-11-20 22:54: E2.8 K-476 feito (055062c no front-k476): sai o min-h-11 sem efeito; teste afirma a classe alvo; 291 vitest. Outro caso a avaliar: MarcadorOculto.tsx:43. Push pela fila1099; review E2.11 e QA E2.12 disparados.
- 2026-11-20 22:55: E2.10 QA do K-475 aprovado (110 testes; check-ignore confere; nada versionado com .vitest). Pareceres e lote pela fila1100. fila1080: plano do K-174 e discovery do K-274 mesclados na develop do back (!96, 04145ba9). fila1099: K-476 no remoto do front (055062c).
- 2026-11-20 22:56: E2.11 review do K-476 aprovado em 055062c (nada muda na tela: o .alvo sem camada já vencia o min-h-11); A1 e A2 recomendados, cartão K-477. Espera o QA E2.12. fila1101: prettier dos pareceres do K-475.
- 2026-11-20 22:57: E2.12 QA do K-476 reprovado só pelo A1: o spec 063 sem hasTouch exige 44 px (falha herdada da develop do front, a mesma que o K-459 corrige com hasTouch). Decisão técnica: o A1 já está resolvido no K-459 (aprovado, na fila do front); o K-476 espera o K-459 entrar na develop, faz merge da develop e o QA só refaz o 063. Sem volta ao autor.
