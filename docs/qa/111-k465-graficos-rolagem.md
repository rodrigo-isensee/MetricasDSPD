---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k465-graficos-recomendados
commit: 9c43a9c74f45a8c39e14126567352ac6a682bcff
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# Parecer de QA - K-465, gráficos recomendados (A2 e A4 do QA dos gráficos)

Escopo: diff 3073f70..9c43a9c (rolagem interna acima de 720 px em `Barras.tsx` e `GraficoBase.tsx`, `alturaCompleta`, e2e do S12 com muitos sistemas, categoria sem valor sem 0, guardas do gate de tamanho), contra `docs/ux/111-graficos-muitas-categorias.md` (CA-6, CA-9, CA-16, CA-17). Sem PR e sem check-run `bateria`: a suíte inteira fica para o CI do PR. Nota: o brief traz `Revisar-sha: fece0281`; a worktree está em 9c43a9c, que é o head revisado e vai no `commit:`.

## Execução

- vitest `web/src/components/charts`, 2 workers: 7 arquivos, 87 testes, verdes.
- `node --test scripts/verificar-playwright-versao.test.mjs scripts/tamanho-bundle.test.mjs`: 11 testes, 11 verdes.
- E2E chromium, 1 worker, `E2E_PORTA=4397 E2E_SEM_ALT=1`, `graficos-muitas-categorias-s12` + `complementares`: a primeira rodada deu 19 verdes e 18 falhas (5 do S12 e 13 do complementares). Eu tinha cortado a saída com `tail`, então o erro de cada falha se perdeu e a causa não foi diagnosticada. Repeti com log completo: S12 sozinho, 5 de 5 verdes; complementares sozinho, 32 de 32; os dois juntos de novo, 37 de 37. A falha da primeira rodada não se repetiu. Registro como instabilidade possível (A1, recomendado); não encontrei defeito de código.
- CA-6 em navegador, medido: 24, 40 e 60 sistemas, 11 rótulos, o último "Outros (N sistemas)", passo mínimo entre rótulos >= 24 px. CA-16 em navegador, medido: contraste da barra Outros contra o fundo >= 3:1, nos temas claro e escuro, com 24 sistemas.
- Rolagem por teclado e a 375 px: provadas só em jsdom (região com `role="region"`, `aria-label` "N categorias, role para ver todas", `tabindex="0"`, `overflow-y: auto`, altura visível 720 px, desenho de 1.016 px com 30 linhas). Em navegador não há tela para medir: nenhum gráfico de domínio fechado passa de 20 linhas e o agrupado nunca rola (teto 480 px), então o axe `scrollable-region-focusable` e o foco por Tab a 375 px não rodam em tela real (A2).
- Vermelho antes do verde: os 3 testes novos de rolagem (30 linhas, rótulos sem pulo, limite 21 x 20) caem com `Barras.tsx`, `GraficoBase.tsx` e `agruparMaiores.ts` de 3073f70 (3 falhas, 84 verdes). Os testes de "sem 0" (valores `13, 11, 10` e travessão na tabela) passam também na base: guardam um comportamento que já existia e não provam correção nova.
- Mutantes numa cópia (`git archive` do head, `vitest --cache=false`, 2 workers), apagada no fim; árvore da worktree sem alteração. Canário (cópia sem mutante): 87 verdes. Todos mortos:
  - M1 `altura > ALTURA_MAXIMA_FECHADO` -> `false`: 2 testes caem (30 linhas; limite 21 x 20).
  - M2 tirar `alturaInformada === undefined`: 1 cai (altura explícita nunca rola, CA-17).
  - M3 tirar `tabIndex={0}`: 1 cai (região focável).
  - M4 teto 720 no lugar de `Infinity` sem agrupar: 3 caem.
  - M5 `overflowY: 'auto'` -> `'hidden'`: 1 cai.
  - M6 travessão -> `'0'` na tabela: 2 caem (barras-cobertura e graficos-composicao).
  - M7 desligar o `LabelList` do valor no fim da barra: 1 cai.
  - Guardas do gate (`tamanho-bundle.mjs`, `node --test`, canário 6 verdes): G1 teto F8a 130 -> 140 (1 cai); G2 teto F8b 10 -> 20 (1 cai); G3 tirar a guarda de chunk vazio (2 caem); G4 classificar `graficos-` como parte própria (4 caem); G5 `ok: true` fixo (3 caem).

## Critério -> teste -> resultado

| Critério                                                         | Teste                                                         | Fronteira protegida        | Resultado  |
| ---------------------------------------------------------------- | ------------------------------------------------------------- | -------------------------- | ---------- |
| CA-6 24 px por linha, sem sobreposição, com 24, 40 e 60 sistemas | e2e `graficos-muitas-categorias-s12` CA-6 (3 casos)           | 24, 40 e 60 sistemas       | ok         |
| CA-9 acima de 720 px, rolagem interna rotulada e focável         | barras-agrupadas "domínio fechado acima de 720 px" (3 testes) | 21 linhas rolam, 20 não    | ok (jsdom) |
| CA-16 contraste 3:1 da barra Outros                              | e2e `graficos-muitas-categorias-s12` CA-16 (claro e escuro)   | contraste mínimo, 2 temas  | ok         |
| CA-17 altura explícita manda e nunca rola                        | barras-agrupadas "altura explícita manda"                     | altura 900 acima de 720    | ok         |
| Agrupado nunca rola                                              | barras-agrupadas "agrupado nunca rola" (60 sistemas)          | teto de 480 px             | ok         |
| Categoria sem valor sem 0 (A6)                                   | barras-cobertura (valores e tabela)                           | valor ausente, não zero    | ok         |
| Guardas F8a e F8b do gate de tamanho                             | `tamanho-bundle.test.mjs` (6 testes)                          | teto 130 e 10, chunk vazio | ok         |

## Bugs

Nenhum registrado em `docs/qa/bugs/`.

## Achados

- A1 (recomendado) e2e/tests/complementares.spec.ts:1 · na 1ª rodada combinada com `graficos-muitas-categorias-s12`, 18 testes falharam e na repetição (sozinhos e juntos) 37 de 37 passaram; causa não diagnosticada (log cortado). Se voltar no CI, abrir cartão de instabilidade.
- A2 (recomendado) web/src/components/charts/GraficoBase.tsx:49 · a região com rolagem (CA-9) só tem prova em jsdom: sem tela real com mais de 20 linhas fechadas, falta axe `scrollable-region-focusable`, Tab e 375 px em navegador. Cabe um e2e quando existir tal tela.
