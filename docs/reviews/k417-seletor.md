---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/k417-seletor-apontamento
commit: b4319426ee2c11b1a7c8e3099420183512b20042
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: K-417 do front, seletor da barra de filtros do Apontamento (E2.204)

Intervalo `e1e31d0a..b4319426` do repositório do front (1 commit, `b431942` `test(e2e): seletor barra-filtros-apontamento no índice do Apontamento (K-417)`, 1 linha de `e2e/tests/apontamento-qa.spec.ts`). Lido com `git show b4319426`.

Ferramentas citadas, sem refazer: o QA rodou o caso no chromium (`--reporter=dot`, rc 0) e mediu a barra do Apontamento rolando para fora da tela (`bottom` negativo) depois do salto pelo índice. O rc 1 do reporter html depois de caso verde é o cartão K-428, fora deste parecer. O front não tem CI com jobs: não há CI de head para citar (mesma pendência do `110-front-raiz.md`).

## Decisão pedida: o termo fica ou sai?

**Fica, corrigido.** O seletor antigo (`[data-testid="barra-filtros"]`) apontava a barra global (`web/src/features/filtros/BarraFiltros.tsx:227`), que a rota do Apontamento não monta (`web/src/app/router.tsx:31` carrega `ApontamentoPage` sozinha, sem `PainelPagina`): o `querySelector` dava `null` e o `?? 0` o calava. O novo aponta a barra que a página de fato renderiza (`BarraFiltrosApontamento.tsx:66`).

Hoje o termo não decide o `Math.max`: a barra do Apontamento não é `sticky` e, nessa rota, `--h-filtros` fica no valor inicial `0rem` (`web/src/styles/tokens.css:42`), coerente com a medida do QA. Mesmo assim ele mede o que o comentário do teste diz medir ("cabeçalho, filtros e índice"): se a barra passar a ser fixa, o termo passa a decidir e o teste pega a sobreposição sem edição. Tirá-lo deixaria o teste cego a essa mudança; trocá-lo por outro seletor não ganha nada.

**O K-417 fecha assim.** O diff faz o que o cartão pede, nem mais nem menos; o recomendado abaixo não bloqueia o fechamento.

## O que conferi

- **Seletor.** `barra-filtros-apontamento` existe uma vez em `web/src` (`BarraFiltrosApontamento.tsx:66`) e é renderizado pela `ApontamentoPage.tsx:137` no estado não vazio, o mesmo em que o índice aparece (`:150`). Correto.
- **Outros usos de `barra-filtros`.** `intensivo-filtros.spec.ts:168` e `responsivo.spec.ts:37,75` rodam nos painéis, onde a barra global existe; fora do alcance do K-417.
- **Regras invioláveis.** Teste só: nada de cálculo, pessoa, credencial nem mistura BM x AC. Tamanho: 1 linha de teste, um comportamento.

## Achados

- A1 (recomendado) e2e/tests/apontamento-qa.spec.ts:820 · o `?? 0` de `base` cala seletor ausente, a causa do K-417 (o seletor errado passou verde desde o K-416). Faça seletor ausente falhar (`throw` com o nome do seletor quando `querySelector` dá `null`), para o próximo nome trocado aparecer no teste.
