# Nota da referência do hash da base mock

Referência regravada em 2026-10-16 (pedido 011, B11a), por `npm run hash-base -- --salvar ...`, conforme `docs/qa/gate-do-autor.md` (mudança intencional do hash).

|                 | antes (fase A) | agora (B11a)       |
| --------------- | -------------- | ------------------ |
| hashBase        | 924448d4       | 68a67741           |
| hashBusinessMap | f780e90f       | 4540bc56           |
| hashAcelerato   | 0113e077       | 0113e077 (intacto) |
| cards           | 5788           | 5792               |
| chamados        | 6062           | 6062               |

Motivo: o B11a (alvos por métrica no pós-processamento `businessmap/tambem`: O24 com `criado_em` permutado, O23 com início recuado, retornos do O21) muda só o BusinessMap. Os 4 cards a mais vêm do passo `projetos` (E9), que soma 4 projetos aprovados e não iniciados (idades 95, 140, 200 e 255 dias úteis). Decisão do tech-lead; QA aprovou.

## Regravação de 2026-11-12 (pedido 099, D3, volta 3)

|                 | antes    | agora              |
| --------------- | -------- | ------------------ |
| hashBase        | 68a67741 | de6a8953           |
| hashBusinessMap | 4540bc56 | 4540bc56 (intacto) |
| hashAcelerato   | 0113e077 | 20541e9d           |

Motivo: o D3 (Q-099-11) acrescenta a unidade de cada prazo (`unidade_primeiro_atendimento`, `unidade_restauracao`) a `AlvoPrioridade`; o gerador do Acelerato copia `ALVOS_PADRAO` em `config.alvos`, então a config do mock ganha os dois campos. Chamados e BusinessMap não mudam (cards 5792 e chamados 6062 iguais). Consequência legítima do D3.

Hashes da escala 0,2 (só nos testes do mock, fora da linha de base): base 824092e4 para 345c5682; `ac` 39b4b005 para 34151797. Mesmo motivo (unidade dos prazos em `config.alvos`).

## Regravação de 2026-11-13 (pedido 099, D3b, E3.100)

|                 | antes    | agora              |
| --------------- | -------- | ------------------ |
| hashBase        | de6a8953 | dd6787b1           |
| hashBusinessMap | 4540bc56 | 4540bc56 (intacto) |
| hashAcelerato   | 20541e9d | b047a163           |

Motivo: o D3b (Decisão 13) passa o dia útil da Sustentação a 528 min (08:00-12:00 e 13:00-17:48) e os alvos em dias a dias x 8,8 h; o mock do Acelerato mede pelo calendário novo. BusinessMap, cards (5792) e chamados (6062) não mudam. Regravada por `npm run hash-base -- --salvar` (e2e), como no D3 do PR 364. Consequência legítima do D3b (achado A1 do QA).

## Regravação de 2026-11-13 (pedido 099, K-314 B1, E3.180)

|                 | antes    | agora              |
| --------------- | -------- | ------------------ |
| hashBase        | dd6787b1 | 52378641           |
| hashBusinessMap | 4540bc56 | 4540bc56 (intacto) |
| hashAcelerato   | b047a163 | 930570e9           |

Motivo: o K-314 B1 acrescenta `exibir_primeiro_atendimento` e `exibir_restauracao` (min, h ou dia) a `config.alvos` do mock do Acelerato. BusinessMap, cards (5792) e chamados (6062) não mudam. Regravada por `node scripts/hash-base-mock.mjs --salvar`. Consequência legítima do K-314 B1 (achado A1 do review 63aeca3).

## Regravação de 2026-11-15 (pedido 105, S11 D6a, E6.32)

|                 | antes    | agora              |
| --------------- | -------- | ------------------ |
| hashBase        | 61ce1180 | b6a3c384           |
| hashBusinessMap | 8d47d431 | 8d47d431 (intacto) |
| hashAcelerato   | 930570e9 | 797abc95           |

Motivo: o D6a põe o domínio real do D1 no gerador do Acelerato (`avaliacao_problema` "Não aplicável" passa a "Não aplicável e com justificativa"). BusinessMap, cards (5792) e chamados (6062) não mudam. Regravada por `node scripts/hash-base-mock.mjs --salvar` (em e2e). Consequência legítima do D6a; o gate do CI reprovou o hash antigo, como o brief previu.

## Regravação de 2026-11-16 (pedido 105, PR 490, E7.205)

|                 | antes    | agora              |
| --------------- | -------- | ------------------ |
| hashBase        | b6a3c384 | ef67b23e           |
| hashBusinessMap | 8d47d431 | 1f3e6fd7           |
| hashAcelerato   | 797abc95 | 797abc95 (intacto) |

Motivo: a prioridade nativa do BusinessMap (campo de urgência, faixa Sem prioridade) muda os cards do mock do BusinessMap; Acelerato, cards (5792) e chamados (6062) não mudam. Regravada por `node scripts/hash-base-mock.mjs --salvar` (em e2e), pelo QA, como o brief E7.205 pediu. Consequência legítima da prioridade nativa (achado A2 do parecer).

## Regravação de 2026-11-16 (pedido 105, motivos de bloqueio do BusinessMap, E7.184 e E7.210)

|                 | antes    | agora              |
| --------------- | -------- | ------------------ |
| hashBase        | b6a3c384 | 88a5c095           |
| hashBusinessMap | 8d47d431 | 08e2b5e2           |
| hashAcelerato   | 797abc95 | 797abc95 (intacto) |

Motivo: o gerador do BusinessMap passa a usar os 11 motivos de bloqueio habilitados (ids 1 a 3, 6, 7 e 9 a 14) e `MOTIVOS_FORNECEDOR`, no lugar dos 7 do briefing (decisão B do dono). Acelerato, cards (5792) e chamados (6062) não mudam. Regravada por `node scripts/hash-base-mock.mjs --salvar ../docs/qa/evidencias/hash-base-fase-a.json` (em e2e). Consequência legítima da decisão B; fecha o achado A2 do QA.

## Regravação de 2026-11-16 (pedido 105, merge da develop nos motivos de bloqueio, E7.253)

|                 | antes                                   | agora              |
| --------------- | --------------------------------------- | ------------------ |
| hashBase        | ef67b23e (develop) e 88a5c095 (motivos) | 61a511eb           |
| hashBusinessMap | 1f3e6fd7 (develop) e 08e2b5e2 (motivos) | 69f65344           |
| hashAcelerato   | 797abc95                                | 797abc95 (intacto) |

Motivo: as duas regravações acima (prioridade nativa do E7.205 e motivos de bloqueio do E7.184) mudam o gerador do BusinessMap em pontos diferentes; juntas no merge dão um hash novo. Escala 0,2 passa a e8035bf0 e a base do BusinessMap sem passos do "também" a 858acf56. Acelerato, cards (5792) e chamados (6062) não mudam. Regravada por `node scripts/hash-base-mock.mjs --salvar ../docs/qa/evidencias/hash-base-fase-a.json` (em e2e) pelo tech-lead no merge.

## Regravação de 2026-11-16 (pedido 105, O27 causa raiz dos bugs sobre a develop, E7.218)

|                 | antes              | agora              |
| --------------- | ------------------ | ------------------ |
| hashBase        | 61a511eb (develop) | c2340ec0           |
| hashBusinessMap | 69f65344 (develop) | 7987cda5           |
| hashAcelerato   | 797abc95           | 797abc95 (intacto) |

Motivo: `dim_card` ganha `causa_raiz` na biblioteca e o gerador do BusinessMap preenche o campo nos bugs (Bug interno e Defeito em produção) por uma regra determinística do número do card, sem sortear. Junto da base da develop (prioridade nativa e motivos de bloqueio) dá um hash novo. Escala 0,2 passa a cd0baeed e a base do BusinessMap sem passos do "também" a f83ae813. Cards (5792) e chamados (6062) não mudam; o Acelerato não é tocado. Regravada por `node scripts/hash-base-mock.mjs --salvar ../docs/qa/evidencias/hash-base-fase-a.json` (em e2e).

## Regravação de 2026-11-19 (pedido 110, lote 3, K-298 equipe pequena na semente)

|                 | antes    | agora              |
| --------------- | -------- | ------------------ |
| hashBase        | c2340ec0 | f7a52f35           |
| hashBusinessMap | 7987cda5 | 3cd376da           |
| hashAcelerato   | 797abc95 | 797abc95 (intacto) |
| cards           | 5792     | 5029               |

Motivo: `reduzirEquipePequena` deixa Marketing e Vendas com menos de 20 itens na janela de 12 semanas (1ª de cada 3 stories, com subtarefas e bugs filhos); as outras equipes saem como antes e o Acelerato não é tocado. Regravada por `node scripts/hash-base-mock.mjs --salvar ../docs/qa/evidencias/hash-base-fase-a.json` (em e2e).

## Regravação de 2026-11-19 (pedido 110, O14 pela Origem da demanda, E2.410)

|                 | antes    | agora              |
| --------------- | -------- | ------------------ |
| hashBase        | c2340ec0 | 5780b6fb           |
| hashBusinessMap | 7987cda5 | 01d1a464           |
| hashAcelerato   | 797abc95 | 797abc95 (intacto) |

Motivo: o gerador do BusinessMap passa a preencher `origem_campo49` (campo 49, as 6 opções) nos cards (E2.398); o Acelerato não é tocado. Cards (5792) e chamados (6062) não mudam. Regravada pelo QA por `node scripts/hash-base-mock.mjs --salvar ../docs/qa/evidencias/hash-base-fase-a.json` (em e2e) sobre o head 9b9290b4; `--comparar` confirmou ("OK: base mock idêntica à linha de base.", rc=0). Consequência legítima do O14 pela Origem da demanda.

## Regravação de 2026-11-20 (pedido 111, E4.20: merge da develop na fix/110-o14-mapa-real)

|                 | antes (develop) | agora              |
| --------------- | --------------- | ------------------ |
| hashBase        | f7a52f35        | 1e620137           |
| hashBusinessMap | 3cd376da        | 8e8e31a8           |
| hashAcelerato   | 797abc95        | 797abc95 (intacto) |
| cards           | 5029            | 5029               |

Motivo: as duas regravações de 2026-11-19 acima (K-298 na develop e O14 pela Origem da demanda nesta branch) foram feitas a partir da mesma base (c2340ec0); com as duas juntas, a base passa a ter a equipe pequena e o campo 49 ao mesmo tempo. Regravada por `node scripts/hash-base-mock.mjs --salvar ../docs/qa/evidencias/hash-base-fase-a.json` (em e2e) com o merge resolvido; os hashes dos testes do mock (base 1e620137, escala 0,2 32f764f6) passam.

## Regravação de 2026-11-24 (pedido 113, E18.56: campo saiu_backlog_em no mock)

|                 | antes    | agora              |
| --------------- | -------- | ------------------ |
| hashBase        | 1e620137 | e48e6b79           |
| hashBusinessMap | 8e8e31a8 | 8ac4422e           |
| hashAcelerato   | 797abc95 | 797abc95 (intacto) |

Motivo: o campo `saiu_backlog_em` entrou na base do mock (relógios novos, lotes L1 a L4); escala 0,2 de 32f764f6 para fb340c5d. Regravada por `node scripts/hash-base-mock.mjs --salvar ../docs/qa/evidencias/hash-base-fase-a.json` (em e2e); `--comparar` confirmou. Mudança mecânica, sem regra nova.

## Regravação de 2026-11-28 (pedido 120, opção a da base congelada, E1.194)

Data em que o dono autorizou a regravação: 2026-11-28 (05:50).

|                 | antes (referência de 2026-11-24) | agora    |
| --------------- | -------------------------------- | -------- |
| hashBase        | e48e6b79                         | 829a31b4 |
| hashBusinessMap | 8ac4422e                         | 36c078d4 |
| hashAcelerato   | 797abc95                         | a0d024d4 |
| cards           | 5029                             | 5029     |
| chamados        | 6062                             | 6062     |

Motivo: a base mock mudou por três alterações da develop depois da regravação de 2026-11-24, todas por decisão do dono. A referência não acompanhou, e o gate da base congelada acusa a diferença.

1. K-592 L5 (commit ca47f9289): `CRITERIOS_MOCK`, decisões do dono de 23/11 às 14:36 e às 16:53.
2. `saiu_backlog_em`, decisão 32a do dono de 24/11 às 20:34: o campo estava gravado errado no commit 15ab40f1b e foi corrigido.
3. K-623b L1 (commit 9d9e19c24, reescrito em 6c8f36fc9), decisões do dono de 26/11 às 22:01 e de 27/11 das 09:27 às 09:29.

Os três hashes acima são o resultado somado das três mudanças; os valores intermediários de cada uma não foram medidos, então esta nota não atribui a cada mudança a sua parcela. Regravada por `node ../tools/fronteiras/hash-base-mock.mjs --salvar ../docs/qa/evidencias/hash-base-fase-a.json` (em e2e) sobre a develop 915d07e52; `--comparar` confirmou ("OK: base mock idêntica à linha de base."). Nada foi enviado.
