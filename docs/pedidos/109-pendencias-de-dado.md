# Pedido 109: pendências que dependem de dado e cartões soltos do 105

- **Modo:** implementar
- **Objetivo:** fechar o que sobrou do pedido 105 que não é merge nem CI nem segurança: métricas que esperam dado do BusinessMap e cartões recomendados.
- **Clareza:** 1 confirmado; 3 técnico; 0 suposição; 0 perguntas
- **Depende de:** pedido 108 (T8 na develop para o K-408); pedido 106 (cópias dentro da proteção).

## Escopo
- E1. T5: ligar quando os campos Área solicitante (Gerência) e Sistema afetado tiverem dado (obrigatórios no BusinessMap desde 17/11; 20 itens mínimos) · `confirmado`
- E2. K-408: histórico das datas do dim_sprint (a segurança do T8 achou aceitável como projeção com staging append-only; o arquiteto confirma) · `técnico`
- E3. K-376: E5 lê adicionado_apos_inicio_pai, que a base real nunca grava; alinhar à regra do T9 · `técnico`
- E4. A1 do review do K-413: o resto de SLUGS em e2e/fixtures/constantes.ts também não é usado · `técnico`
- E5. K-416: alvo de toque dos links #secao-* no tema escuro (CT-65 do e2e), defeito já existente na develop · `técnico`
- E6. Quadro: conciliar a coluna Pronto para fazer do KANBAN.md com a develop (cartões já mesclados seguiam como abertos; mesmo erro do K-376) · `técnico`

## Etapas
- E1.1 (software-architect): K-408, confirmar ou propor o histórico do dim_sprint.
- E1.2 (node-backend): K-376.
- E1.3 (qa-engineer): resto de SLUGS.
- E1.4 (node-backend): T5 com dado real, quando houver 20 itens por recorte.
- E1.5 (react-frontend): K-416, alvo de toque dos links #secao-* no tema escuro (CT-65), só edição, sem rodar pnpm.
- E1.6 (tech-lead): review do K-416 (diff sem commit na 092), parecer no repositório principal.
- E1.7 (agile-coach): conciliar a coluna Pronto para fazer do KANBAN.md com a develop (cartões já mesclados saem para Pronto com o PR; os de fato abertos ficam, com dependência e prioridade para métricas operacionais, Acelerato e Apontamento).
- E1.8 (react-frontend): K-416 pela medida (fila296): o índice de seções fica abaixo do cabeçalho fixo (sticky com top igual à altura do cabeçalho, ou outra forma que tire o índice da área coberta); descarta o diff de palpite.
- E1.9 (tech-lead): review do K-416 corrigido (diff sem commit na 092), em paralelo à medida local.
- E1.10 (react-frontend): volta 1 do K-416 com o A1 do review r2 (a folga de rolagem soma a altura do índice fixo, variável --h-indice; foco não fica coberto) e o A2 e o A3.
- E1.11 (tech-lead): delta do review do K-416 depois da volta 1 (dcc54314), parecer na própria branch.
- E1.12 (react-frontend): volta 2 do K-416: o índice sticky cobre alvos da Sustentação no CI do #553 (COMP-01 em complementares.spec.ts:48 e espera-invisivel-nos-paineis.spec.ts:82, axe target-size partiallyObscured).
- E1.13 (tech-lead): delta do review do K-416 depois da volta 2 (9ebb7c6e..910cbab7).
- E1.14 (tech-lead): veredito final do K-416 com o CI do head 2c769d90 todo verde (delta de código zero).

## Fora do escopo

## Suposições

## Perguntas na fila

## Decisões do usuário (registro literal)
- decisões: no pedido 105 (fontes 1 e 2 de 9, campos sendo criados no BusinessMap; "desculpa a t7 era a resposta da t5": os campos são obrigatórios e serão preenchidos).
PERGUNTA AO DONO (2026-11-17 22:34): "PERGUNTA (K-408): quando o início ou o fim real de uma Sprint muda depois (no BusinessMap), o T8 e o T15 de períodos passados devem recalcular (A, como todas as outras métricas hoje; recomendado) ou ficar congelados como foram publicados (B, exige uma tabela de versões da sprint, custo médio)?"

## Histórico
- 2026-11-17 20:40: pedido aberto pela divisão do pedido 105 (ordem 6 do dono).
- 2026-11-17 21:21: brief selado docs/briefs/109-pendencias-de-dado-react-frontend-1.md b38cafd47da5d38ee7fe9a5748595616824b3443ac9e3042909cfa4e7967a8e3
- 2026-11-17 22:31: brief selado docs/briefs/109-pendencias-de-dado-software-architect-1.md 3e5e903bc8b57b4511ad96048b2c358601b93eb179530aabcf01853cd9e19e95
- 2026-11-17 22:39: K-376 já estava resolvido na develop pelo #491 (7d7ea285, E5 pela regra do T9, frenteAdicionadaAposInicio). ERRO-JARVIS: pedi uma cópia de trabalho para um cartão já resolvido, sem conferir a develop antes (repete o erro do K-375). Cópia 093 liberada para remoção; cartão fechado.
- 2026-11-18 00:08: brief selado docs/briefs/109-pendencias-de-dado-tech-lead-1.md 918ab152fee761bf62bd26775aa4bc1ca6184148443ce168fdcbe96615956b5c
- 2026-11-18 00:10: K-416: review reprovou a correção (palpite sem medida do axe). Causa provável: o cabeçalho fixo (AppShell.tsx:101) cobre os links #secao-* depois da rolagem; o tema não é a causa. Fica parado até o CI do PR rodar o e2e da linha 798 e o trace.zip mostrar o nó e o espaço; aí a correção vem com a medida.
- 2026-11-18 02:22: brief selado docs/briefs/109-pendencias-de-dado-agile-coach-1.md b866fddd3d8ae68ef10c147fc2d97ad6484979a1ba8290f92054f912f315bcb5
- 2026-11-18 02:30: brief selado docs/briefs/109-pendencias-de-dado-react-frontend-2.md a3e4c011d2d9f6da92be7193700a1069bef59e54a8018b367fafc1b071b0db68
- 2026-11-18 02:31: brief selado docs/briefs/109-pendencias-de-dado-react-frontend-3.md 6a7aaf394e23f3768c27083d054826d7125fe397a06c82cbc29f44d36d8bff34
- 2026-11-18 02:34: E1.8 entregue (react-frontend-3, sem commit na 092): índice sticky abaixo do cabeçalho e dos filtros (md para cima, top pelas variáveis --h-cabecalho e --h-filtros, z-20); diff de palpite desfeito. Medida local pedida ao assistente (fila298); review do tech-lead depois da medida.
- 2026-11-18 02:36: brief selado docs/briefs/109-pendencias-de-dado-tech-lead-2.md b054578be550662925d27dd619a2e22d3f93a8d093da4b2d3ce51f4e0af9c408
- 2026-11-18 02:40: brief selado docs/briefs/109-pendencias-de-dado-react-frontend-4.md 1a1a3799f1c763bc63bc3dd9b9cd1e49030273963fefd2dcbe390b7ec50a4018
- 2026-11-18 02:45: volta 1 medida pelo assistente (fila302-ASSISTENTE): vitest 6/6, tsc rc 0, CT-65 escuro 1/1 e apontamento-qa.spec.ts 55/55 sem retry; commit local dcc54314 na fix/109-k416-alvo-toque.
- 2026-11-18 02:46: brief selado docs/briefs/109-pendencias-de-dado-tech-lead-3.md c8e530ec1d4c2390048c61e5bc5e67e143b9bc793548ff1ad83df4c8251cd574
- 2026-11-18 02:50: E1.11 aprovado (tech-lead, r3 em dcc54314). Entra na fila depois do #551. A4 recomendado (seletor barra-filtros inexistente no Apontamento, apontamento-qa.spec.ts:823) vira cartão K-417.
- 2026-11-18 07:17: brief selado docs/briefs/109-pendencias-de-dado-react-frontend-5.md 36856e1bf562be9deb91fe8ff22578c1350420045a72884069f937b5c1b561a2
- 2026-11-18 08:10: brief selado docs/briefs/109-pendencias-de-dado-tech-lead-4.md b759e14c2dfdf0d287cf825f5b3ad2d10ccb997debec89ddcb0b1508886a6094
- 2026-11-18 09:42: brief selado docs/briefs/109-pendencias-de-dado-tech-lead-5.md 4313ac84462a511739c5aaa34b3b62ae719df51ff2020662ae49e1101ad184fc
