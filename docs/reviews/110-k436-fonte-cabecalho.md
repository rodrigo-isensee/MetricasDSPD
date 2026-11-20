---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-fonte-no-cabecalho
commit: b37614254bf1f80d917cf38f2aaedf3fe1c72566
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: K-436 do front, fonte do dado no cabeçalho do cartão (E2.559)

Intervalo `gitlab-front/develop...HEAD` do repositório do front, base `2390e8a0` (igual a `gitlab-front/develop`), head `b3761425` (1 commit, `feat(web): fonte do dado no cabeçalho do cartão, também recolhido (K-436)`, 5 arquivos, +78 −4). Lido só com `git diff`, `git log` e `git rev-parse`; nenhum `pnpm` rodado. Referência: decisão de UX `docs/ux/110-k436-fonte-recolhido.md` (worktree `k436-fonte-recolhido`, CA-18 a CA-20).

Ferramentas citadas, sem refazer: o repositório do front não tem CI com jobs (parecer `110-front-k424.md`), então não há CI de head para citar; a suíte do item (vitest e os dois specs e2e) fica com a prova do autor e com o QA.

## O que conferi

- **Código (1 linha movida).** `web/src/components/ui/CartaoMetrica.tsx:302` desenha `<ChipFonte fonte={p.fonte} />` como primeiro filho de `selos-<codigo>`, sem condição de `recolhido` nem de `estado`; a linha do `ChipFonte` sai do `<footer>` (antiga 456). A div de selos é desenhada sempre (aberto e recolhido, em ok, carregando, vazio, erro e sem dado real), então CA-18 e CA-19 valem por construção. `ChipFonte` só é usado nesse ponto (`grep` em `web/src`), sem segundo desenho da fonte.
- **Texto e mistura (CA-20).** O chip usa o único `p.fonte: FonteDoCartao` do cartão, com o texto de hoje (`Chips.tsx:12-19`, inclusive "(não é Acelerato)"); nenhum cartão pode mostrar duas fontes e nenhum cálculo muda. Nada por pessoa, equipe ou comparação entre times.
- **Estilo.** Mesmo `base` de `Chips.tsx`, texto e não só cor, distinto do selo fictício, como a decisão pede. `min-h-6` segue só expandido com base, como na decisão.
- **Testes sem asserção enfraquecida.** `ui.test.tsx:197-201` troca `getByText` por `getAllByText(...).toHaveLength(1)` mais `within(selos-O3)`: mais forte (prova a unicidade e o lugar). `recolhidos.test.tsx:110-123` prova cabeçalho, unicidade, ausência de `footer` e primeiro item, aberto e recolhido; `:125-138` cobre carregando, erro, vazio e sem dado real com `Acelerato` e sem `BusinessMap`. `sustentacao-no-operacional.spec.ts:123-129` só acrescenta a asserção da fonte dentro de `selos-<id>` para todo cartão das visões, mantida a de `textContent`. `recolher-097-qa.spec.ts:40-42` acrescenta fonte e ausência de rodapé no RC-01; `:54-82` são os dois e2e novos que a decisão pediu (O2 BusinessMap e S1 Acelerato abrindo recolhidos, sem a outra fonte, sem rodapé, fonte como primeiro selo no O2). Nenhuma linha de asserção foi removida no diff.
- **Comentário de contrato** em `CartaoMetrica.tsx:292-293` atualizado com o K-436.

Observação para o QA, sem achado (não provado): a div de selos recebe `esmaece` (`opacity-80` enquanto `demora`), e o chip de fonte passa a esmaecer junto; no rodapé não esmaecia. O RC-04 (`@axe` no recolhido) não roda nesse estado transitório.

## Achados

- A1 (recomendado) web/src/components/ui/recolhidos.test.tsx:126 · o it.each grava a memória para recolher O3 mas não afirma que o cartão ficou recolhido (ex.: `resumo-recolhido-O3` presente); como o chip é desenhado também aberto, o teste passa mesmo se a memória não recolher. Acrescentar a asserção do resumo.
- A2 (recomendado) e2e/tests/sustentacao-no-operacional.spec.ts:123 · o comentário diz "e não no rodapé", mas o bloco só afirma a presença em `selos-<id>`; a ausência no rodapé está provada nos unitários e no recolher-097. Ajustar o comentário ou afirmar a ausência.
