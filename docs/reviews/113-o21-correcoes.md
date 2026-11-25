---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-o21-correcoes
commit: 94205ef14ee2ef113b17736b9dc6d2d4e660b1b6
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Review: O21 com o papel pelo quadro da volta, sem-papel no fim e decisão 34a (E18.52)

- Branch `fix/113-o21-correcoes`, base `develop` em `2d6a0625`, head `94205ef1` (1 commit). Diff: 6 arquivos, +137 −6. Código de produção: `o21.ts` (+30), `criterios.ts` (+13), `modelo.ts` (+2), `mapa.ts` (+1), cerca de 45 linhas, dentro do teto H1. Testes: `o21.test.ts` (4 casos novos). Fragmento `changelog.d/fix-113-o21-correcoes.md`.
- Referência: o documento de análise está em `docs/architecture/113-o21-sem-papel.md` (branch `docs/113-o21-sem-papel`, `c756f2ef`), e não em `docs/ux/` como diz o brief. Conferido contra as seções 1, 3 e 5 dele e contra a decisão 34a do pedido.
- Suíte: sem PR para a branch; a suíte inteira fica para o CI do PR. Este parecer não afirma CI verde. Pelo histórico do pedido (24/11 21:29), o autor relatou falhas de marco zero em testes de critério que não tocou. Aqui não se reproduziram: `packages/metricas/src/core/` deu 12 arquivos e 226 testes verdes.
- Testes rodados aqui (vitest, 1 worker): `o21.test.ts` e `regras.test.ts` deram 100 de 100; `server/tests/metricas.mapa.test.ts`, 15 de 15; `metricas.test.ts`, `qa-f6-painel.test.ts` e `painel-real-f6.test.ts`, 149 de 149.

## Conferência contra o brief

- **Papel pelo quadro da volta (C5).** `FatoTransicao.quadro_id` é opcional (`modelo.ts:75`). O `mapa.ts:71` grava o quadro que já resolvia o nome da coluna (`l.quadro_id ?? quadro do card`), então o nome e o papel saem do mesmo quadro. O `o21.ts` usa `t.quadro_id ?? card.quadro_id` no filtro da 34a (`:68-69`), no rótulo, na ordem e na reabertura (`:102`). Sem o campo, o comportamento é o de antes.
- **Sem-papel no fim.** `ORDEM_SEM_PAPEL = ORDEM_PAPEL.length` (`o21.ts:35`, usado em `:92`). Antes, o sem-papel caía na posição de `backlog`. No eixo por coluna nada muda.
- **34a.** Uma volta de entrega para entrega sai de `retornos` (`o21.ts:63-71`). Com isso ela deixa de contar como volta na matriz, em `k` (entregas com retorno) e em `reaberturas`. A reabertura continua sendo origem `entrega` com destino fora de `entrega`, o que fecha com "reabertura é só sair de Entregue para uma etapa anterior". O critério leva data e marca: `VERSAO_CRITERIO_O21_ENTREGA_PARA_ENTREGA` (`criterios.ts:536-542`, `2026-11-24`, `afeta: ['O21']`) entra em `VERSOES_DA_BIBLIOTECA`. Trabalho para trabalho continua contando, como recomenda a seção 3. Nenhuma outra regra mudou por inferência: as causas C1, C2 e C6 ficam como estão.
- **Cálculo pela biblioteca.** Tudo está em `packages/metricas`. O par "com x sem" segue vindo de `entreguesDe` (O3), sem recálculo.
- **Histórico intacto.** Não há escrita em banco nem migração, e o `mapa.ts` só lê. Nenhuma fonte foi misturada: só BusinessMap. Não há pessoa nem equipe no eixo (R5).
- **Eixo.** Os quadros das voltas entram no conjunto que decide entre coluna e papel (`o21.ts:76-81`). Uma volta em outro quadro leva a matriz para o eixo por papel, o que é coerente com nomes de coluna que variam por quadro. Esse ramo não tem teste (A2).
- **Conflito em `criterios.ts`.** Com `git merge-tree` contra os ramos locais: há conflito com `feature/113-relogios-novos` (`f9def919`) e com `fix/113-o1-limite-sem-filtro` (`dde838bc`), os dois no ponto de inclusão de `VERSOES_DA_BIBLIOTECA`. Com `feature/113-o18-regras` a fusão é limpa. Ver A3. O `git fetch` não roda nesta worktree (sistema de arquivos só de leitura no sandbox), por isso a comparação usou as referências locais.
- Legibilidade: o comentário do `calcularO21` diz o porquê e cita a 34a e a T2.6; não há duplicação nova. O fragmento do changelog separa a mudança de critério da correção.

## Mutantes (cópia por `git archive` em pasta de `mktemp -d`, só os testes dos arquivos tocados)

- M1 `mapa.ts:71` sem `quadro_id`: **sobrevive** (`metricas.mapa.test.ts` 15/15; `metricas`, `qa-f6-painel` e `painel-real-f6` 149/149). Ver A1.
- M2 filtro da 34a sem a ponta de origem (`o21.ts:68` → `false`): morto (1 falha).
- M3 `q` da volta trocado pelo quadro do card (`o21.ts:102`): morto (2 falhas).
- M4 sem-papel volta ao início (`ORDEM_SEM_PAPEL` → `-1`): morto (1 falha).
- M5 quadros das voltas fora do eixo (`o21.ts:79` removida): **sobrevive** (18/18). Ver A2.
- M6 filtro da 34a sem a ponta de destino (`o21.ts:69` → `true`): morto (6 falhas).

## Achados

- A1 (recomendado) server/tests/metricas.mapa.test.ts:57 · o `quadro_id` que `transicaoDe` grava (`mapa.ts:71`) não é afirmado; sem ele o O21 volta ao quadro do card em produção e a suíte segue verde (M1). Sugestão: afirmar `quadro_id: 'q1'` no caso com quadro e a ausência no caso sem quadro e sem card.
- A2 (recomendado) packages/metricas/src/businessmap/o21.test.ts:127 · nenhum caso prova que uma volta em outro quadro, com uma equipe filtrada, muda o eixo para papel (`o21.ts:79`, M5 sobrevive). Sugestão: equipe única, card em q1 e volta em q2, com a espera `eixo` = `'papel'`.
- A3 (recomendado) packages/metricas/src/core/criterios.ts:585 · conflito de inclusão com `feature/113-relogios-novos` e `fix/113-o1-limite-sem-filtro` no fim de `VERSOES_DA_BIBLIOTECA`. Ao resolver, mantenha todas as constantes. Se o patch mudar, rode o `forge-check pr` para dizer quem revalida.
