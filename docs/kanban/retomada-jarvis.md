# Retomada do Jarvis: estado salvo para reiniciar a sessão no Forge 0.46.0 (2026-11-13, por volta das 07:10)

Este arquivo é para uma sessão nova do Jarvis, que não tem a memória da anterior. Leia-o inteiro antes de agir. A fonte da verdade de cada pedido é o arquivo dele em `docs/pedidos/`; leia sempre o fim do `## Histórico` do pedido 099.

- Repositório principal: `/home/rodrigoisensee/Metricas/MetricasDSPD`, branch `docs/jarvis-2026-10-23`, que **não se envia** (ordem do dono). Commits do Jarvis ficam só locais.
- forge-check: use o da versão 0.46.0 (`~/.claude/plugins/cache/forge/forge/0.46.0/bin/forge-check`) até o PATH apontar para ela. A regra E8 exige `--confere` em toda decisão do dono gravada com `anotar --tipo decisao`.
- Geradores de brief: scripts `g_loteN.py` e `mk_loteN.py` no scratchpad da sessão anterior (`/tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/d82e1256-68bc-4ab4-9526-22d82afd6360/scratchpad/`). O `selar_curto30.py` encurta as linhas de fora do escopo para caber no teto de 10000 caracteres e sela. Se o scratchpad sumiu, gere o brief com `forge-check brief gerar` e preencha à mão.
- Push e conferência pedem rede: `git push` com o host github.com liberado; `forge-check entrega` fora da sandbox (faz ls-remote).
- Uma worktree por portão; uma escrita por branch de cada vez (Z10).

## 1. Decisões do dono desta manhã (gravadas no pedido 099 com confere)
- **Decisão 23 = 1a:** confirma como estão as decisões e ordens do 099 desde 12/11. Doze decisões do Histórico de 12/11 de manhã ficaram fora da conta de "16" e foram marcadas com `confere=seguro; via=Decisão 23 (1a)` (ERRO-JARVIS registrado).
- **"nao decisoes em aberto faca sua recomendacao"**, que fecha as decisões abertas com a recomendação:
  - **24a:** o PR 370 vai à develop com CI verde e review e QA aprovados no mesmo head, como na 22a, com a falha da conferência de entrega anotada como exceção.
  - **25a:** etapas sintéticas D-7 com o dia de 8 h 48. Cartão K-308, que depende do D3b na develop.
  - **Q-099-32 = A:** expediente das 08:00 às 12:00 e das 13:00 às 17:48.
  - **Q-099-33 = A:** bug sem criticidade gravada vira "Sem severidade".
  - **Quadro 23:** "Sistemas Corporativos".

## 2. PR 370 (D9, `feature/099-d9-s12-volume`, worktrees `/tmp/claude-1000/wt-d9` e `/tmp/claude-1000/wt-d9-qa`)
- Head `2e4efd42`. Review aprovado (E3.94) e QA aprovado (E3.95) revalidados em d9abb309; depois disso só entraram os pareceres.
- **CI vermelho:** check `testes`, cobertura de branches da web em 99,98% (5218/5219, limiar 100%). Os 1545 testes passam.
- **Próximo:**
  - E3.103 (`forge:react-frontend`, wt-d9, já em 2e4efd42) cobre o ramo. Gerador `mk_lote31.py`, que ainda não rodou; a linha da etapa ainda não está no pedido.
  - Depois, `forge-check entrega`, os deltas de review e QA e o pedido ao assistente do app para mesclar com `--match-head-commit <head>` (Decisão 24a).

## 3. D3b (dia útil de 8 h 48, `feature/099-d3b-dia-528`, worktrees `/tmp/claude-1000/wt-d3b` e `/tmp/claude-1000/wt-d3b-qa`)
- Volta 1 (E3.99, 09b21da3) entregue e conferida.
- Já aprovados:
  - review (E3.96 e delta E3.101, parecer em 8deaa7a2);
  - UX (E3.98, revalidação em `docs/ux/099-revisao-d3b.md`, só local);
  - segurança (54ecc788).
- O QA reprovou 079a492d (A1 a A4); A2 a A4 foram corrigidos na volta.
- E3.100, o delta do QA (qa-engineer-47), terminou **reprovado**, com o parecer em bef6c665, que é o head atual. A1 a A4 foram resolvidos (hash regravado em a8c118f8; build, banco e rapida verdes).
- **A6, bloqueante novo:** `web/src/features/coleta/calibracao.test.tsx:163` espera "88,9% · 144 de 162", número do mock antigo. Com 528 min dá "89,6% · 146 de 163", e o check `testes` fica vermelho (run 43405362537). Bug em `docs/qa/bugs/099-d3b-a6-calibracao-numero-fixo.md`.
- **Próximo:**
  - Volta 2 com o `forge:react-frontend` na wt-d3b: ajustar a expectativa e rodar o web inteiro, porque `cobertura` para no primeiro pacote que cai.
  - Antes, avance a wt-d3b para bef6c665 com `git merge --ff-only origin/feature/099-d3b-dia-528`.
  - Depois, os deltas de review e QA.
- Com o QA aprovado e o CI verde, o PR para a develop (tech-lead), com a linha `teto: excedido, 695 linhas`. Depois do merge, o dono roda `ref:sync-calendario` e `ac:ref-sync` na base real; a Q-099-32 já está respondida.

## 4. Fila depois
- Release: o tech-lead faz CHANGELOG, develop → homolog e o PR homolog → main, que fica aberto para o dono.
- K-308 (D-7 com 8 h 48), K-304 a K-307, os lotes D4, D5a, C2b/C3 e C8, os lotes do 098 e a E8 do 097.
- Retrospectiva do 099 com o agile-coach, com as ERRO-JARVIS e as `Melhoria vista:` do Histórico:
  - hook recusa heredoc ou crase ao editar parecer;
  - E8 lê a ordem do arquivo;
  - parecer de UX fora da branch;
  - gate de hash antes do push;
  - arquiteto sem shell para a PQ;
  - brief sem aviso do host github.com.
- Limpeza: a remoção de `/tmp/claude-1000/wt-c8a` falhou com "Device or resource busy" e precisa de nova tentativa com `git worktree remove --force` e caminho literal. As outras worktrees saem depois dos merges.

## 5. Ações do dono, no terminal dele
- Depois do merge do D1a (feito, PR 368): reconhecimento da coleta do Acelerato e `bm:ref-sync`. Comando no Histórico do 099, 2026-11-12, na resposta ao assistente do app.
- `forge sugerir --fila` e as consultas Q-RO-5b e Q-RO-6c (a Q-099-31 espera a Q-RO-5b).
- Conferir a criticidade padrão por tipo de card no BusinessMap antes do C8.
