### Adicionado

- Comando `bm:apontamento-tipo-passado [--aplicar]` (pedido 113, K-599 L3): preenche o tipo do card das horas antigas do Apontamento (só onde está vazio, pela regra e pelo escopo da coleta); sem `--aplicar` só conta. Documentado em `docs/architecture/server.md`.

### Ações do dono na base real depois da release 113

- Rodar `pnpm --filter @metricas-dspd/server run bm:apontamento-tipo-passado` (conta) e depois com `--aplicar`: o "Sem tipo" nas horas do Apontamento cai.
