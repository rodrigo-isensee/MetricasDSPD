---
tipo: revisao-devops
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-lote5a-recomendados
commit: 45aeb414c
parecer: aprovado
revisor: forge:devops-engineer
data: 2026-11-18
---
# Review de devops: recomendados do 5a, volta (E2.199)

## Detalhes
Sem achados: a volta acolhe A1, A2 e A3 do review e A4 da segurança. O parecer anterior aceitava o Dependabot de docker sem considerar que o repositório vive no GitDev, sem Dependabot (`docs/devops/110-gitdev-normalizar.md:29`); fica corrigido.

- `server/Dockerfile:3-4` (A1, bloqueante; A4 da segurança): o comentário diz que a troca do digest de `node:24-slim` é manual, pela revisão semanal de dependências (`docs/engineering/praticas.md`, seção 10.1), por MR `chore/` que troca os dois `FROM` juntos. Não promete mais mecanismo automático. Os dois `FROM` seguem com o mesmo digest.
- `.github/dependabot.yml` (A2): bloco `docker` removido; o arquivo volta ao estado da base `625b5a13` e deixa de tocar `.github/`, então o rótulo `afrouxa-regra` não é necessário por ele. A varredura de imagens fica como nota do item 4 da normalização (substituto do Dependabot).
- `.dockerignore` (A3): `packages/metricas/src/businessmap/testing.ts` (só para testes, importado só por `*.test.ts`) excluído do contexto, junto de `packages/**/*.test.ts` e `packages/*/vitest.config.ts`.
- Sem docker, pnpm nem actionlint rodados (brief: só Edit, git só leitura). O build da imagem no CI do lote segue como prova de que a exclusão não quebra o `--frozen-lockfile`; nenhum arquivo fora de `*.test.ts` importa o `testing.ts` (conferido no review).
