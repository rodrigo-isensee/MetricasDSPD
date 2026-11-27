---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k600-modo-back
commit: 044c87175da812107090a941421ef0f2e2231553
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Review: K-600 L3, `modo` no contrato do Apontamento (E18.374)

- Branch `feature/113-k600-modo-back`, base `develop` em `e2216dd4`. Revisado só o commit `7afdcbdb`: 4 arquivos, +108 −28. O código de produção são 30 linhas em `packages/contratos/src/apontamento.ts`, dentro do teto H1. O resto é teste (26 linhas), `openapi.json` (12 linhas) e `docs/api/apontamento.md`. Desse arquivo, a maior parte é a reformatação das tabelas pelo prettier, sem mudança de texto.
- O commit seguinte na mesma branch (`e6a8c008`, L4a, `packages/metricas`) fica fora deste parecer.
- Referência: o plano `docs/architecture/113-apontamento-dois-modos.md` (worktree `k600-apont`), seção 5, lote L3 e oráculo (d).
- ci: sem pipeline no MR deste projeto. Não afirmo CI verde. Os testes que rodei estão abaixo.
- Testes rodados aqui (vitest, `--maxWorkers=1`):
  - `packages/contratos/src/apontamento.test.ts`: 31 de 31.
  - `server/tests/apontamento-rota.test.ts`: 121 de 121 (consultas sem `modo` seguem como antes).

## Conferência contra o brief

- **Modo opcional.** `modo: z.enum(['projeto','equipe']).optional()` entra no objeto `.strict()` da consulta. O tipo `ModoApontamento` e a lista `MODOS_APONTAMENTO` são exportados do pacote, como fonte única para o front.
- **Exclusão presa ao modo.** `conferirModo` roda dentro do `superRefine` que já existia. Com `modo=projeto`, recusa `equipe` e `setor` não vazios. Com `modo=equipe`, recusa `projeto` não vazio. Sem `modo`, não recusa nada.
  - Lista vazia (`equipe=`) conta como ausente, como diz o doc. O `preprocess` de `lista` já transforma `''` em `[]`.
- **Sem modo segue válido.** O teste manda `projeto`, `equipe` e `setor` juntos, sem `modo`, e a consulta passa. Os 121 testes da rota passam sem mudança.
- **400 sem eco.** A issue é `custom`, com `path: [campo]` e uma mensagem fixa. O handler da aba (`server/src/modulos/apontamento/rotas.ts:39-45`) só devolve `path` e `code`. Conferi isso na rota com as sondas S1 a S4: o valor não volta no corpo, inclusive no `modo` fora do enum.
- **Mutantes.** Rodei 8 mutantes à mão no `conferirModo`, um por vez, com o arquivo restaurado a cada um. Os 8 morrem:
  - `vazio` sem `length`;
  - lista de `projeto` sem `setor`, e depois sem `equipe`;
  - lista de `equipe` vazia;
  - `if (!vazio)` trocado por `false`;
  - `path` vazio;
  - chamada de `conferirModo` removida;
  - `'equipe'` trocado por `'projeto'` no ramo.
- **Documentação.** A linha `modo` foi incluída na tabela de parâmetros. A nota do histórico diz que, até o L4b, `equipe` e `setor` continuam com o significado de hoje. O `openapi.json` ganhou o parâmetro com o enum.

## Classificação pela política (`docs/contratos/politica-de-mudanca.md` §2)

- **Linhas da tabela:** "Parâmetro de entrada novo opcional" e "Valor novo de enum na entrada". As duas são **compatíveis**: PR normal, sem aceite na v1 e sem `/api/v2`.
- **Por que não é "endurecer a entrada":** a exclusão só vale quando `modo` vem na consulta. Toda consulta que a v1 aceitava antes continua válida, porque nenhuma delas tem `modo` e a chave desconhecida já era 400.
- **Resposta:** nenhum campo novo, então nenhum objeto `x-fechado` é alcançado (ADR 0036).
- **Front 0.6.0:** não manda `modo` e recebe a mesma resposta. É compatível.
- **Versão do pacote:** `packages/contratos` segue em 0.6.0. A `trava:versao` já falha na base `e2216dd4`, por causa de `comum.ts` e `index.ts`, e este commit só acrescenta `apontamento.ts` à lista. Ou seja, a falha não nasce aqui. O _minor_ sobe na próxima publicação. O front só fixa a versão que traz `MODOS_APONTAMENTO` depois que ela estiver publicada (ADR 0034, A4).

## Sondas

- S1 · `GET /api/apontamento?modo=projeto&equipe=valor-secreto-1` · espera: 400, só `path` e `code`, sem o valor · obtido: `{"path":"equipe","code":"custom"}`, sem o valor no corpo
- S2 · `?modo=projeto&setor=valor-secreto-2` · espera: 400 em `setor` · obtido: `{"path":"setor","code":"custom"}`
- S3 · `?modo=equipe&projeto=987654321` · espera: 400 em `projeto` · obtido: `{"path":"projeto","code":"custom"}`
- S4 · `?modo=valor-secreto-3` · espera: 400 sem eco · obtido: `{"path":"modo","code":"invalid_value"}`

## Revalidação (E18.443, junção E18.442 da develop `5a8ff6b2f`, head `921b1155`)

- Delta lido: só a resolução da junção, por `git show --remerge-diff 921b1155` (3 arquivos, +8 −28). O `forge-check parecer delta` aponta `7afdcbdb..921b1155`. Esse intervalo também traz os commits L4a, L4b e a volta, que têm parecer próprio em `113-k600-modo-equipe.md`, e o `774ce402` (CA-16), que não reli (ver nota abaixo). O resto veio da `develop` sem conflito.
- ci: sem pipeline no MR deste projeto, então não afirmo CI verde.
- **`repositorio.ts:3`: import.** Junta `CAMPO_SETOR_CENTRO_CUSTO` (K-600) e `METRICA_AMOSTRA_PEQUENA_APONTAMENTO` (develop). Os dois lados ficam.
- **`repositorio.ts:157-158`: comentário.** Lista os cinco prefixos e a precedência setor > dicionário > calendário > amostra pequena > achados. É a mesma ordem do `CASE` (`:163-171`).
- **`repositorio.ts:161`, `:163-171`: tipo e `CASE`.** O tipo tem as cinco famílias. O `CASE` põe setor primeiro (é a escolha do `774ce402`) e amostra pequena entre calendário e achados (é a escolha da develop, L4b e ADR 0039). As duas pontas ficam como cada lado decidiu.
- **`repositorio.ts:179`: `WHERE`.** O `IN` tem as três métricas: `apontamento-achados`, a do setor da pessoa e a da amostra pequena. Sem uma delas, a versão some da lista. As duas pontas ficam.
- **Testes.** As duas asserções de SQL (`apontamento-amostra-pequena.test.ts:117` e `criterios-apontamento.test.ts:64`) passaram a exigir o `IN` completo, com as três métricas. Isso aperta o teste em vez de relaxar. O import do teste mantém `METRICA_AMOSTRA_PEQUENA_APONTAMENTO` (usado em `:52`) e `METRICA_SETOR_PESSOA_APONTAMENTO`.
- Rodei aqui com vitest e `--maxWorkers=1`, com load1 abaixo de 9, em `server`: `apontamento-amostra-pequena`, `criterios-apontamento` e `apontamento-rota` passaram 160 de 160. O `tsc --noEmit` do `server` saiu com rc=0. O `.pg` fica no lote integrado. As 2 falhas da rodada intermediária não se repetiram aqui.
- **Mutantes da resolução.** Rodei numa cópia por `git archive` de `921b1155`, um por vez e com o arquivo restaurado, nos testes `apontamento-amostra-pequena` e `criterios-apontamento`. A cópia original passou 35 de 35.
  - M1, sem a métrica do setor no `IN`: morreu (2 falhas).
  - M2, sem a métrica da amostra pequena no `IN`: morreu (2 falhas).
  - M3, amostra pequena antes de calendário: morreu (1 falha).
  - M4, setor depois de dicionário: **sobreviveu**. Ver A3. Essa ordem vem do `774ce402`, não da junção.
- **Nota para o Jarvis:** o `774ce402` (CA-16, E18.415) não tem parecer de review registrado nesta branch. Os dois pareceres dela (`113-k600-modo-contrato.md` e `113-k600-modo-equipe.md`) param antes dele. Este parecer cobre só a resolução da junção.

## Review do `774ce402` (E18.445, CA-16, volta E18.415)

- Revisado só o commit `774ce402` (`git show`): 2 arquivos, +19 −4. Código de produção: 7 linhas em `server/src/modulos/apontamento/repositorio.ts`, dentro do teto H1, um comportamento só.
- ci: sem pipeline no MR deste projeto, então não afirmo CI verde.
- **Faz o que o CA-16 pede.** O `docs/ux/113-k600-modos.md:106` pede a marca da mudança de critério do setor no gráfico. A decisão do dono "22a" põe essa marca em 23/11/2026. O `lerCriterios` passa a listar a versão que a carga do setor registra (métrica `apontamento-setor-pessoa`) com o id `setor-<versao_id>`, e o front desenha a marca pelo prefixo (pedido 089). Nada além disso.
- **Mesma métrica nos dois lados.** A carga (`32ee494e7`, branch `feature/113-k600-l4b-carga`) grava `METRICA_SETOR_PESSOA = 'apontamento-setor-pessoa'` em `ref_versao_criterio_metrica`. O teste fixa o mesmo texto (`criterios-apontamento.test.ts:62`). O nome da constante está duplicado porque a carga ainda não está nesta branch (A4).
- **Dado de pessoa.** A consulta só lê `ref_versao_criterio` (`versao_id`, `vigente_desde`, `descricao`) e `ref_versao_criterio_metrica` (`versao_id`, `metrica_id`). São as mesmas colunas que ela já lia. Não toca `ref_pessoa_setor` nem nenhuma coluna de pessoa, e o GRANT do `dspd_api` não muda. A `descricao` da versão é o texto fixo `DESCRICAO` da carga, sem nome nem número, e o teste da carga confere isso (`not.toMatch(/\d/)`).
- **Métrica individual.** Não há. É um marcador de data no gráfico, sem recorte por pessoa.
- **SQL.** A constante interpolada é literal do módulo, não vem de entrada. Não há injeção.
- **Testes.** O teste novo fixa o id `setor-8`, o `THEN 'setor'` com a métrica e o `IN` do `WHERE`. Rodei aqui com vitest, `--maxWorkers=1` e load1 em 8,88, em `server`: `criterios-apontamento` e `apontamento-amostra-pequena` passaram 35 de 35. Os mutantes do `IN` (M1 da revalidação) morrem. Remover o `WHEN` do setor também morre, porque a asserção `toContain` sobre o `THEN 'setor'` cai.
- **A3 da junção: não bloqueia este commit.** A precedência setor > dicionário só decide alguma coisa se uma mesma versão tiver as duas marcas. A carga cria uma versão própria (`referencia` única) com a métrica do setor, e só com ela. O ramo do dicionário procura subgrupo, termo, regra por tipo e a métrica `apontamento-dicionario`, e a carga não grava nenhum desses. Por isso, o M4 sobrevivente não muda nenhum resultado alcançável hoje. O cartão K-759 cobre o teste que fixa a ordem.

## Revalidação (E6.392 do pedido 118, junção E6.387 da develop `a97fb45d7`, head `8228ecf7`)

- Delta lido com `forge-check parecer delta docs/reviews/113-k600-modo-contrato.md`, intervalo `921b1155..8228ecf7`. Ele lista 10 arquivos, mas a junção só resolveu à mão 4. É o que mostra o `git diff-tree --cc HEAD` contra os dois pais (`4804079af` e `a97fb45d7`): `repositorio.ts`, `servico.ts`, `apontamento-rota.test.ts` e `criterios-apontamento.test.ts`. O resto veio da `develop` sem conflito.
- ci: este projeto não tem pipeline no MR, então não afirmo CI verde.
- **`repositorio.ts:228`, `:233` e `:241-242`: numeração.** Está correta. O `$10::boolean` fica com o ramo `sem-projeto` da develop, e o array manda `projetos?.includes(ID_SEM_PROJETO) ?? false` na 10.ª posição. O filtro de pessoa do K-600 passou a `$11::bigint[]`, e o array manda `pessoas` na 11.ª. O `$3` filtra o `ID_SEM_PROJETO` como a develop decidiu.
- **`servico.ts:6-10`:** a junção só une os imports. **`criterios-apontamento.test.ts:4-6`:** só une os imports, e os dois lados ficam.
- **`apontamento-rota.test.ts`:** as 7 expectativas de valores têm o 11.º `null`, e a checagem de texto (`:690`) remove `ANY($11::bigint[])`. Isso confere.
- **Falha da junção:** o `server/tests/apontamento-modo-equipe.test.ts` não foi tocado. Ele ainda lê o filtro de pessoa em `valores[9]` (`:168`, `:175`, `:188`) e espera 4 itens em `valores.slice(6)` (`:164`). Depois da junção, essa posição é o booleano `sem-projeto`. Não houve conflito textual nesse arquivo, só conflito semântico, e por isso o git não o apontou. Ver A5.
- **Testes:** rodei vitest com `--maxWorkers=1` em `server`, nos arquivos `apontamento-rota`, `apontamento-modo-equipe` e `criterios-apontamento`. Resultado: `Tests 3 failed | 145 passed (148)`. As 3 falhas estão todas em `apontamento-modo-equipe.test.ts`, nas linhas `:164`, `:177` e `:189`. Exemplo: `expected false to be null`.
- **Ferramentas do diff:** `tsc --noEmit -p server` saiu com rc=0. O `eslint` dos 4 arquivos saiu com rc=0, mas os 4 caem em padrão de ignore da configuração. O `prettier --check` acusa os 4, e a mesma falha já existe nos dois pais (`4804079af` e `a97fb45d7`, rc=1 nos dois). Não é regressão da junção.
- **Mutantes da numeração:** rodei numa cópia por `git archive` de `8228ecf7` no scratchpad, um por vez e com o arquivo restaurado, nos testes `apontamento-rota` e `apontamento-modo-equipe`. A cópia original já dá 3 falhas, as do A5.
  - Q1: filtro de pessoa no SQL de volta ao `$10`. Morreu (4 falhas, 1 a mais).
  - Q2: no array, `pessoas` antes do booleano `sem-projeto`. Morreu (9 falhas).
  - Q3: ramo `sem-projeto` do SQL no `$11`. Morreu (4 falhas).
- **Base:** a `origin/develop` andou para `67d228b22`, com `a7c017983`: só `server/tests/projetor-businessmap.test.ts` e um parecer. O `git merge-tree` contra o head não dá conflito. A nova junção entra junto com o conserto do A5.

## Revalidação (E6.407 do pedido 118, volta E6.403, head `044c8717`)

- Delta lido com `forge-check parecer delta docs/reviews/113-k600-modo-contrato.md`, intervalo `8228ecf7..044c8717`, sem o que veio da `develop`. No domínio, só `server/tests/apontamento-modo-equipe.test.ts`. A junção `1b54735d3` (develop `423937656`, que é a ponta atual da `origin/develop`) não teve resolução à mão: o `git show --remerge-diff` sai vazio.
- ci: este projeto não tem pipeline no MR, então não afirmo CI verde.
- **A5 (bloqueante da rodada E6.392) resolvido e retirado de `## Achados`.** O filtro de pessoa é lido em `valores[10]` (`:168`, `:175`, `:188`), e a expectativa de `:164` virou `[null, false, [], false, ['1']]`, com o booleano `sem-projeto` na posição 9.
- **Teste novo (`:199-233`).** Chama `lerCardsIncompletos` direto, com `ID_SEM_PROJETO` e um projeto real junto das pessoas. Confere 11 valores, o `$3` sem o `ID_SEM_PROJETO`, o `true` na posição 9, as pessoas na 10, e o texto do SQL com `$10::boolean` no ramo `sem-projeto` e `$11::bigint[]` no de pessoa. O segundo caso (pessoas `[]`, sem projeto) fixa `[false, []]`. O teste é de comportamento: lê os valores que a consulta manda ao banco falso.
- **Testes:** vitest em `server`, nos arquivos `apontamento-modo-equipe`, `apontamento-rota` e `criterios-apontamento`: `Tests 149 passed (149)`.
- **Mutante da numeração:** numa cópia em subpasta do scratchpad, troquei no array de `repositorio.ts:241-242` a ordem do booleano `sem-projeto` e de `pessoas`. Morreu: `Tests 4 failed | 10 passed (14)` em `apontamento-modo-equipe`, com o teste novo caindo em `:215` (`expected true`, recebeu `['1','2']`).
- **Ferramentas do diff:** `tsc --noEmit -p server` sem erro. `prettier --check` no arquivo do teste: conforme. O `eslint` ignora o arquivo pelo padrão da configuração, como já dito acima.

## Achados

- A1 (recomendado) server/tests/apontamento-rota.test.ts:363 · O oráculo (d) do plano é na rota, mas o commit só o testa no schema. Acrescentar à lista `casos` as três misturas de modo e o `modo` fora do enum, como nas sondas S1 a S4. Elas passam hoje.
- A2 (recomendado) docs/api/apontamento.md:137 · Até o L4b, `modo=equipe` é aceito e recorta pelo time do card, não pelas pessoas da equipe. O L5a depende só do L3. Se o front publicar a consulta com `modo=equipe` antes do L4b chegar à `develop`, mostra números com o significado antigo. Amarrar a ordem: front com `modo` só depois do L4b.
- A3 (recomendado) server/src/modulos/apontamento/repositorio.ts:164 · O teste não fixa a precedência do setor sobre o dicionário: com o `WHEN` do setor movido para depois do dicionário (M4), os testes seguem verdes. Acrescentar a `criterios-apontamento.test.ts` a ordem `THEN 'setor'` antes de `THEN 'dicionario'` no SQL.
- A4 (recomendado) server/src/modulos/apontamento/repositorio.ts:153 · `METRICA_SETOR_PESSOA_APONTAMENTO` repete o texto de `METRICA_SETOR_PESSOA` da carga (`32ee494e7`, ainda fora desta branch). Quando o L4b chegar à `develop`, importar a constante da carga, para ficar uma fonte só.