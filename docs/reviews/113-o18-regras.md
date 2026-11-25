---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-o18-regras
commit: 2da6e9e7786b8bb9178bccbd62a6ed1d4dc26ccd
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Review: O18 conta só bug ativo e liga o bug ao pai primeiro (decisões 35b e 36b; E18.49; revalidado em E18.66)

- Branch `feature/113-o18-regras`, base `develop` em `2d6a0625`, head revisado `6a7e1688` (1 commit). Diff: 7 arquivos. Código de produção: `o18.ts` (1 linha), `normalizador.ts` (cerca de 10 linhas), `criterios.ts` (9 linhas); bem abaixo do teto H1. Depois do head revisado há só o commit do QA `b66da6ba` (parecer e dois testes, sem código de produção).
- Testes rodados aqui (vitest, 1 worker): `packages/metricas/src/businessmap/businessmap.test.ts` 23 de 23 e `server/tests/normalizador-businessmap.test.ts` 90 de 90. A suíte inteira fica para o CI do MR.

## Conferência contra o brief

- **35b, só bug ativo.** `o18.ts:18`: `ehBugVinculado` exige `m.ativo`. O `ativo` vem de `indice.ts:180` (`!excluido && !eh_subtarefa && !foiDescartado`), o mesmo filtro que o O15 recebe por `selecionar` (`comum.ts:73`). Então a regra é a mesma do O15. O excluído que foi entregue antes segue ativo (O25(b)); bug não é entrega, então isso não muda nada aqui.
- **36b, o pai primeiro.** `normalizador.ts:283-296`: as candidatas válidas (item que não é bug) levam a marca `pai`. Se alguma é pai, só os pais contam; se não, os relacionados; dentro do grupo, o de menor id. O pai que é bug não é candidato válido, então não tira a vez do relacionado. Isso segue a regra de 105 ("vínculo de bug com bug não liga").
- **Nada mudou fora do O18.** O15 não lê `origem_bug`; ele usa `card_pai` e `fase_deteccao`, que ficam intactos. O O16 (`o16.ts:29`) só testa se `origem_bug` é nulo. Com a nova precedência, a origem é nula só quando não há candidata válida, como antes. A precedência muda qual id é escolhido, não se há origem, então o O16 não muda. Contrato e DTO estão iguais.
- **33a, a janela.** `JANELA_ATRIBUICAO_BUG_DIAS` e `vinculados` não mudaram. O teste novo (`businessmap.test.ts:363`) prende os 30 dias: o B3 fica dentro da janela e o B4, com 33 dias, fica fora.
- **Teste antigo de várias entregas.** Antes era `relative 21, parent 20, relative 20`; agora é `parent 21, parent 20, relative 20` (`normalizador-businessmap.test.ts:224`). Na regra nova, o caso antigo teria um único pai e perderia a nota `varias_entregas_bug`. O caso novo segue provando o menor id e a nota. Os dois casos novos provam o pai contra um relacionado de id menor, e o menor id entre relacionados. O teste não ficou mais frouxo.
- **Marca T2.6.** A versão `criterio-2026-11-24-o18-ativo-e-pai` traz `afeta: ['O18']` e está em `VERSOES_DA_BIBLIOTECA` (`criterios.ts:566`). O teste do QA (`o18-qa-113-o18-regras.test.ts:71-73`, commit `b66da6ba`) confere a marca na série e na janela.
- **Reprojeção.** O `--reconstruir` apaga só `dim_card` (`projetor.ts:32`, `:437`) e a refaz a partir do `stg_card`. `origem_bug` está nas colunas versionadas, então `dim_card_versao` ganha versão nova e o histórico não é sobrescrito. A regra está certa, mas o comando escrito não roda no pod (A1).
- Fontes não se misturam: só BusinessMap. Nenhum campo de pessoa ou de texto livre entra: `origemDoBug` continua devolvendo só o id.

## Mutantes (cópia por `git archive` em pasta de `mktemp -d`, fora da worktree; os dois arquivos de teste acima, 1 worker)

- M1 `o18.ts:18` sem `m.ativo &&`: morto (teste 35b).
- M2 `normalizador.ts:295` sem o filtro `c.pai === doPai`: morto.
- M3 `normalizador.ts:290` com `link_type !== 'parent'`: morto.
- M4 `normalizador.ts:294` com `every` no lugar de `some`: morto.
- M5 `normalizador.ts:296` com `length > 2`: morto.

## Detalhe de A1

A imagem do servidor é compilada e não tem tsx (`server/Dockerfile:1`). O `tsx` é só devDependency em `server/package.json`, e o estágio `prod` instala com `--prod`. A imagem também não tem `server/src`: o estágio `montagem` copia só `server/dist` e `dist-migrations`. Por isso, `node --import tsx src/entradas/projetor-businessmap.ts --reconstruir` falha no pod. Sem a reprojeção, a regra 36b não vale nos bugs já projetados. Use a forma das unidades do deploy: `docker compose --profile coleta run --rm coleta dist/entradas/projetor-businessmap.js --reconstruir`. Dentro do contêiner, em `/repo/server`, o equivalente é `node dist/entradas/projetor-businessmap.js --reconstruir`.

## Pendências

- O CI do MR (suíte inteira e `docs:check`) será citado no merge.

## Revalidação

Na volta, li só o delta de `forge-check parecer delta docs/reviews/113-o18-regras.md`. Os achados da 1.ª rodada (A1 bloqueante, A2 a A4 recomendados) foram resolvidos, por isso o bloco `## Achados` saiu. O detalhe de A1 acima fica como registro. A regra (35b, 36b) já estava aprovada e não foi reaberta.

### Volta 1 (2026-11-25, E18.66), delta 3f1b2a83..2da6e9e7

Delta lido por `forge-check parecer delta`, com dois commits: `96e73b9b` (volta E18.54) e `2da6e9e7` (lint E18.57). Arquivos tocados: `changelog.d/feature-113-o18-regras.md`, `docs/api/metricas.md`, `docs/contratos/metricas/O18.md`, `packages/metricas/src/core/criterios.ts` e `server/tests/normalizador-o18-qa-113.test.ts`. Este último é do QA e só perdeu imports. Nenhuma linha de guarda mudou, então não há mutante novo.

- **A1 resolvido.** `changelog.d/feature-113-o18-regras.md:7` e `docs/api/metricas.md:541` trazem as duas formas do comando. Na homolog local, que roda o fonte com tsx (`tools/homolog/src/comandos.ts:110`): `node --import tsx src/entradas/projetor-businessmap.ts --reconstruir`. Na imagem compilada (`server/Dockerfile:1`, sem tsx): `node dist/entradas/projetor-businessmap.js --reconstruir`.
- **A2 resolvido.** `VERSAO_CRITERIO_O18_ATIVO_E_PAI` (`criterios.ts:299`) tem JSDoc próprio e fica antes do bloco do 105. O JSDoc de `VERSAO_CRITERIO_O18_VINCULOS` (`:312`) voltou a ficar colado na declaração dele. Na lista, a constante vem logo depois da do 105 (`:567`).
- **A3 resolvido.** A reformatação foi desfeita. Contra a base `2d6a0625`, `docs/api/metricas.md` muda só 3 linhas: o parágrafo novo do 113 e o parágrafo do 105.
- **A4 resolvido.** O parágrafo do 105 (`docs/api/metricas.md:542`) agora diz "desde 2026-11-24 vale o pai primeiro (o relacionado só sem pai), e entre iguais a entrega de menor id".
- **O18.md regenerado.** No exemplo da base fictícia, os bugs vinculados caíram de 164 para 159: os bugs descartados ou excluídos deixaram de contar (35b). O `docs:check` confere o bloco gerado: `docs:check: ok (2186 páginas Markdown, 71 métricas, 2 eventos)`.
- **Imports sem uso.** `server/tests/normalizador-o18-qa-113.test.ts:4` importa só `agrupar`, `projetarCard` e os tipos usados. O `eslint .` do servidor sai sem erro.
- **Testes rodados aqui** (vitest, 1 worker): `server/tests/normalizador-o18-qa-113.test.ts` 4 de 4; `server/tests/normalizador-businessmap.test.ts` 90 de 90; em `packages/metricas`, `o18-qa-113-o18-regras.test.ts`, `businessmap.test.ts` e `src/core` somam 14 arquivos e 255 de 255.
- **Suíte inteira:** fica para o CI do MR. A branch ainda não tem MR, então este parecer não afirma CI verde.
