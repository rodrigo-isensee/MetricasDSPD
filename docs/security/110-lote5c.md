---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5c-imagem-compilada
commit: 1fae94f4a6b5ba5331772f949162a25b6d3b9255
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-19
---
# Review de segurança: lote 5c, imagem do servidor compilada (E2.240, volta E2.244)

Escopo da volta: delta `21f1eaf8..1fae94f4` (1 commit, `1fae94f4`), pela saída de `forge-check parecer delta` sobre este parecer, leitura estática na worktree. A rodada anterior (commit `21f1eaf8`, aprovado com A1 e A2 recomendados) fica no git.

## Gatilhos
Gatilhos: imagem e infraestrutura de produção; processo filho com nome vindo de lista (`R-SEGURANCA`).

## Detalhe dos achados
Delta lido (no domínio): `server/Dockerfile`, `server/src/plataforma/job.ts`, `server/src/entradas/preparar-versao.ts`, `server/src/entradas/vm-preparar.ts`, `server/src/entradas/apm-partida.ts` (só comentário). Fora do domínio, não relido: `docs/devops/runbook-coleta-diaria.md`, `server/tests/job.test.ts`, `server/tests/preparar-versao.test.ts`, `server/tests/vm-preparar.test.ts`.

Achados anteriores:
- A1 (recomendado) resolvido em `1fae94f4`. Sai o `chown -R node:node /out` da `montagem` e o `--chown=node:node` do `COPY --from=montagem` (server/Dockerfile:66-72); o código da imagem fica com dono root e `USER node` segue (server/Dockerfile:75). Nenhuma entrada usada em produção grava em pasta da imagem: as dez entradas dos compose e units (`api`, `apm-partida`, `worker`, `migrar`, `coleta`, `coleta-businessmap`, `vm-preparar`, `ref-sync-*`) não escrevem em disco; as que escrevem (`openapi`, `checksums-cli`, `spike-businessmap`, este no `$HOME`) são de desenvolvimento e não aparecem nos compose. Prova de imagem construída (dist root:root 755, processo uid 1000 sem escrita) é do assistente e do parecer de devops, fora do sandbox; não refeita aqui.
- A2 (recomendado, funcional, do tech-lead) corrigido em `1fae94f4`: `passosPresentes` (server/src/plataforma/job.ts:38-40) confere o arquivo do modo corrente por `entradaExiste` (job.ts:33-34). Sem efeito de segurança; a confirmação funcional é do code review.

Função nova `arquivoDaEntrada` (server/src/plataforma/job.ts:27-30): a mesma validação `^[a-z0-9-]+$` roda antes dos dois modos, então nem `comandoDoFilho` (job.ts:20-21) nem `entradaExiste` montam caminho com `/`, `.` ou vazio (sem travessia); `existsSync` só consulta, não executa. O `spawn` segue com `process.execPath`, vetor de argumentos, sem `shell` e `cwd` fixo (job.ts:108). As entradas continuam vindo de listas fixas (`PASSOS`, `PASSOS_PREPARO`); o parâmetro `dir` de `entradaExiste` só é trocado no teste. Sem caminho de ataque novo.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Suíte: fica para o CI do PR (sem PR neste head). Ferramentas ausentes no PATH (lacuna, igual à rodada anterior): varredor de segredos, de dependências e de imagem, SAST, linters de workflow e de Dockerfile; nada instalado.
