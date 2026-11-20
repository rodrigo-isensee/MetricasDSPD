---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k432-lint-extra
commit: 43aa8b373524ecf195e039a2bb317e416c26c153
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Review do K-432: sobras da fronteira do coletor no lint (E2.488)

Revisado só o commit `ed137b1d` sobre o K-088 aprovado (`83496e74`), por `git show`, na worktree `k432-lint-extra`. Três arquivos: `server/eslint.config.js` (+24/−3), `server/tests/fronteira-coletor-eslint.test.ts` (+29), `docs/engineering/110-k088-lint-coletor.md` (+9/−2). Só leitura: sem pnpm, sem commit; a suíte inteira fica para o CI do PR.

## O que foi conferido
- **`fronteira/codigo-em-string`** (mesmo `no-restricted-syntax`, outro nome) em todo código fora de `tests/**`, businessmap e `checksums-cli.ts` inclusos: recusa import, `export *`/`export {} from`, `import()` literal e template decodificado (`value.cooked`, o caso `` `vm` `` prova) e `import = require()` de `vm`, `node:vm`, `worker_threads`, `node:worker_threads`; membro `Function` por ponto, colchete e template; `constructor` sobre arrow, function e outro `constructor`. `require('vm')` e `process.getBuiltinModule('vm')` já caem nas regras do K-088 (`require` e `getBuiltinModule`).
- **`fronteira/import-calculado`** ganha `Reflect.get` (ponto e `Reflect['get']`) com chave não literal, `Reflect.get` com chave literal `createRequire`/`getBuiltinModule` e `process[k]` calculado; também no bloco do `checksums-cli.ts` (`CHAVE_CALCULADA` junto de `REQUIRE_CALCULADO_REGRAS`), sem alargar a exceção dele.
- **Seguem livres** (aceites no teste e sondas): `(e as Error).constructor.name`, `process.env[k]` (o objeto é `process.env`, não `process`), `Reflect.get(process, 'version')`, `process.argv[0]`.
- **Nada do server passa a falhar:** `eslint .` em `server/` com a config do head: rc=0.
- **21 casos novos** (5 de chave calculada, 13 de código em string, 3 aceites); o bloco de aceites passa a afirmar também a ausência de `fronteira/codigo-em-string`. Total do arquivo: 84.
- **Limites registrados** em `docs/engineering/110-k088-lint-coletor.md` l.49 e 50 (alias de `process`, desestruturação de `Reflect`, `getOwnPropertyDescriptor`, `m[k]` sobre módulo, `Object.getPrototypeOf(f).constructor`); a lista está incompleta (A1).
- **Tamanho:** +24/−3 de código na config, abaixo do teto H1; um comportamento (lint da fronteira).

## Ferramentas e testes
- `eslint .` em `server/` (binário local): rc=0.
- `vitest run tests/fronteira-coletor-eslint.test.ts` (binário local): 84 de 84.
- Mutante rodado (config carregada pela API do ESLint, fora da worktree): sem o seletor `MemberExpression[computed=true][object.name='process']`, o caso `process[k]` passa de `fronteira/import-calculado` a nenhum erro: morto. O autor declara 10 de 10 mortos (doc l.45).

## Sondas
- S1 · `src/plataforma/zz.ts`: `(class {}).constructor(process.argv[2] ?? "")` · espera: `fronteira/codigo-em-string` · obtido: nenhum erro
- S2 · `src/plataforma/zz.ts`: `Function.constructor(process.argv[2] ?? "")` · espera: recusa · obtido: nenhum erro
- S3 · `src/plataforma/zz.ts`: `Function.prototype.constructor(process.argv[2] ?? "")` · espera: recusa · obtido: nenhum erro
- S4 · `src/plataforma/zz.ts`: `(async () => 0).constructor(...)` · espera: `fronteira/codigo-em-string` · obtido: `fronteira/codigo-em-string`
- S5 · `src/plataforma/zz.ts`: `` process[`getBuiltinModule`] `` · espera: recusa · obtido: `fronteira/import-calculado`
- S6 · `src/plataforma/zz.ts`: `(e as Error).constructor.name` e `process.env[k]` · espera: nenhum erro · obtido: nenhum erro
- S7 · `src/plataforma/zz.ts`: `o.Function` (propriedade comum chamada `Function`) · espera: aceitável recusar · obtido: `fronteira/codigo-em-string` (falso positivo sem uso no server hoje)

## Volta 1 (E2.492): delta `ed137b1d..92c73fff`
Lido só pela saída de `forge-check parecer delta docs/reviews/110-k432-lint-extra.md` (intervalo `ed137b1d..92c73fff`; no domínio: `server/eslint.config.js` +6/−1, `server/tests/fronteira-coletor-eslint.test.ts` +10, `docs/engineering/110-k088-lint-coletor.md` +2/−2).
- **A1 resolvido.** O seletor novo `:matches(CallExpression, NewExpression) > MemberExpression.callee` com `constructor` por ponto ou colchete literal recusa S1, S2 e S3 da rodada anterior (`fronteira/codigo-em-string`), além de `f['constructor'](s)` e `f.constructor?.(s)` (S8, S9). `x.constructor.name` segue livre (S10); os três usos do server (`app.ts:56`, `apontamento/rotas.ts:83`, `metricas/servico.ts:263`) não chamam o construtor.
- **`globalThis`/`global`:** `globalThis[k]`, `globalThis.process[k]` e `globalThis.Reflect.get(process, k)` (ponto e `['get']`) caem em `fronteira/import-calculado`; `process.env[k]`, `globalThis['fetch']` e `globalThis.process.env[k]` seguem livres (S11, S12).
- **10 casos novos** (3 de chave calculada, 7 de construtor); total do arquivo: 94. Limites do doc l.49 e 50 atualizados; a lista ainda omite as formas do A2.
- **Nada do server passa a falhar:** `eslint .` em `server/` com a config do head (binário local): rc=0.
- `vitest run tests/fronteira-coletor-eslint.test.ts` (binário local): 94 de 94 em 12 execuções seguidas. A primeira execução deu 2 falhas que não se repetiram, com o QA trabalhando em paralelo na mesma worktree; sem reprodução, não vira achado, e o CI do PR decide.
- **Tamanho:** +6/−1 de código na volta; dentro do teto H1, mesmo comportamento.

## Sondas da volta (config do head, API do ESLint, arquivo `src/plataforma/zz.ts`)
- S8 · `f['constructor'](s)` · espera: `fronteira/codigo-em-string` · obtido: `fronteira/codigo-em-string`
- S9 · `f.constructor?.(s)` · espera: recusa · obtido: `fronteira/codigo-em-string`
- S10 · `(e as Error).constructor.name` · espera: nenhum erro · obtido: nenhum erro
- S11 · `globalThis.Reflect['get'](process, k)` · espera: `fronteira/import-calculado` · obtido: `fronteira/import-calculado`
- S12 · `process.env[k]`, `globalThis['fetch']`, `globalThis.process.env[k]` · espera: nenhum erro · obtido: nenhum erro
- S13 · `` f[`constructor`](s) `` · espera: recusa · obtido: nenhum erro
- S14 · `f.constructor!(s)` · espera: recusa · obtido: nenhum erro
- S15 · `f.constructor.call(null, s)`, `f.constructor.bind(null, s)()`, `Reflect.apply(f.constructor, null, [s])` · espera: recusa · obtido: nenhum erro
- S16 · `(globalThis as Record<string, unknown>)[k]`, `(global as any)[k]` · espera: `fronteira/import-calculado` · obtido: nenhum erro

## Volta 2 (E2.501): delta `92c73fff..2b58c2b5`, última volta do item
Lido só pela saída de `forge-check parecer delta docs/reviews/110-k432-lint-extra.md` (intervalo `92c73fff..2b58c2b5`; no domínio: `server/eslint.config.js`, `server/tests/fronteira-coletor-eslint.test.ts`, `docs/engineering/110-k088-lint-coletor.md`).
- **C0** (`server/eslint.config.js:78`) troca os dois seletores de `process[k]` e `globalThis[k]`: o nome `process`/`globalThis`/`global` é lido no objeto, em até dois níveis de `.expression` (`as`, `!`, `satisfies`, `<T>`) e na `.property` por ponto ou colchete literal. `process.env[k]` e `globalThis.process.env[k]` seguem livres (aceites do teste); `globalThis?.process?.[k]` também cai (S22).
- **C1 e C2** recusam `Reflect[k]` (direto, embrulhado ou por `globalThis['Reflect']`) e `Reflect.get` por `globalThis['Reflect']` ou com o `Reflect` embrulhado.
- **C3** (`server/eslint.config.js:95`) recusa todo `.constructor` (ponto, colchete literal ou template) que não seja objeto de um `.name`; substitui os dois seletores anteriores do construtor. `(e as Error).constructor.name` e `['constructor'].name` seguem livres (S24 e aceite do teste). Efeito colateral: `x.constructor === Y` também cai (S23); sem uso no server hoje (`eslint .` rc=0).
- **A2 resolvido:** template no lugar do ponto, `!`, `.call`, `.bind`, `Reflect.apply(f.constructor, ...)` e `globalThis` com cast (S13 a S16 da volta 1) estão nos casos novos e são recusados.
- **126 casos** no arquivo (27 formas novas, 4 aceites e 1 do `checksums-cli.ts`): `vitest run tests/fronteira-coletor-eslint.test.ts` (binário local) 126 de 126. As 27 formas, extraídas do trecho entre `FORMAS-INICIO` e `FORMAS-FIM`, compilam com `tsc --strict --noEmit` (binário local, `@types/node` do server): rc=0.
- **Nada do server passa a falhar:** `eslint .` em `server/` com a config do head (binário local): rc=0.
- **Limites** registrados no doc l.55 a 58; a lista omite as formas de S17 a S21 e o falso positivo de S23 (A3). Por decisão do brief, esta é a última volta: o que ainda passa vai para os limites, sem nova volta.
- **Tamanho:** a config troca 5 seletores por 4 (+7/−3 com comentários); dentro do teto H1, mesmo comportamento.
- Mutantes: o autor declara 19 de 19 mortos (doc l.52); não refeitos aqui.

## Sondas da volta 2 (config do head, API do ESLint, arquivo `src/plataforma/zz.ts`; resultado só das regras `fronteira/*`)
- S17 · `(Math.random(), process)[k]` com `k: keyof NodeJS.Process` · espera: recusa · obtido: nenhum erro
- S18 · `(Reflect.get(f, 'constructor') as (s: string) => unknown)(s)` · espera: recusa · obtido: nenhum erro
- S19 · `Object.getOwnPropertyDescriptor(Object.getPrototypeOf(f), 'constructor')!.value(s)` · espera: recusa · obtido: nenhum erro
- S20 · `((process as unknown) as R as R)[k]` (três embrulhos) · espera: recusa · obtido: nenhum erro
- S21 · `(globalThis as typeof globalThis).Reflect.get(process, k)` · espera: recusa · obtido: nenhum erro
- S22 · `globalThis?.process?.[k]` · espera: `fronteira/import-calculado` · obtido: `fronteira/import-calculado`
- S23 · `(e as object).constructor === Error` · espera: aceitável recusar · obtido: `fronteira/codigo-em-string` (falso positivo, sem uso no server)
- S24 · `(e as Error).constructor.name` · espera: nenhum erro · obtido: nenhum erro

## Volta 3 (E2.514): delta `2b58c2b5..43aa8b37`, final do item
Lido só pela saída de `forge-check parecer delta docs/reviews/110-k432-lint-extra.md` (intervalo `2b58c2b5..43aa8b37`; no domínio: `server/eslint.config.js` +6, `server/tests/fronteira-coletor-eslint.test.ts` +9, `docs/engineering/110-k088-lint-coletor.md` +4/−1).
- **C4** (`server/eslint.config.js:86`): `process` ou `Reflect` como filho direto de `as`, `!`, `satisfies` ou `<T>`, em qualquer profundidade de embrulho; recusa S20 (três embrulhos). `globalThis` fica de fora de propósito (`(globalThis as any)['fetch']` segue livre, S26); o G3 está nos limites (doc l.59).
- **C5** (`:87`): vírgula como objeto de chave calculada ou de chamada de membro; recusa S17 e `(Math.random(), Reflect).get(...)`.
- **C7** (`:88`): `Reflect.get` por qualquer objeto com `.Reflect` (ponto ou colchete literal); recusa S21, `globalThis.globalThis.Reflect.get` e `global` embrulhado.
- **A3 resolvido:** doc l.59 a 61 somam S17 a S21 (S17, S20 e S21 agora recusados; S18 e S19 como limite) e os falsos positivos de C5, C7 e S23.
- **134 casos** (8 novos): `vitest run tests/fronteira-coletor-eslint.test.ts` (binário local) 134 de 134.
- **Nada do server passa a falhar:** `eslint .` em `server/` com a config do head (binário local): rc=0.
- **Mutantes** (config sem a linha do seletor, achada pelo texto e carregada pela API do ESLint por arquivo temporário apagado em seguida): sem C4, sem C5 e sem C7, o caso de cada um passa a nenhum erro: 3 de 3 mortos.
- **Tamanho:** +6 linhas de config (3 seletores e 3 de comentário); dentro do teto H1, mesmo comportamento.
- Delta final por decisão do brief: as formas que ainda passam (S27 a S30) e o falso positivo largo do C4 (S25) vão para a lista de limites como recomendado de documentação, sem nova volta de código.

## Sondas da volta 3 (config do head, API do ESLint, `lintText` em `src/plataforma/zz.ts`; resultado só das regras `fronteira/*`)
- S25 · `(process as NodeJS.Process).env.HOME` e `process!.version` · espera: nenhum erro (sem chave calculada) · obtido: `fronteira/import-calculado` (falso positivo do C4, sem uso no server)
- S26 · `(globalThis as any)['fetch']` e `process.env[k]` · espera: nenhum erro · obtido: nenhum erro
- S27 · `((0, process) as unknown as Record<string, unknown>)[k]` · espera: recusa · obtido: nenhum erro
- S28 · `(b ? process : process)[k]` · espera: recusa · obtido: nenhum erro
- S29 · `(process || process)[k]` · espera: recusa · obtido: nenhum erro
- S30 · `[process][0]![k]` · espera: recusa · obtido: nenhum erro

## Achados
- A1 (recomendado) server/eslint.config.js:90 · resolvido na volta (92c73fff): `constructor` sobre `ClassExpression`, `Function` e `Function.prototype` agora recusado (S1 a S3 da rodada anterior).
- A2 (recomendado) server/eslint.config.js:95 · resolvido na volta 2 (2b58c2b5): template, `!`, `.call`/`.bind`, `Reflect.apply(f.constructor, ...)` e `globalThis` com cast (S13 a S16) recusados pelo C3 e pelo C0, com caso no teste.
- A3 (recomendado) docs/engineering/110-k088-lint-coletor.md:55 · limites incompletos: somar S17 a S21 (vírgula antes de `process`, `Reflect.get`/`getOwnPropertyDescriptor` com `'constructor'`, três embrulhos, `globalThis` embrulhado antes de `.Reflect.get`) e o falso positivo S23; resolvido na volta 3 (43aa8b37), doc l.59 a 61.
- A4 (recomendado) docs/engineering/110-k088-lint-coletor.md:61 · o C4 recusa todo `process`/`Reflect` embrulhado, mesmo sem chave calculada (S25: `(process as NodeJS.Process).env.HOME`, `process!.version`); somar aos falsos positivos aceitos; cartão depois do merge.
- A5 (recomendado) docs/engineering/110-k088-lint-coletor.md:59 · formas que ainda passam, fora da lista de limites: vírgula sob embrulho (S27), ternário (S28), lógico (S29) e array (S30) como objeto de `[k]`; somar aos limites; cartão depois do merge.
