---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/112-k492-prettier-e2e
commit: efb699a88cf54ca81deb42ac0982ba6e4cdbb1e4
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: e2e/ no format e no format:check (K-492; E1.300)

- Branch `chore/112-k492-prettier-e2e`, base `develop` em `9084c835`, head `efb699a8`. Classe N (gatilho `package.json`).
- Dois commits: `f2897d57` só muda `package.json` (+2 −2: `e2e` entra em `format` e em `format:check`); `efb699a8` só formata, 56 arquivos, todos em `e2e/`. Nenhum arquivo fora de `e2e/` e `package.json` no diff. Nenhuma guarda nova ou mudada, sem mutante a declarar.

## Conferências

1. **Script.** `package.json:18-19`: `e2e` entra entre `tools` e `eslint.config.js` nos dois scripts, com a mesma lista nos dois. A config (`.prettierrc`: `semi: false`, `singleQuote`, `trailingComma: all`, `printWidth: 100`) é a mesma do resto do monorepo; o `e2e/` estava com ponto e vírgula e passa ao padrão.
2. **O CI passa a cobrir e2e/.** `.github/workflows/ci.yml:35` (job `rapida`) e `.github/workflows/homolog.yml:76` rodam `pnpm run format:check`, que agora inclui `e2e`. O `rapida` roda depois de um checkout limpo, sem artefatos de execução em `e2e/`.
3. **format:check verde no head.** `prettier --check e2e` (3.9.10) na worktree em `efb699a8`, com a carga de 1 minuto em 3,63: `All matched files use Prettier code style!`, rc 0.
4. **Prova de AST refeita em amostra.** Script próprio com `@typescript-eslint/typescript-estree` 8.72.1, que lê `git show` de `f2897d57` (antes) e de `efb699a8` (depois), descarta `range`, `loc`, `raw` e `EmptyStatement` e compara o JSON. Amostra de 11 dos 56 arquivos: os dois que o autor citou (`intensivo-filtros.spec.ts`, `sustentacao-no-operacional.spec.ts`), um `.mjs` (`scripts/gate.mjs`), um `.cjs` (`lighthouse/lighthouserc.cjs`) e mais 7 em passo fixo da lista. Resultado: 11 iguais, 0 diferentes.
5. **O EmptyStatement.** Em `intensivo-filtros.spec.ts` a contagem de `EmptyStatement` vai de 0 para 1: o `;(` de `:896`, logo após o `{` da arrow, é um comando vazio; o `;(` de `:901` só termina o comando anterior (`.click()` sem ponto e vírgula) e não gera nó. A semântica é a mesma. O relato do autor ("descartado em :896 e :901") conta um a mais; sem efeito no veredito.
6. **Lint.** O `e2e/**` só tem no ESLint a regra de fronteira (`eslint.config.js:137-143`, `:264`), sem regra de ponto e vírgula que brigue com o Prettier.
7. **Suíte.** Não rodada (brief: lotes de integração em curso; mudança só de formato, AST igual). Vale o CI do PR.
8. `forge-check docs` na worktree: rc 0.

## Achados

- A1 (recomendado) .prettierignore:1 · O Prettier lê só os ignores da raiz: `blob-report/`, `lighthouse/relatorios/`, `.lighthouseci/` e `perf-results/` de `e2e/` entram no `format:check` e no `pronto` local após Lighthouse ou perf (S1). CI limpo não é afetado. Listá-los no `.prettierignore`.
- A2 (recomendado) .git-blame-ignore-revs:1 · Commit só de estilo em 56 arquivos e sem `.git-blame-ignore-revs`: o `git blame` de `e2e/` aponta para ele. Criar o arquivo com o SHA do squash, depois do merge.

## Sondas

- S1 · pasta temporária com `.gitignore` da raiz sem o caminho, `e2e/.gitignore` com `perf-results/` e `e2e/perf-results/r.json` fora do formato; `prettier --check e2e` · espera: arquivo ignorado, rc 0 · obtido: `[warn] e2e/perf-results/r.json`, rc 1 (base do A1, não bloqueante)
