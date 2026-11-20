---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/ca20-alvo-sem-toque
commit: cbe3191f97e9b9885abb3687005fb84bdcd2692b
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: CA-20 e CT-51 seguem a regra dos alvos da F9b (E3.4)

Repositório do front, branch `fix/ca20-alvo-sem-toque`, base `b11c5875` (igual a `gitlab-front/develop`), head `cbe3191f` (1 commit, `test(e2e): CA-20 do sustentacao-no-operacional segue a regra dos alvos da F9b (44 px com toque, 24 px sem)`, 2 arquivos, +29 −8, só teste). Lido com `git show HEAD`, `git log` e `grep`; nenhum `pnpm` rodado.

Ferramentas citadas, sem refazer: o repositório do front não tem CI com jobs (parecer `110-front-k424.md`), então não há CI de head para citar; a execução dos dois specs fica com a prova do autor e com o QA.

## O que conferi

- **Regra do web (F9b).** `web/src/styles/tokens.css:136-146`: `.alvo` tem `min-height`/`min-width` de 1.5rem (24 px) e, em `@media (any-pointer: coarse)`, 2.75rem (44 px), sem condição de largura. Os alvos testados usam `.alvo`: os rótulos do seletor de visão (`web/src/components/ui/SeletorCadencia.tsx:43`) e o botão `tendencia-fluxo-p85-alternar` (`Botao`, `web/src/components/ui/Botao.tsx:29`). A regra dos testes é a mesma: 44 px só com toque, 24 px sem.
- **CA-20 dividido em dois** (`e2e/tests/sustentacao-no-operacional.spec.ts:451` e `:464-491`). A rolagem horizontal segue a 375 e a 1280 px, com a mesma asserção de antes (`sobra <= 0`) em todas as visões. Os alvos viram um describe por modo (`test.use({ hasTouch })`), a 375 px, com três travas contra teste frouxo: confere que `matchMedia('(any-pointer: coarse)')` bate com o `hasTouch` pedido (`:481`), então o caso "com toque" não passa em silêncio num ambiente sem toque; exige lista de rótulos não vazia (`:485`), então um seletor ausente não aprova o laço vazio; e mantém a mesma folga de 0,5 px de antes (`minimo - 0.5`: 43,5 e 23,5).
- **Nada ficou mais frouxo que a regra.** O caso com toque exige 44 px como antes; o caso sem toque exige 24 px, que é o que a regra garante sem toque. O antigo exigia 44 px a 375 px sem toque, o que é mais do que a regra do web promete (a F9b tirou a dependência da largura).
- **CT-51** (`e2e/tests/sustentacao-no-operacional-qa.spec.ts:587-589`): o mínimo passa a depender do `any-pointer: coarse` lido na página, não da largura; mesma regra, mesma folga.
- **Padrão já usado no repositório:** `hasTouch` por describe já existe em `e2e/tests/mob-fundamentos-alvo-toque.spec.ts:46,68` e `e2e/tests/responsivo.spec.ts:204,218`.
- **Commit:** Conventional Commits em português, só os dois specs, um comportamento.

## Achados

- A1 (recomendado) e2e/tests/sustentacao-no-operacional-qa.spec.ts:589 · CT-51 roda só no projeto `chromium` (Desktop Chrome, sem toque), então o ramo de 43,5 px nunca executa e o teste não confere o modo; um par com `test.use({ hasTouch })` e a asserção do coarse, como no CA-20, cobriria o ramo de toque.
