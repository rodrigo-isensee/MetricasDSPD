---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k535-testes-processo-filho
commit: 842b23c23837ada74cd1e6883b097b5f89878861
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: projeto vitest `filho` em série (K-535; E1.196)

- Branch `fix/112-k535-testes-processo-filho`, base `develop` em `675df105`, head `842b23c2`. Diff: 1 arquivo, `server/vitest.config.ts` (+38 −2). Classe N.
- Só configuração de teste: sem regra, sem guarda nova (nenhum `if`, `||`, `return` de erro), sem mutante a declarar. Nenhum `testTimeout` mudou (segue 30000).
- Faz o que o cartão pede: os 16 arquivos que sobem entrada com `tsx` como processo filho saem do projeto `unit` e vão para o projeto `filho`, com `fileParallelism: false` e `sequence.groupOrder: 1` (roda depois de `unit` e `pg`, que ficam no grupo 0).

## Conferências

1. **Lista FILHO completa.** `grep -rlE "spawn|execFile|execSync|exec\(|fork\(|execa|child_process|tsx"` em `server/tests/*.test.ts`, fora dos `*.pg.test.ts`: 34 arquivos. Os 16 da lista sobem `node --import tsx <entrada>` (conferido em `apm-partida`, `coleta-nomes-env`, `job`, `preparar-versao`, `ref-sync-tudo` e nos `*-entrada`). Dos 18 restantes, 15 só casam por `RegExp.exec`, pela string `tsx` num texto esperado ou por `not.toContain('spawnSync')`; 2 sobem processo filho sem `tsx` (`backup-script`: `bash`; `gerador-sql-recusa`: `node` num `.mjs`), fora do critério do cartão. Os testes que importam `src/plataforma/job.ts` fora da lista (`coleta-ac-trava`, `coleta-bm-sinal`, `vm-preparar`) usam só `CODIGO`, `passosPresentes` ou mock, sem `spawn`.
2. **Nenhum teste sumiu nem roda duas vezes.** `vitest list --filesOnly --json` com a configuração da base (`675df105`) e com a do head: 226 arquivos nos dois; antes `unit` 160, `pg` 66; depois `unit` 144, `filho` 16, `pg` 66; conjunto de arquivos igual (diferença vazia nos dois sentidos), nenhum arquivo em dois projetos.
3. **Cobertura.** O bloco `coverage` não mudou (`include: src/**/*.ts`, mesmas exclusões e limiares de 100%); `pronto` → `cobertura` → `vitest run --coverage` continua um só `vitest run` sobre os três projetos, com o mesmo conjunto de arquivos de teste. Logo mede os mesmos arquivos com os mesmos testes.
4. **Tempo.** Uma rodada `vitest run --maxWorkers=4` no head, sem PG (projeto `pg` pulado): 3083 passam, 403 pulados (3486), 160 arquivos passam, 66 pulados; 163,7 s, sem timeout. Bate com a contagem do autor. Não medi a base de novo (o brief pede uma rodada). O custo da série é o dos 16 arquivos no fim, que o autor mediu em 68 s com carga 9; com `filho` em grupo próprio, o tempo de parede cresce no máximo esse trecho, sem disputar núcleo com o `unit`.
5. `forge-check docs` na worktree: rc 0 (único aviso é da branch `forge/upgrade-0.47.14`, fora deste pedido).

## Achados

- A1 (recomendado) server/vitest.config.ts:6 · A lista FILHO é manual: teste novo que suba entrada com `tsx` cai no `unit` sem aviso e volta a disputar núcleo. Sugestão: sufixo `*.filho.test.ts` como o `*.pg.test.ts`, ou teste que falhe se um arquivo fora da lista usar `--import tsx` com `spawn`/`execFile`.
