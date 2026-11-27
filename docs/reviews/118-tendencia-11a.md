---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: feature/118-tendencia-11a
commit: 17787693c1dc7ca756382736293d18bcee0bcf2d
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Revalidação do code review: tendência da Sustentação, S2 e Pede atenção pela 11a (E6.547)

Branch `feature/118-tendencia-11a` do repositório do front (gitlab-front). Volta do parecer E6.536 (head `cadb6832`, reprovado pelo A1). Head revisado `17787693`, igual ao `git ls-remote gitlab-front`; contém a `develop` do front atual (`93943aaa`). Sem MR aberto (`glab mr list`).

## Delta lido

- **`dbeda164`** (volta E6.541, 5 arquivos, +29/-3):
  - A1 cai: `numeroS2` (`modelo.ts:307`) preenche `pequena` com `avisoPequenasS2(prioridadesPequenasS2(...))` quando há prioridade de amostra pequena e m > 0; o aviso lista p e cada n, no plural certo. O `NumeroChave.tsx:128` já mostra `pequena` junto do número. Testes: o caso da série confere o texto no cartão e o caso só com prioridade grande confere `pequena` indefinido (os dois ramos da guarda).
  - A2 cai: `vazio` e `vazioJanela` dizem "teve chamado resolvido", sem a regra antiga; teste de `componentes.test.tsx` ajustado.
  - A3 cai: `atencao.test.ts` ganhou o caso misto (célula grande dentro e pequena fora na mesma prioridade conta em k, em m e em p).
- **`17787693`** (merge da develop `93943aaa`): `git diff-tree --cc` vazio, sem conflito.

## Execução (só teste leve, ordem do dono de 27/11 15:35)

- `npx tsc -b` em `web/`: rc 0.
- `eslint` nos 5 arquivos de `dbeda164`: rc 0. `prettier --check` nos 5: "All matched files use Prettier code style!".
- `vitest run atencao.test.ts resumo/modelo.test.ts resumo/componentes.test.tsx --maxWorkers=1` (rodado com a carga abaixo de 8): 3 arquivos, 75 testes verdes.
- ci: pendente (sem MR aberto); o merge exige o CI verde do MR.
