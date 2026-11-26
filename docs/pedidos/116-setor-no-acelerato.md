# Pedido 116: filtro Setor nas métricas do Acelerato, amarrando as equipes do setor

- **Modo:** discovery, depois implementar
- **Objetivo:** nos painéis com dado do Acelerato (Sustentação e o que vier dele), ter o filtro Setor; escolher um setor restringe o filtro Equipe às equipes daquele setor e o recorte dos chamados a elas, como o Setor e Equipe do BusinessMap.
- **Clareza:** 1 confirmado; 1 técnico; 1 suposição; 0 perguntas

## Escopo
- E1. Filtro Setor nos painéis do Acelerato, com Equipe amarrada ao setor escolhido · `confirmado`
- E2. De onde vem o setor de cada equipe do Acelerato (referência existente ou nova) e o que fazer com chamado sem equipe · `técnico`
- E3. Mesmo comportamento visual do Setor e Equipe do BusinessMap · `suposição`

## Fora do escopo
- Misturar dado do BusinessMap e do Acelerato.
- Comparação entre equipes ou setores (regra inviolável).

## Critério de pronto
- Na Sustentação, escolher um setor mostra só as equipes dele no filtro e só os chamados delas nas métricas.

## Etapas
- E1.1 (software-architect): discovery do setor das equipes do Acelerato (origem do dado, ref_dominio, chamado sem equipe, contrato, back e front), com plano em lotes e as perguntas ao dono se houver.
- E2.1 (node-backend): lote B1 do desenho 116: lista setor_equipe no acelerato-dominio.json, formato e validação.
- E2.2 (node-backend): conteúdo de setor_equipe pela decisão do dono P-116-2.
- E2.3 (tech-lead): code review do B1 do pedido 116 (lista setor_equipe) no head a9c50453.
- E2.5 (node-backend): volta do B1 do 116 (changelog com o conteúdo, teste das duas listas de setores).
- E2.6 (node-backend): lote B2 do desenho 116: opções da Sustentação com setores e setorId.
- E2.7 (tech-lead): code review do B2 do 116 no head 4e1f3984.
- E2.8 (qa-engineer): QA do B2 do 116 no head 4e1f3984.
- E2.9 (node-backend): volta do B2 do 116 (equipe ligada ao setor por slug, testes do QA).
- E2.10 (tech-lead): revalida o review do B2 do 116 pela volta (b9d9a4604).
- E2.11 (node-backend): B2 do 116, o .pg antigo do recorte (opcoes-recorte.pg.test.ts) caiu com o campo novo.
- E2.4 (qa-engineer): QA do B1 do pedido 116 (lista setor_equipe) no head a9c50453.

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-26 11:27): Dono 26/11 ~11:35 via assistente; cartão K-664 → "Nas metricas do acelerato precisa ter filtro por setor, amarrando as equipes do setor. Faca" · cartão: E1
DECISÃO DO DONO (2026-11-26 11:43): Dono 26/11 via assistente 11:43: P-116-1 = 4a, setores da Sustentação são os mesmos 6 do BusinessMap, só como nomes, sem ler o BusinessMap; P-116-3 = 5a, equipe sem setor some quando há setor escolhido e aparece com Todos → "4a Os 6 do BusinessMap; 5a Some" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 11:46): Dono 26/11 via assistente 11:45: P-116-4 = 6b, filtro Setor do Acelerato na aba Sustentação e no bloco do Acelerato no Resumo (lote F2 entra); P-116-5 = 7a, vale a equipe atual do chamado → "6b Sustentacao + Resumo; 7a Equipe atual" · atributos: confere=seguro; forge=0.47.18
DECISÃO DO DONO (2026-11-26 11:49): P-116-2, dono 26/11 via assistente 11:49. Sistemas Corporativos: 7, 202, 9, 332, 194, 196, 342, 343. Escritório de Processos e Projetos: 145, 259, 261. Sistemas de Vendas e Operações: 165, 205, 229. Nenhum setor: 8, 103, 129, 6, 318, 27 → "SSSC = Sistemas Corporativos; SEPR = Escritorio de Processos e Projetos; SSVO = Sistemas de Vendas e Operacoes; as outras 6 = nenhum" · atributos: confere=seguro; forge=0.47.18

## Histórico
- 2026-11-26 11:28: pedido aberto pela ordem do dono; cartão K-664; E1.1 (software-architect) a disparar.
- 2026-11-26 11:27: brief selado docs/briefs/116-setor-no-acelerato-software-architect-1.md 5fe7f0ef03c6079a8e5bf9f8f8d13fd8d2830c842436af852bdbeed9f8d40621
- 2026-11-26 11:36: E1.1 discovery entregue (docs/architecture/116-setor-no-acelerato.md): a base não tem o setor das equipes do Acelerato; lista nova setor_equipe no acelerato-dominio.json, gravada pelo ac:ref-sync, sem migração; chamado sem equipe não existe na base; contrato só com campos opcionais nas opções e no filtro da Sustentação; lotes B1, B2, B3a, B3b, F0, F1, F2; afrouxa um controle (testes que exigem 400 para setor na Sustentação trocam de sentido, por ordem do dono). Perguntas ao dono P-116-1 a P-116-5 na lista decisoes-pendentes-dono-2.md.
- 2026-11-26 11:44: brief selado docs/briefs/116-setor-no-acelerato-node-backend-1.md 942a8db509d32854ec191c908f0ae97f3e40bab296efb3ba1afd72d4446969c3
- 2026-11-26 11:50: brief selado docs/briefs/116-setor-no-acelerato-node-backend-2.md 13bab4be3fde3c272da8040f1c0f3ef37df619787c9512d1701cb2ae7d26e819
- 2026-11-26 11:50: E2.1 B1 entregue: setor_equipe em CAMPOS_DOMINIO e CAMPOS_DE_CHAVE, lista fechada dos 6 setores no módulo, validação cruzada sem eco do valor, fora dos hashes da coleta; 71 testes. E2.2 (conteúdo da P-116-2) a disparar na mesma worktree.
- 2026-11-26 12:49: brief selado docs/briefs/116-setor-no-acelerato-tech-lead-1.md fd139bd699737eafd4511fc9bdba214e48784e4e67513800e94bedf5ecea3da7
- 2026-11-26 12:49: brief selado docs/briefs/116-setor-no-acelerato-qa-engineer-1.md a6b24b2cfbb2e9c4e6f82f3b7e8172ee1f779b7ef0048bac217aaf5bdd461543
- 2026-11-26 12:52: E2.4 QA do B1 aprovado (14 pares, 6 equipes fora, rótulo e código inválidos recusados sem eco, hashes da coleta iguais; M3 equivalente). A1 recomendado: changelog diz que a lista não tem conteúdo; A2: SETORES_SUSTENTACAO duplica SETORES_FECHADOS sem teste de igualdade. Falta o review E2.3.
- 2026-11-26 12:56: brief selado docs/briefs/116-setor-no-acelerato-node-backend-3.md 9d8ce25378603b5d2850bcf1419c4096fb82fec9647207c62059851bc782db09
- 2026-11-26 12:57: E2.3 review do B1 reprovado só pelo texto do changelog (A1, diz que a lista não tem conteúdo); código certo (14 pares, sem leitura de dspd_bm, fora dos hashes, teto 19 linhas). E2.5 volta (node-backend): changelog e teste das duas listas de setores.
- 2026-11-26 12:57: E2.5 volta do B1 entregue (064ece014: changelog com os 14 pares e teste das duas listas de setores; 50 testes). Bloqueante só de texto resolvido, aprovado. fila2326: commit dos pareceres, push e lote no fim da fila do back.
- 2026-11-26 12:58: brief selado docs/briefs/116-setor-no-acelerato-node-backend-4.md 42b9dd67093f1ab1aa9915e3b18f77f29b57f609a2f2387685ab07095093642a
- 2026-11-26 13:10: E2.6 B2 entregue (b2-116, com a B1 mesclada): lerSetoresAC junta setor_equipe e equipe, só vigentes e da lista fechada; opções com setores em ordem alfabética e setorId opcionais; docs e openapi regenerados; 40 linhas; teste antigo que exigia recusa de setores na Sustentação removido por inverter o sentido (ordem do dono). fila2328: commit e .pg; review e QA no sha.
- 2026-11-26 13:16: brief selado docs/briefs/116-setor-no-acelerato-tech-lead-2.md 4a4e9a4890e74496cda70e78e5d1250bfc7da556a38e5d8c21eab617fdbc96d1
- 2026-11-26 13:16: brief selado docs/briefs/116-setor-no-acelerato-qa-engineer-2.md 3cd8d9ca89e69bb4bd4aeae89f35f9552e9179cd18c9d6b23acce507f262f201
- 2026-11-26 13:22: E2.8 QA do B2 aprovado (critérios cobertos, lista real do dono numa sonda, sem leitura do BusinessMap, vermelho na base, 7 de 9 mutantes mortos). A1 a A3 recomendados (nome de teste falso, filtro vigente_ate sem teste, .pg sem setor_equipe real). Falta o review E2.7.
- 2026-11-26 13:28: brief selado docs/briefs/116-setor-no-acelerato-node-backend-5.md 6fc478945aae692119753735234ee00b3c93af8d318e59f88e63bdfd67f82023
- 2026-11-26 13:28: E2.7 review do B2 reprovado: A1 bloqueante, equipe ligada ao setor pelo nome exato e não por slug (SSSC TOTVS contra SSSC Totvs sumiria); A2 a A7 recomendados. E2.9 volta (node-backend).
- 2026-11-26 13:32: brief selado docs/briefs/116-setor-no-acelerato-tech-lead-3.md f51c3a14476abd9b6de73e2569d06c775b05e84457ab5b39eca7a8f072351415
- 2026-11-26 13:38: brief selado docs/briefs/116-setor-no-acelerato-node-backend-6.md 6f5b530c11faef945b2e9fdac89e0cdc95894fe87ee1cadfda2cd066ff2c8930
- 2026-11-26 14:00: B2: .pg opcoes-recorte verde (452/452) no head com f04d0a848; review revalidado e QA aprovado: B2 aprovado, entra no lote integrado depois do B1.
