---
tipo: qa
contrato: 1
pedido: 120-zerar-backlog
branch: fix/120-k671-k738-filtro-equipe
commit: 6cc2605be
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-28
---

# QA - W6-8 revalidação (K-671 e K-738)

Delta revisado: só o commit 6cc2605be (worktree w6-8, head igual ao remoto). Só teste leve (ordem do dono de 27/11): carga 11,15 e 6,8 GB disponíveis na hora da rodada, vitest de 1 arquivo por vez, tsc de um pacote, eslint do diff. A suíte inteira roda no CI do PR; sem PR no remoto, `- ci: não verificável (sem PR em fix/120-k671-k738-filtro-equipe)`.

## Execução (head 6cc2605be)
| Obrigação | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| Setor não atua em T7, T9, EI_FL2, FL3 e T14; atua em EI_FL1 | web/src/features/painel/setor-aplicaveis.test.ts | 5 de 5 verdes | lista de aplicabilidade por cartão |
| EI-FL1 segue recortado por equipe (K-671: só FL2 e FL3 ignoram) | businessmap.test.ts, "EI-FL1 segue recortado por equipe" | verde no head | equipe vazia (55) vs equipe fluig (25) |
| tsc packages/metricas e web | tsc --noEmit | sem saída, sem erro | n/a |
| eslint do diff (3 arquivos) | eslint | sem saída, sem erro | n/a |

## Mutação (cópia do ei.ts, restaurada com git checkout; árvore limpa depois)
- `semEquipe: nivel !== 'FL1'` para `semEquipe: true` (ei.ts:76): teste cai ("expected 55 to be 25"). Pego.
- Observação de método: a primeira tentativa (`semEquipe: false`) é equivalente para o FL1 e sobreviveu, como esperado; não vale como mutante. Foi aplicada na árvore e desfeita na hora; o mutante válido acima também.

## Fechamento do achado do review (A1)
EI_FL2, T7 e T9 passaram para a lista "não atua" no teste de setor; o comentário de propsCartao.ts:16 agora diz o mesmo; o fragmento de changelog foi renomeado sem mudar conteúdo.

Parecer: aprovado.
