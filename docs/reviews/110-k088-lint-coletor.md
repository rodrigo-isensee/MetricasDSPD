---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k088-lint-coletor
commit: 74de4cb2ed11c03a58aaa017d1ca019d4a7b662e
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Review do K-088: fronteira do coletor no lint (E2.426, revalidações E2.438 e E2.444)

## Segunda volta (E2.444)
Delta lido: `forge-check parecer delta docs/reviews/110-k088-lint-coletor.md`, intervalo `52b69a53..74de4cb2`, três arquivos no domínio (`server/eslint.config.js`, `server/tests/fronteira-coletor-eslint.test.ts`, `docs/engineering/110-k088-lint-coletor.md`). Fora do delta nada foi relido. Só leitura: sem pnpm, sem commit; a suíte inteira fica para o CI do PR.

- **A5 resolvido.** `createRequire` e `getBuiltinModule` (uma regex só, `RE_ALCANCA_REQUIRE`) recusados como membro por nome, literal e template (`quasis.0.value.cooked`) e como chave por nome, literal e template, em objeto, desestruturação e parâmetro. As sondas S5 e S6 da volta anterior recusam no head (S5' e S6'). O doc e o comentário da config trocam "por qualquer forma" por "formas escritas" e registram como aberto a chave calculada por variável (S7), `Reflect.get` e `node:vm`/`worker_threads` (doc l.42 a 44); grep de "qualquer forma" no doc e na config: vazio.
- **A6 resolvido.** Casos de desestruturação sem import de `node:module` (`const { createRequire } = obj`, chave literal, parâmetro): o mutante sem a chave por nome agora morre (autor: 11 de 11 mutantes mortos, doc l.38).
- **Templates por `value.cooked`** no `import()` do coletor e de `node:module`: escape `\u` não esconde o alvo (um caso novo para cada).
- **Percent-encoding** recusado em import, export, `import()`, template, `typeof import()` e `import = require()` (`fronteira/coletor`, fora de businessmap); nenhum especificador com `%` no server hoje (grep).
- **`no-eval` e `no-new-func`** em todo o código do server fora de `tests/**`, businessmap incluso (S9'); os casos partem o alvo em duas strings e afirmam que só a regra do eval dispara. Nenhum `eval`/`Function` em `server/src` (grep).
- **Teste das chaves do index do businessmap** (A7 da segurança): compara nomes e valores (função ou objeto) do `index.ts` com os da biblioteca e afirma um mínimo de nomes da biblioteca (`toBeGreaterThan(0)`), então não passa vazio.
- **Nada do server passa a falhar:** `eslint .` rc=0 com a config do head; `apm-partida.ts` com `import { register }` segue limpo (S12'); `createRequire` como valor de string e `createRequireX` como chave não disparam (S11').
- **Tamanho:** `server/eslint.config.js` +20/−8 no delta, abaixo do teto H1.

## Revalidação (E2.438)
Delta lido: `forge-check parecer delta docs/reviews/110-k088-lint-coletor.md`, intervalo `3f5f9708..52b69a53`, três arquivos no domínio (`server/eslint.config.js`, `server/tests/fronteira-coletor-eslint.test.ts`, `docs/engineering/110-k088-lint-coletor.md`). Fora do delta nada foi relido. Só leitura: sem pnpm, sem commit; a suíte inteira fica para o CI do PR.

- **A1 (createRequire) resolvido.** `node:module` (e `module`) passa a ser recusado em declaração, export, `import()` literal e template, salvo o `import { register }` (aceite no teste em `src/entradas/apm-partida.ts`; o arquivo real dá zero erro). Desestruturação (`Property[key.name='createRequire']`), membro com ponto e colchete literal e `getBuiltinModule` (ponto, colchete, desestruturação) recusados. As sondas S1 a S3 do parecer anterior viraram casos do teste e recusam.
- **A2 resolvido.** `RE_COLETOR` passa a `metricas.*<separador>coletor`: pega `dist/coletor` (S4 anterior), `src//coletor`, `./src/coletor` e `src/../src/coletor`; o `./coletor.js` do acelerato e `@metricas-dspd/metricas/businessmap` seguem livres (aceites novos).
- **A3 resolvido.** Aceite de `` import(`./db/extensoes-mock.js`) `` mata o mutante que retira o segundo `:not(...)`.
- **A4** declarado no documento do autor (l.38) como cartão depois do merge, junto dos recomendados da segurança fora desta volta; segue recomendado.
- **Exceção do checksum estreitada:** o bloco de `checksums-cli.ts` aplica só `REQUIRE_CALCULADO`; o `import()` calculado ao lado (`src/plataforma/db/zz.ts`) e `require`/`createRequire` no próprio arquivo recusam (casos novos).
- **Listas dos outros blocos sem afrouxar:** o `no-restricted-syntax` de SQL e o `no-restricted-imports` dos módulos não aparecem no delta; sondas com a config do head: `SELECT *` em `servico.ts` dá `no-restricted-syntax`, coletor em `modulos/metricas` dá `no-restricted-imports` e `fronteira/coletor`, mock em `src/plataforma` dá `no-restricted-imports`. `CODIGO` ganha `.tsx` e `.jsx`, só alargando.
- **Tamanho:** delta de código em `server/eslint.config.js` (+19/−7), abaixo do teto H1.

## Ferramentas e testes
- E2.444: `eslint .` em `server/` (binário local): rc=0. `vitest run tests/fronteira-coletor-eslint.test.ts tests/fronteira-eslint.test.ts`: 75 de 75 (63 do K-088 e 12 existentes).
- `eslint .` em `server/` (binário local): rc=0.
- `vitest run tests/fronteira-coletor-eslint.test.ts tests/fronteira-eslint.test.ts` (binário local): 56 de 56 (44 do K-088 e 12 existentes).
- Mutante rodado: retirar `Property[key.name='createRequire']` da config; os dois casos de desestruturação seguem recusando (pelo seletor de `node:module`), o mutante sobrevive (A6).

## Sondas (evidência dos recomendados)
- S5' · `src/modulos/operacao/zz.ts`: a S5 abaixo, no head · espera: `fronteira/import-calculado` · obtido: `fronteira/import-calculado`
- S6' · `src/modulos/operacao/zz.ts`: a S6 abaixo, no head · espera: `fronteira/import-calculado` · obtido: `fronteira/import-calculado`
- S9' · `src/modulos/businessmap/zz.ts`: `export const x = eval('1');` · espera: `no-eval` · obtido: `no-eval`
- S10' · `src/plataforma/zz.ts`: `` import(`../../../packages/metricas/src/%63oletor/${'index'}.js`) `` · espera: recusa · obtido: `fronteira/import-calculado` e `fronteira/coletor`
- S11' · `src/modulos/operacao/zz.ts`: `export const o = { createRequireX: 1, nome: 'createRequire' };` · espera: nenhum erro · obtido: nenhum erro
- S12' · `src/entradas/apm-partida.ts`: `import { register } from 'node:module'; export { register };` · espera: nenhum erro · obtido: nenhum erro
- S5 · `src/modulos/operacao/zz.ts`: `` process[`getBuiltinModule`]('module')[`createRequire`](import.meta.url)(process.argv[2]) `` · espera: `fronteira/import-calculado` · obtido: nenhum erro
- S6 · `src/modulos/operacao/zz.ts`: `const { ['getBuiltinModule']: g } = process; export const x = g('module');` · espera: `fronteira/import-calculado` · obtido: nenhum erro
- S7 · `src/modulos/operacao/zz.ts`: `const k = 'getBuiltin' + 'Module'; (process as any)[k]('module')` · espera: `fronteira/import-calculado` · obtido: só `@typescript-eslint/no-explicit-any`
- Contornos de CommonJS sondados e fechados por outras regras: `import m = require('node:module')` em `.cts` (`no-require-imports`); `module.require`, `require` por alias e `require.call` em `.cjs` (`no-undef`).

## Achados
- A4 (recomendado) docs/engineering/110-k088-lint-coletor.md:45 · o teste de bundle de `web/` (`houveTroca` fora do bundle) fica para cartão; o B-2 não fecha com este item e o cartão deve existir no quadro antes de dar o B-2 como concluído.
