---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k544-filho-sufixo
commit: 9c3f84a10a7b6227d9687836a099cbf1cdb025de
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: guarda da lista FILHO do vitest (K-544; E1.259)

- Branch `fix/112-k544-filho-sufixo`, base `develop` em `9084c835`, head `072e4795`. Classe N. Diff: 3 arquivos, +69 −18 (`server/tests/filho-lista.test.ts` novo, `server/vitest.filho.ts` novo, `server/vitest.config.ts` passa a importar a lista).
- Faz o que o A1 do review do K-535 pediu (opção do teste-guarda): a lista FILHO sai do `vitest.config.ts` para um módulo próprio, e um teste do `unit` falha se um `*.test.ts` que sobe `tsx` por `spawn`/`execFile`/`fork`/`execa` ficar fora dela, se a lista citar arquivo que não existe ou não sobe `tsx`, e se a isenção `SO_TEXTO` deixar de ser necessária.
- O limite textual (chamada e `'tsx'` no mesmo arquivo; helper em outro arquivo passa) é o K-556 e não volta aqui.

## Conferências

1. **Lista igual.** As 16 entradas de `vitest.filho.ts` são as mesmas, na mesma ordem, que a base tinha no `vitest.config.ts` (`diff` vazio).
2. **Divisão filho/unit/pg sem mudança.** `vitest list --filesOnly` com a base (`9084c835`, cópia por `git archive`) e com o head: base 227 arquivos (`unit` 145, `filho` 16, `pg` 66); head 228 (`unit` 146, `filho` 16, `pg` 66). A única diferença é `[unit] tests/filho-lista.test.ts`, o teste novo; nenhum arquivo em dois projetos.
3. **Teste novo:** `vitest run tests/filho-lista.test.ts --maxWorkers=1` no head, carga 3,20: 4 passam.
4. **Mutantes** (cópia por `git archive` do head na pasta temporária, um por cópia limpa; a worktree não foi tocada):
   - M1 teste novo `tests/zz-novo-entrada.test.ts` com `spawnSync(process.execPath, ['--import', 'tsx', ...])` fora da lista: morto (`expected [ 'zz-novo-entrada.test.ts' ] to deeply equal []`).
   - M2 `tests/job.test.ts` retirado de FILHO: morto (`expected [ 'job.test.ts' ]`).
   - M3 `tests/backup-script.test.ts` (sobe `bash`, sem `tsx`) acrescentado a FILHO: morto (`tests/backup-script.test.ts: expected false to be true`).
   - M4 `SO_TEXTO` vazio: morto (`expected [ 'varredura-env.test.ts' ]`).
   - M5 teste novo em subpasta, `tests/sub/novo-entrada.test.ts`, mesmo conteúdo do M1: **vivo** (4 passam), e o `vitest list` o põe em `[unit]`. Ver A1 e S1. Já existe teste do `unit` em subpasta (`tests/pg/colunas-pessoa.test.ts`), e pegar teste novo fora da lista é o propósito do K-544: por isso bloqueia.
5. Tipagem: `server/tsconfig.json` inclui `*.ts` e tem `allowImportingTsExtensions`, então `vitest.filho.ts` e o import `../vitest.filho.ts` entram no `typecheck`. Lint, tipagem e cobertura: cito o PQ do autor e o CI do MR, sem refazer; o CI do MR ainda não existe (branch não enviada), pendência do envio.
6. Sem documentação a atualizar: nenhum documento de `docs/architecture` ou `docs/engineering` descreve o projeto `filho`; os comentários do `vitest.config.ts` e de `vitest.filho.ts` apontam a guarda.

## Achados

- A1 (bloqueante) server/tests/filho-lista.test.ts:17 · `readdirSync(PASTA)` lê só o primeiro nível, mas o `unit` inclui `tests/**/*.test.ts`: teste que sobe `tsx` em subpasta passa pela guarda (S1). Sugestão: leitura recursiva, comparar `tests/<relativo>`, e um caso que prove a subpasta.

## Sondas

- S1 · `tests/sub/novo-entrada.test.ts` com `spawnSync(process.execPath, ['--import', 'tsx', E])` numa cópia do head · espera: guarda falha · obtido: `Tests 4 passed (4)`, e `vitest list` o põe em `[unit]`

## Revalidação

Na volta, conferir só o delta: leitura recursiva, o teste da subpasta, a contagem de `vitest list` (16 `filho`, 66 `pg`) e o M5 morto.

### Volta 1 (head `9c3f84a1`, E1.266)

Delta lido: `forge-check parecer delta docs/reviews/112-k544-filho-sufixo.md`, intervalo `072e4795..9c3f84a1`; no domínio só `server/tests/filho-lista.test.ts` (+32 −5). `vitest.filho.ts` e `vitest.config.ts` ficam fora do delta, então a divisão `filho`/`unit`/`pg` da conferência 2 (16/146/66) vale como estava, sem nova contagem.

1. **A1 fecha** (o achado fica no bloco `## Achados` como registro da rodada anterior). `listar` lê `tests/` com `readdirSync(raiz, { recursive: true })`, normaliza a barra invertida e compara `tests/<relativo>` com FILHO; o filtro (`*.test.ts` sem `*.pg.test.ts`) espelha o `include`/`exclude` do projeto `unit`. O único teste do `unit` hoje em subpasta (`tests/pg/colunas-pessoa.test.ts`) entra na varredura e não sobe `tsx`.
2. **Casos novos:** subpasta numa pasta própria (`mkdtempSync`, apagada no `finally`), com o positivo (`sub/fundo/novo.test.ts` fora da lista), o negativo (`tsx` só como texto, em `sub/texto.test.ts`) e a lista que o contém; aspas duplas e crase em torno de `tsx`, e `tsxx` recusado. A regex `TSX` não mudou: esses casos fixam o que ela já aceitava.
3. **Teste:** `vitest run tests/filho-lista.test.ts --maxWorkers=1` no head, carga 3,64: 6 passam.
4. **Mutantes** (cópia por `git archive` do head numa pasta própria de `mktemp -d`, uma cópia por mutante, apagada depois; worktree intocada; carga 3,71):
   - M5 (o do S1) `tests/sub/novo-entrada.test.ts` com `spawnSync(process.execPath, ['--import', 'tsx', E])`: **morto** (`acrescente o arquivo a server/vitest.filho.ts: expected [ 'sub/novo-entrada.test.ts' ] to deeply equal []`).
   - M6 `listar` sem `recursive: true`: morto pelo caso novo da subpasta (`expected [] to include 'sub/fundo/novo.test.ts'`).
5. Nada mais mudou: o delta não toca `src/`, a lista FILHO nem a configuração. Lint, tipagem e cobertura: cito o PQ do autor e o CI do MR, sem refazer; o CI do MR segue pendência do envio.

Parecer da volta: aprovado.
