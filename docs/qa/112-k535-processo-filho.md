---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k535-testes-processo-filho
commit: 842b23c23837ada74cd1e6883b097b5f89878861
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-535 (projeto vitest `filho`, em série, para os 16 testes que sobem entradas)

Diff conferido contra a base 675df105: um arquivo, `server/vitest.config.ts` (lista `FILHO` de 16 arquivos, projeto `filho` com `fileParallelism: false` e `sequence.groupOrder: 1`, `unit` exclui `FILHO`). Sem teste novo: a mudança é de configuração e a obrigação é a do brief (o problema do cartão sumiu, nada deixou de rodar). Sem gatilho de segurança.

## Critério → teste → resultado

| Obrigação                               | Prova                                                                                         | Fronteira protegida               | Resultado                                                                                                                             |
| --------------------------------------- | --------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Zero timeouts sem carga                 | `vitest run --project filho --maxWorkers=4`                                                   | série dos 16 arquivos             | 16 arquivos, 126 passed, 0 falhos, 56 s                                                                                               |
| Zero timeouts com carga                 | mesma rodada com 8 worker_threads em laço, num só processo node, por 20 s, iniciada 1 s antes | núcleos disputados                | 126 passed, 0 falhos, 69 s; nenhuma ocorrência de "timed out" ou "timeout" no JSON                                                    |
| Contagem por arquivo igual à da develop | `vitest list --json`: config da base (`--project unit`) contra `unit` + `filho` do head       | nenhum teste perdido ou duplicado | base 2058 testes em 160 arquivos; head 1957 (144) + 101 (16) = 2058; diferença por arquivo: nenhuma; sobreposição unit/filho: nenhuma |
| Mutante: tirar arquivo de FILHO         | cópia temporária do config sem `tests/job.test.ts` (removida depois)                          | a lista FILHO decide a partição   | job.test.ts: 0 testes em `filho`, 27 em `unit`; unit 1984 + filho 74 = 2058 (total intacto)                                           |

Observação: `list` conta 101 testes estáticos no filho e a execução reporta 126 (casos gerados em tempo de execução); a comparação com a develop usou o mesmo método (`list`) nos dois lados.

## Execução (local, sem pronto e sem pg)

No máximo 4 workers; carga artificial só nos 20 s citados. A suíte inteira fica para o CI do PR (sem PR ainda, sem `gh pr checks`).
