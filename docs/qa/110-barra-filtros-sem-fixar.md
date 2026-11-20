---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-barra-filtros-sem-fixar
commit: 97b64be4119bf8ac758e13040037b3bcc92b8245
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - barra de filtros sem fixação (decisão do dono 048-03 = A) (E2.510)

Escopo: 6 arquivos do commit 97b64be (`BarraFiltros.tsx`, `IndiceDeSecoes.tsx`, `tokens.css`, `filtros-componentes.test.tsx`, `indice.test.tsx`, `responsivo.spec.ts`). Sem PR nem check-run `bateria`: a suíte inteira fica para o CI do PR; aqui só os comandos do brief, os mutantes e a conferência em 1280 e 375 px.

## Critério -> teste -> resultado
| Obrigação (decisão 048-03 = A) | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| A barra de filtros rola com o conteúdo, sem classe de fixação | `filtros-componentes.test.tsx` "sem classe de fixação"; `responsivo.spec.ts` A7 (`position != sticky`) | classe `md:sticky` de volta | ok |
| O índice (Apontamento) fica fixo só sob o cabeçalho, sem `--h-filtros` | `indice.test.tsx` "com fixo, fica logo abaixo do cabeçalho" | `calc(--h-cabecalho + --h-filtros)` de volta | ok |
| Cabeçalho não cobre a barra e o foco do último botão não fica coberto (2.4.11), 1024 a 1200 px | `responsivo.spec.ts` A7 x4 | cabeçalho quebrando em duas linhas | ok |
| Barra rola e cabeçalho/índice ficam fixos a 1280 e 375 px | conferência ad hoc abaixo (spec temporário, removido) | largura desktop e mobile | ok, sem teste permanente (A1) |
| `--h-filtros` sem uso residual | `grep` no diff: removido de `tokens.css`, `BarraFiltros.tsx`, `IndiceDeSecoes.tsx`; `scroll-padding-top` soma só cabeçalho e índice | variável órfã | ok |

## Execução (saídas com rc)
- `cd web && npx vitest run src/features/filtros/` -> rc=0: `Test Files 13 passed (13)`, `Tests 194 passed (194)`.
- `cd web && npx vitest run src/features/operacional/indice.test.tsx` -> rc=0: `Tests 4 passed (4)`.
- `cd e2e && E2E_SEM_ALT=1 E2E_PORTA=4391 npx playwright test tests/responsivo.spec.ts --project=chromium` -> rc=0: `15 passed (1.2m)` (inclui A7 x4 e A11Y-13).

## Mutantes (restaurados com `git show HEAD:<arquivo> > <arquivo>`; `git status --short` sem mudança de código após cada um)
- M1 `BarraFiltros.tsx`: `className="z-30 border-y border-borda bg-fundo py-2"` -> mesmo com `md:sticky md:top-[var(--h-cabecalho)]` (devolve a fixação): `filtros-componentes.test.tsx` cai, `expected 'z-30 border-y border-borda bg-fundo p…' not to match /sticky/`, `1 failed | 68 passed`. Morto.
- M2 `IndiceDeSecoes.tsx`: `md:top-[var(--h-cabecalho)]` -> `md:top-[calc(var(--h-cabecalho)+var(--h-filtros))]`: `indice.test.tsx` cai, `expected ... to contain 'md:top-[var(--h-cabecalho)]'`, `1 failed | 3 passed`. Morto.

## Conferência no navegador (chromium, build mock, spec temporário `zz-qa-barra-048-03.spec.ts`, apagado; árvore sem arquivo novo de teste)
- `/operacional?cadencia=semanal`, rolagem de 900 px. 1280 px: `position` da barra `static`; `bottom` da barra 469 -> -431 (saiu da tela); cabeçalho `sticky`, `top` 0. 375 px: barra `static`, `bottom` 893 -> -7 (rolou); cabeçalho `static` (desenho existente: abaixo de 768 px nada é fixo). Passou.
- `/operacional/apontamento` (fixture `apontamento-respostas.json`), rolagem de 1500 px. 1280 px: índice `sticky`, `top` 87 = `bottom` do cabeçalho (87 px, `--h-cabecalho`), `--h-indice` 24 px; ao ativar o último link do índice (`#secao-diario`) o alvo para em `top` 127, abaixo do fim do índice (111) e do cabeçalho (87): foco e alvo não cobertos. 375 px: índice não fixo, sem cobertura. Passou.

## Achados
- A1 (recomendado) e2e/tests/responsivo.spec.ts:39 · o A7 deixou de rolar a página: só afirma `position != sticky` (1024 a 1200 px). Que a barra sai da tela a 1280 e a 375 px e que o índice fica sob o cabeçalho só foi visto no spec temporário; sem teste e2e permanente. Cobrir com rolagem e `bottom` da barra.

## Veredito
Aprovado: a barra perdeu a fixação, o índice e o cabeçalho seguem fixos sem cobrir o alvo do foco, e os dois mutantes de regressão morrem em teste de unidade. A1 vira cartão depois do merge. Sem bug aberto.
