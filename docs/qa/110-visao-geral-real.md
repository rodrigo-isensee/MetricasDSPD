---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-visao-geral-real
commit: 9f85bfa1b84922554024a797820a18db2952506c
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---
# QA: 110-ship-to-production (E2.329, back da Visão geral com dado real)

A VISAO_GERAL passa a `real` (E2.321, P-110-52): na API real compõe só as partes de métricas reais (Operacional, Tático, Sustentação e as esperas FL1 e SUST). Estratégico, FL2 e FL3 saem em `semDadoReal` com o motivo, sem número. O O1 sem limite de WIP sai `sem-meta`, nunca `sem-referencia`. O modo mock segue com os 4 níveis e as 4 esperas. Sem especificação de UX nova; as obrigações vêm do brief.

## Critério → teste → resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Real omite Estratégico, FL2 e FL3 e os lista com motivo | visaoGeral.test.ts "omite o Estratégico, FL2 e FL3..." | partes mock fora do cálculo | passou; mutantes a e b morrem |
| Mock mantém 4 níveis e 4 esperas, sem `semDadoReal` | visaoGeral.test.ts "sem a opção (mock)..." | modo mock intacto | passou |
| O1 sem limite de WIP: `sem-meta`, valor nulo, sem alerta | visaoGeral.test.ts "O1 sem limite..." | limite de WIP ausente (H-12) | passou; mutante c morre |
| API real: corpo válido no schema, sem número nas partes sem dado, sem alerta E2/E3 | painel-real-f6.test.ts (E2.321) | contrato Zod, partes sem dado | passou |
| Sem alvos de prioridade: 200 "sem dado real" com o motivo dos alvos, nunca 503 | painel-real-f6.test.ts | alvos ausentes | passou |
| Mapa de origem: VISAO_GERAL real, demais fora do mapa seguem sem-dado | qa-f6-painel.test.ts; plataforma2.test.ts | lista exata de métricas reais | passaram |

## Execução (um arquivo por vez, worktree visao-geral-real, head 87494c03, vitest 5.1.0)
- packages/metricas/src/visaoGeral.test.ts: 8 passed, rc=0
- server/tests/painel-real-f6.test.ts: 67 passed, rc=0
- server/tests/qa-f6-painel.test.ts: 6 passed, rc=0
- server/tests/plataforma2.test.ts: 35 passed, rc=0

## Mutantes (cópia em /tmp/claude-1000/mut110, apagada depois; um por vez contra visaoGeral.test.ts)
- a) `const estrategicoReal = real('E2', 'E3')` por `= true` (Estratégico calcula no modo real): rc=1, `omite o Estratégico, FL2 e FL3...` cai, "expected [ 'operacional', 'tatico', …(2) ] to deeply equal [ 'operacional', 'tatico', …(1) ]".
- b) `if (real(x.id)) return` por `if (true) return` (FL2 e FL3 devolvem número em vez de `semDadoReal`): rc=1, o mesmo teste cai, "expected [ 'FL1', 'FL2', 'FL3', 'SUST' ] to deeply equal [ 'FL1', 'SUST' ]".
- c) `status: o1.statusMeta === 'sem-referencia' ? 'sem-meta' : o1.statusMeta` por `o1.statusMeta` (volta `sem-referencia`): rc=1, `O1 sem limite de WIP...` cai, "expected 'sem-referencia' to be 'sem-meta'".
- Os 3 mortos; a cópia foi restaurada (cmp igual) antes de cada mutante seguinte.

Não rodei vermelho-antes-do-verde contra a base (`forge-testes` é do Forge, não deste projeto); a prova de que os testes novos pegam o defeito são os mutantes acima. A suíte inteira fica para o CI do PR.

## Delta 87494c03..32b3a368 (E2.341: A1 do S1 sem escala_p e o front com semDadoReal)

Mudou no domínio do QA: `visaoGeral.ts` e `calcular.ts` (`s1SemEscala`), `servico.ts` (condição `escala_p` ausente), os testes novos de `visaoGeral.test.ts`, `painel-real-f6.test.ts` e `sem-dado-real.test.tsx`, e `VisaoGeralPage.tsx` (cartões por parte, faixa `parcial`).

### Critério → teste → resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| A1: sem `escala_p` o S1 não sai (indicador nem alerta) e a parte S1 leva o motivo; com escala segue | visaoGeral.test.ts "110 E2.330..."; painel-real-f6.test.ts "110 E2.330 (A1, S1 B)..." | `escala_p` ausente x presente | passaram; mutantes a (lib) e a2 (servidor) morrem |
| Parte sem dado real aparece no lugar, com título, "Sem dado real ainda" e motivo sem texto técnico | sem-dado-real.test.tsx (1) e "motivo desconhecido" | motivo desconhecido cai na frase genérica | passou |
| Faixa de atenção nunca diz "Nada pede atenção agora" com `semDadoReal` | sem-dado-real.test.tsx (A1) | lista de itens vazia | **não prova**: o mutante b sobrevive (A1 abaixo) |
| Nível ausente sem `semDadoReal`; mock com 4 níveis e 4 esperas | sem-dado-real.test.tsx (2) e (4); ramos; visao-geral | modo mock intacto | passaram |

### Execução (um arquivo por vez, worktree visao-geral-real, head 32b3a368, vitest 5.1.0)
- packages/metricas/src/visaoGeral.test.ts: 9 passed, rc=0
- server/tests/painel-real-f6.test.ts: 68 passed, rc=0
- server/tests/plataforma2.test.ts: 35 passed, rc=0
- web/src/features/visao-geral/sem-dado-real.test.tsx: 7 passed, rc=0
- web/src/features/visao-geral/ramos.test.tsx: 6 passed, rc=0
- web/src/features/visao-geral/visao-geral.test.tsx: 11 passed, rc=0
- A suíte inteira fica para o CI do PR (máquina carregada).

### Mutantes (cópia em /tmp/claude-1000/mut341-qa-2, apagada depois; um por vez, arquivo restaurado e conferido com cmp)
- a) `visaoGeral.ts`: `const s1Omitido = s1SemEscala !== undefined` por `= false` (S1 com número sem escala): rc=1, "110 E2.330: com s1SemEscala o S1 sai..." cai, "expected [ 'S2', 'S1', 'S2_P1' ] to deeply equal [ 'S2', 'S2_P1' ]". MORTO.
- a2) `servico.ts`: a condição `ac !== null && ac.base.chamados.some(... escala_p === undefined)` por `false` (o servidor nunca informa a escala ausente): rc=1, "110 E2.330 (A1, S1 B)..." cai, mesma asserção. MORTO.
- b) `VisaoGeralPage.tsx`: `estado={(semDado && semDado.length > 0) || tudoVazio ? 'parcial' : 'ok'}` por `estado={'ok'}` (a faixa volta a poder dizer "Nada pede atenção agora" com `semDadoReal`): sem-dado-real, ramos e visao-geral rodados, os 3 com rc=0. SOBREVIVEU.
- Diagnóstico de b: a fixture do teste (A1) filtra só `niveis` e mantém os alertas da base, então `itens` nunca fica vazio e a frase "Nada pede atenção" não aparece nem sem a correção. Sonda em cópia (`r.alertas = []` no teste): com o mutante cai (rc=1, "expected document not to contain element"); com o código original passa (rc=0). O código está certo; o teste não guarda a fronteira (lista de itens vazia, o caso real de nenhum alerta com parte sem dado).

## Delta 32b3a368..9f85bfa1 (E2.687: fallbacks inalcançáveis da Visão geral)

A1 resolvido: o commit 7bae79911 zera `r.alertas` na fixture. Reteste do mutante b (`estado={'ok'}`, cópia revertida): cai em "(A1) com parte sem dado real, a faixa de atenção nunca diz Nada pede atenção agora" (1 failed, 7 passed). MORTO.

O último commit (9f85bfa1) tira 4 fallbacks: `motivo` obrigatório em `LinhaEsperaSemDado`, `motivoS1` calculado uma vez e os dois spreads condicionais viram `motivo={m}`. O tipo `ItemEspera` garante `m: string` quando não há espera, então o texto mostrado é o mesmo de antes.

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Esperas da sustentação: com dado aparece a espera; sem dado, o motivo no lugar | sem-dado-real.test.tsx (5) | espera presente x ausente | passou |
| Dado real e esperas sem dado mostram os mesmos motivos | sem-dado-real, ramos, visao-geral | motivo desconhecido cai na frase genérica | passaram |

Execução (worktree visao-geral-real, head 9f85bfa1):
- web: vitest run src/features/visao-geral: 3 arquivos, 25 passed, rc=0; tsc --noEmit rc=0
- e2e (chromium): b3-sust-ei-vg.spec.ts K-025 e K-026: 11 passed
- A suíte inteira fica para o CI do PR.
