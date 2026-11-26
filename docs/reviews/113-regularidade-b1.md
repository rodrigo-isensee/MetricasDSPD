---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-regularidade-b1
commit: aa09fced3bb556add881b14232620396c0d7f217
parecer: aprovado
revisor: tech-lead
data: 2026-11-26
---

# Review: regularidade B1, subgrupo Ausência no dicionário do apontamento (E18.221; revalidações E18.243 e E18.379)

- Branch `feature/113-regularidade-b1`, base `develop` em `6e85bc67`, head `3cab5c94` (1 commit). Diff: 13 arquivos, +447 −19. Código de produção: `classificarApontamento.ts` (+38 −4), `dicionario.ts` (+12 −3), migração `0049` (+28), `apontamento-dicionario.json` (+3 −1), cerca de 80 linhas, dentro do teto H1. O resto é teste, `deploy/sql` gerado, `checksums.json`, `migracoes.ts` e o fragmento `changelog.d/feat-113-regularidade-b1.md`.
- Suíte: não há PR nem pipeline para esta branch, então este parecer não afirma CI verde. A suíte pg ficou verde no lote do assistente (443), conforme o brief; não rodei de novo.
- Testes rodados aqui (vitest, 1 worker): `packages/metricas/src/coletor/classificarApontamento.test.ts` deu 91 de 91. Em `server/tests/`, `apontamento-ausencia.test.ts`, `apontamento-dicionario.test.ts` e `apontamento-esquema.test.ts` deram 77 de 77.

## Conferência contra o brief e a ADR 0020 R10-7

- **Classificador sem expressão regular (Q-R9a).** A forma do termo vem no próprio texto: `=x` é palavra inteira e `a b` é par de palavras (`classificarApontamento.ts:158-168`). Os termos de prefixo continuam no caminhar duplo de sempre. Palavra inteira e par são casados por conjunto (`:214-221`), sobre as palavras já normalizadas (acento, caixa e pontuação somem antes). As duas formas se excluem pela regex. Um `=x` ou um par na lista de prefixo nunca casaria, porque nenhuma palavra tem `=` nem espaço, e o filtro de `:193` evita isso de qualquer forma. Não há expressão regular vinda do dicionário (ADR 0020 R4-2).
- **Subgrupo `ausencia` (49a).** Prioridade 0 e um subgrupo só, com os 19 termos (`apontamento-dicionario.json:19`). Os termos batem com a lista do dono de 13:14 na forma da decisão do time de 13:52: palavra inteira para ponte, folga, abono e ausência; par para licença maternidade, paternidade e médica; prefixo para os demais. Os plurais seguem a decisão do time de 14:41. "Compensação de horas" virou o prefixo `compensac`, porque o par não comporta três palavras (ver A1). A prioridade 0 passa à frente da regra por tipo `sempre` (Kaizen), como a R10-7 pede, e há teste para isso nos dois pacotes.
- **Falsos positivos da Q-R9.** `ponteiro`, `licença de software`, `medição`, `folgado`, `abonar`, palavra no meio do par e par invertido não casam, e há teste para cada um. "Ausência de log" casa, e o teste registra esse resíduo como L-13 (decisão do time de 14:41).
- **Migração 0049.** Só troca o CHECK de `ref_apontamento_termo.termo_normalizado`: o `DROP` usa o nome que o PostgreSQL gera para o CHECK em linha da 0026, e o novo segue o prefixo `ck_`. O `down` volta ao CHECK antigo. Ele falha alto se houver termo da forma nova gravado, e isso é proposital e está documentado, porque nada é apagado. Não há coluna, tabela, view nem GRANT nova (AB-R8 e AB-R2 testados sobre o DDL e o `gerarGrants`). O tamanho fica coerente com a coluna: `varchar(40)` no banco e `.max(40)` no Zod, e o teste do par de 42 caracteres cobre esse limite. O CHECK e a `FORMA_DO_TERMO` são a mesma forma, e um teste compara as duas. O `deploy/sql` (0049 e consolidado) é igual ao DDL da migração, e o `checksums.json` e o `migracoes.ts` foram atualizados.
- **Histórico.** Do dicionário v3 para o v4, a carga só abre linhas: 1 subgrupo e 19 termos. Nada fecha e nenhuma regra por tipo muda (`apontamento-ausencia.test.ts:42-50`, e também `:103-127` com o duplo do banco: nenhum `UPDATE`).
- **Versão de critério (T2.6).** `2026-11-25-v4`, registrada em `ref_versao_criterio` com a data e a referência `059:ref-apontamento:<versao>:<sha>`, ligada às linhas novas. O fragmento do changelog tem a seção "Mudanças de critério de cálculo" com a data.
- **53b.** A marca genérico continua valendo: `férias` (1 palavra) recebe `generico`, e 7 palavras não recebem. Há teste nos dois pacotes, e a regra do genérico não mudou.
- **Comentário descartado na fronteira (AB-R5).** O resultado do classificador e a linha que vai à base não trazem o termo nem o marcador. `classificarRegistro` só recebe a saída da classificação.
- **AB-R10.** O teste prende a exposição por pessoa à versão v4 do dicionário. O teste de rota da aba fica para o B3.
- **Validação do arquivo.** `prioridade` aceita 0, o que bate com o CHECK `>= 0` da 0026. A forma do termo recusa `=`, `==ponte`, `ponte=`, espaço nas pontas, três palavras, palavra de 1 letra e mais de 40 caracteres.
- **Leitura.** Os comentários dizem o porquê e citam Q-R9 e R10-7. Não há código morto nem duplicação nova. O custo dos pares é O(palavras) e só roda quando o dicionário tem termo da forma nova, dentro do orçamento do plano §3.4.
- Regras invioláveis: só BusinessMap, nenhuma pessoa, nenhum cálculo fora da biblioteca, e nada foi decidido por inferência.

## Mutantes (cópia por `git archive` numa pasta de `mktemp -d`, só os testes dos arquivos tocados, 1 worker)

Na cópia sem mutação, os testes deram 91 de 91 (metricas) e 59 de 59 (server).

- M1 `classificarApontamento.ts:214` com `if (false)`: morto.
- M2 palavra inteira lida como par (`:218`): morto.
- M3 par sempre falso (`:218`): morto.
- M4 `ehPar` sempre falso (`:161`): morto.
- M5 `termosExatos` sem os pares (`:194`): morto.
- M6 palavra inteira sem tirar a marca `=` (`:218`): morto.
- M7 `paresDe` sem o primeiro par (`:165`): morto.
- M8 `prioridade` com `min(1)` (`dicionario.ts:49`): morto.
- M9 `FORMA_DO_TERMO` com espaço opcional no par (`dicionario.ts:44`): morto.
- M10 termo sem `.max(40)` (`dicionario.ts:50`): morto.

## Revalidação (rodada 2, E18.243): delta 3cab5c94..7745fb49

- Delta lido pelo `forge-check parecer delta`: 12 arquivos, +231 −36, todos no domínio de código. Código de produção: `classificarApontamento.ts` (+20 −7), `dicionario.ts` (+2 −2), migração `0049` (+3 −3) e `apontamento-dicionario.json` (+2 −2). O resto é teste, `deploy/sql` gerado, `checksums.json` e o changelog.
- **Dicionário v5 pela 58a.** O subgrupo `ausencia` agora tem 29 termos (`apontamento-dicionario.json:19`). Compensação ficou só "compensação de horas" (o par `compensacao horas` com plural), e o prefixo `compensac` saiu. Atestado ficou só como comentário de uma palavra (`==atestado`, `==atestados`) ou como "atestado médico" (par com plural), e o prefixo `atestad` saiu. Abono ficou só "abono de falta" e "abono de horas" (pares com os plurais), e `=abono` saiu. Ponte, feriado e ausência continuam como estavam, porque a 58a aceita esse risco num aceite escrito (E18.235). A leitura do time para "atestado sozinho" está registrada no pedido (histórico, 15:54) e não foi decidida no código.
- **Preposição `de` nos pares, sem expressão regular** (`classificarApontamento.ts:174-175`). "a de b" vale como o par "a b" e mais nada: outra preposição, duas palavras no meio ou a palavra solta não casam, e há teste para cada caso.
- **Forma `==` (o comentário é só a palavra)** (`:166`, `:227-228`). O comentário só casa quando tem uma única palavra depois da normalização, então `atestado de capacidade técnica` não casa. Caixa, acento, pontuação e plural têm teste. O filtro do `preparar` (`:202-203`) manda `=` e `==` para a lista exata, e nenhum dos dois vai para o prefixo.
- **CHECK da 0049 e Zod.** Os dois passaram para `={0,2}`, com a mesma forma, e o teste que compara os dois continua valendo. O `deploy/sql` (0049 e consolidado) é igual ao DDL e o `checksums.json` foi atualizado. A 0049 ainda não existe em `origin/develop` nem em `origin/homolog`, então editar a migração na branch não altera nenhuma migração já aplicada.
- **Histórico e T2.6.** A versão passou a `2026-11-25-v5`, e o changelog e os testes da versão foram atualizados. A v4 nunca saiu da branch, então a carga ainda só abre linhas e não fecha nada (`qa-regularidade-b1.test.ts:76-83`).
- **A1 da rodada 1 resolvido.** O dono decidiu na 58a: compensação estreitada, e ponte e feriado aceitos por escrito.
- Testes rodados aqui (vitest, 1 worker, na worktree): `classificarApontamento.test.ts` deu 95 de 95. `apontamento-ausencia`, `apontamento-dicionario`, `apontamento-esquema` e `qa-regularidade-b1` deram 169 de 169. db:sql igual e pg 443 ficaram verdes no lote do assistente, conforme o brief; não rodei de novo. Não há PR nem pipeline, então este parecer não afirma CI verde.
- Mutantes da rodada 2 (cópia por `git archive` de `7745fb49` numa pasta de `mktemp -d`, os mesmos testes, 1 worker; base verde):
  - M11 `palavras.length === 1` trocado por `true` (`:228`): morto.
  - M12 `ehPalavraInteira` sem `&& !ehSoAPalavra` (`:167`): vivo. É equivalente: o único uso fica no ramo `else` de `ehSoAPalavra` (`:227-229`). Ver A2.
  - M13 preposição trocada por qualquer palavra no meio (`:175`): morto.
  - M14 laço da preposição com `i + 3` (`:174`): morto.
  - M15 `casa` sempre falso (`:227`): morto.
  - M16 `termosExatos` sem a forma `==` (`:203`): morto.
  - M17 `PREPOSICAO_DO_PAR = 'da'`: morto.
  - M18 `FORMA_DO_TERMO` com `=?` (`dicionario.ts:44`): morto.
  - M19 CHECK da 0049 com `=?` (`0049_bm_ref_apontamento_termo_forma.ts:13`): morto.
  - M20 `==atestado` cortado com o tamanho da marca `=` (`:228`): morto.

## Revalidação (rodada 3, E18.379): delta 7745fb49..aa09fced

- Delta lido pelo `forge-check parecer delta` (sem o que veio da `develop`): `a874ed51` (teste do QA), `0df0f819` (aceite L-13), `10e2fa6d` (pareceres) e o merge `aa09fced` da `develop` em `e2216dd4`, que trouxe a `0049_bm_dim_card_saiu_backlog` dos relógios.
- **Migração renumerada 0049 → 0050.** `git diff 7745fb49:server/migrations/0049_bm_ref_apontamento_termo_forma.ts aa09fced:server/migrations/0050_bm_ref_apontamento_termo_forma.ts` vazio: só o nome mudou. A 0049 da branch nunca chegou a `develop` nem a `homolog`, então nada aplicado foi editado. `checksums.json` tem a `0050` com o mesmo hash da antiga 0049 (`80e133bd…`, conteúdo igual) depois da `0049_bm_dim_card_saiu_backlog`; `migracoes.ts` registra `m0050` depois da `m0049`; o `deploy/sql/0049_bm_ref_…` saiu e o `deploy/sql/0050_…` difere do antigo só no nome do comentário e no `pgmigrations`; o `consolidado.sql` grava 0049 (relógios) e 0050 em sequência. As duas mexem em tabelas diferentes, sem dependência entre elas.
- **Prettier.** `classificarApontamento.ts` mudou só na quebra de linha de `ehPalavraInteira` e do `preparar` (`git diff 7745fb49 aa09fced` desse arquivo: só formatação); `prettier --check` no arquivo e no teste: ok. Nenhuma lógica de produção mudou.
- Testes rodados aqui (vitest, 1 worker, na worktree): `server` `migracoes.estatico`, `apontamento-ausencia`, `qa-regularidade-b1` e `apontamento-dicionario` 184 de 184; `packages/metricas` `classificarApontamento.test.ts` 95 de 95. O pg 451 verde é do lote do assistente, conforme o brief; não rodei de novo. Sem PR nem pipeline: este parecer não afirma CI verde.
- **Ordem.** O B1 muda `packages/metricas/src` e segue em 0.6.0: integra depois do T12 (pacotes em 0.7.0) e antes da próxima promoção à `homolog`.

Parecer: aprovado no head `aa09fced`. A2 e A3 seguem recomendados (cartão depois do merge); as linhas foram atualizadas para o head.

## Achados

- A2 (recomendado) packages/metricas/src/coletor/classificarApontamento.ts:168 · `&& !ehSoAPalavra(termo)` em `ehPalavraInteira` não muda comportamento: o único uso (`:229`) já está no ramo de "não é só a palavra". Com isso o mutante M12 é equivalente. Tirar a condição ou usar a função no filtro de `:202-203`.
- A3 (recomendado) server/migrations/0050_bm_ref_apontamento_termo_forma.ts:10 · o comentário do `down` ainda cita a versão `2026-11-25-v4`, que não sai mais da branch. Trocar por v5 ou por "versão com termo de forma nova".
