---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k487-frontmatter-front
commit: afea06dd5d671ad13969e4eefa030b09ce5f3517
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: frontmatter do parecer 110-e2e-develop-vermelho (K-487, E2.38)

Intervalo `db2e29b..afea06d` do repositório do front (1 commit, `afea06d` `docs(qa): frontmatter do parecer 110-e2e-develop-vermelho (K-487)`). Diff: `docs/qa/110-e2e-develop-vermelho.md` (+15, 0 removidas). Nenhum código.

## Conferência

- **Corpo igual:** `git show db2e29b:docs/qa/110-e2e-develop-vermelho.md` comparado com o arquivo a partir da linha 16: idêntico. O diff só acrescenta as 15 linhas do bloco (14 do frontmatter e uma em branco).
- **Campos do ADR 0004 (tipo qa):** `tipo`, `contrato`, `pedido`, `branch`, `commit`, `parecer`, `escopo`, `bugs_*` e `data` presentes, no mesmo formato dos pareceres de QA vizinhos (ex.: `docs/qa/110-f13-compartilhar.md`).
- **Valores contra o texto:** `pedido: 110-ship-to-production` e `branch: fix/110-e2e-develop-vermelho` batem com o corpo e com o review do mesmo pedido (`docs/reviews/110-e2e-develop-vermelho.md`). `parecer: aprovado` e `bugs_*: 0` batem com "Nenhum defeito real da tela" e "Asserções mantidas". `escopo: completo` cobre os cinco testes da tabela.
- **Valores contra o histórico:** `git log -- docs/qa/110-e2e-develop-vermelho.md` dá `a8bde48` (2026-11-20) como o commit que criou o arquivo, e é ele que o frontmatter traz; `data: 2026-11-20` bate com esse commit.
- **`forge-check docs`** na worktree: `aviso: docs: base ilegível; estrito só no forge-check pr`, rc=0.

## Achados

- A1 (recomendado) docs/qa/110-e2e-develop-vermelho.md:6 · `commit: a8bde48` é a cópia rebaseada que entrou na develop pelo merge 590f34f e não está na `fix/110-e2e-develop-vermelho` do campo `branch`. Lá o mesmo patch é `c8fe2f9` (range-diff só muda autor e trailer), o SHA do review. Alinhar a `c8fe2f9`.

## Suíte

Só documentação; não há PR para a branch. A suíte inteira fica para o CI do PR. Este parecer não afirma CI verde.
