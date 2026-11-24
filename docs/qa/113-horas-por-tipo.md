---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-horas-por-tipo
commit: 7fe7360d92c944782d543d7ccbd2e77099429202
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA - horas por tipo, subgrupo e projeto (K-605 L3, E18.6)

Head real `7fe7360` (2 commits: `be1a005`, `7fe7360`). O `Revisar-sha` do brief é do back; revisado o head real. Sem PR: a suíte inteira fica para o CI.

## Execução

- `vitest run src/features/apontamento --maxWorkers=2 --coverage`: 22 arquivos, 296 testes, todos passam (inclui os 6 novos do QA). A tabela de cobertura do ambiente não lista o arquivo `CartaoDistribuicao.tsx` (só "All files"), então a cobertura vale por obrigação, não por percentual.
- Testes escritos pelo QA para as lacunas apontadas: `web/src/features/apontamento/horas-por-tipo-qa.test.tsx` (arquivo novo, sem commit; o assistente commita). eslint e tsc limpos.
- Mutante, cópia por `git archive` em `mktemp -d`: Sem tipo voltando ao ranking (`projetos: recebidas`, `semProjeto: undefined` em `CartaoDistribuicao.tsx`). Resultado: 5 testes caem (3 do autor, 2 do QA). Mutante morto.
- E2E, 1 worker, projeto chromium: `apontamento-ap-projeto-k299`, `apontamento-incompleto-063` e `apontamento-qa`: 64 passaram, 0 falharam (3,4 min); inclui axe WCAG 2.2 AA nas telas do Apontamento.

## Critério -> teste -> resultado

| Obrigação                                                                | Teste                                                                                               | Fronteira protegida    | Resultado |
| ------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- | ---------------------- | --------- |
| Sem tipo no BusinessMap fora do ranking e no fim da tabela               | `horas-por-tipo.test.tsx` (1o); QA: categorias do eixo sem Sem tipo                                 | linha especial         | ok        |
| Frase da linha: horas e parte do total                                   | `horas-por-tipo.test.tsx` (1o)                                                                      | 40%                    | ok        |
| Frase da linha só com horas quando a parte não vem                       | QA: frase da linha sem a parte do total                                                             | n=10, sem `%` nem `(`  | ok        |
| Frase de cima ignora Sem tipo (mesmo maior), Sem comentário, Sem projeto | autor (tipo, subgrupo); QA (projeto)                                                                | maior = linha especial | ok        |
| Frase de cima sem a parte do total traz horas e apontamentos             | QA                                                                                                  | n<20                   | ok        |
| Eixo em horas                                                            | QA: rótulo do eixo X = "horas"                                                                      | unidade                | ok        |
| Nada de nome de pessoa                                                   | QA (sem `@`) + `exportacao-fora`, `sem-fonte-metricas` + e2e CT-67                                  | n/a                    | ok        |
| Tabela acessível                                                         | QA: caption, `th scope` col/row, Sem tipo como último rowheader, região `tabindex=0`; e2e axe CT-65 | teclado                | ok        |

## Achados

Nenhum.
