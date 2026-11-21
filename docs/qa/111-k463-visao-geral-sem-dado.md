---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k463-visao-geral-sem-dado
commit: 594c238
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# QA: Visão geral com as partes sem dado real (K-463, E2.19)

Código testado na worktree `/home/rodrigoisensee/MetricasDSPD-wt/front-k463` (repositório do front), head `03f0421`. O diff do commit só toca `VisaoGeralPage.tsx` e `visao-geral/ramos.test.tsx`.

## Critério → teste → resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Parte listada aparece no lugar, com aviso e motivo, sem número | `ramos.test.tsx` "com semDadoReal contendo o Estratégico..." (cartão `nivel-estrategico`, linha `ei-resumo-fl3`, vizinho operacional intacto) | parte presente e parte ausente na lista | passa |
| Sem o campo, nada muda | `ramos.test.tsx` "sem o campo semDadoReal..." | campo ausente | passa |
| Leitor de tela anuncia o aviso | leitura de `EstadoSemDadoReal.tsx`: `role="status"`, ícone mais texto | n/a | conferido por leitura, sem teste de leitor |
| 375 e 1280 px sem rolagem horizontal; axe AA com semDadoReal | nenhum spec E2E injeta `semDadoReal` na Visão geral | viewport | não coberto (A1) |

## Execução
- vitest `src/features/visao-geral`, 2 workers: 2 arquivos, 19 testes, todos passaram.
- E2E de `e2e/`, chromium, 1 worker (`tests/b3-sust-ei-vg.spec.ts` e `tests/b3-a11y-evidencias.spec.ts`): 34 passaram, 0 falhas. O SUS-17 passou nesta árvore.
- Mutante: `const semDado = d?.semDadoReal` trocado por `undefined` (ignorar o campo). `ramos.test.tsx` caiu 1 de 8 ("com semDadoReal contendo o Estratégico..."). Mutante morto. Arquivo restaurado, sem diff na worktree.
- Vermelho antes do verde: o mutante equivale à base (a página ignorava o campo), e o teste novo cai nele.

## Delta E2.23 (head `594c238`: S1 e faixa de atenção)
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| S1 sem dado real aparece no cartão Sustentação, com aviso e motivo, sem número | `ramos.test.tsx` "formato real: S1 em semDadoReal..." | parte S1 só no cartão Sustentação | passa |
| Faixa parcial com parte sem dado | "nível ausente em niveis e presente em semDadoReal..." | alertas vazios mais 1 parte sem dado | passa |
| Faixa com os 4 níveis sem dado | "todos os níveis sem dado real..." | todos os níveis | passa |
| Sem o campo, nada muda | "com alertas vazios e sem semDadoReal..." | campo ausente | passa |

- vitest `src/features/visao-geral`, 2 workers: 2 arquivos, 23 testes, todos passaram.
- E2E chromium, 1 worker (b3-sust-ei-vg e b3-a11y-evidencias): 34 passaram, 0 falhas.
- Mutante: `estado={estadoDaFaixa}` trocado por `estado="ok"`. Caíram 2 testes (parcial e 4 níveis). Morto; arquivo restaurado, sem diff.
- Lacuna (A2): os testes só afirmam a ausência de "Nada pede atenção"; trocar `parcial` por `sem-dado-real` (ou o inverso) não derruba nenhum (A2).

## Achados
- A1 (recomendado) e2e/tests/b3-sust-ei-vg.spec.ts:216 · nenhum E2E injeta semDadoReal na Visão geral, então rolagem horizontal em 375/1280 px e axe AA com o aviso ficam sem prova automatizada. Criar spec (no commit do autor) com o campo no mock.
- A2 (recomendado) web/src/features/visao-geral/VisaoGeralPage.tsx:277 · os testes não distinguem parcial de sem-dado-real; só checam que "Nada pede atenção" some. Afirmar o texto de cada estado da faixa nos dois testes.
