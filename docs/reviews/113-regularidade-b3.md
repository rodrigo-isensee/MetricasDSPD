---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-regularidade-b3
commit: a6ac0aadaf1d89483cd2aa5cacd62dfa8730de86
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Review: regularidade B3, contrato e rota (E18.259)

- Branch `feature/113-regularidade-b3`, head `5488d11b`, revisada contra a base dela `feature/113-regularidade-b2` (`e817e60d`), em 2 commits (`80902547` feat, `5488d11b` fix da leitura da 50a). Diff: 20 arquivos, +1467 −11. Código de produção: cerca de 299 linhas, contadas sem testes, docs e o `openapi.json` gerado (ver A6).
- **Suíte:** não há PR nem pipeline para esta branch, e este parecer não afirma CI verde. Antes do merge, o CI do PR precisa ficar verde no head.
- **Testes rodados aqui** (vitest, 1 worker):
  - `apontamento-regularidade.test.ts`, `apontamento-config.test.ts` e `apontamento-rota.test.ts`: 285 verdes. O `apontamento-regularidade.pg.test.ts` foi pulado: não há banco no sandbox, e por `praticas.md` o teste de banco se prova no pipeline.
  - `packages/contratos/src/regularidade.test.ts`: 22 de 22.
- **Ferramentas:** `openapi:verificar` imprimiu "openapi.json em dia". `tsc --noEmit` em `server` e em `packages/contratos` saiu com rc=0. `eslint` nos arquivos tocados deu 0 erros.
- **p95:** com o banco falso deu 94 ms (84 pessoas × 13 meses, corpo de 220 kB), abaixo dos 300 ms da ADR 0003. Os 132 ms com SQL real são a medida do autor no teste pg e não foram refeitos aqui.

## Conferência contra o brief

- **Contrato `strict`** (`packages/contratos/src/regularidade.ts`):
  - A lista é fechada (R10-2): rótulo e, por mês, estado, amostra pequena, contagens das quatro classes, `diasForaDaConta` em campo único (A2) e `diasForaDosUteisComApontamento`. Não há hora, card, subgrupo, média nem posição.
  - `pctCompleto` é a única porcentagem (57b): inteiro de 0 a 100, e `null` só quando não há dia na conta.
  - A coerência do mês é conferida no `superRefine` (`:62`): soma das classes, nulidade da porcentagem, amostra pequena de 1 a 19 dias (11a) e mês `sem-dado` sem contagem.
  - Com `nomesReais` falso, o contrato só aceita os rótulos fixos (`:101`).
  - A consulta é `z.object({}).strict()` (R10-3).
- **Rota** `GET /api/apontamento/regularidade` (`rotas.ts:102-120`):
  - Fica no escopo da aba e herda Host/Origin com 421, `no-store` no `onSend`, erro sem eco e o serializador de log sem consulta.
  - O interruptor responde 404 sem corpo no `onRequest` da rota, antes de validar a consulta e de ler o banco. O teste AB-R12 confere que `db.chamadas` fica vazio, e a ordem 421 antes de 404 também tem teste.
  - O catch loga só a classe e o SQLSTATE.
  - A conferência do nome por rede foi extraída para `nomesDaRequisicao` e vale igual para as duas rotas.
- **Resposta única com todas as pessoas (55b) e ordem alfabética do rótulo (R10-6)** saem por `ordenarPorPessoa`, o mesmo critério da aba.
- **Quem aparece (50a):** o corte é `ultimaColetaOk - 30` com `>=`. Quem está no 30º dia sem apontar aparece, e no 31º some. Isso fica preso pelos casos `diasAntes(29/30/31)`, e os mutantes M5 e M7 morrem. A conta parte da última coleta concluída, não do relógio. Sem coleta, nenhum terceiro aparece. O CLT entra pela vigência aberta.
- **Classificação pela biblioteca (T2.5):** a regra fica em `regularidadeMensal` e `periodoAtivoDe` (B2), exportados no barrel `packages/metricas/src/businessmap/index.ts`. O serviço só lê e monta. Nada é guardado (R10-4).
- **Perímetro do papel:** `lerDiasPorPessoa`, `lerVinculosRh` e `lerInicioDaCarga` usam só colunas já presentes no GRANT por coluna do `dspd_api_apontamento` (`deploy/sql/9000_grants.sql:423, 433, 443`). O centro de custo não é lido. Datas e o subgrupo vão por parâmetro.
- **Arquivos fora da lista do brief do autor:**
  - O barrel do `metricas` só reexporta.
  - O `export` de `eventoDe` em `servico.ts` não muda comportamento.
  - O `.env.example` traz a variável comentada com padrão `0` e a regra da produção.
  - O CA-AP-5 (`apontamento-rota.test.ts:636`) exclui a rota irmã (A5, resolvido na revalidação).
  - O `openapi.json` foi regenerado e está em dia.
  - `config.ts` segue o molde do `APONTAMENTO_NOMES`.
- Regras invioláveis: só BusinessMap, nenhum ranking, nenhuma comparação e nenhum cálculo próprio de tempo ou percentil.

## Mutantes

Rodados numa cópia por `git archive` numa pasta criada com `mktemp -d`, só com os testes dos arquivos tocados.

| id | arquivo:linha | mutação | resultado |
|---|---|---|---|
| M1 | `rotas.ts:104` | `=== true` → `!== false` | vivo, equivalente: `app.ts` normaliza com `?? false` |
| M2 | `regularidade.ts` (quemAparece) | CLT com vigência fechada aparece | morto |
| M3 | idem | terceiro aparece sem coleta concluída | morto |
| M4 | `regularidade.ts:40` | `segundos > 0` → `>= 0` | **vivo** (A1) |
| M5 | idem | `>= corte` → `> corte` | morto |
| M6 | idem | sem o `<= ultimaColetaOk` | **vivo** (A1) |
| M7 | `DIAS_DO_TERCEIRO` | 30 → 31 | morto |
| M8 | `regularidade.ts:48` | `Math.round` → `Math.floor` | **vivo** (A2) |
| M9 | `config.ts` | padrão `'0'` → `'1'` | morto |
| M10 | `api.ts:18` | `=== '1'` → `!== undefined` (liga com `0`) | **vivo** (A3) |
| M11 | filtro de critérios | aceita todo critério | morto |
| M12 | rótulo | nome com `nomesReais` falso | vivo, equivalente: o mapa de nomes fica vazio (M13 morto) |
| M13 | `lerNomes` | lê nomes sempre | morto |
| C1 a C6 | contrato (`superRefine`, `strict`) | cada guarda removida ou afrouxada | todos mortos |

## Revalidação no head a6ac0aad (delta lido)

Lido só o delta de `forge-check parecer delta docs/reviews/113-regularidade-b3.md`: intervalo `5488d11b..a6ac0aad`, um commit (`a6ac0aad` test(api)), 6 arquivos no domínio, +76 −2: `packages/contratos/src/regularidade.ts` e `.test.ts`, `server/src/entradas/api.ts`, `server/src/entradas/interruptores.ts` (novo), `server/tests/apontamento-config.test.ts` e `server/tests/apontamento-rota.test.ts`. O resto do parecer da 1.ª rodada vale como estava.

- **A3, resolvido.** `regularidadeLigada` (`interruptores.ts:2`) liga só com o texto exato `'1'`, e `api.ts:19` usa a função. O teste cobre `'1'` e 11 valores que deixam a rota desligada (`'0'`, vazio, ausente, `'true'`, `' 1'`, `'01'` e outros), mais o caminho pela configuração. Lá, o ausente vira `0` e os valores inválidos recusam a partida. O terceiro caso lê o texto da fonte para impedir que a `api.ts` volte a ter comparação própria. Ele é complemento: quem prova o comportamento são os dois primeiros casos.
- **A4, resolvido.** O `superRefine` da resposta (`regularidade.ts:111-123`) agora confere três coisas. A janela fecha 13 meses de `de` a `ate`. Cada mês de cada pessoa segue a sequência da janela, sem repetição e fora de ordem. E `em-andamento` só aparece no último mês. Com o `.length(13)` que já existia, também não sobra mês fora da janela. Os testes do serviço passam a resposta real pelo contrato e ficaram verdes, então o serviço respeita a regra nova.
- **A5, resolvido.** O CA-AP-5 (`apontamento-rota.test.ts:639`) aplica `responsavel|user_?id|realname` à rota irmã. Só o `pessoaRef` continua como exceção.
- **Testes rodados aqui** (vitest, 1 worker):
  - `apontamento-config`, `apontamento-rota`, `apontamento-regularidade` e `qa.regularidade-b3`: 297 verdes.
  - `packages/contratos/src/regularidade.test.ts`: 25 de 25.
- **Ferramentas:** `tsc --noEmit` em `server` e em `packages/contratos` saiu com rc=0. `eslint` nos 6 arquivos deu 0 erros. `openapi:verificar` imprimiu "openapi.json em dia".
- **Suíte:** continua sem PR e sem pipeline para esta branch, e esta revalidação não afirma CI verde. O CI do PR precisa ficar verde no head antes do merge.

### Mutantes do delta

Rodados numa cópia por `git archive` de `a6ac0aad`, numa pasta criada com `mktemp -d`, só com os testes dos arquivos tocados.

| id | arquivo:linha | mutação | resultado |
|---|---|---|---|
| M10 | `interruptores.ts:2` | `=== '1'` → `!== undefined` | morto (2 casos) |
| M14 | `api.ts:19` | volta à comparação própria `!== undefined` | morto (caso da fonte) |
| C7 | `regularidade.ts:114` | sem a checagem de `janela.ate` | morto |
| C8 | `regularidade.ts:117` | sem a checagem da sequência dos meses | morto |
| C9 | `regularidade.ts:119` | sem a guarda de `em-andamento` | morto |
| C10 | idem | `em-andamento` permitido no último mês → só no primeiro | morto |
| C11 | `regularidade.ts:91` | `sequenciaDeMeses` deslocada em um mês | morto (4 casos) |

## Achados

- A1 (recomendado) server/src/modulos/apontamento/regularidade.ts:40 · Duas guardas de `quemAparece` estão sem teste do ramo de falha: o dia com 0 segundos e o apontamento depois da última coleta. Os mutantes M4 e M6 sobrevivem. Faltam dois casos no AB-R4: terceiro só com dia de 0 s e terceiro só com data posterior a `ULTIMA_OK`.
- A2 (recomendado) server/src/modulos/apontamento/regularidade.ts:48 · O arredondamento de `pctCompleto` (57b) não tem caso que o distinga de truncar: 12/21 dá 57 nos dois. O mutante M8 sobrevive. Falta um mês com fração ≥ 0,5, por exemplo 2 de 3, que deve dar 67.
- A6 (recomendado) server/src/modulos/apontamento/regularidade.ts:1 · O item tem cerca de 299 linhas de código (contrato 109, serviço 95, repositório 45, rota e ligação cerca de 50), acima do teto H1. Contrato e rota poderiam ter sido cortados em dois itens. O PR precisa declarar `teto: excedido, 299 linhas, <motivo>` ou registrar o corte do plano de lotes.
