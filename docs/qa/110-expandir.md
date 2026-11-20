---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-expandir-10-linhas
commit: 1a731420
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# Parecer de QA - Expandir 10 linhas e cartão grande recolhido (E2.296, delta E2.313)

Head `40a8fd7` (volta E2.305 sobre `3588cdd5`, 20 arquivos na 1ª entrega). Especificação: `docs/ux/110-expandir-10-linhas.md` (CA-1 a CA-17). Sem PR: a suíte inteira fica para o CI do PR. O plano antecipado não existia para este pedido; os testes do autor foram lidos depois do código (sem independência do plano).

A especificação já traz CA-6 e CA-7 conforme a decisão P-110-41 (o Recolher do cartão inteiro fica; os cartões grandes, corpo >= 1000 px em `ALTURAS_ESQUELETO`: O2, T7, T9, E2, E3, S1, abrem recolhidos e não gravam na memória). Os testes de `recolhidos.test.tsx` seguem esse texto.

## Critério -> teste -> resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| CA-1, CA-5 | `expandir.test.tsx` "CA-1 e CA-5" (24 linhas: 10 no corpo, "Card 11" ausente, botão "mais 14 itens", "Mostrando 10 de 24 cards") | logo acima do limite | ok (mutante M1 derruba) |
| CA-2, CA-3 | "CA-2 e CA-3" (24 e volta a 10, `aria-expanded`) | máximo | ok (M1 e M2 derrubam) |
| CA-4 | "CA-4" (10 sem botão nem contagem; 11 diz "mais 1 item") | exatamente no limite e 1 acima | ok |
| CA-6 | `recolhidos.test.tsx` "CA-6" (grande abre recolhido, botão "Expandir cartão: <título>") e "nomes distintos" | nome do cartão x nome das linhas | ok |
| CA-7 | `recolhidos.test.tsx` "CA-7", "expande e recolhe nesta visita sem gravar" e "cartão pequeno continua aberto" | memória do navegador | ok (M3 derruba) |
| CA-8 | "CA-8" (nomes acessíveis dos dois estados) e, no delta, "fora de cartão: o nome acessível leva o código e a legenda, não regiao" | nome contém o visível e o título; fora de cartão | ok em cartão e fora dele ("Expandir (mais 2 itens): F-1 Falhas"); M4 derruba |
| CA-9 | "CA-9" (Enter, Espaço, clique; mesmo elemento) e, no delta, "ao recolher, rola o botão para a vista depois da renderização" (a tabela já tem 10 linhas na chamada) | teclado; ordem da rolagem | ok |
| CA-10 | "CA-10" (região viva dentro de painel; fora de painel sem erro) e, no delta, anúncio "Painel atualizado" depois de uma atualização | fora de painel; anúncio velho | ok |
| CA-11 | "CA-11" (erro e vazio sem botão) | estados sem dado | ok; carregando e sem dado real não testados |
| CA-12 | "CA-12" (24 -> 15 mantém expandido; -> 8 some) | passa de >10 a <=10 | ok |
| CA-13 | nenhum teste novo; `CartaoDistribuicao` e Apontamento não mudam no diff | n/a | ok por leitura do diff (nada tocado) |
| CA-14 | "CA-14" (tabela sem `limite` mostra 30 linhas, sem botão, sem `aria-describedby` nem "Mostrando") | série e matriz | ok |
| CA-15 | só a mudança em `CartaoO2.tsx` (remove `.slice(0, 10)`, passa `limite`); nenhum teste de O2 com mais de 10 itens | maior que 10 no O2 | sem teste de aceite (A2) |
| CA-16 | "CA-16 e CA-17" (classe `alvo`, sem `transition`/`animate`) | alvo e animação | ok; contraste e foco visível não medidos |
| CA-17 | mesmo teste (`expandir-X-a`, `expandir-X-b`, `contagem-X-a`, `contagem-X-b`) | testid por região | ok no delta (A1 resolvido); M4 derruba |
| Acessibilidade (WCAG 2.2 AA, `@axe`) | não rodada | n/a | não medida (A3) |
| P-110-41: cartão grande abre recolhido e não grava | `recolhidos.test.tsx` (4 testes novos) | memória do navegador | ok |

## Execução (saídas com rc)
1ª rodada (head `3588cdd5`):
- `expandir.test.tsx` rc=0, `Tests 11 passed (11)`; `recolhidos.test.tsx` rc=0, `Tests 42 passed (42)`.
- Suíte do web, 1ª tentativa (`TZ=UTC vitest run`, máquina com load ~18 em 16 núcleos): rc=124 pelo prazo de 580 s, com 11 testes com timeout de 5 s (`diaria.test.tsx` 3, `ramos.test.tsx` 7, `resumo.test.tsx` 1), reexecutados um a um: rc=0 nos três. Foi carga da máquina, não defeito.
- Suíte do web, 2ª tentativa (`--maxWorkers=6 --testTimeout=30000`): rc=0, `Test Files 121 passed (121)`, `Tests 1951 passed (1951)`.
- Vermelho antes do verde: os testes novos usam `TabelaDados limite`, `RodapeExpandir` e `cartaoGrande`, que não existem no pai `f33cf29`; `expandir.test.tsx` não carrega na base. Prova por mutante abaixo.

Revalidação (head `40a8fd7`, E2.313), um arquivo por vez:
- `pnpm exec vitest run src/components/ui/expandir.test.tsx` -> rc=0, `Test Files 1 passed (1)`, `Tests 14 passed (14)`.
- `pnpm exec vitest run src/features/operacional/diaria.test.tsx` -> rc=0, `Test Files 1 passed (1)`, `Tests 12 passed (12)`.
- Suíte inteira do web no head `40a8fd7`: não rodada aqui; fica para o CI do PR.

## Mutação no diff (cópia em `$TMPDIR`, sem tocar a worktree)
| Mutante | Arquivo | Resultado |
|---|---|---|
| M1 mostra 11 linhas: `quantas: ... ? limite + 1 : total` | `ExpandirLinhas.tsx:18` | morto: rc=1, 3 testes caem ("CA-1 e CA-5", "CA-2 e CA-3", "a tabela cortada aponta...") |
| M2 sem `aria-expanded` no botão | `ExpandirLinhas.tsx:87` | morto: rc=1, 2 testes caem ("CA-2 e CA-3", "CA-12") |
| M3 cartão grande abre pela memória do navegador (`if (false && cartaoGrande(codigo))`) | `Recolhidos.tsx:148` | morto: rc=1, 3 testes caem ("CA-6", "CA-7", "o cartão grande expande e recolhe...") |
| M4 (head `40a8fd7`) volta o nome e o testid para `regiao`: remove `legenda={legenda}` e `codigo` da chamada do `RodapeExpandir` em `TabelaDados.tsx` | `TabelaDados.tsx:118` | morto: rc=1, `Tests 2 failed \| 12 passed (14)`; caem "CA-16 e CA-17" e "fora de cartão: o nome acessível leva o código e a legenda, não regiao" |

## Revalidação de A1 (E2.313)
`TabelaDados` agora passa `codigo` e `legenda` ao `RodapeExpandir`; `FalhasRecentes` (`FALHAS-<dominio>`) e `MudancasCriterio` (`CRITERIOS-<dominio>`) já enviam `codigo`, então o nome sai "Expandir (mais N itens): <codigo> <legenda>" e o testid `expandir-<codigo>`, único por tabela. O teste que fixava o comportamento errado foi corrigido (`expandir-X-a`). Outros itens do delta: `aria-describedby` só quando há corte; rolagem do recolhimento num `useEffect`, depois do render; anúncio "Painel atualizado" não fica preso ao aviso do Expandir. A1 resolvido, provado pelo M4.

## Achados
- A2 (recomendado) web/src/features/operacional/components/CartaoO2.tsx:187 · CA-15 sem teste: nenhum teste de O2 com mais de 10 itens confere "Mostrando 10 de N cards" e o Expandir. Inclua teste de aceite do O2.
- A3 (recomendado) web/src/components/ui/expandir.test.tsx:1 · axe (WCAG 2.2 AA) do botão e da tabela cortada não rodou; cubra no E2E da stack antes do release.
- A4 (recomendado) web/src/features/apontamento/components/CartaoDistribuicao.tsx:1 · migração do corte do Apontamento ao componente comum (CA-17) não está no diff; decida se é outra entrega e registre.

## Veredito
Aprovado no head `40a8fd7`: A1 (bloqueante) resolvido e provado por mutante; sem bug aberto. Restam A2 a A4, recomendados. A suíte inteira roda no CI do PR.

## Delta do QA do Expandir com 5 linhas (E2.394, head 1a731420)
O LIMITE_LINHAS passou de 10 a 5 (ExpandirLinhas.tsx:8); o CA-15 no O2 ganhou teste em diaria.test.tsx (resolve o A2). Um arquivo por vez, TZ=UTC pnpm exec vitest run <arquivo>:
- expandir.test.tsx rc=0, Tests 15 passed (15)
- sustentacao.test.tsx rc=0, Tests 25 passed (25)
- diaria.test.tsx rc=0, Tests 12 passed (12)
- helpers.test.tsx rc=0, Tests 3 passed (3)

Mutação temporária, restaurada com git show HEAD:<arquivo> > <arquivo>; o git status depois só mostra docs/reviews/110-expandir.md (não é meu):

| Mutante | Arquivo | Resultado |
|---|---|---|
| M5 LIMITE_LINHAS = 10 | ExpandirLinhas.tsx:8 | morto: sustentacao.test.tsx 2 caem (S5, S6), diaria.test.tsx 1 cai (CA-15); expandir.test.tsx e helpers.test.tsx passam (derivam da constante) |
| M6 cartão grande nasce aberto (recolhido: false) | Recolhidos.tsx:150 | morto: helpers.test.tsx 2 caem ("com grandesRecolhidos o cartão grande fica recolhido", "não reabre o cartão grande...") |

A suíte inteira do web fica para o CI do PR. A2 resolvido; A3 e A4 seguem recomendados.

Veredito do delta: aprovado no head 1a731420.
