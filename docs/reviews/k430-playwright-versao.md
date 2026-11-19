---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/k430-playwright-versao
commit: 7ee9970490b3f34d4a45d911db2aabcc8c0a2933
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: K-430 do front, Playwright alinhado ao core e guarda de versão (E2.223)

Intervalo `c10058c2..0dbf221e` do repositório do front (1 commit, `0dbf221` `fix(e2e): Playwright alinhado ao core em 1.64.0 e guarda de versão no pronto (K-430)`, 4 arquivos, +112 −11). Lido só com `git diff`, `git log` e `git rev-parse`. Fecha os achados A1 e A2 do review do K-428.

Ferramentas citadas, sem refazer: provas do autor, `pronto` do e2e rc 0 com o lock novo e COMP-01 com o reporter do config, 8 verdes, rc 0. O repositório do front não tem CI com jobs (parecer `110-front-k424.md`): não há CI de head para citar.

## O que conferi

- **Versão (A1 anterior).** `e2e/package.json:32` fixa `@playwright/test` em `1.64.0`, igual ao override `playwright-core: "1.64.0"` de `pnpm-workspace.yaml:10`. No lock mudam só o importer de `@playwright/test`, as chaves de `packages:` de `@playwright/test` e `playwright` (com integridade nova) e as duas entradas de `snapshots:`. `playwright-core` continua `1.64.0`, e os pares de `@axe-core/playwright` e `@mermaid-js/mermaid-cli` não mudaram. Não sobra nenhum `1.64.1` no lock.
- **Guarda (A2 anterior).** `e2e/scripts/verificar-playwright-versao.mjs` lê só as chaves da seção `packages:` (a seção `snapshots:` não conta duas vezes), cobre pacote com escopo e sufixo de pares, e falha em três casos: lock sem nenhum dos três pacotes, pacote ausente e versões divergentes. Entra no `pronto` do e2e (`e2e/package.json:14`), que o `pronto` da raiz chama por `pnpm -r --if-present run pronto`. Sobre o lock real: `OK playwright-versao`, rc 0.
- **Teste.** `node --test scripts/verificar-playwright-versao.test.mjs`: 5 testes, 5 verdes. Os casos de rc rodam o script como subprocesso sobre um lock temporário; o quinto confere o manifesto contra o override do workspace.
- **Mutantes, rodados numa cópia fora da worktree.** Quatro das cinco guardas reprovam o teste: divergência (`todas.size > 1` → `> 2`), pacote ausente (`if (false)`), `process.exit(1)` → `0` e o limite da seção `packages:`. O retorno antecipado de lock vazio (`:28`) sobrevive, e é equivalente: sem ele, a regra de pacote ausente devolve um problema e o rc continua 1. Só a mensagem muda.
- **Regras invioláveis.** O diff não toca em cálculo, dado de pessoa, credencial nem mistura de BM com AC. Tamanho: 45 linhas de código, um comportamento.

## Delta `0dbf221e..7ee99704` (volta do A1)

Lido só `git diff 0dbf221e 7ee99704`: um commit (`7ee9970` `fix(e2e): testes da guarda no pronto do e2e (K-430, A1 do review)`), uma linha de código em `e2e/package.json:14`; o resto do diff é este parecer. O `pronto` do e2e passou a `typecheck && playwright-versao && test:guardas`: a guarda roda sobre o lock real e depois os 5 testes dela, e o `&&` propaga o rc de qualquer falha. Como o `pronto` da raiz chama o do e2e (`pnpm -r --if-present run pronto`), os testes da guarda rodam em todo pronto. Prova do autor citada: `pronto` do e2e rc 0 com os 5 testes da guarda. Teste rodado por mim no head: `node --test scripts/verificar-playwright-versao.test.mjs`, 5 de 5 verdes, rc 0.

O A1 anterior (`test:guardas` fora do `pronto`, recomendado) está fechado. O delta não abre achado.

## Pendente

- `pendente:` CI do repositório do front (lint, pronto, e2e mock e smoke), já registrado no parecer `110-front-raiz.md`. A medida deste head é só a do autor.

## Pode seguir?

Sim, no head `7ee99704`. O A1 do review anterior está fechado e não há achado aberto.
