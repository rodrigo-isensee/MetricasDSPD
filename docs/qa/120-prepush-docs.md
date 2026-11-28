---
tipo: qa
contrato: 1
pedido: 120-zerar-backlog
branch: chore/118-prepush-docs
commit: e3d3fcebd09c388d8c03acc5a9401f2647a328b5
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-28
---
# QA: pre-push só de documentos (PRE-PUSH = a, K-776)

Head e3d3fcebd sobre bd47d2441. O `.githooks/pre-push` é travado: nada foi alterado nele. Só teste leve (carga 6,29 e 4,4 GB disponíveis na hora; nenhum E2E, nenhuma suíte).

## Regra sob teste
O hook pula lint e typecheck quando, em todo alcance do envio (remoto..local para ref existente; merge-base de origin/develop..local para ref nova), há mudança e nenhuma fora de `docs/` (raiz) e de `*.md`. Alcance vazio, erro do git ou ref nova sem merge-base: não pula.

## Execução
- `bash scripts/pre-push.test.sh`: 10 casos, todos `ok`, zero `FALHOU` (erro de lint em server/, server/ limpo, K-776 duas vezes, só docs em ref nova, só docs em ref existente, misto, renomear .ts para docs/*.md, sem origin/develop, alcance vazio).
- Casos extras, em repositórios descartáveis com o hook real e o harness do teste (script em área temporária, fora da branch): 8 verificações, todas `ok`, `falhas=0`.

| Caso extra | Esperado | Resultado |
|---|---|---|
| X1 `README.md` na raiz e `server/src/NOTA.md` (.md fora de docs/), com .ts de erro na árvore | pula | ok |
| X2 `docs/script.ts` (em docs/, não .md) com marca de erro | pula (docs/ inteiro conta) | ok |
| X3 `server/docs/x.ts` (docs/ aninhado) | não pula, lint roda | ok |
| X4 `server/src/a.md.ts` | não pula | ok |
| X4b `server/src/B.MD` (extensão maiúscula) | não pula (conservador) | ok |
| X5 renomear `server/src/s.ts` para `README.md` (código sai da árvore) | não pula | ok |
| X5b renomear `docs/a.md` para `server/src/a.ts` | não pula | ok |
| X6 renomear `docs/a.md` para `docs/b.md` | pula | ok |

## Observações (não são achados)
- X2: um `.ts` dentro de `docs/` não passa por lint no pre-push. É o que a decisão do dono diz ("muda docs/ ou arquivos .md") e a CI roda os dois no PR; registrado só para o dono saber que `docs/` conta inteiro, não só `.md`.
- X4b: `.MD` maiúsculo não conta como documento (pathspec sensível a caixa); falha para o lado seguro.

## Resultado
Aprovado, sem achado. Nenhum defeito no hook; nenhum diff sugerido ao dono.
