### Adicionado

- Comando `bm:apontamento-tipo-passado [--aplicar]` (pedido 113, K-599 L3): preenche o tipo do card das horas antigas do Apontamento (só onde está vazio, pela regra e pelo escopo da coleta); sem `--aplicar` só conta. Documentado em `docs/architecture/server.md`.

### Ações do dono na base real depois da release 113

- Rodar `pnpm --filter @metricas-dspd/server run bm:apontamento-tipo-passado` (conta) e depois com `--aplicar`: a linha "Sem tipo no BusinessMap" das horas do Apontamento não cai por esse comando: as consultas do dono provaram que os cards não têm tipo no BusinessMap e que nada é preenchível. A linha só diminui quando o tipo for posto no card, no BusinessMap.
