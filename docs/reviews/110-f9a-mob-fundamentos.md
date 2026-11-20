---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/mob-fundamentos
commit: 736f49fb5827faf4a9d162bf612fab4025741e1a
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Code review: F9a do K-074, alvos de 44 px e campos de 16 px por ponteiro de toque (E2.579)

Intervalo `96fcdbf...b082462` do repositório do front. Um commit, `b082462` `feat(web): F9a, alvos de 44 px e campos de 16 px por ponteiro de toque (any-pointer: coarse)`, 3 arquivos, +127 −2: `web/src/styles/tokens.css` (+8 −2), `web/src/styles/tokens.test.ts` (+28) e `e2e/tests/mob-fundamentos-alvo-toque.spec.ts` (novo, 91 linhas). Lido só com `git diff`, `git show` e `grep`. A referência é a linha F9 da seção 3 de `docs/ux/110-k074-k075-fatias.md` e os critérios MOB-CA-1, 2, 3 e 24 de `docs/ux/compatibilidade-mobile-tablet/02-propostas.md` (linhas 195 a 197 e 230), ambos lidos na worktree `k435-e2e-ci`.

Ferramentas: não rodei `pnpm` (o brief não permite). Rodei direto os binários do repositório, só leitura, sobre os 3 arquivos do diff: `node_modules/.bin/prettier --check` deu "All matched files use Prettier code style!", e `node_modules/.bin/eslint` deu rc=0. Isso responde à dúvida do autor: o eslint passa no spec novo. No e2e, o `eslint.config.js` só aplica a regra de fronteira `no-restricted-imports`, e o spec importa só `../fixtures/base`. O `import('@playwright/test').Page` já aparece em `pre-pr-evidencias.spec.ts:10`. Não rodei o vitest nem o Playwright. Não há PR nem CI do head para citar, então a suíte fica para o CI do PR.

## O que conferi

- **Alvo por ponteiro, não por largura (MOB-CA-1 e 2).** O `@media (max-width: 47.99rem)` saiu de `tokens.css` e deu lugar a `@media (any-pointer: coarse)`. Assim os 44 px (2.75rem) valem em qualquer largura com toque, e o `.alvo` base segue em 24 px (1.5rem). Isso bate com a linha F9 ("24 px sem toque, desktop igual").
- **Cascata.** O `tokens.css` abre com `@import 'tailwindcss'` (Tailwind 4.3), que põe as utilidades em `@layer utilities`. As regras `.alvo` e `input, select, textarea` ficam fora de camada e por isso vencem `text-sm`, `min-h-*` e afins, seja qual for a especificidade. Os campos com `text-sm` (`FiltroMulti.tsx:254`, `BarraFiltrosApontamento.tsx:91` e `103`) passam então a 16 px no toque, como pede o MOB-CA-3.
- **Campos de 16 px (MOB-CA-3).** Só dentro do bloco de toque. Pegar também checkbox e rádio não tem efeito visível.
- **Testes de `tokens.test.ts`.** São 3 casos, um por critério. Cada um quebra se a mudança for revertida: se a regra por largura voltar, se o 44 px sair do bloco de toque, se o 24 px base mudar ou se os 16 px vazarem para fora do toque. Eles leem o texto do CSS, mas o comportamento é medido no navegador pelo e2e.
- **Spec e2e.** Testa toque e sem toque, a 375x667 e a 1280x800, nas rotas `/` e `/metricas`. Confere que `matchMedia('(any-pointer: coarse)')` dá o valor esperado, o que prova que o `hasTouch` liga a consulta. Mede a altura e a largura de cada `.alvo` visível, a fonte de cada campo e a rolagem horizontal. O caso sem toque exige pelo menos um alvo abaixo de 44 px: é a guarda de que o desktop não engorda. Cada medição checa `length > 0`, então não passa com lista vazia.
- **Exclusão dos 7 links em linha da home.** A exclusão não se justifica, e esse é o A1. Os 7 são os links de `REUNIOES` (`VisaoGeralPage.tsx:187`, 7 entradas), renderizados em `VisaoGeralPage.tsx:347`. Cada um é o título de um cartão: é o primeiro filho de um `<li>` em bloco, e logo depois vem um `<p>` com a pergunta. Não estão no meio de um parágrafo, como diz o comentário do spec (linhas 7 e 8), e a exceção "em linha" da WCAG 2.5.8 vale só para alvo dentro de uma frase. O MOB-CA-1 pede 44x44 para "todo botão, link (...)" e não tem exceção. Não é regressão deste diff, porque o link em linha também não recebia 44 px com a regra por largura. Só que o spec declara o MOB-CA-1 verde na rota `/` e, para isso, pula justamente os 7 alvos dessa rota que falham. Além disso, o filtro `display !== 'inline'` vale para qualquer elemento: um `.alvo` em linha que alguém crie no futuro também sai da medição sem aviso. A "pendência registrada no relatório da F9a" que o comentário cita não tem cartão no quadro.
- **Regras invioláveis.** O diff não toca cálculo, dado de pessoa, credencial nem mistura de BM com AC.
- **Tamanho.** São 8 linhas de CSS de produção, um comportamento, dentro do H1.
- **Commit.** Segue Conventional Commits em português e cita os critérios.

## Delta da volta única (E2.584)

Delta lido com `forge-check parecer delta docs/reviews/110-f9a-mob-fundamentos.md`: intervalo `b082462..736f49f`, um commit, `736f49f` `fix(web): links REUNIOES com 44 px no toque e spec sem o filtro de display inline`, 3 arquivos no domínio, +7 −5. Lido só com `git show HEAD` e `grep`.

- **A1 resolvido.** O link de título dos 7 cartões `REUNIOES` (`VisaoGeralPage.tsx:347` a `350`) ganhou `inline-flex items-center`. Como contêiner flex em nível de linha, ele passa a respeitar o `min-height` e o `min-width` do `.alvo`: chega a 44 px no toque e fica em 24 px sem toque. O filtro `display !== 'inline'` saiu do spec (`mob-fundamentos-alvo-toque.spec.ts:9`). Agora todo `.alvo` visível de `/` e `/metricas` é medido, inclusive um `.alvo` em linha que alguém crie no futuro. Os 7 eram os únicos alvos em linha que o filtro tirava da medição. Os demais `.alvo` de `/` são botões (`FaixaAtencao.tsx`), filhos de contêiner flex (`VisaoGeralPage.tsx:118` e `180`, `FrescorFonte.tsx:84`) ou já `inline-flex`. Em `/metricas` (`CatalogoPage.tsx`) são campos ou `inline-flex`. Nenhum continua em linha.
- **O prettier não mudou comportamento.** Na página, a reformatação só quebrou o `<Link>` em várias linhas por causa do tamanho do `className`. O `to`, os filhos e a ordem do `<li>` (link, depois `<p>`) ficaram iguais. O sublinhado continua, porque o texto vira item anônimo do flex e herda a decoração. A única mudança visual é a altura de 44 px no toque, que é o objetivo.
- **Comentário em `tokens.css:135`.** Ele documenta a regra: link dentro de frase fica em linha e isento, e link isolado usa `inline-flex` ou `block`. O comentário não muda comportamento, mas a isenção que ele afirma segue sem confirmação do UX (A2).
- **Ferramentas** (binários do repositório, só leitura, nos arquivos do diff): o `prettier --check` deu "All matched files use Prettier code style!" e o `eslint` deu rc=0. Não rodei o vitest nem o Playwright (sem `pnpm`, pelo brief). Não há PR nem CI do head, então a suíte fica para o CI do PR.
- **Tamanho.** São 4 linhas de produção, um comportamento.

Correção do A2 da rodada anterior: o `LegendaPercentis.tsx:32` não aparece em `/metricas`. Ele aparece nos cartões dos painéis (`CartaoO2`, `CartaoO3`, `CartaoT7`, `CartaoE1`), que o spec não mede.

## Achados

- A2 (recomendado) web/src/styles/tokens.css:135 · o comentário dá como isentos os links em frase (`LegendaPercentis.tsx:32`, `Calibracao.tsx:102`, `LegendaPrevisao.tsx:16`, `SemDadosDaFonte.tsx:19`), mas o MOB-CA-1 não tem exceção. Isso pede confirmação do UX no 02-propostas e um cartão no quadro, não inferência.
