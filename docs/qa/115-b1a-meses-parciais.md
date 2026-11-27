---
tipo: qa
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-b1a-meses-parciais
commit: 7aa32c84b4575b7bfab8727f967196ff51439bfc
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---
# QA: 115-bateria-de-testes-paineis, E2.25 (lote B1a, meses parciais, K-656)

Base de comparação: develop do back `ec5090c5`. Head: `37424bb6`. Parecer sem commit (brief), sem PR: a suíte inteira roda no CI do PR; aqui, só os arquivos tocados.

## Critério -> teste -> resultado

Obrigações do lote (`docs/architecture/115-consertos-calculo.md`, B1a), sem `CA-n` de UX (conserto de cálculo).

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Os baldes cobrem o período sem buraco nem sobreposição; só o 1º e o último podem ser parciais | `series.meses-parciais.test.ts` (propriedade, 300 casos, tamanho 0 incluído) | período dentro de um mês só; início no dia 1 | passou |
| 12/09 a 09/10 e custom até 15/08 cortam no período; `emAndamento` olha o mês inteiro | `series.meses-parciais.test.ts` | fim no meio do mês, hoje depois do fim | passou |
| 21 séries mensais cobrem do 1º ao último mês, em 5 períodos (4s, 12s, 6m, 12m, custom) | `meses-parciais.metricas.test.ts` (105 casos) | mês parcial inicial e final | passou |
| S3 e S7: 4s 202 e 12s 575 (abertos) | `meses-parciais.metricas.test.ts` e recontagem QA | soma = total do período | passou; recontagem QA igual |
| S5, S6, O15, O18: série soma a base | idem | série = base | passou |
| O12: 12s 202 acordos e 36 vencidos; 4s 109 e 24 | idem e recontagem QA | prazo depois do fim não entra | passou; recontagem QA igual |
| O12 descartado com prazo depois do fim do período sai do mês | teste 4 do B1a | descartado fora do período | passou |
| O7 12s: 7 baldes, de 10/04 a 09/10, 1.617 entradas | idem e recontagem QA | mês mínimo de 6 meses | passou; recontagem QA igual |
| T2.6: versão `criterio-2026-11-26-meses-parciais`, 21 ids, T11 fora, na lista da biblioteca, marca só quando o período cruza a data, calibração 14 BM + 7 AC sem misturar fontes | bloco "T2.6" do mesmo arquivo | BM e Acelerato separados | passou |
| 4 testes legados ajustados (o24, complementares O11, core.cobertura, marco-zero) | diff lido | n/a | coerentes com o novo critério; O11 custom no meio do mês devolve o balde parcial (declarado) |

## Recontagem independente (divergências do autor com o oráculo do desenho)

Recontagem do QA sobre a base crua do mock, com aritmética de data própria (UTC-3), sem `mesesEntre`, `diaLocal` nem `periodoDe`; do índice só se leu `entrega` (derivada de transições):

- S3 / S7 abertos: 4s = 202, 12s = 575 (iguais ao cálculo).
- O12 12s: 202 acordos e 36 vencidos; 4s: 109 e 24 (iguais). A divergência 36 contra 30 do desenho do QA é do desenho: o oráculo de 30 não contava os descartados depois do prazo como vencidos (regra `vencido` do O12, Q-099-23). O autor tem razão.
- O7 12s: 1.632 cards criados na janela 10/04 a 09/10, dos quais 15 excluídos sem entrega antes: 1.617 entram. O autor tem razão; o 1.632 do desenho incluía os excluídos.
- S3 4s = 202 e demais períodos fecham com o enunciado do brief.

## Execução

- `vitest` dos 7 arquivos tocados (`--maxWorkers=1`): 7 arquivos, 232 testes, todos passaram.
- `pnpm run docs:check`: `ok (2240 páginas Markdown, 71 métricas, 2 eventos)`; as 21 páginas regeneradas conferem com a lista do `afeta`.
- Cobertura dos chamadores: 22 chamadores de `mesesEntre` no código; 21 na lista do `afeta` e T11 fora (T11 começa no dia 1 do mês e termina hoje, número não muda).

### Vermelho antes do verde
Cópia descartável com `series.ts` e `criterios.ts` da base `ec5090c5`: 125 de 125 testes novos caem (carga). Com só o `series.ts` da base e o `criterios.ts` novo: `Tests 121 failed | 4 passed (125)`; caem, entre outros, "O7 em 4s", "O12 em 12m", "S3: base.n = janela.total = soma dos meses", "S5: 4s base 73". O vermelho é de comportamento, não só de importação.

### Mutação no diff (cópia em `mktemp -d`, nunca na worktree)
12 mutantes, rodando os 4 arquivos de teste do domínio:

| Mutante | Resultado |
|---|---|
| M1 sem `Math.max` (início do mês) | morreu (10 testes) |
| M2 sem `Math.min` (fim do mês) | morreu (6) |
| M3 laço `<` no lugar de `<=` | morreu (1) |
| M4 `parcial` sem o fim | morreu (2) |
| M5 `parcial` sem o início | morreu (3) |
| M6 `emAndamento` pelo fim cortado | morreu (4) |
| M7 `afeta` sem O25 | morreu (2) |
| M8 `afeta` com T11 | morreu (2) |
| M9 data da versão 2026-11-27 | morreu (2) |
| M10 versão fora de `VERSOES_DA_BIBLIOTECA` | morreu (2) |
| M11 `afeta` sem S12 | morreu (2) |
| M12 `parcial: true` em `mesesFechados` | sobreviveu |

M12: o campo `parcial` de `mesesFechados` (usado pela tendência, que não o lê) não tem asserção; o campo é interno à biblioteca (A9), fora do contrato. Risco baixo; vira cartão `recomendado`, não bloqueia.

## Acessibilidade e interface
Sem mudança de interface neste lote (a marca de mês parcial é do F1b, depois do F0). Não aplicável.

## Revalidação E2.48 (head f8dca778b, delta contra 37424bb6)

Delta: junção com a develop (feeebb5e8: T12 dado real, O27, K-274), pacotes em 0.8.0 (4b9ddacfd), teste do O11 da base zero (f8dca778b). O código do B1a (series.ts, o11.ts, versão `criterio-2026-11-26-meses-parciais`) não mudou no delta; criterios.ts só ganhou `VERSAO_CRITERIO_T12_DADO_REAL`, de outra demanda.

- Recontagem (S3 e S7, O12, O7): `meses-parciais.metricas.test.ts`, `series.meses-parciais.test.ts`, `l3a.n0.qa.test.ts` e `criterios.te-lotes.test.ts` no head: passam (`--maxWorkers=1`, load1 abaixo de 9); números iguais aos do parecer anterior.
- Mutante do ramo da base zero do O11 (cópia em `mktemp -d`): `ultimo ? ultimo.definicao + ultimo.prontos : 0` trocado por `: 1` em `o11.ts`; o teste novo "sem linhas, base 0 e sem semanas de backlog pronto" falha (`Tests 1 failed | 7 passed`). Morreu.
- Pasta `packages/metricas/src/core` mais os arquivos acima: 359 passam, 3 falham: `core.cobertura.test.ts:103`, `core.test.ts:233` e `:244` (`marcacoesNoPeriodo` devolve [] para versões de teste datadas de março e maio de 2026, antes do marco zero 2026-11-19). Não vêm do B1a: `marcacoesNoPeriodo` e `MARCO_ZERO_CRITERIO` são idênticos na develop 5a8ff6b2f (md5 da função igual) e `core.test.ts` não foi tocado pelo lote.

## Revalidação E6.528 (head 7aa32c84b, depois do merge da develop 3edf930f6; delta contra f8dca778b)

Delta de `packages/metricas/src/core`: `criterios.ts` (versões da develop mais a de meses parciais, cada uma uma vez: 1 ocorrência de `criterio-2026-11-26-meses-parciais`), `criterios.marco-zero.test.ts` refeito (fixtures na S4, O13 com versão própria), `criterios.te-lotes.test.ts`, `espera.ts` e `histograma.ts` da develop. `series.ts` e `o11.ts` não mudaram. Só teste leve (load1 acima de 10; `--maxWorkers=1`, até 3 arquivos por chamada); `tsc --noEmit` do pacote `metricas` limpo.

- Testes do mês parcial, no head: `series.meses-parciais.test.ts`, `meses-parciais.metricas.test.ts`, `criterios.marco-zero.test.ts`: 3 arquivos, 133 passam.
- Testes fora do diff que leem `series`/`s3`: `series.janela-incompleta.test.ts`, `tendencia.test.ts`, `incidente.ac.test.ts`: 72 passam. `core.test.ts`, `core.cobertura.test.ts`, `criterios.te-lotes.test.ts`: 63 passam (os 3 testes de T2.6 do A2 anterior passam agora; o refeito do marco zero na develop os resolveu).
- Vermelho (mutante em cópia no scratchpad, `series.ts` de 37424bb6b^ com o `criterios.ts` novo): `series.meses-parciais.test.ts` + `meses-parciais.metricas.test.ts` dão `Tests 121 failed | 4 passed (125)`. Os testes do mês parcial seguem falhando sem o conserto.
- Caso do K-732 (mês parcial inicial some), reproduzido na base mock, S3 em 12 semanas, hoje 2026-10-09: com o conserto, `base 575 = total 575`, meses `2026-07=94, 2026-08=198, 2026-09=206, 2026-10=77`; com o mutante, `2026-07` some, meses somam 481 contra 575 (perde 94). É o mesmo mecanismo do 179 contra 113 da base real (o mês inicial parcial fora da soma); os números 179 e 113 são da base real e não se reproduzem na mock, que dá 575 e 481.

## Achados
- A1 (recomendado) packages/metricas/src/core/series.ts:115 · `mesesFechados` grava `parcial: false` sem teste que o prenda (mutante M12 sobreviveu); somar uma asserção em `series.meses-parciais.test.ts` quando o F1b passar a ler o campo.
