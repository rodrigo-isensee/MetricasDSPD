---
tipo: qa
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-graficos-muitas-categorias
commit: 81fa382859ad2ffa97c10a2f4bfcba3628c71372
parecer: reprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - frase do S12 nomeia o sistema (E4.4)

Escopo: commit 81fa382 (`sustentacao.tsx`, `leitura-s12.test.ts`, `ramos.test.tsx`). Sem PR e sem check-run `bateria`: a suíte inteira fica para o CI do PR. Aqui rodaram só os comandos do brief e os mutantes.

Ressalva de ambiente: a worktree tinha edição alheia não commitada (`web/src/components/charts/Barras.tsx`, `TooltipTema.tsx`, `agruparMaiores.ts`, outra instância). Todas as execuções abaixo rodaram com ela presente; o head 81fa382 puro não foi isolado.

## Critério -> teste -> resultado
| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| A frase abre com o nome do sistema, inteiro | `leitura-s12.test.ts` "nome longo aparece inteiro" | nome longo cortado ou alterado | ok |
| Maior grupo sem nome: a frase diz que não há sistema informado | `leitura-s12.test.ts` "nome vazio ou só espaços"; `ramos.test.tsx` S12 maior grupo sem nome | vazio e só espaços (`''`, `'   '`) | ok |
| Grupos `''` e `'  '` somam num só (trim na agregação) | `ramos.test.tsx` (100 + 65 = 165) | espaços criando grupo à parte | ok |
| O gráfico mostra "Sem sistema informado" no grupo sem nome | nenhum teste assere o rótulo | rótulo vazio no eixo | SEM TESTE (A1) |
| Painel de Sustentação sem regressão (E2E) | `complementares`, `sustentacao-no-operacional`, `-qa` | n/a | 111 passou, 2 falhas (A2) |

## Execução
- `cd web && npx vitest run src/features/complementares/leitura-s12.test.ts src/features/complementares/ramos.test.tsx` -> rc=0, `Tests 42 passed (42)`.
- `cd e2e && npx playwright test --project=chromium --workers=1 tests/complementares.spec.ts tests/sustentacao-no-operacional.spec.ts tests/sustentacao-no-operacional-qa.spec.ts` -> `111 passed (9.3m)`, `2 failed`: `sustentacao-no-operacional.spec.ts:451` (CA-20, alvo de 44 px a 375) e `sustentacao-no-operacional-qa.spec.ts:571` (CT-51, 375 px).
- As 2 falhas não vêm deste commit: com `sustentacao.tsx` de HEAD~1 reposto, as mesmas duas falham (`2 failed`, `2 passed`). Falha de altura de `label` do seletor de visão a 375 px (`sustentacao-no-operacional.spec.ts:467`). Arquivo restaurado depois, sem commit.

## Mutantes (feitos à mão, revertidos com git checkout do arquivo)
| Id | Mutação em `sustentacao.tsx` | Resultado |
|---|---|---|
| M1 | `x.sistema.trim()` -> `x.sistema` (agregação) | morreu: `ramos.test.tsx` S12 maior grupo sem nome (`1 failed`) |
| M2 | `sistema.trim()` -> `sistema` em `leituraS12` | morreu: `leitura-s12.test.ts` "nome vazio ou só espaços" (`1 failed`) |
| M3 | `rotulo: sistema \|\| SEM_SISTEMA_S12` -> `rotulo: sistema` | SOBREVIVEU: `42 passed` |

Vermelho antes do verde: M1 e M2 (tirar o trim) derrubam um teste cada, o que prova que os testes novos falham sem a correção. Sem PR, o `forge-testes --vermelho` não se aplica a este projeto.

## Achados
- A1 (bloqueante) web/src/features/complementares/sustentacao.tsx:388 · o rótulo "Sem sistema informado" do gráfico não tem teste: o mutante M3 sobrevive. O brief exige que o gráfico o mostre. Falta assertar o rótulo no `ramos.test.tsx`.
- A2 (recomendado) e2e/tests/sustentacao-no-operacional.spec.ts:467 · CA-20 e CT-51 falham a 375 px, também sem este commit, com a edição alheia presente. Reconferir no CI do PR e abrir cartão se persistir.
