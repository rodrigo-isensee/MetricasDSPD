---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-bl4-e2e-raiz
commit: b8a1f635bc233fa8eaa0a964b74aaa58756ad784
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: lote 4 do backlog no front, estabilidade do e2e e raiz (E2.415)

Branch revisada `fix/110-bl4-e2e-raiz` do repositório do front, head `b30161e6` (merge de `gitlab-front/develop` sobre `ac6af1d` `test(e2e): esperas com teto, servidor reutilizado só por opção, format inclui e2e, sem mermaid-cli (K-418, K-120, K-233, K-424)`). O `commit` do frontmatter é o `Revisar-sha` do selo no repositório principal (a branch do selo é só carimbo). Lido com `git diff gitlab-front/develop...HEAD` (5 arquivos, +19 −10), contra a seção "Lote 4" de `docs/engineering/110-backlog-lotes.md` do repositório principal. Autor: `qa-engineer`.

Ferramentas: o repositório do front não tem CI com jobs (parecer `110-front-k424.md`); não há CI de head para citar nem PQ de `pronto` do autor no commit. Sem pnpm nesta revisão.

## O que conferi

- **K-418 (esperas com teto).** `prontos()` passa de 30 s fixos a `TETO_PRONTO = 90_000` (`e2e/tests/intensivo-sistemico.spec.ts:17`) nas quatro esperas; as esperas são de condição (`expect.poll`, `toBeVisible`, `toHaveCount(0)`) e terminam quando a condição vale, então o teto maior não esconde defeito de valor, só de demora. SIS-INV-03 ganha `test.setTimeout(400_000)`, no padrão dos outros testes do arquivo (`:63`, `:99`, `:221`). IF-I05 ganha `test.slow()` e o `expect.poll` sobe de 30 s a 60 s; o valor esperado (`cadencia=semanal&equipe=fluig`) não muda. Nenhuma asserção removida nem afrouxada.
- **K-120 (servidor reutilizado só por opção).** `reuseExistingServer` dos dois `webServer` do mock passa de `!CI` a `REUTILIZAR = !CI && E2E_REUTILIZAR === '1'` (`e2e/playwright.config.ts:11`). Padrão desligado: porta ocupada falha com `--strictPort` em vez de servir build alheio; na CI segue desligado. Decisão coerente com o lote ("decidir se basta ou se desliga").
- **K-424 (mermaid-cli fora).** Removido de `e2e/package.json`; grep de `mermaid`/`mmdc` em `web/` e `e2e/` vazio. O lock não acompanhou (A2).
- **K-233 (format cobre e2e).** `package.json:14-15` passa a listar `e2e`, mas `.prettierignore:7` ainda ignora `e2e`, então o check não cobre nada novo e nenhum arquivo foi formatado (A1). Por consequência, o format não reescreveu arquivo fora de `e2e/`.
- **Regras invioláveis.** O diff não toca cálculo, dado de pessoa, credencial nem mistura BM com AC. Tamanho: 15 linhas de código, abaixo do teto.

## Sondas

- S1 · cópia de `.prettierignore`, `.prettierrc`, `package.json`, `e2e/playwright.config.ts` e `e2e/tests/intensivo-sistemico.spec.ts` do head, `prettier 3.9.10 --check e2e package.json` · espera: aviso nos arquivos de `e2e/` fora do estilo · obtido: "All matched files use Prettier code style!", rc=0
- S2 · a mesma cópia sem a linha `e2e` no `.prettierignore` · espera: aviso · obtido: `[warn] e2e/playwright.config.ts`, `[warn] e2e/tests/intensivo-sistemico.spec.ts`, "Code style issues found in 2 files"

## Achados (rodada 1, b30161e6)

- A1 (bloqueante) .prettierignore:7 · K-233 não cumprido: `e2e` segue no ignore, então `format`/`format:check` com `e2e` (package.json:14-15) não checam nada novo (S1 verde, S2 acusa 2 arquivos). Tirar `e2e` do ignore, rodar `format` em `e2e/**` (o lote pede "incluir e2e e formatar") e citar o `format:check` rc 0.
- A2 (bloqueante) pnpm-lock.yaml:63 · o importer `e2e` ainda traz `@mermaid-js/mermaid-cli` 12.2.0, removido de `e2e/package.json`; o lock diverge do manifesto e `pnpm install --frozen-lockfile` recusa. O lote lista o lock nos arquivos: rodar `pnpm install` e commitar o lock reduzido.
- A3 (recomendado) e2e/playwright.config.ts:11 · `E2E_REUTILIZAR` é variável nova sem menção fora do comentário; registrar no README do e2e junto de `E2E_PORTA`, para quem perde o laço rápido local saber religá-lo.

## Pode seguir?

Rodada 1: não. Volta ao autor por A1 e A2; na volta, leio só o delta e cito o `pronto` do autor (rc) com o lock novo.

## Revalidação (E2.425, rodada 2, head `b8a1f635`)

Delta lido: `git diff b30161e6 b8a1f635` (1 commit, `style(e2e): prettier passa a cobrir o e2e, lock sem mermaid-cli e README do e2e (K-233, K-424)`), 60 arquivos: `.prettierignore`, `e2e/README.md`, `pnpm-lock.yaml` e 57 arquivos de código em `e2e/`. O `forge-check parecer delta` não se aplica aqui: o `commit` da rodada 1 era o selo do repositório principal, que não existe neste repositório. O frontmatter agora traz a branch e o head do front revisados.

- **A1 resolvido.** A linha `e2e` e o comentário dela saíram do `.prettierignore`. Os 57 arquivos de código de `e2e/` foram reformatados só no estilo: S3 compara a árvore sintática do TypeScript de cada arquivo antes e depois, sem espaço, comentário, parênteses e `;` solto, e os 57 dão igual. Então nenhuma asserção, espera ou valor mudou. A única diferença crua é o `;(` que o prettier põe no começo da linha quando `semi: false` (`e2e/tests/intensivo-filtros.spec.ts`), que é inócuo. `prettier --check e2e package.json` no head (S4) e `--file-info` (S5) confirmam que o `e2e` agora entra no check.
- **A2 resolvido.** O `pnpm-lock.yaml` só remove a árvore do `@mermaid-js/mermaid-cli`: 153 pacotes saem, nenhum está declarado nos `package.json` da raiz, de `web/` ou de `e2e/`, e `grep mermaid` no lock fica vazio. As 3 linhas com `+` são alinhamento do diff: `webpack` e `yauzl` já existiam em `@lhci/*`, e `dompurify` vira `optional: true` porque sobra só como dependência opcional do `jspdf`, como o pnpm gera. Sem pnpm nesta revisão: cito o `pnpm install --frozen-lockfile` rc 0 relatado pelo assistente.
- **A3 resolvido.** O `e2e/README.md` novo documenta `E2E_PORTA`, `E2E_PORTA_ALT`, `E2E_REUTILIZAR`, `E2E_WORKERS` e `E2E_API_URL`; os padrões batem com `e2e/playwright.config.ts:5,6,11,15,20`.
- Tamanho: 0 linha de lógica; o delta é só formatação, lock e documentação.

## Sondas (rodada 2)

- S3 · AST do TypeScript (`node_modules/typescript`) de cada `e2e/**/*.{ts,mjs,cjs,js}` em `b30161e6` e em `b8a1f635`, sem espaço, comentário, parênteses e `EmptyStatement` · espera: tudo igual · obtido: `arquivos=57 iguais=57` (sem tirar o `EmptyStatement`: 56/57, a diferença é o `;(` de `intensivo-filtros.spec.ts`)
- S4 · `prettier 3.10.1 --check e2e package.json` no head, só leitura · espera: rc 0 · obtido: "All matched files use Prettier code style!", rc=0
- S5 · `prettier --file-info e2e/playwright.config.ts` com o `.prettierignore` do head e com o de `b30161e6` · espera: `ignored` false, depois true · obtido: `"ignored": false` e `"ignored": true`

## Pode seguir?

Rodada 2: sim. A1, A2 e A3 resolvidos no head `b8a1f635`. O front não tem CI com jobs, então a suíte e2e e o `pronto` ficam para o portão de integração do front.
