---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-fonte-no-cabecalho
commit: b37614254bf1f80d917cf38f2aaedf3fe1c72566
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - K-436 no front, fonte do dado no cabeçalho do cartão (E2.560)

Head `b3761425` (1 commit sobre `2390e8a`, 5 arquivos: `CartaoMetrica.tsx` com 1 linha movida, `recolhidos.test.tsx`, `ui.test.tsx` e os specs `recolher-097-qa.spec.ts` e `sustentacao-no-operacional.spec.ts`). Obrigações: CA-18 (fonte visível também recolhido, em todos os estados, sem misturar BusinessMap e Acelerato), CA-19 (fonte uma vez só, fora do rodapé) e CA-20 (sem violação de acessibilidade), da decisão de UX `docs/ux/110-k436-fonte-recolhido.md` (worktree `k436-fonte-recolhido`). Sem PR: a suíte inteira fica para o CI do PR. Os testes do autor foram lidos depois do código, sem independência de plano.

## Execução (um módulo por vez, sem `pronto` nem suíte inteira)
- `vitest run src/components/ui/` (web): 7 arquivos, 148 testes, todos passam.
- `playwright test tests/recolher-097-qa.spec.ts --project=chromium`: 11 passam.
- `playwright test tests/sustentacao-no-operacional.spec.ts --project=chromium`: 40 passam. O SIS-CONS-04 do intensivo-sistemico não faz parte destes módulos (já falhava antes, cartão K-438).

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| CA-18: recolhido ou expandido, a fonte está em `selos-<código>`, primeiro item | `recolhidos.test.tsx` "K-436 (CA-18, CA-19): recolhido ou expandido..." | recolhido x aberto; ordem (primeiro filho) | ok (mutante derruba) |
| CA-18: recolhido em carregando, erro, vazio e sem-dado-real mostra a fonte e não a outra | `recolhidos.test.tsx` `it.each` de 4 estados | estados sem dado; fontes não se misturam | ok (mutante derruba os 4) |
| CA-18 no navegador, BusinessMap: O2 abre recolhido (cartão grande) com a fonte, sem clicar em Expandir | `recolher-097-qa.spec.ts` "K-436 O2 abre recolhido..." | recolhido de origem; primeiro selo | ok (mutante derruba) |
| CA-18 no navegador, Acelerato: S1 abre recolhido com "Fonte: Acelerato" e sem "Fonte: BusinessMap" | `recolher-097-qa.spec.ts` "K-436 S1 abre recolhido..." | BusinessMap e Acelerato não se misturam | ok (mutante derruba) |
| CA-18 após recolher: O4 recolhido por clique mantém a fonte no cabeçalho | `recolher-097-qa.spec.ts` RC-01 (linhas novas) | transição aberto para recolhido | ok (mutante derruba) |
| CA-19: fonte uma só vez, sem rodapé do cartão recolhido | `ui.test.tsx` "rodapé: Filtros aplicados..." (`getAllByText` com 1) e os testes acima (`footer` ausente) | duplicidade; rodapé | ok (mutante derruba) |
| CA-18 em todas as visões da Sustentação no Operacional (fonte esperada por cartão, no cabeçalho) | `sustentacao-no-operacional.spec.ts` laço por visão, `selos-<id>` | cada fonte no seu painel | ok, 40 passam |
| CA-20: sem violação crítica ou séria com a fonte no cabeçalho, 375 e 1280 px | spec temporário de axe (apagado), `rodarAxe`; mais RC-04/RC-07 e CA-19 da Sustentação já existentes | largura estreita (quebra de linha dos selos); recolhido e expandido | ok, 12 de 12 |
| Teclado | sem controle novo: o chip de fonte não é interativo; os testes existentes de foco do recolher (CA-28) seguem verdes | n/a | ok, sem regressão |

## Mutante (restaurado com `git show HEAD:<arquivo> > <arquivo>`)
Mutante M1 em `web/src/components/ui/CartaoMetrica.tsx`: o `ChipFonte` volta do cabeçalho (`selos-<código>`) ao `<footer>`, antes do `ChipGranularidade`.
- vitest `src/components/ui/`: `Tests  6 failed | 142 passed (148)`. Caem os 4 `it.each` de estado, "K-436 (CA-18, CA-19): recolhido ou expandido..." e `ui.test.tsx` "rodapé: Filtros aplicados e Não afetado por...".
- playwright `recolher-097-qa.spec.ts`: `3 failed`: "K-436 O2 abre recolhido...", "K-436 S1 abre recolhido..." e "RC-01 recolher e expandir..." (`expect(locator).toBeVisible() failed`).
- Restaurado: `git status` da worktree sem arquivo rastreado alterado; reexecução dos 148 testes foi feita antes do mutante, com o arquivo igual ao HEAD.

## Acessibilidade
Spec temporário (`e2e/tests/zz-tmp-k436-axe.spec.ts`, apagado ao fim; `git status` limpo de arquivo dele): visões `diaria`, `sustentacao` e `semanal` do Operacional, a 375 e a 1280 px, com cartões no estado de origem e com todos expandidos, esperando a fonte visível no primeiro cabeçalho e `rodarAxe` (WCAG 2.2 AA) sem `bloqueantes`: 12 passam, zero violação crítica ou séria. Leitor de tela real não conferido.

## Limites
Chromium apenas, tema claro nos axe novos (os temas claro e escuro seguem nos RC-04 e RC-07 existentes). Suíte inteira e demais navegadores: CI do PR. Teste instável: nenhum visto. Nenhum `skip` adicionado.
