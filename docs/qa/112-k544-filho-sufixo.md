---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k544-filho-sufixo
commit: 9c3f84a10a7b6227d9687836a099cbf1cdb025de
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-544 (guarda da lista FILHO dos testes de processo filho)

Diff conferido contra a base 9084c835: `server/tests/filho-lista.test.ts` (novo, 4 testes), `server/vitest.filho.ts` (novo, lista `FILHO` movida sem mudança) e `server/vitest.config.ts` (importa `FILHO`). Sem gatilho de segurança. Obrigação: teste que sobe tsx como processo filho e fica fora da lista cai no projeto `unit` e estoura o tempo sob carga (K-535); a guarda deve reprovar esse caso e a partição não pode mudar.

Execução na cópia `git archive` do head e da base em `/tmp/claude-1000/qa544x` e `/tmp/claude-1000/qa544b`, uma por mutante, nunca na worktree. Carga de 1 min entre 3,8 e 5,6 nas rodadas curtas (só o arquivo da entrega, 2 workers, `vitest list`).

## Critério → teste → resultado

| Obrigação                                                      | Prova                                                                                                    | Fronteira protegida               | Resultado                                                                                                                                                                             |
| -------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | --------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Arquivo novo que sobe tsx fora da lista reprova                | M1 (`spawnSync` + `'tsx'`) e M1b (`execFileP` + `import.meta.resolve('tsx')`) em `tests/zz-novo.test.ts` | lista fechada                     | guarda cai (1 failed, rc=1); sem o arquivo, 4 passed                                                                                                                                  |
| Arquivo novo que não sobe tsx não é falso positivo             | M1c (`spawnSync('bash', …)` fora da lista)                                                               | citar spawn sem tsx               | 4 passed (rc=0)                                                                                                                                                                       |
| Partição igual à da develop                                    | `vitest list --project <p> --json`, base e head                                                          | nenhum teste perdido ou duplicado | filho: 16 arquivos, 101 testes nos dois; pg: 66 arquivos, 394 nos dois; unit: base 145 arquivos / 1976, head 146 / 1980; a diferença é só `filho-lista.test.ts` (1 arquivo, 4 testes) |
| Lista não aponta para arquivo inexistente nem que não sobe tsx | M3 (`tests/fantasma.test.ts`), M4 (`tests/toque-coleta.test.ts`)                                         | entrada sobrando                  | cada um derruba o 2º teste                                                                                                                                                            |
| Entrada tirada da lista é detectada                            | M2 (sem `tests/job.test.ts`)                                                                             | entrada faltando                  | derruba o 1º teste                                                                                                                                                                    |
| Guarda não é vácua (arquivos varridos)                         | `candidatos` precisa conter cada item de FILHO (16) e M7 (sem filtro `.pg`)                              | pasta lida                        | M7 derruba; `.pg.test.ts` não entra                                                                                                                                                   |
| Isenção `SO_TEXTO` só existe se necessária                     | M5 (`SO_TEXTO` vazio)                                                                                    | exceção morta                     | derruba o 1º e o 3º                                                                                                                                                                   |
| Heurística reconhece formas e ignora texto                     | M6 (`spawnSync` fora da regex)                                                                           | forma de chamada                  | derruba o 1º e o 4º                                                                                                                                                                   |

## Mutantes (cópia descartável)

Controle verde (4 passed) antes e depois. M1, M1b, M2, M3, M4, M5, M6, M7 e M9 (negação de `!FILHO.includes`) morrem. **M8 sobrevive**: reduzir a regex `TSX` a só aspas simples (`/'tsx'|…/`) mantém 4 passed, porque o teste da heurística e os arquivos reais só usam `'tsx'`.

Um incidente de método, sem efeito no veredito: a primeira cópia (`/tmp/claude-1000/k544`) foi alterada por outro portão que usa a mesma pasta temporária (apareceu `tests/backup-script.test.ts` em FILHO que não existe no head); descartei essa rodada e refiz tudo numa pasta própria.

## Achados

- A1 (recomendado) server/tests/filho-lista.test.ts:7 · a regex `TSX` aceita aspas simples, duplas e crase, mas o teste da heurística só prova aspas simples (mutante M8 sobrevive). Somar um caso `"tsx"` e um com crase em `a heurística reconhece as formas conhecidas`.
- A2 (recomendado) server/tests/filho-lista.test.ts:15 · a varredura lê só `tests/*.test.ts` no topo; subpastas (hoje `tests/pg/colunas-pessoa.test.ts`, sem tsx) não são vistas, mas o projeto `unit` as inclui. Registrar a limitação ou trocar por varredura recursiva.

## Revalidação (head 9c3f84a1, delta 072e4795..9c3f84a1)

Intervalo de `forge-check parecer delta`: só `server/tests/filho-lista.test.ts` (varredura recursiva por `readdirSync(recursive)`, caso de subpasta em diretório temporário, caso de aspas duplas e crase). `server/vitest.filho.ts` e `server/vitest.config.ts` sem mudança no intervalo. Cópia `git archive` do head em pasta própria (`mktemp -d`), nunca na worktree; carga de 1 min entre 3,3 e 3,8 durante a rodada (esperei abaixo de 4); 2 workers, só o arquivo da entrega.

- Controle: 6 passed (eram 4; os 2 novos são o das formas de aspas e o da subpasta).
- A1 (M8) resolvido: os 3 mutantes da regex `TSX` morrem, cada um com 1 failed: M8a só aspas simples, M8b sem crase, M8c sem aspas duplas.
- A2 resolvido: M10 (`recursive: false`) e M11 (filtro que ignora caminhos com `/`) morrem (1 failed cada); o caso da subpasta prova que `sub/fundo/novo.test.ts` que sobe tsx fica fora da lista e que, listado, passa.
- Mutantes que seguem mortos no teste alterado: M12 (sem a negação de `filho.includes`, 2 failed) e M13 (`SO_TEXTO` vazio, 1 failed). Sem sobrevivente nos 7 mutantes do delta.
- Partição (`vitest list --project <p> --json`, head): filho 16 arquivos / 101 testes; pg 66 / 394; unit 146 / 1982. Igual ao parecer anterior; unit sobe 1980 para 1982 só pelos 2 testes novos de `filho-lista.test.ts`.
- Vermelho antes do verde: os casos novos são provados pelos mutantes acima (cada um cai sem a regra que guardam).

## Execução

Só arquivos da entrega e `vitest list`; sem pronto, sem pg, sem suíte inteira (fica para o CI do PR; sem PR ainda). Vermelho antes do verde: a guarda é teste novo e cai nos casos M1 e M1b sem a lista atualizada, o equivalente a ela faltar; `forge-testes --vermelho` não se aplica fora do repositório do Forge.
