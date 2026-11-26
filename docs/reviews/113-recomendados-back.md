---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-recomendados-back
commit: d99774af8efadbd9d74ba6bd329192a87da1cd27
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-25
---
# Code review: recomendados do back (pedido 113, E18.246 e revalidação E18.256)

Review do head `e599f74a` contra a `develop` (`b660c34e`, a base). O diff tem 3 arquivos: `server/src/modulos/referencia/repositorio.ts` (+6/-2, 1 linha de código e o comentário), `server/tests/corte-unico.test.ts` (+7/-1) e `server/tests/painel-real-f6.test.ts` (+1/-1). Fica dentro do teto H1 e cobre um comportamento só.

## O que foi conferido
- **`lerInicioAC` com o corte dos chamados.** `repositorio.ts:131` passa a usar `WHERE ${CORTE_CHAMADOS}`, a mesma constante de `lerChamados` e das opções de filtro do Acelerato (K-280). O esquema é só `${S.ac}` e o corte só cita colunas do Acelerato, então as fontes não se misturam. A constante é fixa, sem entrada do usuário, e não abre injeção.
- **Teste do corte.** `corte-unico.test.ts` passa no head (4/4, vitest com 1 worker). Fiz o mutante numa cópia por `git archive` numa pasta `mktemp -d`, sem o `WHERE ${CORTE_CHAMADOS}` em `repositorio.ts:131`: o teste novo cai (1 falha, 3 passam), então o mutante morre.
- **Prazo do teste lento do O1.** `painel-real-f6.test.ts:485` só põe o terceiro argumento `30_000` no `it`; a asserção fica igual. O arquivo inteiro passa no head (68/68, 1 worker, 49 s).
- **Convivência com o L3a** (`feature/113-k567-l3a`, ainda fora da `develop`). O `git merge-tree` do head com essa branch mescla sem conflito de texto (árvore `7facdcd1`). O L3a põe `fora_do_recorte = false` em `CORTE_CARDS` e passa `lerInicioBM` a usar `WHERE ${CORTE_CARDS}`. Com isso, a asserção nova sobre o BusinessMap e o comentário novo ficavam errados depois do merge: era o A1 da 1.ª rodada (S1).
- **CI:** sem pipeline, conforme o brief. Não há PR nem CI do head, e não afirmo CI verde.

**1.ª rodada: reprovado** no `e599f74a` por A1 (bloqueante, `server/tests/corte-unico.test.ts:28`): a asserção `not.toContain('fora_do_recorte')` em `lerInicioBM` caía com o L3a, e o comentário de `repositorio.ts:122` dizia que o início do BusinessMap não tinha corte.

## Revalidação (E18.256)
Delta lido: `forge-check parecer delta docs/reviews/113-recomendados-back.md`, intervalo `e599f74a..d99774af`, 2 arquivos no domínio (`server/src/modulos/referencia/repositorio.ts` e `server/tests/corte-unico.test.ts`), +2/-2.
- **A1 resolvido.** `corte-unico.test.ts:28` passa a afirmar `not.toContain(CORTE_CHAMADOS)` em `lerInicioBM`, e o comentário de `repositorio.ts:122` perde a frase sobre o BusinessMap sem corte. Os dois cortes (`cortes.ts`) são textos diferentes, e nenhum contém o outro, então a asserção separa as fontes com o L3a e sem ele.
- **Head:** `corte-unico.test.ts` passa em `d99774af` (4/4, vitest com 1 worker).
- **Convivência com o L3a:** o `git merge-tree` de `d99774af` com `origin/feature/113-k567-l3a` (`ef4f7e72`, a ref local, porque o fetch não grava no sandbox) sai sem conflito (árvore `1e387cbf`). Nessa árvore, numa cópia por `git archive` em pasta `mktemp -d`, o teste passa (4/4), com `lerInicioBM` em `WHERE ${CORTE_CARDS}` (S2).
- **Mutante da asserção nova**, na mesma cópia: com `lerInicioBM` em `WHERE ${CORTE_CHAMADOS}`, o teste cai (1 falha, 3 passam), então o mutante morre (S3).
- **CI:** sem pipeline, conforme o brief. Não há PR nem CI do head, e não afirmo CI verde. O CI do PR fica pendente para o merge.

**Aprovado** no `d99774af`. O A1 foi resolvido, e o delta não traz achado novo.

## Sondas
- S1 · `vitest run tests/corte-unico.test.ts` na árvore do merge-tree de e599f74a com origin/feature/113-k567-l3a (cópia por git archive, 1 worker) · espera: 4 passam · obtido: 1 falha, `expected '... FROM dspd_bm.dim_card WHERE ... AND fora_do_recorte = false' not to contain 'fora_do_recorte'`
- S2 · `vitest run tests/corte-unico.test.ts` na árvore do merge-tree de d99774af com origin/feature/113-k567-l3a (cópia por git archive, 1 worker) · espera: 4 passam · obtido: 4 passam
- S3 · o mesmo teste, na mesma árvore, com lerInicioBM em `WHERE ${CORTE_CHAMADOS}` · espera: 1 falha · obtido: 1 falha, `expected 'SELECT to_char(min(criado_em)…' not to contain 'aberto_em IS NOT NULL AND equipe IS N…'`
