---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k495-painelpage-espera
commit: a935d4fb9dd9e94a06f1d6065536db09b8e12c9b
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: K-495 do front, espera por estado no PainelPage.ir (E2.67)

Intervalo `7cbff856..2c02490` do repositório do front (1 commit, `2c02490` `fix(e2e): PainelPage.ir espera o painel pronto por estado com teto nomeado (K-495)`, 1 arquivo, `e2e/pages/PainelPage.ts`, +15 −3). Lido com `git diff`. O `Revisar-sha` do brief (`da6fc4b1`) é do repositório do Jarvis e não existe no front; o `commit` acima é o head revisado da branch do front.

Ferramentas: sem PR para a branch e o front sem CI com jobs, então não há CI de head para citar; pronto e e2e não rodados (restrição do brief). Vale o PQ do autor: `b3-sust-ei-vg` 20 verdes e complementares 32 verdes. Tamanho: cerca de 12 linhas de código de teste, um comportamento; dentro do teto H1.

## O que conferi

- **Nenhum spec mais frouxo.** As duas asserções do `ir()` (`e2e/pages/PainelPage.ts:49-57`) são as mesmas de antes (h1 visível, `aguardando-coleta` com contagem 0); só ganharam teto explícito e mensagem. Nenhum seletor, condição ou asserção de spec mudou; o diff não toca `e2e/tests/`. Um teto maior numa espera por estado não aceita estado diferente, só espera mais por ele, e o `expect` retorna quando o estado chega.
- **Timeout global intacto.** `e2e/playwright.config.ts` fora do diff: testes com 120 s e 180 s por projeto, sem `expect.timeout` global (segue o padrão de 5 s para os demais `expect`). O pior caso do `ir()` (30 s + 30 s) cabe no teto do teste.
- **Constante nomeada.** `TETO_PAINEL_PRONTO_MS` (`:11`) substitui o literal da fase 0 do `esperarPronto` (`:77`) com o mesmo valor (30 s), então essa fase não muda; o comentário diz que é teto e não pausa, e cita a causa (mock no Worker, ADR 0021).
- **Não chamar o `esperarPronto` inteiro no `ir()` está certo.** O `esperarPronto` exige `aria-busy` 0, nenhum `estado-carregando-*` e nenhum cartão em `carregando`/`atualizando`. Specs que chamam `ir()` com `mock: 'carregando'` (`e2e/tests/estados.spec.ts:6`, `:80`, `:90`) afirmam logo depois exatamente o esqueleto com `aria-busy="true"` (ST-01); com o helper inteiro no `ir()` eles falhariam por teto. Idem `erro:o4` e `erro-uma-vez:o4`, que precisam ver o cartão antes de estabilizar. Specs que querem o painel estável já chamam `esperarPronto()` depois do `ir()` (`sustentacao-no-operacional-qa.spec.ts`, `acabamento-ux-evidencias.spec.ts`, `estados.spec.ts:57`).
- **Rotas sem coleta.** `/ajuda` e a 404 (`shell.spec.ts`) não renderizam `aguardando-coleta`; a contagem 0 passa de imediato, como antes.

## Revalidação (E2.69, head a935d4f)

Delta lido: `git diff 2c02490..a935d4f -- e2e/pages/PainelPage.ts` (1 commit de código, `a935d4f`, +11 −5, só esse arquivo; o outro commit do intervalo, `ed058f9`, é este parecer). O que mudou:

- **Formatação:** a chamada `toHaveCount(0, { timeout: TETO_PAINEL_PRONTO_MS })` da fase 0 (`:78`) e os dois `toBeVisible` do `resumo` (`:92`, `:95`) quebrados em várias linhas pelo prettier. `npx prettier --check e2e/pages/PainelPage.ts`: "All matched files use Prettier code style!".
- **K-499 (o A1 do E2.67):** os quatro literais `30_000` do `esperarPronto` (`:83`, `:89`, `:92`, `:95`) viraram `TETO_PAINEL_PRONTO_MS`, que segue `30_000` (`:11`). `grep 30_000` no arquivo acha só a definição da constante.
- **Nenhuma espera mais frouxa:** seletores, condições, contagens e a ordem das asserções são idênticos linha a linha; nenhum teto subiu, nenhuma asserção saiu; o `expect(ocupados).toHaveCount(0)` final do `resumo` segue com o padrão de 5 s. O diff não toca `e2e/tests/` nem `playwright.config.ts`.

Ferramentas: sem PR e sem CI de head no front; vale o prettier acima e o PQ do autor. A1 do E2.67 resolvido. Parecer segue aprovado.

## Achados

- A2 (recomendado) e2e/pages/PainelPage.ts:8 · O comentário da constante diz que ela vale em `ir()` e na fase 0 do `esperarPronto()`; depois do K-499 ela vale em todas as fases do `esperarPronto()`. Ajustar o texto para não ficar desatualizado.
- A1 (recomendado) e2e/pages/PainelPage.ts:81 · Resolvido em a935d4f (K-499). O `esperarPronto` mantém quatro literais `30_000` (`:81`, `:87`, `:89`, `:90`) ao lado da constante nova; nomeá-los (a mesma ou outra constante) deixa um ponto só para ajustar o teto do painel pronto.
