---
tipo: qa
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: fix/098-k439-sql-por-migracao
commit: ac407bf93f866e505799c6f5f9fb3528dc777cad
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---
# Parecer de QA - K-439 (SQL de implantação por migração)

## Escopo
Teste estático `server/tests/migracoes.estatico.test.ts`, bloco "SQL de implantação": toda migração tem `deploy/sql/<nome>.sql`; exceções (`SEM_SQL_DE_IMPLANTACAO`) só de migração existente e com motivo; `consolidado.sql` registra todas as migrações. Fora: pronto e suíte completa (ficam para o CI do PR).

## Execução
`cd server && npx vitest run tests/migracoes.estatico.test.ts` no head `ac407bf`: 26 aprovados, 0 falhos.

## Obrigação → teste → resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Toda migração tem deploy/sql | "toda migração tem deploy/sql/<mesmo nome>.sql" | migração sem arquivo | passa; cai no mutante 1 |
| Consolidado registra cada migração | "o consolidado.sql registra a última migração (e as demais)" | linha VALUES ausente | passa; cai no mutante 2 |
| Exceção só com migração real e motivo | "as exceções são só de migrações que existem e têm motivo" | motivo vazio; nome inexistente | passa; cai nos mutantes 3 e 3b |

## Mutação (em cópia de segurança em $TMPDIR, restaurada no fim)
- M1: remove `deploy/sql/0045_bm_nomes_times.sql`. Morreu: `expected [ '0045_bm_nomes_times' ] to deeply equal []`, 1 falho de 26.
- M2: troca `VALUES ('0045_bm_nomes_times', now())` por `'0045_x'` no consolidado.sql. Morreu: `expected '-- GERADO ...' to contain "VALUES ('0045_bm_nomes_times', now(…"`, 1 falho de 26.
- M3: `SEM_SQL_DE_IMPLANTACAO = { '0045_bm_nomes_times': '  ' }` (motivo em branco). Morreu: `0045_bm_nomes_times: expected 0 to be greater than 0`, 1 falho de 26.
- M3b (extra): exceção para `9999_fantasma` (migração inexistente). Morreu: 1 falho de 26.
- Sobreviventes: 0.
- Restauração: arquivos copiados de volta; `git status --short` vazio e o vitest voltou a 26 aprovados.

## Observações
- O teste só confere a existência do arquivo `.sql` e o nome no consolidado, não o conteúdo; o conteúdo vem do gerador `db:sql`. Limite do escopo declarado, não achado.
- O `git status` no início da sessão mostrou o teste como modificado e depois limpo (head `ac407bf`, commit do K-439); testei esse head.
