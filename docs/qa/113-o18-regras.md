---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-o18-regras
commit: 6a7e168880344355b1c7b2ca4e6882d1456ce1f1
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-24
---

# Parecer de QA: O18, só bug ativo e o pai primeiro (E18.50)

Diff 2d6a0625..6a7e1688: `o18.ts` (filtro `m.ativo`), `normalizador.ts` (`origemDoBug`, pai primeiro), `criterios.ts` (versão `criterio-2026-11-24-o18-ativo-e-pai`), dois testes do autor. Obrigações: decisões 35b, 36b e 33a do brief, mais a marca de critério (T2.6). Sem especificação de UX nova: sem plano antecipado.

## Ambiente e limites

- Sem PostgreSQL; nada aqui depende dele. A suíte inteira é a do check-run `bateria` do PR (PR ainda sem run neste head); nenhum `.verde` local citado como prova.
- vitest com 1 worker, só os arquivos tocados; mutantes só numa cópia por `git archive` em pasta de `mktemp -d`, nunca na worktree.
- Testes novos do QA (não commitados; o assistente commita): `packages/metricas/src/businessmap/o18-qa-113-o18-regras.test.ts` (6 casos) e `server/tests/normalizador-o18-qa-113.test.ts` (4 casos).

## Critério, teste, resultado

| Critério (brief)                         | Teste                                                                              | Fronteira protegida                     | Resultado |
| ---------------------------------------- | ---------------------------------------------------------------------------------- | --------------------------------------- | --------- |
| Bug descartado não conta; ativo conta    | autor `O18 (35b)`; QA `só bug descartado`, `Defeito em produção ativo/descartado`  | descartado, ativo, os dois tipos de bug | passou    |
| Bug excluído não conta                   | QA `bug excluído (nunca entregue)` (`excluido_em` posto na base)                   | excluído, com ativo ao lado             | passou    |
| Pai 900 e relacionado 500 liga à 900     | autor (900 vs 500) e QA `pai 900 e relacionado 500` (sem `varias_entregas_bug`)    | pai com relacionado de id menor         | passou    |
| Só relacionados 900 e 500 liga à 500     | autor e QA `só relacionados` (com `varias_entregas_bug`)                           | sem pai, menor id                       | passou    |
| Sem vínculo fica de fora                 | QA `sem vínculo válido` (pai bug, não item, ausente, child, lista vazia e ausente) | vazio, tipo inválido; `bug_sem_entrega` | passou    |
| Pai inválido não tira relacionado válido | QA `pai inválido`                                                                  | pai bug e pai não item                  | passou    |
| Janela: 30 dias conta, 31 não            | QA `janela` (entrega+30d menos 1 min conta; mais 1 min e +31d não); autor B3/B4    | exatamente o limite, dos dois lados     | passou    |
| 33a: bug antes da entrega conta          | QA `33a`                                                                           | criado antes da entrega                 | passou    |
| Marca de critério no O18                 | QA `T2.6` (série e janela, hoje 2026-12-10, período 6m)                            | data da versão dentro de (início, fim]  | passou    |

## Vermelho antes do verde

Fontes da base (2d6a0625: `o18.ts`, `normalizador.ts`, `criterios.ts`) numa cópia, com os testes do head (4 arquivos, 123 testes): 7 caem, 116 passam.

```
× O18 (35b): bug descartado não conta; ativo conta; janela de 30 dias como antes
× 35b: bug excluído (nunca entregue) não conta, e bug ativo ao lado conta
× 35b: só bug descartado ou excluído deixa a entrega sem bug
× 35b: Defeito em produção ativo conta; descartado não
× T2.6: o O18 traz a marca do critério de 2026-11-24 na série e na janela
× O18 (pedido 105): ... várias: a de menor id          (autor, 36b)
× pai 900 e relacionado 500: liga à 900 (sem varias_entregas_bug...)
Tests  7 failed | 116 passed (123)
```

Controle no head: `Test Files 4 passed (4) · Tests 123 passed (123)`.

## Mutação no diff (cópia por `git archive`)

| Mutante                                     | Resultado            |
| ------------------------------------------- | -------------------- |
| M1 tirar o filtro `m.ativo`                 | morreu (4 testes)    |
| M2 janela 30 para 31                        | morreu (QA `janela`) |
| M3 inverter a precedência (`pai !== doPai`) | morreu (4 testes)    |
| M4 sem precedência (`filter(() => true)`)   | morreu (2 testes)    |
| M5 bug antes da entrega não conta           | morreu (QA `33a`)    |
| M6 versão fora de `VERSOES_DA_BIBLIOTECA`   | morreu (QA `T2.6`)   |
| M7 janela 30 para 29                        | morreu (2 testes)    |

Nenhum sobrevivente. A regra é de produto, não de controle do Forge: `forge-mutante` não se aplica.

## Achados

- A1 (recomendado) packages/metricas/src/core/criterios.ts:298 · o JSDoc do pedido 105 (O18 = c, "Data do PR") ficou acima de `VERSAO_CRITERIO_O18_ATIVO_E_PAI`, e `VERSAO_CRITERIO_O18_VINCULOS` ficou sem comentário. Mover o bloco para junto da sua constante e dar um próprio à nova.
