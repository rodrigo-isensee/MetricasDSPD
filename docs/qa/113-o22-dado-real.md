---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-o22-dado-real
commit: 3eda7eee8728365372623137888bad2d345b6d8d
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-24
---

# Parecer de QA: cache do O22 sem dado real (E18.39)

Diff 2d6a0625..3eda7eee: `servico.ts` (+4/-2: a versão de carga do BusinessMap ganha `:t<id>` da última carga do toque), `repositorio.ts` (+12, `lerUltimoToqueGravado`), um teste do autor e o changelog. Pedido de correção sem especificação de UX nova: sem plano antecipado; obrigações tiradas do brief e da regra K-545.

## Ambiente e limites

- Sem PostgreSQL aqui: a consulta nova roda contra o dublê (`criarDublePg`); o SQL real (`max(coleta_id)` sobre `ctl_coleta`, `coleta_id` bigint devolvido como texto) e o teste pg do repositório ficam ao assistente e ao check-run `bateria` do PR. Nenhum `.verde` local é citado como prova.
- Vitest com 1 worker; mutantes só numa cópia por `git archive` em pasta de `mktemp -d`.
- Teste novo do QA: `server/tests/primeiro-toque-versao-qa.test.ts` (7 casos, não commitado; o assistente commita).

## Critério, teste, resultado

| Critério (brief)                                                                  | Teste                                                                                                   | Fronteira protegida                            | Resultado |
| --------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------------------------- | --------- |
| Carga do toque fecha depois do 1º acesso: aguardando, depois dado real após o TTL | autor `a carga do toque fecha depois...`; QA `dentro do TTL ... no TTL exato aparece`                   | TTL-1 ms (ainda aguardando) e TTL exato (real) | passou    |
| Carga parcial com pendentes segue aguardando (K-545)                              | QA `carga parcial com pendentes` (id novo, marcador falso: recarrega e mantém o motivo)                 | versão muda sem o portão liberar               | passou    |
| Sem nenhuma carga do toque                                                        | QA `sem nenhuma carga do toque` (max nulo: versão `:t0`, sem recarga, segue aguardando)                 | vazio                                          | passou    |
| Outras métricas não mudam de número                                               | QA `outra métrica do BM não muda` (O1 igual antes e depois da mudança só do toque)                      | recarga sem efeito sobre outra métrica         | passou    |
| Base semeada igual                                                                | QA `base semeada (modo mock)` (a consulta do id nunca roda); autor `modo mock explícito`                | modo mock                                      | passou    |
| BM e Acelerato não se misturam                                                    | QA `a sustentação não entra na versão do toque` (leituras do Acelerato iguais após carga do toque)      | domínio da versão                              | passou    |
| Consulta só lê `ctl_coleta`, sem parâmetro nem dado de pessoa                     | QA `a consulta do id lê só ctl_coleta...` (tarefa, `sucesso`/`parcial`, `finalizado_em`, sem parâmetro) | filtro de status e de carga encerrada          | passou    |

## Vermelho antes do verde

Mutante M1 equivale à base (versão sem `:t`), com os testes do head, na cópia por `git archive`: 5 dos 7 do QA e o do autor caem (`Failed Tests 5` no arquivo do QA + o do autor no M4). Sem a implementação o teste falha; com ela, 11 de 11 (QA mais autor) e 7 de 7 (QA) passam.

## Mutação no diff (git archive, pasta própria, 1 worker)

| Mutante                                              | Resultado                                                                              |
| ---------------------------------------------------- | -------------------------------------------------------------------------------------- |
| M0 controle                                          | 11 passam                                                                              |
| M1 versão sem `:t`                                   | morreu (5 falham)                                                                      |
| M2 tira `this.real` (consulta em modo mock)          | morreu (`base semeada`)                                                                |
| M3 tira `dom === 'businessmap'` (entra no Acelerato) | sobreviveu na 1ª rodada; o teste `a sustentação não entra...` foi somado; agora morreu |
| M4 retorno fixo `'0'`                                | morreu (4 falham, incluindo o do autor)                                                |
| M5 tira `parcial` do filtro                          | morreu                                                                                 |
| M6 tira `finalizado_em IS NOT NULL`                  | morreu                                                                                 |
| M7 tarefa `cards` no lugar de `carga_toque`          | morreu                                                                                 |
| M8 `min` no lugar de `max`                           | morreu (6 falham)                                                                      |

Nenhum sobrevivente. Limite honesto: M5 e M6 morrem por inspeção do texto do SQL, não por comportamento (o dublê não executa SQL); o efeito de linha parcial sem `finalizado_em` só se prova no teste pg.

## Suíte do server (1 worker, sem `.pg`)

`primeiro-toque-versao-qa`, `primeiro-toque-servico`, `primeiro-toque-leitura`, `metricas`, `metricas.aquecimento`, `metricas.paridade`, `metricas.historico-bm`, `painel-real-f6`: 224 passam nos seis arquivos da rodada ampla (sem o do QA) e 11 passam nos dois do O22.

## Observações

- Custo: cada leitura da marca do BM (a cada 60 s, por domínio) faz uma consulta a mais; `max` sobre `ctl_coleta` filtrado por `tarefa`, tabela pequena. Sem achado.
- Parcial com pendentes recarrega a base do BM uma vez por carga nova do toque (versão muda); aceitável, o número das outras métricas não muda (teste acima).

Sem achados.
