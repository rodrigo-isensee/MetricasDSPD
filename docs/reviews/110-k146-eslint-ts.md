---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-plano-k146-eslint-ts
commit: d596766b8553028fdaa597a615158b2a54d6c3c6
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Review: 110-ship-to-production, plano do K-146, eslint 10 e TypeScript 6 e 7 (E2.547)

**Escopo:** `git diff origin/develop...HEAD` (`ae1eed32..c8e4b352`), 1 arquivo, `docs/engineering/110-k146-eslint-ts.md` (+148), só documentação, classe T (H1 não se aplica). Revisor é outra instância do tech-lead, não o autor (E2.545). Conferido, só leitura, contra os `package.json`, `eslint.config.js`, `server/eslint.config.js` e os `tsconfig*.json` versionados do back (esta worktree) e do front (worktree `front-e2e-develop`, head `9cb442e`; `git diff c8fe2f9 HEAD` vazio em `package.json`, `eslint.config.js`, `tsconfig.base.json` e `web/tsconfig.app.json`, então a base citada no plano vale). Versões instaladas lidas nos `node_modules/*/package.json` do checkout principal do back (a worktree não tem `node_modules`) e da worktree do front.

## Ferramentas (citadas, sem refazer)

- Sem código, sem pnpm (brief); a suíte fica para o CI do PR.
- `forge-check docs` nesta worktree, com este parecer gravado: rc=0 (só o aviso da branch `forge/upgrade-0.47.10` sem PR, alheio a este pedido); de novo rc=0 na revalidação (E2.554), com o commit `d596766b`.

## O que bate

- Versões: `eslint` e `@eslint/js` 9.39.5, `typescript` 5.9.3 nos dois; `typescript-eslint` declarado `^8.72.2` no back com 8.71.2 instalado no checkout principal e 8.73.0 no front; `globals` 17.13.0/17.14.0 como na tabela. `typescript` declarado só na raiz, `server/`, `tools/docs-contratos` e `tools/pesquisa`, como o plano diz.
- Bloqueio do `jsx-a11y`: peer de `eslint-plugin-jsx-a11y` 6.10.2 é `^3 || … || ^9`, sem o 10, nos dois repositórios. `eslint-plugin-react-hooks` 7.1.1 já declara `^10.0.0`; `typescript-eslint` declara `eslint ^8.57.0 || ^9.0.0 || ^10.0.0`.
- Limite do TS 7: peer `typescript >=4.8.4 <6.1.0` no `typescript-eslint` instalado (8.71.2 e 8.73.0); o 6.0 entra sem trocar o `typescript-eslint`, o 7 não.
- `baseUrl`: o único uso é `web/tsconfig.app.json:8` (`"baseUrl": "."` com `paths` `@/*` → `src/*`), igual nos dois repositórios; a troca proposta (`"./src/*"` sem `baseUrl`, sem `ignoreDeprecations`) resolve igual. Nenhum `ignoreDeprecations`, `outFile`, `node10`/`classic` encontrado. `types`: todo `tsconfig` sem `types` próprio herda de um que declara, salvo `tsconfig.base.json` e `web/tsconfig.json`, que não compilam sozinhos; `rootDir` fixo nos `tsconfig.build*.json` que emitem.
- Fronteiras do coletor (seção 4): a descrição bate com `server/eslint.config.js` (módulos pelo `index`, `businessmap` × `acelerato`, coletor só em `businessmap`, pool do apontamento, SQL proibido, relógio em `servico.ts`/`repositorio.ts`, `noInlineConfig` em `**/*.ts` na linha 49). Os testes citados existem: `server/tests/fronteira-eslint.test.ts`, `apontamento-config.test.ts`, `plataforma2.test.ts` e `web/src/test/lint.meta.test.ts` nos dois repositórios.
- Nenhuma flag de busca de config por arquivo ligada hoje (`ESLINT_FLAGS`, `v10_config_lookup_from_file`: sem ocorrência no código).

## A pergunta ao dono

Deve sair do doc. A escolha entre (a), (b) e (c) é de dependência e ordem de subida, sem efeito de produto, custo ou risco do dono; o Jarvis já a registrou como decisão técnica no histórico do pedido 110 (2026-11-20 03:24: opção c, só o `server/` sobe para o eslint 10 agora, raiz e front esperam o `jsx-a11y` declarar o 10, sem `@eslint/compat`; ordem server eslint, TS 6 do back, TS 6 do front). O doc deve trazer essa decisão registrada, com a referência, e o gatilho de reabertura (versão do `jsx-a11y` com o 10 no peer). Ver A1 e A2.

## Revalidação (E2.554)

Delta lido: `forge-check parecer delta docs/reviews/110-k146-eslint-ts.md`, intervalo `c8e4b352..d596766b`, no domínio só `docs/engineering/110-k146-eslint-ts.md`. Fora do delta nada foi relido. Os três achados da rodada anterior (abaixo, em "Achados da rodada c8e4b352") estão resolvidos; sem achado novo no delta.

- A1 resolvido: a seção 6 (linhas 150 a 158) traz a decisão registrada (opção c, histórico do pedido 110, 2026-11-20 03:24, E2.545, conferida na linha do histórico), o gatilho de reabertura (versão do `eslint-plugin-jsx-a11y` com o eslint 10 no `peerDependencies`) e diz que não é decisão do dono; a linha 54 tirou o `@eslint/compat` como caminho e o "volta ao dono".
- A2 resolvido: a seção 3 (linhas 96 a 110) põe server eslint 10, TS 6 do back, TS 6 do front, depois raiz e front no eslint 10 presos ao gatilho, e TS 7 por último; nenhum passo depende de 4 e 5. A seção 5 (linhas 139 a 145) segue a mesma numeração. Conferido que o `server/` não usa o `jsx-a11y` (`server/eslint.config.js` e `server/package.json` sem ocorrência) e que o `lint` da raiz roda o eslint da raiz e depois o do `server/` pelo `--filter`, então no passo 1 o 9 e o 10 convivem sem a busca por pasta entrar em jogo.
- A3 resolvido: as linhas 53 e 125 levam a prova para o passo da raiz (passo 4), com `eslint --debug` rodado da raiz num arquivo de `server/` e a saída no PR, e registram por que o `fronteira-eslint.test.ts` não prova a busca por pasta.

## Achados da rodada c8e4b352 (resolvidos)

- A1 (bloqueante) docs/engineering/110-k146-eslint-ts.md:146 · A pergunta ao dono já foi decidida (opção c, histórico do pedido 110, 2026-11-20 03:24). Trocar o ponto aberto pela decisão registrada com a referência e o gatilho de reabertura; na linha 54, tirar o `@eslint/compat` como caminho e o "volta ao dono".
- A2 (bloqueante) docs/engineering/110-k146-eslint-ts.md:104 · Com a opção c, os passos 2 e 3 esperam o `jsx-a11y` sem data, e o TS 6 do back (passo 2) e do front (passo 3, linha 105) ficaria preso a eles. A decisão manda server eslint, TS 6 do back, TS 6 do front: ajustar as pré-condições e a ordem da seção 3 e a tabela da seção 5.
- A3 (recomendado) docs/engineering/110-k146-eslint-ts.md:121 · `fronteira-eslint.test.ts` (e os outros dois) cria o `ESLint` com `cwd` em `server/`: no 9 e no 10 resolve o mesmo `server/eslint.config.js`, então não prova a busca por pasta. O risco é do `eslint .` da raiz quando ela subir (passo 2); a prova é `eslint --debug` da raiz num arquivo de `server/`.
