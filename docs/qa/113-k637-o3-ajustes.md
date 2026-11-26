---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k637-o3-ajustes
commit: d46cdb617bf905d2deddc7230a9f329fe8a82779
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA - K-637, ajustes do O3 (E18.186)

Escopo: o commit d46cdb6 (`Barras.tsx`, `CartaoO3.tsx`, `HistogramaO3.tsx` e dois testes do autor). Sem PR e sem pipeline: não afirmo CI verde (`- ci:` não gravada). Só testes afetados, 1 worker, e mutantes numa cópia por `git archive`.
O teste novo do QA (`web/src/features/operacional/qa.k637.o3-ajustes.test.tsx`) está sem commit: precisa de commit de teste próprio antes de o parecer apontar `commit:` que o inclua.

## Critério -> teste -> resultado
| Obrigação (brief E18.186) | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| 1 a 19 itens: um único selo junto dos números | `histograma-o3.test` "de 1 a 19 itens" (n=5); `qa.k637` "19 itens" e "o n do selo..." | 19 (limite de baixo); selo duplicado (M2); n do selo diferente do da base (M3) | ok |
| 20 ou mais: sem selo | `histograma-o3.test` "com 20 itens ou mais" (21); `qa.k637` "20 itens" | 20 (limite) | ok |
| P85 em 9+: rótulo dentro do gráfico | `histograma-o3.test` "P85 nas últimas faixas" (`text-anchor=end` na marca em 9+, `start` na da faixa 3-5); `barras-marcas-viewbox.test` com 4 faixas | marca nas 2 últimas faixas (M1) | ok no atributo; geometria a 375 e 1280 px não provada (A1) |
| Variação do prazo seguro: melhorou, piorou, igual | `histograma-o3.test` (10 para 7 melhorou; 5 para 9 piorou; 7 para 7 ficou igual) | três sentidos, sem "%" | ok |
| Tipo sem `faixasDias`: aviso, não gráfico vazio | `histograma-o3.test` "sem faixas de dias mas com valor"; `qa.k637` "com valor mas sem faixas" e "sem valor e sem faixas" (sem aviso extra) | ausência de faixas | ok |
| axe sem bloqueante | não executado | n/a | não cumprido (A1) |

## Execução
- `pnpm exec vitest run --maxWorkers=1` em `histograma-o3`, `qa.k637` (4 testes na ocasião) e `barras-marcas-viewbox` (4 arquivos, contando `histograma-o3-qa`) -> `Test Files 4 passed (4)`, `Tests 28 passed (28)`. Com o 5º teste: `qa.k637` -> `Test Files 1 passed (1)`, `Tests 5 passed (5)`.
- Vermelho antes do verde: `forge-testes --vermelho` não se aplica a este repositório; a prova é a dos mutantes, que desfazem cada mudança do autor.
- Mutantes (cópia em `mktemp -d`, nunca na worktree):
  - M1 `noFim` sempre falso (`Barras.tsx`) -> morreu (`P85 nas últimas faixas`).
  - M2 selo do histograma sem `!valor` (`HistogramaO3.tsx`) -> morreu (autor "de 1 a 19 itens" e `qa.k637` "19 itens").
  - M3 `est.n` no selo (`CartaoO3.tsx`) -> sobreviveu aos testes do autor (n igual dos dois lados); morreu com o teste novo `qa.k637` "o n do selo...".
  - M4 aviso de sem dado desligado -> morreu (autor e `qa.k637`).
- Limite: o mock do E2E não gera `faixasDias` (`grep` em `web/src/data/mock` vazio), então o O3 não desenha o histograma nos E2E; 375 e 1280 px reais e o axe do histograma não podem ser testados sem mudar o mock (código de produção). O jsdom fixa o gráfico em 640 px e não mede texto.

## Achados
- A1 (recomendado) web/src/data/mock:1 · o mock não fornece `faixasDias` nem `faixasDasLinhas`: sem isso não há E2E nem axe do histograma do O3 a 375 e 1280 px; o rótulo dentro do gráfico fica provado só pelo `text-anchor`. Abrir cartão para o mock cobrir a faixa 9+.
