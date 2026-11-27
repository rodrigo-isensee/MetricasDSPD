---
tipo: review
contrato: 1
pedido: 117-preferencias-exibidas
branch: feature/117-b2-c4-marcacao
commit: e07f5a8ad3d3f9dfbd66c2bb77d29ff8543e5756
parecer: aprovado
revisor: tech-lead
data: 2026-11-26
---

# Review do B2 do 117: C4-fechada pela marcação de exibição (E2.9)

**Aprovado.** O B2 faz o que a seção 8 do desenho e a Decisão 5 da ADR 0040 pedem, sem nada a mais. `idsDoC4` monta a C4-fechada pelo lugar efetivo de cada cartão. Com a marcação padrão, o resultado é igual ao de hoje, byte a byte, em todo painel, cadência e condição (`cartoes.test.ts:259`). O teste de C4 mede a fechada padrão e a pior caso, e as duas bloqueiam no limite da C4-fechada (`orcamentoC4.test.ts:188-190`). O diff tem 21 linhas de código em `cartoes.ts` e 73 de teste, com um comportamento só, dentro do teto H1. Os achados são recomendados e não seguram o merge.

Intervalo lido: `306c095ad..e07f5a8ad` (B1 aprovado até o head), 3 arquivos, +94 −14. Desenho seção 8 e R1, ADR 0040 Decisão 5, review do desenho (A4, A17), Emenda C4 da ADR 0003 (`:191-222`).

## Decisão do autor: complementar em `painel` entra nas duas cadências
**Aceita.** No Operacional, as complementares estão em seções que não são a `diaria` (`por-que-demora`, `onde-acumula` e outras). Aplicar `naCadencia` a elas as tiraria da fechada diária. O autor as põe nas duas cadências, e isso está certo, por três motivos:
- a C4-aberta já faz o mesmo: abrir "Mais métricas" monta todas as complementares nas duas cadências (ADR 0003, Emenda C4). Com isso, a pior caso tem a mesma composição da aberta, como o R1 do desenho supõe;
- é o limite superior. Se o F5 montar a complementar movida numa cadência só, a página pede menos ids, nunca mais, e a medida segue cobrindo a marcação real;
- o dono decidiu "aparece no painel", sem falar em cadência (P-117-1). A medida não decide onde o cartão aparece: isso fica com o F5 e com a UX (A2).

O parâmetro `lugar` injetado evita o ciclo `cartoes.ts` ↔ `exibicao.ts` (`exibicao.ts` importa o catálogo). Sem o parâmetro, o resultado é o de hoje, e os chamadores atuais não mudam.

## Verificações
- vitest `packages/contratos` (`cartoes.test.ts`, `exibicao.test.ts`), `--maxWorkers=1`, com 6 GB em available: 2 arquivos, 39 testes verdes.
- vitest `packages/mock/src/orcamentoC4.test.ts`, `--maxWorkers=1`: 11 testes verdes. Maior pior caso: **262 ms** no Operacional semanal 12m, com 24 ids, fator 2,00 e load1 5,58. Leitura **inválida** como orçamento (fator > 1,2), como a do autor (259 ms, fator 1,29, load 8,5). Ela vale só para o limite de CI, que passa: 1800 ms com o fator e 900 ms sem ele. O número fica perto dos 280 ms da C4-aberta válida de 2026-10-16. A leitura válida (< 300 ms, fator ≤ 1,2) é da pré-entrega do QA do B2 (R1). Se ela passar de 300 ms, o lote volta ao arquiteto.
- `tsc --noEmit` em `contratos` e `mock`, e `eslint` nos 3 arquivos: sem erro.
- ci: pendente. A branch não foi enviada (brief: sem commit do parecer), então não há CI no head `e07f5a8ad`. O merge exige o CI verde nesse SHA ou no head que o suceder.
- Guardas: a única mudada é o filtro de `fechada` (`cartoes.ts:414-417`). Classe N (review do desenho, tabela de classes), sem catraca de mutante declarado.
- Emenda C4 (A17): o texto foi preparado em `docs/architecture/adr/0003-orcamento-de-performance.md` (linha de alteração no cabeçalho, parágrafo "Marcação de exibição" depois de "Fonte única dos ids" e uma linha em Leituras). Ele parte da Decisão 5 da ADR 0040 e acrescenta duas coisas: as duas cadências da complementar movida e o fato de a leitura da pior caso não acionar o critério de reversão da emenda (`0003:222` no head exclui leitura "com as complementares na fechada"). O PR de documentação entra antes do merge do B2.

## Achados
- A1 (recomendado) packages/contratos/src/cartoes.ts:416 · `lugar != null` é redundante: sem `lugar`, `noPainel` já devolve falso para complementar. Ao tirar a condição, o resultado fica igual (mutante equivalente). Simplificar para `c.grupo === 'complementar'`
- A2 (recomendado) packages/contratos/src/cartoes.ts:396 · as duas cadências da complementar movida são o limite superior da medida. Onde ela aparece no Operacional, se na diária, na semanal ou nas duas, fica para o brief do F5 e para a UX. Se o F5 montar numa só, ajustar a docstring
- A3 (recomendado) packages/contratos/src/cartoes.test.ts:278 · o teste da pior caso só roda na cadência `semanal`. Acrescentar a `diaria` do Operacional, para fixar a regra das duas cadências (hoje só o teste de tempo a exercita, sem afirmar a composição)
