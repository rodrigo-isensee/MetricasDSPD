---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-apontamento-tipo-passado
commit: 7e2ee1e95cd0bef1be79871a7db63ecfc45359b7
parecer: aprovado
revisor: tech-lead
data: 2026-11-24
---

# Review: comando do tipo das horas antigas (K-599 L3; E16.5)

- Branch `feature/113-apontamento-tipo-passado`, base `develop` em `a7716db9`, head `8ac4a09e` (1 commit). Diff: 8 arquivos, +417 −7. Código de produção: 6 arquivos, cerca de 150 linhas com comentários (dentro do teto H1 sem eles). Testes: `server/tests/apontamento-tipo-passado.test.ts` (sem banco) e `server/tests/apontamento-tipo-passado.pg.test.ts` (T-A1 a T-A7).
- Referência: `docs/architecture/113-aviso-e-sem-tipo.md` §3.2 e §3.3 (worktree `k598-k599`).
- Prova de banco: `test:pg` 4 de 4 verdes, rodado pelo assistente (brief); não rerrodado aqui (praticas §4, prova de banco). Teste sem banco não rodado: carga de 1 minuto entre 4,4 e 11,3 durante todo o review (regra do brief: só abaixo de 4). Mutantes: não rodados pelo mesmo motivo; o ramo sem teste (A2) está provado pela leitura, porque nenhum teste chama `executarTipoPassado` com `aplicar: true`.

## Conferência contra o desenho e o brief

- **Só `type_id` nulo, nunca valor existente.** `tipo-passado.ts:71-74`: o `UPDATE` muda só `type_id`, `atualizado_em` e `atualizado_por_coleta_id`, com `f.type_id IS NULL` no CTE `alvo` (`:43`) e de novo no `WHERE` da gravação. A chave de `fato_apontamento` é `logged_time_id` (`migrations/0028_bm_fato_apontamento.ts:17`), então o `UPDATE ... FROM alvo` casa uma linha por apontamento. T-A2 (`ja_tem` fica 5) e T-A3 (instantâneo de fato e hash da staging iguais) provam. Staging não é tocada: carga incremental e histórico preservados.
- **Mesma regra de tipo da coleta.** `COALESCE(ec.type_id, ep.type_id)` com o filtro `^[1-9][0-9]{0,11}$` reproduz `tipoDoApontamento` (`coleta.ts:133-134`): `??` só cai para o pai com o tipo do card ausente ou nulo, e `idDoBm` usa o mesmo `ID` (`registro.ts:54`). O desenho escreveu `^[0-9]{1,12}$`; o autor seguiu a coleta, que é o certo (zero à esquerda fica nulo, testado em `zero_esquerda`).
- **Escopo numa constante só.** `sqlEscopoDoWorklog` (`gravacao.ts:23-29`) é usado por `escopoDoWorklog` e pelo CTE `esc`; o `ORDER BY` ficou só na coleta. Sem duplicação do filtro de workflow.
- **Transação e trava.** Contagem, `ctl_coleta`, `UPDATE`, `ctl_coleta_contagem` e `fecharColeta` dentro de `emTransacao` (`:61-82`); `--aplicar` sob `comTravaDaFonte` (`:87-90`). A linha `em_andamento` só é visível depois do commit, já fechada, então `coleta.ts:257` não a vê como coleta presa.
- **Controle.** Tarefa `apontamento`, `parametros.tipo = 'tipo_passado'`, marcas nulas. `max(marca_dagua_ate)` da coleta (`coleta.ts:307`) ignora nulo; `carga_inicial` (`:294`) filtra pelo tipo; `TAREFAS_DE_CARGA` e `lerEventos` não leem `apontamento`. `lerUltimasColetas` passa a ignorar a linha (`repositorio.ts:118-119`); o T-A7 prova pelo comportamento (a linha `tipo_passado` é a mais recente do teste e não sai como última).
- **Saída só com números, sem pessoa.** `ResultadoTipoPassado` tem cinco campos numéricos e o modo; `pessoa_ref` não é lida em nenhum SQL do comando; o erro sai só com o código (`ErroColetaBm`) ou `erro-interno`. Sem migração e sem GRANT novos no diff.
- **Drenagem da outbox só com `--aplicar` (decisão do autor): cabe.** Sem `--aplicar` não há `fecharColeta`, logo não há evento a drenar. Drenar também no erro segue o precedente de `apontamento-businessmap.ts:34`, e o poller reserva com `FOR UPDATE SKIP LOCKED` (`plataforma/eventos/outbox.ts:63`), então drenar com a trava recusada não disputa com a coleta em andamento.
- **`server/package.json` fora do escopo do brief do autor: aceito.** É uma linha, o script `bm:apontamento-tipo-passado`, irmã de `bm:apontamento` e `bm:carga-toque`, e é o próprio nome que o desenho dá ao comando (§3.2) e o que a entrada documenta (`apontamento-tipo-passado-businessmap.ts:11`). Sem ela o comando não existe para o operador. A falha é do brief (faltou o arquivo na lista), não da entrega.
- **Regras invioláveis:** não tocadas (sem pessoa, sem mistura de fontes, sem cálculo de métrica, histórico preservado).

## Revalidação no head `519289f2` (E16.9)

- Delta lido: `forge-check parecer delta docs/reviews/113-k599-l3-tipo-passado.md` (revalida: sim; o último parecer não é aprovado). Desde o commit do parecer (`3a4155d4`): 3 arquivos, +73 −23, só `changelog.d/feature-113-apontamento-tipo-passado.md` (novo), `docs/architecture/server.md` e `server/tests/apontamento-tipo-passado.test.ts`. Nada de produção mudou.
- **A1, parte do `server.md`: resolvida.** Item 2a novo depois do `bm:apontamento`, no formato dos vizinhos; conferido contra a entrada e o módulo: regra `COALESCE(card, pai)`, escopo `sqlEscopoDoWorklog`, só NULL por valor, contagem sem trava, `--aplicar` em transação sob a trava, linha `tipo_passado` com marcas nulas e contagem `apontamento_tipo_preenchido`, drenagem da outbox, variáveis, saída só com contagens e códigos 0/2/1 (`apontamento-tipo-passado-businessmap.ts:37-38`). As outras linhas mudadas do arquivo são só os separadores de duas tabelas alinhados pelo formatador, sem mudança de texto.
- **A1, parte do fragmento: não resolvida.** O fragmento existe e a seção "Adicionado" está certa, mas a segunda seção tem o título literal `Ações do dono na base real depois da release NNN`, e o validador do projeto exige número (`scripts/changelog.mjs:31`, `/^Ações do dono na base real depois da release \d+$/`). `node scripts/changelog.mjs conferir` no head sai com rc=1 (`tipo 'Ações do dono na base real depois da release NNN' inválido`), e esse comando faz parte do `test:trava` (`package.json:16`), logo o CI fica vermelho. Numa cópia com `release 113`: `changelog: 8 fragmento(s) válido(s).`, rc=0. A sugestão do A1 deste parecer escreveu `NNN` e o autor a copiou: a origem do erro é o parecer.
- **A2: resolvida.** Dois testes novos sem banco (`apontamento-tipo-passado.test.ts`, bloco `--aplicar sob a trava da fonte`): trava recusada rejeita com `ErroColetaBm` `trava` sem `UPDATE`, `INSERT` nem `BEGIN`; trava obtida roda o `UPDATE` depois do `pg_try_advisory_lock` e solta a trava no fim. Teste rodado aqui: 9 de 9 verdes. Mutantes numa cópia por `git archive` em pasta de `mktemp -d`: M1 (remover a linha 89) derruba 1 teste; M2 (trocar `comTravaDaFonte` pela chamada direta) derruba 2. Os dois mortos.
- Suíte: só no CI, não rerrodada aqui; o `conferir` acima já a deixaria vermelha.

## Revalidação no head `20d4b33d` (E16.11)

- Delta lido: `forge-check parecer delta docs/reviews/113-k599-l3-tipo-passado.md` (revalida: sim), intervalo `519289f2..20d4b33d`: só `changelog.d/feature-113-apontamento-tipo-passado.md`, uma linha (`release NNN` → `release 113`). Nada de produção nem de teste mudou.
- **A4: resolvido.** `node scripts/changelog.mjs conferir` no head: `changelog: 8 fragmento(s) válido(s).`, rc=0. O número segue o padrão dos outros fragmentos (número do pedido).
- Suíte: só no CI, não rerrodada aqui.

## Revalidação no head `7e2ee1e9` (E16.14)

- Delta lido: `forge-check parecer delta docs/reviews/113-k599-l3-tipo-passado.md` (escopo sem o que veio da `develop`), intervalo `20d4b33d..7e2ee1e9`: `deploy/sql/9000_grants.sql`, `deploy/sql/consolidado.sql`, `server/src/plataforma/db/grants.ts`, `server/tests/apontamento-rota.pg.test.ts`, `server/tests/apontamento-tipo-passado.test.ts`, `docs/architecture/063-worklog-acima-do-teto.md` e `docs/architecture/server.md`. O `server.md` só aparece pelo merge: o merge `95e69136` não tem resolução de conflito (`git show --cc` sem nenhum `diff --cc`) e o arquivo não muda no `7e2ee1e9`.
- **Defeito que o commit corrige (e que este parecer deixou passar no `20d4b33d`).** O filtro `COALESCE(parametros ->> 'tipo', '') <> 'tipo_passado'` de `lerUltimasColetas` (`server/src/modulos/apontamento/repositorio.ts:119`) roda com o papel `dspd_api_apontamento`, que não tinha `SELECT (parametros)` em `ctl_coleta`: o `GET /api/apontamento` cairia com `42501`. A revisão anterior conferiu o filtro pelo T-A7, que roda com o dono, e não cruzou a coluna nova com `COLUNAS_API_APONTAMENTO`.
- **GRANT.** `grants.ts:26` ganha `parametros`, com comentário do motivo; `9000_grants.sql:435` e `consolidado.sql:2152` trazem a mesma linha, iguais ao `grants.ts`. O teste de privilégio (`apontamento-rota.pg.test.ts:149`) passa a ler `parametros` com o papel da aba; o mesmo arquivo chama a rota pelo pool `aba` (`:192`), que executa o `lerUltimasColetas` com o papel. `test:pg` inteiro: 411 verdes pelo assistente (brief), não rerrodado aqui (sem acesso ao banco: o brief proíbe ler `.env`). Mutante do GRANT (tirar `parametros` de `grants.ts:26`): não executado, pelo mesmo motivo; morto pela leitura, porque o `SELECT` de `:149` e a rota de `:192` recebem `42501`.
- **O que o papel passa a ler.** A coluna vale para todas as linhas de `dspd_bm.ctl_coleta` (GRANT por coluna não filtra linha). Conferi todos os gravadores de `parametros` em `dspd_bm`: `coleta.ts:302-304` (tipo, `host_sha256`, `quadros_sha256`, `dominio_sha256`, páginas, datas da carga), `varredura.ts:196` (tipo, dois sha256, data do recorte), `apontamento/coleta.ts:318-320` (tipo, `host_sha256`, datas, lotes), `toque-coleta.ts:296-297` (tipo, `host_sha256`, janela, teto, amostra), `tipo-passado.ts:68` (só o tipo) e `seed.ts:225` (semente e data). Nenhum traz pessoa, segredo nem texto livre; o host sai só em hash. O parecer de segurança corre em paralelo e decide o mérito de segurança; não o refaço.
- **Menor privilégio: existe, e é a tarefa própria.** Nenhuma coluna já concedida separa a linha `tipo_passado` da coleta do worklog: `versao_coletor` é a mesma (`VERSAO_COLETOR_APONTAMENTO`), `marca_dagua_de` também é nula na carga inicial, `marca_dagua_ate` é nula em coleta que falhou (filtrar por ela tiraria o selo `falha`) e `sobreposicao_s` é 0 também na carga. Filtrar pela tarefa exige um valor próprio (por exemplo `apontamento_tipo_passado`) no `CHECK` de `ctl_coleta.tarefa`, por migração, como a 0021 e a 0039 já fizeram; com ele o frescor volta a `tarefa = 'apontamento'` sem o filtro e o papel fica sem `parametros`. Custo: migração nova, mudança do desenho (§3.3 de `113-aviso-e-sem-tipo.md` fixou a tarefa `apontamento`), revisão de modelagem e ajuste de T-A2 e T-A7. Não bloqueia: sem gatilho (a coluna não tem dado de pessoa nem segredo) e o comportamento está certo e testado; fica como A5 (recomendado), para o arquiteto decidir com a segurança, porque a ADR 0020 (R4, papel da aba) pede "o mínimo de `ctl_coleta` para o frescor".
- **rowCount.** Teste novo (`apontamento-tipo-passado.test.ts:72-78`): driver sem `rowCount` dá `preenchidas: 0` e a gravação conclui. Rodado aqui: 10 de 10 verdes. Mutante numa cópia por `git archive` em pasta de `mktemp -d`: `g.rowCount ?? 0` → `g.rowCount as number` (`tipo-passado.ts:76`) derruba esse teste (1 falha, 9 verdes). Morto.
- **Documentação.** `063-worklog-acima-do-teto.md:35` lista a coluna nova com o motivo. O `server.md` (item 2a) já descreve a linha `tipo_passado` e não fala de GRANT; nada a mudar.
- Suíte: só no CI, não rerrodada aqui.

## Parecer

Aprovado no head `7e2ee1e9`: o GRANT de `parametros` fecha o defeito do frescor com o papel da aba, com teste de privilégio e de rota; o ramo do `rowCount` tem teste e mutante morto. A5 e A3 (recomendados) viram cartão depois do merge. Histórico: aprovado no head `20d4b33d` com o defeito do GRANT não visto; reprovado no head `519289f2` (A4) e no head `8ac4a09e` (A1, A2).

## Parecer anterior (head `20d4b33d`)

Aprovado no head `20d4b33d`: A1, A2 e A4 fechados; A3 (recomendado) vira cartão depois do merge. Histórico: reprovado no head `519289f2` (A4) e no head `8ac4a09e` (A1, A2).

## Parecer anterior (head `519289f2`)

Reprovado no head `519289f2`: resta só o título da seção do fragmento (A4). A2 fechado; A1 fechado no `server.md`, com o resto passado ao A4. Histórico: reprovado no head `8ac4a09e` (A1, A2). O código está correto e segue o desenho; voltam ao autor a documentação do comando (A1) e o teste do ramo da trava (A2). A3 é recomendado.

## Achados

- A1 (bloqueante) docs/architecture/server.md:254 · [resolvido no server.md em 519289f2; o fragmento segue no A4] comando novo sem documentação: falta o item do `bm:apontamento-tipo-passado` na lista de comandos e o fragmento em `changelog.d/` que o desenho pede (§3.2); praticas §7.7 e §8.10: falta de doc bloqueia.
- A2 (bloqueante) server/src/modulos/businessmap/apontamento/tipo-passado.ts:89 · [resolvido em 519289f2] o ramo da trava recusada não tem teste: nenhum teste chama `executarTipoPassado` com `aplicar: true`; sem a linha 89, `--aplicar` com a coleta em andamento imprime `undefined` e sai com código 0, e trocar `comTravaDaFonte` pela chamada direta também passa verde.
- A4 (bloqueante) changelog.d/feature-113-apontamento-tipo-passado.md:5 · [resolvido em 20d4b33d] título `release NNN` recusado pelo `node scripts/changelog.mjs conferir` (rc=1; regra em `scripts/changelog.mjs:31`), que roda no `test:trava`: trocar `NNN` pelo número da release (113, como nas seções 103 a 105 do CHANGELOG) e rodar o `conferir` antes do push.
- A3 (recomendado) server/tests/apontamento-tipo-passado.test.ts:71 · os quatro testes de `travas de fonte` (`:71-102`) leem o texto da fonte e não contam como prova de comportamento; o de R4 (`:93`) já tem prova real no T-A7; os outros ficam como cerca.
- A5 (recomendado) server/src/plataforma/db/grants.ts:26 · o papel da aba lê `parametros` de toda `ctl_coleta` só para separar a linha `tipo_passado`; tarefa própria no `CHECK` (migração, como a 0021) dispensa a coluna. Decide o arquiteto com a segurança (ADR 0020 R4).

## Detalhe dos achados

- A1 · Sugestão: um item novo em `docs/architecture/server.md`, logo depois do `bm:apontamento` (`:254`), no formato dos vizinhos: o comando (`pnpm --filter @metricas-dspd/server run bm:apontamento-tipo-passado [--aplicar]`), o arquivo de entrada, o que faz (só `type_id` nulo, pela regra e pelo escopo da coleta), sem `--aplicar` só conta, com `--aplicar` grava numa transação sob a trava da fonte, a linha de controle (`tipo_passado`, marcas nulas, contagem `apontamento_tipo_preenchido`), as variáveis (`PG_COLETOR_URL`, `DSPD_SCHEMA_PREFIXO`; não lê a chave do BusinessMap), a saída (só contagens) e os códigos de saída (0, 1, 2). E o fragmento por `pnpm run changelog novo "Alterado" "<texto>"` (praticas §9, K-377), dizendo que o "Sem tipo" do Apontamento cai depois do `--aplicar` na base real; se o Jarvis preferir, a seção "Ações do dono na base real depois da release NNN" é a que leva o passo de operação.
- A2 · Sugestão: no `poolFalso` do teste sem banco, responder `{ ok: false }` a `pg_try_advisory_lock` e afirmar que `executarTipoPassado({ ..., aplicar: true })` rejeita com `ErroColetaBm` de código `trava` e que nenhum `UPDATE` nem `INSERT` foi executado; e um segundo caso com `{ ok: true }` afirmando que o `UPDATE` só roda depois do `pg_try_advisory_lock`. São os dois mutantes a declarar: remover a linha 89 e trocar `comTravaDaFonte(...)` por `preencherTipoPassado(d)` direto.
