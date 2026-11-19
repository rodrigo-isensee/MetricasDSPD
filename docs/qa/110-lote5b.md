---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-lote5b-compilar
commit: 778564611ed77c1e21f918fffd9c6c2f22994ef6
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---

# QA do lote 5b (E2.168): build compilado do servidor e das migrações

Diff 0dfb92cc..77856461 na worktree `/home/rodrigoisensee/MetricasDSPD-wt/110-l5b`. Passada única; só os cenários do lote rodaram (a suíte inteira fica para o CI do PR).

## Critério -> teste -> resultado

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| `DIR_MIGRACOES` padrão = `server/migrations` | `migrar-dir-migracoes.test.ts` (1) | variável ausente | passa |
| `DIR_MIGRACOES` da variável (imagem) | `migrar-dir-migracoes.test.ts` (2) | variável presente | passa; mutante morto |
| `migrar --help` e argumento inválido saem 2, sem ler config nem banco | `migrar-entrada.test.ts` (2 casos) | argumento inválido | passa |
| dist das migrações não importa `../src` | grep no `dist-migrations` | import reescrito | 0 arquivos com `../src` |
| build do servidor e das migrações | `pnpm run build` em `server/` | n/a | rc=0 |
| dist ignorado | `git check-ignore` | n/a | ok |

## Saídas (com rc)

- `npx vitest run tests/migrar-dir-migracoes.test.ts`: `Tests 2 passed (2)`, rc=0.
- `npx vitest run tests/migrar-entrada.test.ts`: `Tests 2 passed (2)`, rc=0.
- `pnpm run build` (server): `dist-migrations: 42 migrações, 42 com import reescrito`, rc=0.
- `grep -rln "\.\./src" dist-migrations | wc -l`: `0`. Imports restantes: `../dist/plataforma/db/ddl.js` (31) e `../dist/plataforma/db/executar.js` (42); os dois arquivos existem em `dist/`. `import('./dist-migrations/0001_schemas.js')` carrega (`[ 'ddl', 'down', 'up' ]`, rc=0); `checksums.json` copiado.
- `node dist/entradas/migrar.js --help`: `uso: migrar (...)`, rc=2. `node dist/entradas/migrar.js --x`: mesma mensagem, rc=2.
- `git status --short` depois do build: limpo. `git check-ignore -v`: `server/dist` (server/.gitignore:3) e `server/dist-migrations` (.gitignore:22 `dist-*/`, mais a linha nova 3).

## Mutante (cópia em scratchpad, `git archive` do head)

Mutante: `DIR_MIGRACOES = process.env.DIR_MIGRACOES ?? fileURLToPath(...)` trocado por só `fileURLToPath(...)` em `server/src/plataforma/db/migrar.ts`.
Saída: `× com a variável, usa a pasta indicada (imagem: server/dist-migrations)`; `AssertionError: expected '/tmp/claude-1000/...' to be '/app/server/dist-migrations'`; `Tests 1 failed | 1 passed (2)`, rc=1. Mutante morto.

## Vermelho antes do verde

O mutante acima faz o papel da base para o teste de `DIR_MIGRACOES`. `forge-testes --vermelho` não foi rodado (máquina com outras suítes; o brief restringe a comandos).

## Não coberto aqui (para o assistente)

Migração real contra banco: com o servidor compilado e um banco de homologação, `cd server && DIR_MIGRACOES=$PWD/dist-migrations PG_MIGRADOR_URL=<url do dspd_migrador> DSPD_SCHEMA_PREFIXO=<prefixo> node dist/entradas/migrar.js` (esperado rc=0, mesmo conjunto de migrações e checksums de `server/migrations`). Também não rodei `build:servidor` (ele reescreve `exports` de `package.json` versionados; só para o estágio de imagem).

## Achados

- A1 (recomendado) .gitignore:1 · nenhum padrão `*.tgz` no `.gitignore` (grep vazio); o brief pede os .tgz ignorados. O diff não gera .tgz, mas, se a imagem usar `pnpm pack`, o artefato entra no `git status`. Adicione `*.tgz`.
