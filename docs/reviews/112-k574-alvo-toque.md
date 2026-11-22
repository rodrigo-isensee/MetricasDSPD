---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k574-alvo-toque
commit: 9ef40bc5f93e280576c050552358686d7413e546
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: alvo de toque pelo ponteiro no design system e na espera invisível (K-574; E1.502)

- Branch `docs/112-k574-alvo-toque`, base `develop` em `d0023143`, head `28f08f08`. Diff: 2 arquivos, 4 linhas trocadas (`docs/ux/design-system.md:50` e `:131`; `docs/ux/espera-invisivel-nos-paineis/especificacao.md:77` e `:115`). Classe T, só documentação: sem código, sem guarda, sem mutante.
- O `Revisar-sha:` do brief (`fec623bb`, merge do `chore/112-k492-prettier-e2e`) é ancestral da base e não contém a mudança; o `commit` deste parecer é o head revisado, `28f08f08`.
- Sem testes nem `pronto` (brief: carga alta, mudança só de documentação). `forge-check docs` nesta worktree: rc=0.

## Conferência contra a fonte normativa e a tela viva

- `design-system.md:50` (seção 1.4): 24×24 px sem toque (MOB-CA-2), 44×44 px com `any-pointer: coarse` de 320 a 1366 (MOB-CA-1), campos com 16 px no toque (MOB-CA-3). Bate com `docs/ux/compatibilidade-mobile-tablet/02-propostas.md:223`, `:244` e `:245`. Bate também com o `tokens.css` do front (`front-k572/web/src/styles/tokens.css:136-154`): `.alvo` com 1,5rem sempre e 2,75rem em `@media (any-pointer: coarse)`, e `input, select, textarea` com 1rem no mesmo bloco.
- `design-system.md:131` remete à seção 1.4. Confere.
- `especificacao.md:77` (requisito do botão de evolução): troca a largura pela regra por ID. Confere.
- `especificacao.md:115` (registro da implementação): não confere; ver A1.
- Regras invioláveis: não tocadas.

## Revalidação (head `9ef40bc5`)

- Delta lido: `forge-check parecer delta docs/reviews/112-k574-alvo-toque.md` · intervalo `28f08f08..9ef40bc5` · "nenhum arquivo do domínio mudou"; no intervalo, fora os pareceres (`docs/qa/` e `docs/reviews/`), só `docs/ux/espera-invisivel-nos-paineis/especificacao.md:115` (1 linha trocada).
- A1 resolvido. A nova linha 115 confere com o E2E do front no commit `2bb68135` (`e2e/tests/espera-invisivel-nos-paineis.spec.ts`): `:93` emula toque só abaixo de 768 px (`hasTouch: tela.width < 768`); `:126` mede só a altura (`alvo!.height`), com 44 abaixo de 768 e 24 nas outras larguras; `TELAS` (`:13-16`) tem só 375 e 1280, então o toque hoje só roda em 375, como a linha diz. A linha não afirma mais a largura do alvo nem toque a partir de 768 px.
- A2 e A3 seguem como `recomendado`, já no cartão K-576.
- Sem teste nem mutante: mudança só de documentação; carga de 1 minuto em 5,32 (acima de 4) na revalidação. `forge-check docs` nesta worktree: rc=0.

## Parecer

Aprovado no head `9ef40bc5`. A1 (bloqueante na rodada sobre `28f08f08`) resolvido; A2 e A3 no cartão K-576.

## Achados

- A1 (bloqueante) docs/ux/espera-invisivel-nos-paineis/especificacao.md:115 · resolvido em 9ef40bc5 (ver Revalidação); na rodada sobre 28f08f08, o registro afirma E2E de 44×44 com toque em qualquer largura; os dois E2E medem só a altura, com toque só em 375 (front) ou sem toque (back).
- A2 (recomendado) docs/ux/design-system.md:50 · a "regra única" omite a isenção do link em frase (ressalva K-443 do MOB-CA-1, 02-propostas.md:224).
- A3 (recomendado) web/src/styles/tokens.css:133 · o web/ do back segue com 44 px por largura e sem 16 px nos campos; pede cartão (alinhar ou retirar, ADR 0034).

## Detalhe dos achados

- A1 · A linha é o registro do que o E2E faz, e passa a afirmar o que nenhum dos dois repositórios faz. Diz "exige 44×44 px com ponteiro de toque emulado (MOB-CA-1) e 24×24 px sem toque (MOB-CA-2), em qualquer largura". O E2E do front (`front-k572/e2e/tests/espera-invisivel-nos-paineis.spec.ts:93` e `:126`) só emula toque abaixo de 768 px (`hasTouch: tela.width < 768`) e só mede a altura, com o limite ainda decidido pela largura (`tela.width < 768 ? 44 : 24`). Nenhuma largura de desktop é testada com toque, e a largura do alvo não é medida. O E2E deste repositório (`e2e/tests/espera-invisivel-nos-paineis.spec.ts:92` e `:125`) nem emula toque. Sugestão: descrever o que o teste faz hoje, por exemplo "44 px de altura com toque emulado em 375 (MOB-CA-1) e 24 px sem toque em 1280 (MOB-CA-2)". A cobertura de "qualquer largura" e de 44×44 fica para um cartão de teste no front. Outra saída é manter o fato antigo e acrescentar o estado atual.
- A2 · A linha se declara "regra única; os pareceres citam esta linha", mas omite a única exceção vigente do MOB-CA-1: o link em frase fica isento, pela ressalva do K-443 (`02-propostas.md:224-226`). Um parecer que cite só esta linha reprova um link em frase que está correto. Sugestão: acrescentar "exceto link em frase (ressalva K-443 do MOB-CA-1)".
- A3 · `web/src/styles/tokens.css:133-143`. Resposta ao brief: sim, o `web/` deste repositório precisa de cartão. Ele continua com `.alvo` a 44 px por largura (`max-width: 47.99rem`) e sem os 16 px nos campos. O `e2e/tests/espera-invisivel-nos-paineis.spec.ts:125` daqui confere a mesma regra por largura. Depois deste merge, o design system diz o contrário ("A largura da janela não decide o alvo"). A ADR 0036 (`:43`) trata o `web` do monorepo como vigente "enquanto existir". Sugestão: um cartão para o `software-architect` com o Jarvis decidir entre duas saídas. A primeira alinha `tokens.css` e o E2E daqui ao bloco do front, se o `web/` ainda é servido ou testado. A segunda o retira pela ADR 0034. Corrigir só o CSS daqui sem essa decisão duplicaria trabalho num código em saída.
