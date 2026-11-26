# Pedido 116: filtro Setor nas métricas do Acelerato, amarrando as equipes do setor

- **Modo:** discovery, depois implementar
- **Objetivo:** nos painéis com dado do Acelerato (Sustentação e o que vier dele), ter o filtro Setor; escolher um setor restringe o filtro Equipe às equipes daquele setor e o recorte dos chamados a elas, como o Setor e Equipe do BusinessMap.
- **Clareza:** 1 confirmado; 1 técnico; 1 suposição; 0 perguntas
- **Depende de:** nada.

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
