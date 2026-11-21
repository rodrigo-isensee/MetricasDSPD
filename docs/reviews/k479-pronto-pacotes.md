---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k479-pronto-versao-pacotes-front
commit: 0324b45a894edece97fa0af8bcbc6fd6c6e473c7
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-479 do front, checagem de pacotes defasados no pronto (E1.27)

Intervalo `fa17a6a6..199cb587` do repositório do front (1 commit, `199cb58` `feat(pronto): avisa quando os pacotes @metricas-dspd instalados nao atendem ao package.json (K-479)`, 3 arquivos, +214 −3). Lido com `git diff` e `git log`. Refaz no front o K-479 do back, reprovado no E1.21 (A1); os recomendados A2 (comparar com a faixa declarada) e A3 (pacote fora do workspace) do E1.21 estão incorporados.

Ferramentas: o repositório do front não tem CI com jobs (o `.gitlab-ci.yml` só inclui o pipeline do DevOps; parecer `k430-playwright-versao.md`), então não há CI de head para citar. Pronto inteiro e e2e não rodados (restrição do brief). Rodados aqui: `node --test scripts/checar-pacotes.test.mjs`, 18 de 18 verdes; `node scripts/checar-pacotes.mjs` na worktree, rc 0.

## O que conferi

- **Caso da F5.** `web/package.json` declara `@metricas-dspd/contratos`, `metricas` e `mock` em `0.4.0` exata; `pnpm-workspace.yaml` lista `web` e `e2e` por nome, sem glob, então `conferir` visita `web/`. Exata compara as três partes e o pré-release (`scripts/checar-pacotes.mjs:37`); o teste "defasado (caso da F5)" monta 0.4.0 declarada contra 0.3.0 instalada e confere rc 1, pasta, pacote, faixa, instalada e `pnpm install` no stderr. Pego.
- **Comparador.** Sondas de `atende` além dos 13 casos do teste: `^` e `~` em 0.x, 0.0.x e 1.x seguem a semântica do npm; `0.4.x`, `1.x`, `npm:` e `>=` devolvem `null` (não julga); build metadata ignorada; espaço nas pontas aparado. Desvios achados, todos fora das faixas que o front declara hoje (só exata), por isso recomendados: A1 e A2.
- **Ausente.** Pacote declarado sem `node_modules/<nome>/package.json` vira "ausente" e bloqueia, com teste. Correto para o front (dependências vindas do registro).
- **Lugar no pronto.** Roda antes do lint, sem rede e sem dependência nova; falha cedo com a mensagem acionável. `scripts` entrou no `format` e no `format:check`.
- **Lint.** `eslint.config.js:135` já ignorava `**/scripts` antes desta branch (não está no diff); `npx eslint scripts/` não lint o arquivo. O script fica sem lint, só com prettier: A4.
- **Teste sem guarda.** `test:pacotes` (`package.json:17`) não está no `pronto` nem em CI (o front não tem jobs): uma regressão no comparador passa calada. Custo de pôr no pronto: cerca de 0,3 s. A3.

## Achados

- A1 (recomendado) scripts/checar-pacotes.mjs:37 · exata parcial bloqueia em falso: `atende('0.4.0', '0.4')` dá false, e no npm `0.4` é `0.4.x`. Devolver null quando `alvo.n < 3` na exata (forma que o script não julga).
- A2 (recomendado) scripts/checar-pacotes.mjs:44 · `^0` dá teto 0.1.0 (`atende('0.4.0','^0')` false; npm: <1.0.0); e `:39` bloqueia `1.0.0-rc.2` contra `^1.0.0-rc.1` (npm aceita). Ajustar o teto de `^` com n=1 e ordenar pré-release na mesma tupla, com casos no teste.
- A3 (recomendado) package.json:19 · `test:pacotes` fora do pronto e o front sem CI com jobs: o teste do comparador não roda em lugar automático. Pôr `pnpm run test:pacotes` no `pronto`, logo após o `checar-pacotes` (cerca de 0,3 s).
- A4 (recomendado) eslint.config.js:135 · `**/scripts` ignorado pelo eslint (anterior a esta branch): o `.mjs` do pronto fica sem lint. Incluir `scripts/**/*.mjs` num bloco com `js.configs.recommended` e globals de node, sem o `strictTypeChecked`.
- A5 (recomendado) scripts/checar-pacotes.mjs:62 · `pastasDoWorkspace` não expande glob (`packages/*`) nem tira comentário (`- web # x`): a pasta some calada e a checagem passa. Hoje a lista é por nome; avisar ou falhar quando a pasta listada não tem `package.json`.

## Revalidação (E1.32): head 0324b45a

Delta lido: `git diff 199cb587 0324b45a` (1 commit, `0324b45` `fix(pronto): valida nome do pacote, test:pacotes no pronto e workspace com glob para (K-479)`, 3 arquivos, +43 −3: `package.json`, `scripts/checar-pacotes.mjs`, `scripts/checar-pacotes.test.mjs`). O resto do parecer acima vale como estava; o `commit` do frontmatter passa ao head novo.

- **A3 resolvido.** `package.json:19`: o `pronto` abre com `pnpm run test:pacotes && node scripts/checar-pacotes.mjs && ...`. O teste do comparador roda antes do `checar-pacotes`, que segue antes do lint; a ordem é correta (teste do verificador primeiro, depois o verificador sobre a árvore).
- **A5 resolvido.** `scripts/checar-pacotes.mjs:63-68`: entrada de `packages:` com `#` ou com caractere de glob (`* ? ! [ ] { }`) lança erro com a linha; o `main` (`:115-121`) captura, imprime `checar-pacotes: <mensagem>` e sai com 1. Teste novo cobre `"pacotes/*"` e `web # front` (rc 1 e stderr). O `pnpm-workspace.yaml` atual (`web`, `e2e`) passa.
- **Nome validado (sonda S1 da segurança).** `NOME_VALIDO = /^@metricas-dspd\/[a-z0-9][a-z0-9._-]*$/` (`:10`), conferido antes do `join` (`:86-88`): sem `/` depois do escopo e sem ponto inicial, `..` não atravessa pasta. Teste da S1 com `@metricas-dspd/../../../../fora`: rc 1, mensagem e `conferir` lança.
- **Mutantes rodados aqui** (cópia fora da worktree): guarda do nome trocada por `if (false)`, 19 de 20, morto; guarda do workspace trocada por `if (false)`, 19 de 20, morto; só a parte do `#` retirada, 19 de 20, morto.
- **Rodados:** `node --test scripts/checar-pacotes.test.mjs`, 20 de 20 verdes; `node scripts/checar-pacotes.mjs` na worktree, rc 0. Pronto inteiro e e2e não rodados (restrição do brief); o front segue sem CI com jobs, nada de CI a citar.
- **A1, A2 e A4** seguem recomendados e viram cartão depois do merge.

Parecer mantido: aprovado no head `0324b45a`.
