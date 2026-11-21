---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k484-checar-pacotes-faixas
commit: 410b59a921d6c1c5e92402eef0cc360d99cd476e
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-484 do front, faixas do checar-pacotes e eslint nos scripts (E1.36)

Intervalo `941afa6e..410b59a9` do repositório do front (1 commit, `410b59a` `fix(pronto): faixas parciais, ^0 e pre-release no checar-pacotes e eslint nos scripts (K-484)`, 3 arquivos, +72 −9). Lido com `git diff`. Fecha os recomendados A1, A2 e A4 do review do K-479 (`docs/reviews/k479-pronto-pacotes.md`). O `Revisar-sha` do brief (`d4339d38`) é do repositório do Jarvis e não existe no front; o `commit` acima é o head revisado da branch do front.

Ferramentas: o front não tem CI com jobs (parecer `k430-playwright-versao.md`), então não há CI de head para citar; pronto inteiro e e2e não rodados (restrição do brief). Rodados aqui: `node --test scripts/checar-pacotes.test.mjs`, 46 de 46 verdes; `npx eslint scripts/`, rc 0. Tamanho: cerca de 50 linhas de código fora testes, um comportamento (a comparação de faixas) mais o ajuste de lint que o A4 pedia; dentro do teto H1.

## O que conferi

- **Formas novas contra o npm.** Sonda diferencial fora da worktree: `atende` contra `semver.satisfies` (semver 7.8.6, já no `node_modules`) em 80.640 pares: versões 0 a 2 nas três partes, com e sem pré-release (`-rc.1`, `-rc.2`, `-rc.10`, `-beta`, `-alpha.1`, `-0`), contra faixas exata, `^` e `~`, com 1, 2 e 3 partes e pré-release. Divergências: 0. Cobre a parcial sem operador (`0.4`, `1`), `^0`, `^0.0`, `^0.4`, `~0`, a ordem do pré-release (numérico antes de alfanumérico, `rc.10` acima de `rc.9`) e a regra da mesma tupla (`1.2.0-rc.2` contra `^1.0.0-rc.1` não atende).
- **Formas antigas sem afrouxar.** Exata de três partes: `compararCompleto(...) === 0` (`scripts/checar-pacotes.mjs:64`) equivale ao antigo `comparar === 0 && pre igual` (pré-release igual dá 0; diferente nunca dá 0). `^` e `~` com M maior que 0: teto inalterado (`:73-74`); a guarda do pré-release (`:71`) só abre quando a faixa tem pré-release na mesma tupla, então `1.3.0-beta.1` contra `^1.2.0` segue false (caso antigo verde). A sonda diferencial cobre as duas.
- **O que não bloqueia segue `null`.** `workspace:^0.4.0`, `workspace:*`, `0.4.x`, `1.x`, `link:`, `npm:`, `>=1`, `1 || 2`, `latest`, `*` e `1.2-rc` (parcial com pré-release, `:61`) devolvem null; nenhuma forma desconhecida passou a bloquear.
- **Pré-release instalado contra parcial.** `0.4.0-rc.1` contra `0.4` dá false (`:66`), como o npm sem `includePrerelease`; caso no teste.
- **Eslint.** O ignore global trocou `**/scripts` por `web/scripts` e `e2e/scripts`: as três pastas `scripts` do repositório são essas mais a raiz, então web e e2e ficam como estavam. O `'scripts/**'` acrescido aos `ignores` dos blocos estritos e do bloco de regras do app casa só a raiz, sem tocar arquivo de `web/` ou `packages/`; nenhum outro bloco com `files` alcança `scripts/`. `--print-config scripts/checar-pacotes.mjs`: 61 regras, nenhuma de plugin (só `js.configs.recommended`, globals de node). Sonda: `const x = 1` via `--stdin-filename scripts/sonda.mjs` dá `no-unused-vars` e rc 1, então o lint agora alcança o script do pronto (o `lint` do pronto é `eslint .`).
- **Testes.** 26 casos novos na tabela de `atende` (46 testes no total no arquivo, com os de `conferir`), um por forma nova e as bordas de cada teto; legíveis e determinísticos.
