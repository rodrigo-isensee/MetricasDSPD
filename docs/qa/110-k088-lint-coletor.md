---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k088-lint-coletor
commit: 74de4cb2e
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA: fronteira do coletor no lint (K-088, E2.428)

Obrigação: ADR 0020 item 3 (B-2): a biblioteca do coletor só entra em `modulos/businessmap` e nenhuma forma de import contorna o lint; `import()` calculado é recusado, com exceção nominal só para `checksums-cli.ts`.

## Execução (head 3f5f9708, worktree k088-lint-coletor, em `server/`, um de cada vez)

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Formas de import do pacote recusadas fora do businessmap | `fronteira-coletor-eslint.test.ts` (16 casos) | pacote, relativo profundo, `export *`, alias, namespace, `import =`, `eslint-disable` | 24/24 passam |
| Caminho calculado recusado (`import(var)`, template, `createRequire`, `require`) | idem (4 casos) | caminho não literal | passa |
| Aceites: businessmap, acelerato, alvo livre, `checksums-cli.ts` | idem (4 casos) | exceção nominal | passa |
| Regras de pool/fronteira existentes | `fronteira-eslint.test.ts` | n/a | 12/12 passam |
| Código do server limpo | `eslint .` | n/a | rc=0, sem saída |

## Prova por mutante (restaurado com `git show HEAD:server/eslint.config.js > server/eslint.config.js`; `git status --short` vazio depois de cada um)

- M1 · remover a regra `fronteira/import-calculado` (linha 78 comentada): `fronteira-coletor-eslint.test.ts` cai, 4 falhas (`import()` em variável, template calculado, `createRequire`, `require`), 20 passam. Morto.
- M2 · alargar a exceção de `src/plataforma/db/checksums-cli.ts` para `src/plataforma/db/**`: `fronteira-coletor-eslint.test.ts` 24/24 passa e `fronteira-eslint.test.ts` 12/12 passa. **Sobrevivente.** O único teste da exceção afirma que `checksums-cli.ts` é aceito; nenhum afirma que outro arquivo da mesma pasta (ex.: `src/plataforma/db/zz.ts`) com `import()` calculado é recusado.

## Delta (3f5f9708..52b69a53, em `server/`, um de cada vez)

- `fronteira-coletor-eslint.test.ts`: 44/44 passam. `fronteira-eslint.test.ts`: 12/12. `eslint .`: rc=0, sem saída.
- A1 resolvido: caso novo "import() calculado ao lado do checksums-cli.ts" (`src/plataforma/db/zz.ts`) na lista de recusa.
- M2 (exceção alargada para `src/plataforma/db/**`) repetido: cai, 1 falha (`import() calculado ao lado do checksums-cli.ts`), 43 passam. Morto.
- M3 (remover o seletor `Property[key.name='createRequire']`, a desestruturação): 44/44 passam. Sobrevive isolado, porque cada origem do objeto já é recusada por outro seletor (default/namespace de `node:module`, `import('node:module')`, `getBuiltinModule`, `require`): redundância em profundidade, sem entrada de módulo que só ele pegue.
- M3b (remover o seletor `Property` e o de `ImportExpression/Export` de `node:module`): cai, 1 falha (`createRequire por desestruturação do import()`), 43 passam. Morto: o teste da desestruturação protege.
- Restauração com `git show HEAD:server/eslint.config.js > server/eslint.config.js`; `git status --short` vazio depois de cada mutante.

## Delta da segunda volta (52b69a53..74de4cb2, em `server/`, um de cada vez; E2.446)

- `fronteira-coletor-eslint.test.ts`: 63/63 passam. `fronteira-eslint.test.ts`: 12/12. `eslint .`: rc=0, sem saída.
- Casos novos: percent-encoding (import, export *, import(), template), escape unicode no template, `getBuiltinModule` e `createRequire` por colchete com template, chave literal ou template e desestruturação (inclusive de parâmetro), `eval`, `globalThis.eval`, `(0, eval)`, `new Function`, `Function`, e o index do businessmap sem reexportar a biblioteca.
- A2 resolvido: o seletor `Property:matches(...)` de `RE_ALCANCA_REQUIRE` agora tem teste que só ele satisfaz. Mutante que o remove: cai, 5 falhas (`createRequire` por desestruturação sem import, de parâmetro e por chave literal; `getBuiltinModule` por chave literal e por template), 58 passam. Morto.
- Mutante que tira o `no-eval` (`rules: { 'no-new-func': 'error' }`): cai, 3 falhas (`eval`, `eval indireto por globalThis`, `eval indireto por vírgula`), 60 passam. Morto.
- Restauração com `git show HEAD:server/eslint.config.js > server/eslint.config.js`; `git status --short` vazio depois de cada mutante.
- Limite declarado pelo autor, fora do delta: chave calculada por variável não é vista pelo lint (`docs/engineering/110-k088-lint-coletor.md`).
