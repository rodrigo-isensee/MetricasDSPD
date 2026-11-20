---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k432-lint-extra
commit: 43aa8b373
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA: fronteira do coletor, código em string e chave calculada (K-432, E2.490)

Obrigação: ADR 0020 item 3 (B-2) e A4 da segurança do K-088: `node:vm`, `worker_threads`, construtor de função alcançado sem o nome `Function`, `Reflect.get` e `process[k]` com chave calculada não contornam o lint de fronteira.

## Execução (head ed137b1d2, worktree k432-lint-extra, em `server/`, um de cada vez)

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| vm, worker_threads, `import()` (literal e template), `import =`, `export *` recusados | `fronteira-coletor-eslint.test.ts` (it.each, `fronteira/codigo-em-string`) | todas as formas de importar o módulo | passam |
| Construtor de função (`globalThis.Function`, colchete, template, arrow, function, `.constructor.constructor`) | idem | acesso sem o nome `Function` | passam |
| `Reflect.get` calculado, `Reflect['get']`, chave literal `getBuiltinModule`, `process[k]`, `checksums-cli.ts` | idem (5 casos) | chave calculada e literal perigosa | passam |
| Aceites: `constructor.name`, `Reflect.get(process, 'version')`, `process.env[k]` | idem (3 casos) | sem falso positivo | passam |
| Suíte do arquivo | `fronteira-coletor-eslint.test.ts` | n/a | 84/84 |
| Regras de pool/fronteira existentes | `fronteira-eslint.test.ts` | n/a | 12/12 |
| Código do server limpo | `eslint .` | n/a | rc=0, sem saída |

## Prova por mutante (arquivo restaurado com `git show HEAD:server/eslint.config.js`; `git status --short` vazio depois de cada um)

| Mutante | Resultado |
|---|---|
| regra `fronteira/codigo-em-string` trocada de `error` para `off` | morto: 13 falham, 71 passam |
| removido o seletor `Reflect.get` com argumento 1 não literal (recusa de `Reflect.get` calculado) | morto: 3 falham (sobre process, sobre módulo, no checksums-cli.ts), 81 passam |

## Limite conhecido (documentado pelo autor em `docs/engineering/110-k088-lint-coletor.md`)
Alias de `process` (`const p = process; p[k]`) e `Reflect.get` por desestruturação ficam fora da regra; não é regressão e não bloqueia.

## Delta desde ed137b1d2 (head 92c73ffff, E2.494)

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| `.constructor` chamado ou com `new` por qualquer caminho (método embutido, Math.max, classe, função nomeada, `Function.constructor`, `Function.prototype.constructor`, `new f.constructor`) | `fronteira-coletor-eslint.test.ts` (`fronteira/codigo-em-string`, 7 casos) | construtor sem o nome `Function`; `x.constructor.name` segue livre | passam |
| `globalThis[k]`, `globalThis.process[k]`, `globalThis.Reflect.get(process, k)` recusados | idem (`fronteira/import-calculado`, 3 casos) | chave calculada via global | passam |
| Suíte do arquivo | `fronteira-coletor-eslint.test.ts` | n/a | 94/94 |
| Regras de pool/fronteira | `fronteira-eslint.test.ts` | n/a | 12/12 |
| Código do server limpo | `eslint .` | n/a | rc=0, sem saída |

Mutantes do delta (restaurado com `git show HEAD:server/eslint.config.js > server/eslint.config.js`; `git status --short` vazio depois de cada um):

| Mutante | Resultado |
|---|---|
| removido o seletor novo de `.constructor` (callee de CallExpression/NewExpression) | morto: 7 falham (os 7 casos novos de construtor), 87 passam |
| removido o seletor novo de `globalThis[k]` / `globalThis.process[k]` | morto: 2 falham, 92 passam |

Sem achados no delta. `globalThis.Reflect.get` é guardado pelo `REFLECT_GET` alterado, não por esse seletor; não mutado.

## Segundo delta desde 92c73ffff (head 2b58c2b59, E2.503)

Seletores novos: C0 (chave calculada com o objeto embrulhado em tipo, por colchete, vírgula ou dois passos), C1 (`Reflect[k]`), C2 (`Reflect.get` por colchete ou embrulhado) e C3 (todo `.constructor` que não seja seguido de `.name`). Rodado em `server/`, um de cada vez.

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Chave calculada com `process`/`globalThis`/`global` embrulhados (as, `!`, satisfies, `<T>`), por colchete literal, vírgula, dois passos, `Reflect` (17 casos) | `fronteira-coletor-eslint.test.ts` (`fronteira/import-calculado`) | embrulho de tipo e global por outro caminho; `checksums-cli.ts` incluso | passam |
| `.constructor` embrulhado, com vírgula, em variável, template, `.call`, `.bind`, `Reflect.apply` (10 casos) | idem (`fronteira/codigo-em-string`) | construtor sem o nome `Function` | passam |
| Aceites: `['constructor'].name`, `process.env` embrulhado, `globalThis['fetch']`, `globalThis.process.env[k]` | idem (4 casos) | sem falso positivo | passam |
| Suíte do arquivo | `fronteira-coletor-eslint.test.ts` | n/a | 126/126 |
| Regras de pool/fronteira | `fronteira-eslint.test.ts` | n/a | 12/12 |
| Código do server limpo | `eslint .` | n/a | rc=0, sem saída |
| Tipos | `tsc --noEmit` | n/a | rc=0, sem saída |

Mutantes (linha removida de `server/eslint.config.js`; restaurado com `git show HEAD:server/eslint.config.js > server/eslint.config.js`; `git status --short` vazio depois de cada um; suíte do arquivo 126/126 de novo ao final):

| Mutante | Resultado |
|---|---|
| removido o seletor C0 | morto: 16 falham (3 de chave calculada simples, 12 embrulhadas e o caso do `checksums-cli.ts`), 110 passam |
| removido o seletor C3 | morto: 20 falham (10 novos embrulhados e 10 antigos de construtor), 106 passam |

C1 e C2 não foram mutados (fora do pedido); os casos `Reflect com chave calculada` e `Reflect.get com o Reflect embrulhado` os exercitam e passam. Sem achados no delta.

## Terceiro delta desde 2b58c2b59 (head 43aa8b373, E2.516, final)

Seletores novos em `server/eslint.config.js`: C4 (embrulho de tipo em qualquer profundidade sobre `process` ou `Reflect`; `globalThis` fica de fora de propósito), C5 (vírgula como objeto de chave calculada ou de chamada de membro) e C7 (`Reflect.get` por qualquer objeto que tenha `.Reflect`). Rodado em `server/`, um de cada vez.

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Três embrulhos de tipo sobre `process`; vírgula antes de `process`, `globalThis` embrulhado, `Reflect.get` e chave calculada (5 casos) | `fronteira-coletor-eslint.test.ts` (`fronteira/import-calculado`) | embrulho profundo e vírgula | passam |
| `Reflect.get` por `globalThis` embrulhado, `globalThis.globalThis` e `global` embrulhado (3 casos) | idem | `Reflect.get` por qualquer global | passam |
| Aceites antigos, como `(globalThis as any)['fetch']`, seguem livres | idem | sem falso positivo | passam |
| Suíte do arquivo | `fronteira-coletor-eslint.test.ts` | n/a | 134/134 |
| Regras de pool/fronteira | `fronteira-eslint.test.ts` | n/a | 12/12 |
| Código do server limpo | `eslint .` | n/a | rc=0, sem saída |
| Tipos | `tsc --noEmit` | n/a | rc=0, sem saída |

Mutantes (linha removida de `server/eslint.config.js`, em sequência; restaurado com `git show HEAD:server/eslint.config.js > server/eslint.config.js`; `git status --short` sem `eslint.config.js` depois de cada um; suíte 134/134 de novo ao final):

| Mutante | Resultado |
|---|---|
| removido C4 (embrulho profundo) | morto: 1 falha (`process com três embrulhos de tipo`), 133 passam |
| removido C5 (vírgula) | morto: 3 falham (vírgula antes de globalThis embrulhado, de `Reflect.get` e de `process` com chave calculada), 131 passam |
| removido C7 (`Reflect.get` por `.Reflect`) | morto: 3 falham (globalThis embrulhado, `globalThis.globalThis`, global embrulhado), 131 passam |

Os outros casos de vírgula e embrulho passam sem C4 e C5 porque C0 e a regra de `Reflect.get` já os pegam; cada seletor novo tem ao menos um caso que só ele cobre. Sem achados no delta.
