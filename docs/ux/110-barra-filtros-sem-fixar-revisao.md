# Revisão de UX: barra de filtros sem fixação (E2.511)

Data: 2026-11-20. Branch revisada: `fix/110-barra-filtros-sem-fixar` do front, head `97b64be4`, worktree `/home/rodrigoisensee/MetricasDSPD-wt/front-048-03`. Referências: decisão do dono 048-03 = A (a barra rola com o conteúdo; fixos só cabeçalho e índice) e fatia F0 de `docs/ux/110-k074-k075-fatias.md`. Todas as constatações são `lido` (código, sem execução; nada foi medido).

## Veredito
O comportamento segue 048-03 = A e a F0. Ressalva de UX: a pessoa que rolou não tem caminho de volta garantido até os filtros nos painéis de fluxo e de sustentação (A1).

## Conformidade com a decisão e com a F0 (`lido`)
| Exigência | Evidência | Resultado |
|---|---|---|
| Barra sem `md:sticky` em qualquer largura | `BarraFiltros.tsx:259` `className="z-30 border-y border-borda bg-fundo py-2"`; o docblock (l.157) registra "rola com o conteúdo em todas as larguras (048-03)" | Atende |
| `--h-filtros` fora do `scroll-padding-top` | `tokens.css:116` `calc(var(--h-cabecalho) + var(--h-indice) + 1rem)`; busca por `h-filtros` em `web/src` sem ocorrência fora do teste que a proíbe (`indice.test.tsx:37`) | Atende |
| Cabeçalho segue fixo em md+ | `AppShell.tsx:102` `md:sticky md:top-0`; altura medida em `--h-cabecalho` (l.87) | Atende |
| Índice fixo só onde já era | `IndiceDeSecoes.tsx:42` só com `fixo`; usado com `fixo` apenas em `ApontamentoPage.tsx:168`; `OperacionalPage.tsx:81` e `VisaoSustentacao.tsx:70` sem `fixo` | Atende (D-1 = a) |
| Nada fixo abaixo de 768 px | `tokens.css:104-106` e `:114` (padding de 1 rem abaixo de 48 rem); `md:` em cabeçalho e índice | Atende |
| Barra do Apontamento também sem fixação | busca por `md:sticky`/`sticky top` não acha `BarraFiltrosApontamento.tsx` | Atende |
| Âncora não fica sob o que é fixo (WCAG 2.4.11) | `scroll-padding-top` soma cabeçalho e índice (este só publica altura quando fixo); sem sobra de `--h-filtros` | Atende (`lido`; medir com QA) |

## A pessoa ainda acha os filtros ao rolar?
- Cabeçalho (fixo em md+): traz a navegação global e o título, mas nenhum atalho para os filtros. Abaixo de 768 px nem ele é fixo.
- Índice "Ir para": nos painéis (Operacional, Sustentação) não é fixo e rola junto; a lista de seções não tem item "Filtros" e a barra não tem `id` para âncora (`BarraFiltros.tsx:257-261`). No Apontamento o índice é fixo, mas também não leva aos filtros.
- Consequência: fora do topo da página, voltar aos filtros exige rolar de volta (ou Home). Nos painéis, o único apoio é o próprio conteúdo. É o custo conhecido de 048-03 = A + D-1 = a; não é regressão do porte. No celular, o botão "Filtros (n)" sai de vista junto com a barra, e o estado dos filtros deixa de ficar visível ao rolar (chips também rolam).
- Mitigação já existente: filtros ativos aparecem como chips e "Resultado consolidado de N equipes" no topo; nada disso fica visível depois de rolar.

## Achados
- A1 (recomendado) web/src/features/operacional/IndiceDeSecoes.tsx:45 · Sem fixação, nada leva de volta aos filtros: o índice dos painéis rola junto e não tem "Filtros". Proposta para a F11/F8: item "Filtros" no índice, apontando a um `id` na barra (`BarraFiltros.tsx:257`), foco ao destino e anúncio.
- A2 (recomendado) web/src/features/operacional/IndiceDeSecoes.tsx:34 · O comentário K-416 acumulou três blocos em uma frase longa e mistura "só com `fixo`" com a regra geral. Reescreva em duas linhas (o que é fixo, por que o índice nos painéis não é) para a F8/F9 não reintroduzirem `--h-filtros`.

Nenhum achado bloqueante: a entrega cumpre a decisão do dono e a F0.

## O que não muda
Cálculo, contratos, regra de 20 itens, fontes separadas, ausência de ranking e comparação entre equipes.
