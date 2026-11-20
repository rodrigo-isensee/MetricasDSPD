---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k434-sobras-front
commit: d65efba323703ebd26ddf53cdf4ad5c2d8fe9e12
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: K-434 do front, sobras de teste e comentário (E2.486)

Intervalo `gitlab-front/develop...d65efba3` do repositório do front (2 commits de autor, `7c806a3` e `d65efba`, mais o merge `61e1baa` da `develop`, que já traz o K-127). São 3 arquivos, +21 −1. Li tudo só com `git diff`, `git log` e `git rev-parse`, sem pnpm. O repositório do front não tem CI com jobs (parecer `110-front-k424.md`), então não há CI do head para citar; a suíte do vitest fica para o `pronto` do autor.

## O que conferi

- **Produção intocada.** No diff, a única linha fora de teste é `web/src/data/mock/nucleoMock.ts:60`, dentro do bloco `/** */` de `COM_TAMBEM`. O comentário passa de "atualize a lista aqui e no teste de paridade" para "atualize a lista aqui (o teste de paridade não tem lista própria)". É verdade: `nucleoMock.paridade.test.ts:73` define `COM_TAMBEM` como predicado (`fonteDaMetrica(id) === 'businessmap'`), não como lista. O conjunto `COM_TAMBEM` não mudou.
- **Região do K-300 (`equipe.test.tsx:353-356`).** `semOcultar` exige o nó presente e uma `className` sem `hidden` nem `invisible`, sozinhos ou com variante (`empty:hidden`, `md:invisible`). Ele roda nos três casos: carregando, opções carregadas (vazia) e erro (vazia). O componente usa `empty:sr-only` (`FiltroEquipeBloco.tsx:88`), que passa. Sondei o regex em node: casa `empty:hidden`, `hidden` e `invisible`, e não casa `empty:sr-only` nem `overflow-hidden`. A troca para `empty:hidden` deixaria os casos 2 e 3 vermelhos.
- **F9 com o Worker maior (`size.test.mjs:25-36`).** Worker 75 contra fallback 30+19=49 dá pior 75. Esse caso mata o mutante `pior: fallback` (sondado: daria 49), que o caso anterior (fallback maior) não matava. Juntos, os dois casos fixam o `Math.max`. Rodei `node --test scripts/size.test.mjs`: 4 de 4 verdes.
- **Tamanho (H1):** zero linhas de código de produção, só teste e comentário. **Escopo:** bate com o card, nada além.

## Achados

- A1 (recomendado) web/src/features/operacional/resumo/equipe.test.tsx:355 · semOcultar só lê a className: não pega o atributo `hidden`, `aria-hidden="true"` (que tira a região da árvore de acessibilidade, o que o K-300 protege) nem `!hidden`/`hidden!` (sondado: o regex não casa). Vale somar `not.toHaveAttribute('hidden')` e `not.toHaveAttribute('aria-hidden', 'true')`.
