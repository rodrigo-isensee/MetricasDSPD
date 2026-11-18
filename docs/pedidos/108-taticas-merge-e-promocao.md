# Pedido 108: Táticas e ajustes aprovados, merge na develop e promoção

- **Modo:** implementar
- **Objetivo:** levar à develop, à homolog e à main o que está pronto e aprovado (meta do dono: "acabar taticas ate amanha cedo"), só com o CI do PR terminado e verde (ordem 4) e sem gasto (ordem 1).
- **Clareza:** 3 confirmado; 2 técnico; 0 suposição; 0 perguntas
- **Depende de:** cota grátis do GitHub Actions de volta; pedido 107 (CI econômico entra antes, para não queimar a cota).

## Escopo
- E1. Merge na develop, um por vez, com o CI do PR terminado e verde, nesta ordem: e2e de filtros (fix/105-e2e-habilitador, e81e514b); esperas explícitas (ci/105-esperas-explicitas, 041f766c); K-407 (#548, 495f8d70); T8 (feat/105-t8-sprint-real, cb93e59e); K-406 (test/105-k406-iniciativa, 6b5f5185); K-410 (docs/105-k410-roteiro-dono, ed0157e9); K-411 (docs/105-k411-roteiro-dono-texto, 402c1636, depois do K-410); K-413 (test/105-k413-slugs, 07122a10); T15 (feat/105-tamanho-sprints, 452ef8b5, depois do T8); K-412, K-414 e K-415 (test/105-k412-k414-t15-texto, eb3cb753, depois do T15) · `confirmado`
- E2. Promoção da leva 1 (T2, T7, T3) e da leva 2 (T8, T15) develop → homolog → main; a main é do dono · `confirmado`
- E3. Ações na base depois da release (backup, migrate 0041 e 0042, bm:ref-sync, bm:ref-sync-sle, bm:projetar), pelo roteiro aprovado · `técnico`
- E4. Recopiar a pasta Fontes depois da main · `confirmado`
- E5. Limpeza das cópias de trabalho depois de cada merge (decisão do dono de cleanup) · `técnico`

## Etapas
- E1.1 (assistente do app, a pedido do Jarvis): merges do E1, um por vez, com o CI do PR terminado e verde.
- E1.2 (tech-lead): release (CHANGELOG, review), com E1.3 (security-engineer) e E1.4 (qa-engineer).
- E1.5 (assistente do app): PR develop → homolog com o portão verde.
- E1.6 (dono): merge na main.
- E1.7 (agile-coach): retrospectiva curta da release.
- E1.8 (agile-coach): destravar o ciclo de melhoria (12 propostas abertas contra o máximo de 1): manter, reverter ou arquivar cada uma pela métrica.
- E1.9 (agile-coach): uma proposta de melhoria do projeto, com métrica, das lições de 17/11.

## Fora do escopo
- T5 (depende de dado no BusinessMap): pedido 109 · `confirmado`

## Suposições

## Perguntas na fila

## Decisões do usuário (registro literal)
- decisões: no pedido 105 (T2 aprovado, T3 = A, T7 sem limite, D-T8 = A, T15 "e isso", sprint pela conclusão, duas levas; ordens de 17/11 à noite).
ORDEM DO DONO (2026-11-17 20:39): Ordem do dono ao assistente do app antes de dormir (fila262); meta: Táticas até amanhã cedo; continuam valendo sem gasto, merge só com CI do PR verde e main/promoção com aval do dono. → "Faca tudo que o Jarvis pedir e que faca de tudo senao corrija o Jarvis vou dormir ajuda o Jarvis e cumpra seu goal"
ORDEM DO DONO (2026-11-17 20:41): Repassada pelo assistente (fila265). Leituras: (1) promoção develop -> homolog e merge homolog -> main liberados esta noite, só com tudo verde; (2) 'proteção' = o passo do allowUnsandboxedCommands no settings do dono. O assistente leu (1) e não mexe na configuração de segurança da máquina do dono; mantido. → "Main e protecao pode fazer essa noite"
PERGUNTA AO DONO (2026-11-17 20:42): "PERGUNTA: 'Pode pular o que for preciso até que a cota volte.' Leitura 1: pular o CI, mesclar sem o CI verde até a cota voltar (desfaz a ordem 4 'merge só com o CI do PR terminado e verde'). Leitura 2: pular as tarefas que dependem do CI e seguir com o resto no computador, sem mesclar. Recomendação do Jarvis: leitura 2; se for a 1, só na develop com a prova local completa (pronto e e2e), nunca homolog e main sem CI."
DECISÃO DO DONO (2026-11-17 20:45): Resposta à pergunta 1 ou 2 (pular o CI ou pular só as tarefas que dependem dele). Lida como: esperar a cota voltar, sem mesclar sem CI (leitura 2). Outra leitura possível: pergunta sobre o estado da cota. → "Cota" · atributos: confere=seguro; forge=0.47.1

## Histórico
- 2026-11-17 20:40: pedido aberto pela divisão do pedido 105 (ordem 6 do dono). Tudo do E1 tem portões aprovados; nada mescla sem CI.
- 2026-11-17 21:04: Prova local do lote (E7.599): pronto verde; e2e com 6 falhas: 5 do T15 (COMP-01 em 1280 e 375 px, COMP-12, COMP-10, SIS-CONS-01: o e2e espera 66 métricas e 7 cartões no Tático, o T15 traz 67 e 8; o T15 não atualizou o e2e) e 1 já existente na develop (CT-65 tema escuro, alvo de toque pequeno nos links #secao-*). T15 e K-412/414/415 não mesclam até corrigir. ERRO: o agente da prova continuou depois que o assistente parou os processos (rodou fora da proteção e enviou a branch docs/105-prova-local-lote, contra as ordens 1 e 3).
- 2026-11-17 21:17: T15: e2e corrigido pelo QA (E7.614, 2 arquivos, 66 para 67 e 7 para 8) e aprovado pelo review (E7.616, sem achados), sem rodar pnpm; commit local pedido ao assistente (fila276), sem push até o CI sem custo.
- 2026-11-17 22:54: brief selado docs/briefs/108-taticas-merge-e-promocao-agile-coach-1.md 2a0cca86e1fa3d998a5d11edab4b8584cadbcb44daf04a68c28d40e916ec4b23
- 2026-11-17 22:58: brief selado docs/briefs/108-taticas-merge-e-promocao-agile-coach-2.md 7447aa3595b45d13800db39a1293bfcacd876bda25f6633cbdba05c879fa19e2
- 2026-11-17 23:04: brief selado docs/briefs/108-taticas-merge-e-promocao-agile-coach-3.md ebd0b017071251124186a2a525c26286e3b03c7d991e27f1a705cdfb89bde6ea
- 2026-11-18 00:07: Forge atualizado de 0.47.1 para 0.47.4 pelo assistente (regra permanente do dono), em worktree limpa da develop; arquivos do projeto na branch local forge/upgrade-0.47.4, sem push nem PR (ordem de não enviar até o CI sem custo). Entra na fila depois do #551. Os agentes encerrados no reinício (K-366, T3, T7, T8) eram esperas antigas de trabalho já concluído; nada a redistribuir.
