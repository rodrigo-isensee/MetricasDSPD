---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k496-corte-rotulo
commit: baf480e2645b410a9d15b3552bfdfa1d20903a11
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# Parecer de QA - K-496, corte do rótulo do O14 unificado com o Barras (E4.80)

Head `baf480e` sobre `dfcc8cd`: `Barras.tsx` passa a exportar `corteDoRotulo`, `rotulos-o14.ts` perde a cópia, e o teste `o14-textos-largura.test.tsx` ganha o caso "o cartão passa ao gráfico a largura do hook". Não há especificação de UX com `CA-n` para o K-496; as obrigações vêm do texto do cartão. Teste do autor lido depois do código, sem independência. Sem PR: a suíte inteira fica para o CI do PR.

## Execução

- vitest `src/features/complementares` e `src/components/charts`, 2 workers: 20 arquivos, 456 testes, todos passam.
- Playwright direto, `E2E_PORTA=4399 E2E_SEM_ALT=1`, projeto `chromium`, `tests/complementares.spec.ts`: 32 passam (axe AA a 375 e a 1280 px com os cartões abertos, incluindo o painel que contém o O14; COMP-14 abre o cartão O14 a 1280). Nenhum teste e2e confere o texto cortado do rótulo do O14 a 375 px: o corte por largura fica provado só em vitest.

## Obrigação -> teste -> resultado

| Obrigação                                                     | Teste                                                                                                                         | Fronteira protegida                                          | Resultado                |
| ------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ------------------------ |
| Uma só conta de corte (Barras), sem cópia no O14              | `o14-textos-largura.test.tsx` "medida: a origem mais longa é cortada pela largura/6,5..." (importa `corteDoRotulo` do Barras) | corte 33 (220 px) e 21 (140 px); numeração "N. " sempre cabe | ok (M3 derruba)          |
| O cartão passa ao gráfico a largura do hook, larga e estreita | "o cartão passa ao gráfico a largura do hook, estreita ou não"                                                                | 220 e 140 px; `undefined` (padrão 110)                       | ok (M1, M2, M5 derrubam) |
| Hook: 220 a partir de 640 px, 140 abaixo                      | "a partir de 640 px usa 220 px", "abaixo de 640 px usa 140 px..."                                                             | limite 639/640 px                                            | ok (M5 derruba)          |
| Barras corta o rótulo renderizado pela largura recebida       | nenhum (jsdom não renderiza ticks)                                                                                            | n/a                                                          | não coberto, ver A1      |

## Mutação (cópia de `git archive` do head em `$TMPDIR`, `--cache=false`, removida ao fim)

- Canário: o módulo do O14, sem mutante, 9 testes passam (verde).
- M1 `fluxo.tsx:411` sem `larguraRotulos`: cai o caso novo (`Set{undefined}` != `Set{220}`). Morto.
- M2 `fluxo.tsx:411` fixa `{220}`: cai o caso novo. Morto.
- M3 `Barras.tsx` divisor 6,5 para 6: cai "medida...". Morto.
- M4 `Barras.tsx:227` `corteDoRotulo(110)` no lugar de `larguraRotulos`: 456 passam. SOBREVIVE.
- M5 `rotulos-o14.ts` troca estreita e larga: caem 3 (o caso novo e os 2 do hook). Morto.
  Vermelho antes do verde: M1 e M2 mostram que o caso novo falha sem a passagem da largura; `forge-testes --vermelho` não se aplica (repositório do front).

## Achados

- A1 (recomendado) web/src/components/charts/Barras.tsx:227 · M4 sobrevive: nenhum teste prova que o tick usa `larguraRotulos` no corte. Linha só extraída (sem mudança de comportamento, e sem teste antes). Teste do Barras com largura fixa e rótulo longo, ou e2e a 375 px, fecha.

## Pendências sem bloqueio

- Verificação visual do corte a 375 px não feita (sem e2e do O14); a CI do PR roda a suíte inteira.
