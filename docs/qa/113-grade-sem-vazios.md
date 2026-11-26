---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-grade-sem-vazios
commit: fe0645958e182a2d59acda10dab0eaac2af9b06f
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA - grade sem espaços em branco (K-625, E18.104)

Diff `9680140..3a08894`: `CartaoLargo.tsx` (novo), `CartaoMetrica.tsx`, `RegiaoRolavel.tsx`, `TabelaDados.tsx`, dois testes vitest e `e2e/tests/grade-sem-vazios-k625.spec.ts`. Sem PR: a suíte inteira fica para o CI; não afirmo CI verde.

## Execução (chromium, 1 worker; vitest 2 workers)

- `vitest run src/components/ui/grade-sem-vazios.test.tsx src/features/apontamento --maxWorkers=2`: 24 arquivos, 303 testes, todos passam.
- `playwright test grade-sem-vazios-k625 responsivo a11y --project=chromium --workers=1`: 51 passam, 0 falham (375 e 1280 px).
- Mutantes numa cópia `git archive` do head, com os 7 testes novos (ui e apontamento), base verde 7/7:

| Mutante | Resultado |
| --- | --- |
| `>` vira `>=` no corte de 10 linhas (`TabelaDados.tsx`) | morreu |
| remove `gridColumn: '1 / -1'` (`CartaoMetrica.tsx`) | morreu (2 testes) |
| remove " e para baixo" do rótulo (`RegiaoRolavel.tsx`) | morreu (2 testes) |
| remove `sticky top-0` do cabeçalho (`TabelaDados.tsx`) | morreu |

- Vermelho antes do verde: não rodei o teste contra a base; os mutantes 2 e 3 (sem a implementação) fazem os testes novos caírem, o que prova que eles dependem do código novo.

## Critério -> teste -> resultado

| Obrigação | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Tabela longa rola por dentro, cabeçalho fixo | `grade-sem-vazios.test.tsx` (ui) | 10 linhas (sem rolagem) x 11 (rola) | ok |
| Teclado e leitor de tela: região focável, nome "e para baixo" | ui + e2e (`tabindex=0`, `getByRole('region')`) | tabela longa | ok por atributo; seta real não exercitada |
| Nenhuma linha some | ui (cabeçalho + 11 linhas) e apontamento (12 rows) | 11 linhas | ok |
| Tabela curta igual a antes | ui e e2e (`data-largo` ausente, largura < 60%) | 3 linhas | ok |
| Sem buraco sob cartão curto ao lado de alto, 375 e 1280 | e2e `RESP K-625` (subgrupo abaixo do tipo, largura toda, sem rolagem da página) | 375 e 1280 | parcial: ver A1 |
| Cinco painéis | só o Apontamento tem teste de grade | Operacional, Tático, Estratégico, Sustentação | não coberto (A2) |
| a11y e RESP já existentes | `a11y.spec`, `responsivo.spec` | n/a | ok |

A revisão de UX (`docs/ux/113-grade-sem-vazios-revisao.md`) traz ainda o efeito após a pintura, a altura de 20 rem e a sombra vertical; li, não reproduzi.

## Revalidação (delta 3a08894..4fb4a89, E18.128)

Sem PR: não afirmo CI verde (sem linha `ci:`); a suíte inteira fica para o CI do PR. Rodei só os afetados, chromium, 1 worker; vitest 2 workers.

- `vitest run src/components/ui src/features/apontamento --maxWorkers=2`: exit 0, todos passam (inclui `grade-par-largo.test.tsx`, 3 testes).
- `playwright test grade-sem-vazios-k625 --project=chromium --workers=1`: 6 passam (375 e 1280 px).
- Vermelho antes do verde: o spec novo (4fb4a89) contra o código antigo (`git archive 3a08894`, pasta própria): 1280 px cai em 2 de 3 (`tipo.dir - tipo.esq` recebido 608, esperado >= 1230; e o teste "mais de 1/3 em branco"); 375 passa de propósito (coluna única, sem vaga). Contra o código novo, 6/6.
- Mutantes numa cópia `git archive` do head: (1) `useGradeSemVazios(grade)` comentado em `Secao.tsx`: morreu (2 e2e a 1280 px); (2) `useMarcarCartaoLargo(visiveis.length)` no lugar do total em `TabelaDados.tsx`: morreu (`grade-par-largo`, Expandir).
- Expandir e troca de modo: Expandir coberto por vitest (limite 5, 24 linhas: `gridColumn` 1 / -1 antes e depois). Troca de modo, spec descartável na cópia (não commitado): larguras dos quatro cartões do Apontamento iguais antes, em modo tabela e na volta: 375 px [343 x4], 1280 px [1232 x4]; não reflui.

| Obrigação | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| A1: nenhum cartão com mais de 1/3 da largura da linha em branco ao lado, AP-TIPO/AP-SUBGRUPO e as duas de Capacidade, 375 e 1280 | e2e `nenhum cartão fica com mais de 1/3...` | 11 linhas, 375 e 1280 px | ok |
| Tipo ocupa a largura toda junto do subgrupo | e2e `tabela longa: cartão em largura toda...` | 1280 px | ok |
| Par do cartão largo promovido e desfeito | vitest `grade-par-largo` | par x não-par, volta à meia coluna | ok |
| Largura pelo total (Expandir não refluir) | vitest `grade-par-largo` | limite 5 de 24 | ok |
| Duas tabelas longas, uma encolhe | vitest `grade-par-largo` | 12/12, 3/12, 3/3 | ok |
| Tabela curta igual a antes | e2e `tabela curta...` | 3 linhas | ok |

## Revalidação (delta 4fb4a89..fe06459, E18.265)

Sem PR: não afirmo CI verde (sem linha `ci:`); a suíte inteira fica para o CI do PR. Head fe06459 (volta 2: cartão sozinho na linha ocupa a linha toda; meia coluna pela largura real; modo gráfico não alarga). Chromium, 1 worker (E2E_PORTA=4395); vitest 2 workers.

- Teste novo meu, `e2e/tests/grade-sem-vazios-paineis.spec.ts` (fecha o A2): Operacional diário, semanal e Sustentação, Tático, Estratégico e Apontamento; a 1280 px nenhum cartão com mais de 1/3 da linha em branco ao lado (e ao menos 1 cartão medido por rota); a 375 px, sem rolagem horizontal da página. Sem commit (a pedido).
- `playwright test grade-sem-vazios --project=chromium --workers=1`: 20 passam (os 8 do `k625`, com Apontamento e Operacional diário e semanal, mais os 12 novos). Cartão sozinho na linha: grade com um cartão só (O4 em Fluxo) e linha ímpar no Operacional; tabela longa com rolagem interna e cabeçalho fixo: spec do Apontamento (11 linhas) e vitest `grade-sem-vazios`.
- `playwright test a11y responsivo --project=chromium --workers=1`: 83 passam, 0 falham; axe sem bloqueante (2 temas, todas as rotas) e alvos de toque.
- `vitest run` (grade-par-largo, grade-sem-vazios, grafico-cartao-meia-coluna, apontamento, k605-l4-qa), 2 workers: 27 arquivos, 328 testes, todos passam. Modo gráfico sem alargar: `grafico-cartao-meia-coluna.test.tsx` (meia coluna em modo gráfico; só a tabela longa visível alarga).
- Mutante numa cópia `git archive` do head, pasta própria (`mktemp -d`): remover a última chamada `sozinho()` de `useGradeSemVazios.ts` (a meia coluna da última linha ímpar deixa de subir): morreu, 5 testes de `grade-par-largo` caem. Vermelho do delta: não rodei contra a base nesta volta; o mutante prova que os testes dependem do código novo.
- Limite: no spec novo o Apontamento roda sem mock (API fora do ar na esteira local, cai no estado de erro); a medida do Apontamento com dados é a do `grade-sem-vazios-k625`, com mock.

| Obrigação | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Nenhum cartão com mais de 1/3 em branco ao lado, 1280 px, todos os painéis | e2e `grade-sem-vazios-paineis` e `k625` | linha ímpar, cartão sozinho, 6 rotas | ok |
| Cartão sozinho na linha ocupa a linha toda | e2e Operacional + vitest `grade-par-largo` | 1 cartão na seção | ok |
| Tabela longa rola por dentro, cabeçalho fixo | vitest `grade-sem-vazios` + e2e `k625` | 10 x 11 linhas | ok |
| Modo gráfico sem alargar | vitest `grafico-cartao-meia-coluna` | modo gráfico x tabela | ok |
| 375 px sem rolagem horizontal | e2e `paineis` + `k625` | 375 px, 6 rotas | ok |
| axe sem bloqueante | `a11y.spec`, `responsivo.spec` | 2 temas | ok |

## Achados

- A2 (recomendado) e2e/tests/grade-sem-vazios-paineis.spec.ts:1 · o spec novo cobre os painéis, mas está sem commit (a pedido); precisa ser commitado pelo assistente, senão a prova por painel não chega ao CI.
