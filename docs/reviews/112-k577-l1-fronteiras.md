---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/112-k577-l1-fronteiras
commit: bc0137004df7ec88eb60a6be84285c63da44e531
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Review: fronteiras de packages e hash da base mock em tools/ (K-577 L1; E1.533)

- Branch `chore/112-k577-l1-fronteiras`, base `develop` em `51756abd`, head `08d59b2c` (commits `eed3eeaf` e `08d59b2c`). Diff: 9 arquivos, +145 −125. Classe C (mexe no `ci.yml`).
- Escopo conferido contra a ADR 0038, seção Lotes, L1: a parte de `packages/` do `verificar-fronteiras.mjs` (BM × AC em `metricas` e `mock`, globais proibidos) e o `hash-base-mock.mjs` vão para `tools/fronteiras/`; o CI os chama de lá (passo novo na `rapida` e o `gate` do job `build`); "painel não calcula" fica em `e2e/scripts/verificar-fronteiras.mjs` até o L7. Faz o que o lote pede, nem mais nem menos.
- Suíte não rodada (carga e brief). Rodados só os arquivos da entrega, com carga de 1 min entre 0,9 e 1,5: `bash scripts/fronteiras.test.sh` rc=0 (7 ok); `node tools/fronteiras/verificar-fronteiras.mjs` rc=0; `node e2e/scripts/verificar-fronteiras.mjs` rc=0; `node tools/fronteiras/hash-base-mock.mjs --comparar docs/qa/evidencias/hash-base-fase-a.json` rc=0 ("OK: base mock idêntica à linha de base", hashBase 1e620137); `shellcheck scripts/fronteiras.test.sh` rc=0.

## Nenhuma regra de fronteira se perdeu

Comparei regra a regra o `e2e/scripts/verificar-fronteiras.mjs` da base (`51756abd`) com o par novo (`tools/fronteiras/verificar-fronteiras.mjs` + o que ficou em `e2e/`):

| Regra da base                                                                                                   | Onde está agora                                           | Alcance                                                                                                                                                                                                                                        |
| --------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Pares `metricas` e `mock` BM × AC, por caminho relativo                                                         | `tools/fronteiras/verificar-fronteiras.mjs:40-51`         | igual nas pastas que existem; os lados `web/src/lib/metrics` e `web/src/mock` não existem mais na árvore (conferido com `ls`)                                                                                                                  |
| Import por nome de pacote (`@metricas-dspd/metricas/acelerato` em businessmap e o inverso)                      | `:48-50` (spec sem ponto é testado pelo mesmo `/<outro>(/ | $)`)                                                                                                                                                                                                                                           | igual; sonda S1 abaixo |
| Varredura ampla `acelerato`/`businessmap` em `web/src` e `packages/` (base `:76`)                               | `:13` só `packages/metricas/src` e `packages/mock/src`    | mais estreito no papel; hoje sem perda: `find` não acha pasta `acelerato` nem `businessmap` em `web/src`, em `packages/contratos` nem fora de `src` nos dois pacotes. É o alcance que a ADR 0038 L1 escreve ("BM × AC em `metricas` e `mock`") |
| Globais proibidos (`Math.random`, `Date.now`, `new Date()`, `get*()`) fora de `.test.ts` e de comentário        | `:35-36` e `:52-58`, mesma expressão e mesmas exclusões   | igual (as pastas `web/src/...` da base não existem)                                                                                                                                                                                            |
| `@/` resolvido para `web/src`                                                                                   | removido                                                  | sem efeito: nenhum arquivo de `packages/metricas/src` ou `packages/mock/src` importa `@/`                                                                                                                                                      |
| Painel não calcula (`web/src` fora de `data/mock`, `lib/metrics`, `mock`, `contracts`, `test` e `*.test.ts[x]`) | `e2e/scripts/verificar-fronteiras.mjs:19-31`              | igual (a exclusão de `web/src/test/` entrou no mesmo grupo da expressão)                                                                                                                                                                       |

O `gate.mjs` mantém as três verificações e passa a ter quatro etapas (painel não calcula, fronteiras de `tools/`, hash, tamanho); o `homolog.yml:87` continua chamando o mesmo `gate`.

## Sem teste: `gate.mjs` e `hash-base-mock.mjs`

Justificativa do autor (pedido, histórico 11:56): "só movidos, rodam no gate do CI". Aceita:

- `hash-base-mock.mjs`: renomeação com 91% de semelhança; só o comentário de uso mudou. A raiz é `resolve(aqui, '..', '..')` e a profundidade de `tools/fronteiras/` é a mesma de `e2e/scripts/`, então a raiz não muda; o `--comparar` acima deu rc=0.
- `gate.mjs`: troca só a montagem dos caminhos (`join` com a raiz). Caminho errado faz o `spawnSync` do Node sair com 1 e o gate imprimir REPROVADO no job `build`: o erro é ruidoso, nunca um verde silencioso. Nenhuma guarda nova.

## Mutantes (cópia por `git archive` em `mktemp -d`, nunca na worktree)

Teste = `scripts/fronteiras.test.sh`; árvore = o script sobre `packages/` do head.

| Mutante                                    | Linha | teste     | árvore |
| ------------------------------------------ | ----- | --------- | ------ |
| M1 `if (lado)` → `false`                   | `:46` | 1 (morto) | 0      |
| M2 `if (new RegExp(...))` → `false`        | `:49` | 1 (morto) | 0      |
| M3 spec de pacote → `''`                   | `:48` | 0 (vivo)  | 0      |
| M4 pulo de `.test.ts` removido             | `:52` | 0 (vivo)  | 0      |
| M5 pulo de linha de comentário removido    | `:55` | 0 (vivo)  | 0      |
| M6 `['metricas', 'mock']` → `['metricas']` | `:13` | 0 (vivo)  | 0      |
| M7 `process.exit(1)` → `0`                 | `:65` | 1 (morto) | 0      |
| M8 lado acelerato → `false`                | `:40` | 1 (morto) | 0      |
| M9 corte de `//` no fim da linha removido  | `:56` | 0 (vivo)  | 0      |

Os vivos são ramos que o código cobre corretamente (S1 prova o M3 no original) mas que o teste novo não exercita; viram o A1.

## Rodada 2 (E1.569): delta `08d59b2c..af8c7c6a`

- Delta lido (`forge-check parecer delta`): volta E1.538 em `1d28fed8` (`package.json`, `scripts/fronteiras.test.sh`, `tools/fronteiras/verificar-fronteiras.mjs`) mais o merge da `develop` `55044044` em `af8c7c6a` (sem conflito textual).
- A volta fecha o A1 e o A3 da rodada 1 (casos de cada global, `mock`, import dinâmico, por pacote, isenções; espaço no `&&`). Muda comportamento: a fronteira BM × AC passa a varrer todo `packages/*/src`, os globais seguem só em `metricas` e `mock`, e zero arquivo lido sai com 1.
- Rodado na worktree: `bash scripts/fronteiras.test.sh` rc=0 ("tudo ok"); `shellcheck scripts/fronteiras.test.sh` rc=0; mutante `|| !comGlobais.includes(nome)` removido (`:63`), numa cópia por `git archive`: teste 0 (vivo); mutante `lidos === 0` coberto pelos casos "raiz vazia" e "raiz inexistente".
- `pnpm run pronto` no `af8c7c6a`: rc=1. Depois de reapontar os links `node_modules/@metricas-dspd/*` (a worktree tinha `node_modules` copiado da `k577-l3`, ambiente, não código), o `eslint .` da raiz fica com 2 erros, os dois do item (A4).
- `node tools/fronteiras/verificar-fronteiras.mjs` na árvore do merge: rc=1 (S2). A `develop` sozinha já está vermelha na mesma regra pelo verificador antigo (S3): o teste do K-597 importa `businessmap` de dentro de `acelerato`.

## Sondas

- S1 · `import { x } from '@metricas-dspd/metricas/acelerato'` em `packages/mock/src/businessmap/zz.ts` da cópia, script original · espera: rc=1 · obtido: rc=1
- S2 · `node tools/fronteiras/verificar-fronteiras.mjs` na árvore do `af8c7c6a` · espera: rc=0 · obtido: rc=1, `acelerato -> businessmap: packages/metricas/src/acelerato/incidente.test.ts importa "../businessmap/indice"` e `"../businessmap/testing"`
- S3 · `node e2e/scripts/verificar-fronteiras.mjs` numa cópia `git archive` da `develop` `55044044` · espera: rc=0 · obtido: rc=1, as mesmas 2 violações
- S4 · `node node_modules/eslint/bin/eslint.js .` no `af8c7c6a` com os links do workspace corrigidos · espera: 0 problemas · obtido: 2 erros, `tools/fronteiras/hash-base-mock.mjs` e `tools/fronteiras/verificar-fronteiras.mjs` "was not found by the project service"

## Achados

- A2 (recomendado) docs/architecture/112-k174-docs-contratos-carga.md:53 · o plano do K-174 (E1.1, ainda aberta) manda rodar `node e2e/scripts/hash-base-mock.mjs` (também `:160`); o arquivo agora é `tools/fronteiras/hash-base-mock.mjs`. Uma linha de documentação; quem executar o Lote 0 vê o erro na hora.

## Observações

- A1 não bloqueia: nenhum defeito provado (S1 mostra o ramo de pacote funcionando), o oráculo da ADR 0038 L1 está coberto e o QA refaz o mutante (histórico 11:56). O caminho por nome de pacote é o que `packages/mock/src/businessmap/extensaoTambem.ts:6` já usa no sentido permitido.

- O `test:trava` (onde entrou o `fronteiras.test.sh`) só roda no `pronto` local, não no CI; o padrão já valia para as outras travas e não é regressão deste item. O passo novo da `rapida` roda o verificador sobre a árvore real a cada PR.
- Regras invioláveis: BM × AC preservada (tabela acima); nenhuma credencial, nenhum dado pessoal tocado. Parecer de devops em `docs/devops/112-k577-l1-fronteiras.md`; segurança e QA, nos pareceres próprios.

## Rodada 3 (E1.571): A4, A5 e A6 (nota do autor)

- A4 fechado: `eslint.config.js` ganha bloco para `tools/fronteiras/*.mjs` com `disableTypeChecked` e `projectService: false`; eslint dos dois `.mjs` e do teste movido, 0 problemas.
- A5 fechado: `acelerato/incidente.test.ts` movido para `packages/metricas/src/incidente.ac.test.ts` (fora de `acelerato/`, sem isenção no verificador). Só mudaram os caminhos de import e o `new URL('./acelerato/', ...)`; nenhuma asserção. `vitest` do arquivo: 23 passam; `node tools/fronteiras/verificar-fronteiras.mjs` rc=0.
- A6 fechado: caso "global em pacote fora de metricas e mock não conta" em `scripts/fronteiras.test.sh`. Mutante sem `|| !comGlobais.includes(nome)`, em cópia `git archive`: o teste falha (morto).
- `bash scripts/fronteiras.test.sh` rc=0; `shellcheck` rc=0; `tsc --noEmit` de `packages/metricas` rc=0.

## Revalidação (E1.572): delta `af8c7c6a..bc013700`

- Delta lido (`forge-check parecer delta`): `eslint.config.js`, `packages/metricas/src/acelerato/incidente.test.ts` → `packages/metricas/src/incidente.ac.test.ts` (renomeação, 92% de semelhança), `scripts/fronteiras.test.sh`. Nenhuma linha de `tools/fronteiras/` mudou; o commit também trouxe a nota do autor acima, que vale como relato dele, não como parecer.
- A4 fechado: o bloco novo de `eslint.config.js:168-176` alcança só `tools/fronteiras/*.mjs` e desliga só as regras que pedem tipos (o arquivo não tem tsconfig); nenhuma regra afrouxada para o código de `packages/` ou `web/`. `eslint` dos dois `.mjs` e do teste movido: 0 erros.
- A5 fechado, sem isenção: o verificador não mudou (nenhuma lista de exceção, nenhum caminho perdoado) e continua varrendo todo `packages/*/src`. O teste foi para o nível do código que exercita: `calcular.ts`, na raiz de `src/`, é o despacho que importa `./acelerato` e `./businessmap` por definição, e mais 11 testes da raiz já montam o mesmo `ContextosMetricas`. O lado BM do teste é um contexto vazio (`umaBase([])`, linha 89), só para preencher o despacho; nenhum dado do BusinessMap entra em cálculo do Acelerato. Asserções idênticas (diff só de import e do `new URL('./acelerato/', ...)`, que mantém a T2 lendo a mesma pasta). Por isso não é pergunta ao dono: a regra inviolável (nunca misturar no cálculo) segue protegida pelo verificador e pelo próprio T1.
- A6 fechado: o caso novo (`scripts/fronteiras.test.sh:90-96`) põe `Math.random()` em `packages/contratos/src` e exige rc=0. Mutante sem `|| !comGlobais.includes(nome)` (`verificar-fronteiras.mjs:63`), em cópia `git archive` do `bc013700`: o teste sai com 1, "FALHOU - global em pacote fora de metricas e mock não conta" (morto).
- Rodado na worktree, só teste leve (ordem do dono de 27/11 09:20): `node tools/fronteiras/verificar-fronteiras.mjs` rc=0 ("OK: nenhuma violação"); `bash scripts/fronteiras.test.sh` rc=0 ("tudo ok"); `shellcheck scripts/fronteiras.test.sh` rc=0; `vitest run src/incidente.ac.test.ts` 23 de 23; `eslint` e `prettier --check` dos arquivos do diff, 0 erros e formatação ok. `pronto` não rodado (brief).
- ci: não há. `glab ci list -r chore/112-k577-l1-fronteiras` responde "No pipelines available", e o MR ainda não existe. O CI do MR é portão do merge, e quem fecha confere.
- Restam só recomendados: A2 (documentação do K-174) segue aberto; A1 e A3 fecharam na rodada 2.
