---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-expandir-10-linhas
commit: 1a731420f807a250f2aa32e840c8f5e8f6524e62
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: Expandir de 10 linhas e cartões grandes recolhidos (E2.295; delta E2.312)

Intervalo `f33cf29d..3588cdd5` na `feature/110-expandir-10-linhas` do repositório do front (1 commit, `3588cdd feat(web): 10 linhas com Expandir, cartão inteiro com Expandir e Recolher e gráficos grandes abertos recolhidos (pedido do dono, P-110-41)`). Lido só com `git diff` e `git log`. Comparado com a especificação `docs/ux/110-expandir-10-linhas.md` (CA-1 a CA-17) e com a DECISÃO DO DONO P-110-41 (19/11 09:15): o Expandir/Recolher do cartão fica e os gráficos grandes sempre abrem recolhidos.

Ferramentas, citadas sem refazer (histórico do pedido, E2.285 e E2.289): suíte do web com 1951 testes rc 0, `tsc`, `eslint` e `prettier` rc 0. Não há PR aberto, então não há CI do head para citar; a suíte completa fica para o CI do PR. Nada rodado aqui (sem `pnpm`, por ordem do brief).

## O que conferi

- **ExpandirLinhas.** `useCorteDeLinhas` guarda o estado por região, sem memória no navegador. `cortavel = total > limite`: com exatamente 10 linhas não há botão, com 11 diz "mais 1 item" (CA-4). O botão é o mesmo elemento nos dois estados (foco mantido, CA-9) e tem `aria-expanded`, `aria-controls` e um nome que contém o texto visível e o título (CA-8). Ao recolher, `scrollIntoView` com `block: 'nearest'` e `behavior: 'auto'`. Classe `alvo` do `Botao`, sem animação (CA-16).
- **TabelaDados com limite.** Sem `limite`, desenha todas as linhas (séries e matrizes, CA-14). Com `limite`, desenha só as 10 primeiras na ordem recebida, por `slice` e não por esconder (CA-5). O estado vive no componente, então sobrevive a uma troca de filtro e some sem erro quando a lista cai para 10 ou menos (CA-12).
- **ContextoPainel.anunciar.** Fora de painel não faz nada. Dentro do painel, "Atualizando painel" tem prioridade e o aviso é limpo quando começa uma atualização, de modo que "Painel atualizado" não se perde (CA-10). Não cria região viva nova.
- **Recolhidos, cartões grandes.** `cartaoGrande` (corpo desktop de 1000 px ou mais em `ALTURAS_ESQUELETO`) pega O2, T7, T9, E2, E3 e S1, que é exatamente a lista do CA-7 e da P-110-41. Esses cartões abrem recolhidos a cada carga, ignoram a memória `metricas-dspd:recolhidos:v1` e não gravam nela. O "Restaurar" conta só o conjunto da memória, então não os conta. O botão do cartão inteiro fica, com nome diferente do botão das linhas (CA-6).
- **Os 7 pontos de corte.** O2 (`.slice(0, 10)` removido, com a lista completa por trás do Expandir, CA-15), Bloqueados, T5, T7, Motivos, Falhas recentes e Mudanças de critério. Nenhum é série temporal nem matriz.
- **Helpers de teste.** `renderizarApp` expande os cartões grandes por meio de um `MutationObserver`, que é desconectado no `afterEach`. Quem testa o recolhimento usa `grandesRecolhidos: true`.
- **Regras invioláveis.** O corte é só de exibição: nenhuma base, percentil, total ou mínimo de 20 muda. Nada mistura fontes e não há dado de pessoa no diff.

## Delta da volta E2.305 (E2.312)

Lido só `forge-check parecer delta docs/reviews/110-expandir.md`: intervalo `3588cdd5..40a8fd70`, 5 arquivos no domínio (`ExpandirLinhas.tsx`, `TabelaDados.tsx`, `expandir.test.tsx`, `diaria.test.tsx`, `test/helpers.tsx`). Sem `pnpm` aqui; a suíte completa fica para o CI do PR.

- **A1 resolvido.** `TabelaDados` passa `codigo` e `legenda` ao `RodapeExpandir`, e o título cai na legenda fora de cartão. `FalhasRecentes` e `MudancasCriterio` já passam `FALHAS-<dominio>` e `CRITERIOS-<dominio>`: testids distintos e nome acessível sem "regiao". O teste que fixava o defeito virou `expandir-X-a`/`-b`, e o teste "fora de cartão" afirma o nome com código e legenda e a ausência de `expandir-regiao`. A contagem ganhou o sufixo da região (`contagem-<codigo>-<regiao>`), coberto no CA-17.
- **A2 resolvido.** `cortada = limite !== undefined && corte.cortavel` decide ao mesmo tempo o `aria-describedby` e o rodapé; o teste da CA-14 afirma a tabela sem `aria-describedby` e sem o texto "Mostrando".
- **A3 resolvido.** O observador abre cada cartão grande uma vez só (`Set` por código); quem recolhe à mão não vê o cartão reabrir.
- **Extras da volta (A2 da UX e QA), conferidos.** A rolagem ao recolher saiu do manipulador para um `useEffect` em `expandido`, guardado por `recolheu`, e roda com a tabela já em 10 linhas (teste novo mede as linhas no momento da chamada e restaura o protótipo no `finally`). CA-10 ganhou teste do "Painel atualizado" depois do aviso do Expandir; CA-15 ganhou teste da lista do O2 com 14 itens.
- **Teto H1 (A4), decisão.** `git diff -w --numstat f33cf29..40a8fd7`, fora testes e docs: cerca de 245 linhas adicionadas e 20 removidas, com dois comportamentos (Expandir de 10 linhas; cartões grandes recolhidos). Os dois ficam verdes sozinhos, então `teto: excedido` não se justifica para o par. **Decisão: dois PRs por comportamento.** (1) Cartões grandes recolhidos: `Recolhidos.tsx`, `alturasEsqueleto.ts`, a abertura no `test/helpers.tsx` e `recolhidos.test.tsx` (cerca de 45 linhas). (2) Expandir de 10 linhas: o resto (cerca de 215 linhas), com `teto: excedido, ~215 linhas, rodapé, corte da tabela e anúncio são um comportamento só; os testes de CA-5, CA-8, CA-9 e CA-17 exercem a TabelaDados com o rodapé, e separá-los deixa essa parte vermelha`. A separação não muda código: cada PR se revalida só pelo delta (diff igual ao aprovado aqui).

## Delta da volta E2.388 (E2.393)

Lido `forge-check parecer delta docs/reviews/110-expandir.md` (intervalo `40a8fd70..1a731420`; o merge `1c857660` da develop do front conta inteiro, aviso da ferramenta) e revisado só o último commit, `git diff 1c857660..1a731420` (`1a73142 fix(110): Expandir com 5 linhas, Leia junto no e2e e helpers coberto`). Sem `pnpm` aqui; a suíte completa fica para o CI do PR.

- **LIMITE_LINHAS = 5 num ponto único** (DECISÃO DO DONO 19/11 19:55). Só `ExpandirLinhas.tsx:8` muda o valor; os 7 usos de produção (`CartaoO2`, `CartaoT5`, `CartaoT7`, `CartaoMotivos`, `CartaoBloqueados`, `FalhasRecentes`, `MudancasCriterio`) já passam `limite={LIMITE_LINHAS}`, sem literal 10 restante no código. Os comentários de contrato em `ExpandirLinhas.tsx` e `TabelaDados.tsx` dizem 5.
- **Textos derivados.** `expandir.test.tsx` deriva toda contagem, nome acessível e anúncio de `L = LIMITE_LINHAS` (`mais ${24 - L} itens`, `Mostrando ${L} de 24`, `os ${L} primeiros`), e a borda da CA-4 virou `L` e `L + 1`. O `diaria.test.tsx` (CA-15) fixa 5 por literal (6 linhas com cabeçalho, sem `Titulo M6`): coerente com a decisão e trava contra mudança silenciosa do limite.
- **S5 e S6 expandem antes de contar.** S5 afirma primeiro o recolhido (`LIMITE_LINHAS + 1` linhas), clica `expandir-S5-detalhe` e conta 8; S6 clica `expandir-S6-detalhe` antes de contar 7. Correto: com 7 motivos as duas tabelas passam do limite.
- **COMP-13 expande o cartão antes de contar o Leia junto.** Conferido com a spec: recolhido, o cartão esconde critérios e rodapé (`docs/ux/110-expandir-10-linhas.md:17`) e os cartões grandes abrem recolhidos (CA-7); o Leia junto no corpo recolhido segue a spec. O clique é condicional (`count() > 0` e `aria-expanded` falso): cartão pequeno ou já aberto não muda.
- **helpers.test.tsx.** Cobre o padrão (grande abre ao montar), `grandesRecolhidos: true` e o A3 (grande recolhido à mão não reabre; pequeno recolhido não abre): fecha a cobertura do observador de `test/helpers.tsx`.

## Achados

- A1 (bloqueante) web/src/components/ui/TabelaDados.tsx:110 · O `codigo` não chega ao `RodapeExpandir`. Fora de cartão (Falhas, Critérios), o testid `expandir-regiao` se repete e o nome acessível termina em ": regiao" (CA-8, CA-17). Resolvido em 40a8fd70.
- A2 (bloqueante) web/src/components/ui/TabelaDados.tsx:50 · Sem `limite`, o corte usa o padrão de 10: uma tabela de série ou matriz com mais de 10 linhas ganha `aria-describedby` para um `idTexto` que nunca é desenhado. Resolvido em 40a8fd70.
- A3 (recomendado) web/src/test/helpers.tsx:35 · O observador reabre os cartões grandes a cada mutação: um teste com `renderizarApp` sem `grandesRecolhidos` que recolha O2 à mão vê o cartão reabrir. Resolvido em 40a8fd70.
- A4 (recomendado) web/src/components/ui/ExpandirLinhas.tsx:1 · Cerca de 265 linhas de código (adições e remoções, fora testes e docs) e dois comportamentos, acima do teto H1. Decidido no delta: dois PRs por comportamento; o do Expandir leva `teto: excedido` com o motivo acima.
- A5 (recomendado) docs/ux/110-expandir-10-linhas.md:28 · Sobrou "mostra as **10 primeiras**" na regra de corte, ao lado de "mais de 5 linhas" e "Mostrando 5 de 24": trocar por 5. O código e a CA-1 já dizem 5; é só texto da spec.
