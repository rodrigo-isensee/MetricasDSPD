---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: develop
commit: 0679f037c00fbfdc612a939750849dbfcf807653
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: raiz nova do repositório do front (E2.63)

Intervalo `301e0d56..0679f037` na `develop` do repositório do front (3 commits: `71473f3` raiz e lock, `b6e9faf` merge do README do GitDev, `0679f03` volta 1). Lido só com `git diff`, `git log` e `git ls-files`. Referências: `docs/architecture/110-divisao-repositorios.md` (seções 3, 4 e 6, passo 4) e ADR 0034 do repositório do back-end.

Ferramentas citadas, sem refazer (medida do assistente, `fila397-ASSISTENTE-front-verde.txt`): `pnpm run pronto` da raiz rc 0 (lint, format:check, pronto dos pacotes), typecheck do e2e rc 0, pronto da web rc 0 com 1928/1928 testes, `lint.meta` incluído; install sem token. O repositório do front ainda não tem CI (`git ls-files` sem `.gitlab-ci.yml`), então não há CI de head para citar: a suíte e2e não rodou neste head.

## O que conferi

- **Raiz conforme o plano (passo 4).** `package.json` com workspace `web` e `e2e`, `pnpm-workspace.yaml` com os mesmos `overrides` de segurança, `tsconfig.base.json` no modo estrito (`strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`), `.prettierrc`, `.gitignore` e `.dockerignore` (sem `.env`, com `!.env.example`). `pronto` da raiz igual ao do monorepo.
- **`eslint.config.js` sem afrouxar.** O diff contra o `eslint.config.js` da `origin/develop` do back-end é só o comentário de cabeçalho e a saída do ignore `server/**`: fronteiras BM x AC, core, `Math.min/max`, ordenação e pessoa vêm iguais, e o `lint.meta` confere cada uma.
- **Biblioteca publicada (ADR 0034).** `web/package.json` usa `contratos`, `metricas` e `mock` em `0.1.0` exato, os três iguais; o lock resolve os três no tarball do projeto 893. `metricas` e `mock` foram para `devDependencies`: nenhum arquivo de `web/src` fora de `data/mock` e testes os importa, o que bate com "o front não calcula" (só `import()` dinâmico no modo mock). No Docker o install traz as dev (sem `NODE_ENV=production`), então o build não quebra.
- **Segredo.** `.npmrc` versionado só com o registro do escopo, sem token; `grep` por `token` no lock e no `.npmrc` vazio. O Dockerfile monta o token como `--mount=type=secret` no `RUN` do install, nunca como `ARG`/`ENV` nem camada. `CLAUDE.md` do front repete as regras invioláveis que valem para a tela.
- **Spec `sem-zero-ajuste-069-l9a`.** A função local não calcula: zera `ajustesManuais` para `null` e junta nota, o que é publicação, não tempo, percentil nem Monte Carlo; não fere a regra da biblioteca única. A garantia da regra continua no back-end (`painel-real-f6.test.ts:855-869`, que testa a função real do servidor). Pela seção 4 do plano, o grupo `chromium-api` fica no front e passa a usar a imagem do back-end publicada: a spec não volta ao back-end, ela testa como a tela mostra o `null` e as notas. Ela é um teste de renderização com payload ajustado, e assim deve ser lida (A1).

## Achados

- A1 (recomendado) e2e/tests-api/sem-zero-ajuste-069-l9a.spec.ts:19 · a cópia leva o nome da função do servidor, mas no S2 junta duas funções (`parte-sem-dado.ts:36` devolve o S2 sem mudança; a nota vem de `comNotaExcecaoSlaSemFonte`). Renomeie e diga que imita a publicação do `servico.ts`.
- A2 (recomendado) e2e/tests-api/sem-zero-ajuste-069-l9a.spec.ts:4 · o `tests-api` e o `perf-api` dependem de `server/tests/pg/api-stub-065.ts` e `scripts/com-api-mock.sh`, ausentes aqui; até a imagem do back-end com Postgres (plano, seção 4) não rodam no front. Cartão do pipeline.
- A3 (recomendado) package.json:14 · `format` escreve em `e2e`, mas `format:check` não confere `e2e`; o e2e usa ponto e vírgula (`playwright.config.ts`) e o `.prettierrc` não, então um `pnpm run format` reescreve a pasta inteira. Tire `e2e` do `format` (como no monorepo) ou formate o e2e uma vez e ponha no `format:check`.
- A4 (recomendado) .githooks/pre-push:13 · chama `scripts/lint-alterados.sh` e `scripts/typecheck-alterados.sh`, que não existem aqui; com a árvore limpa o hook sai 1 e barra todo envio que não seja `--no-verify`. Do dono, como o brief diz; troque por `pnpm run lint` e `pnpm run typecheck`.
- A5 (recomendado) docker/web/Dockerfile:4 · o exemplo monta o `$HOME/.npmrc` inteiro como segredo; ele pode trazer tokens de outros registros. Sugira um arquivo só com a linha `//gitdev02.../packages/npm/:_authToken=` do projeto 893.
- A6 (recomendado) pnpm-workspace.yaml:1 · o passo 4 do plano lista `.prettierignore` e `.env*.example` na raiz do front; nenhum dos dois veio. Confirme se a web precisa de `.env.example` (`VITE_*`) ou registre que não.

## Pendente

- `pendente:` CI do repositório do front (lint, pronto, e2e mock e smoke). Sem ele, o próximo envio não tem portão automático; a medida de hoje é só a do assistente.

## Pode seguir?

Sim. Nenhum achado bloqueia: nada prova defeito, nada fere regra inviolável nem segurança. A1 a A3 cabem numa volta curta do `react-frontend`; A4 é do dono; A2 e o CI viram cartão do pipeline do front.
