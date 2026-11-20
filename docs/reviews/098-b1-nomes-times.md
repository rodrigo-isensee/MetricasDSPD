---
tipo: review
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: feature/098-b1-nomes-times
commit: d38b39f0e237047afd897654a2143cc5b8899a36
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: 098, lote B1 (migração 0043, nomes reais dos times)

Etapa E1.9, classe N. Diff lido: `git diff acb62951..856804d2` (7 arquivos; código: `server/migrations/0043_bm_nomes_times.ts` e `server/migrations/checksums.json`; o resto é teste). Conferido contra o lote B1 e o §3.2 de `docs/architecture/features/098-plano.md`, os achados A5 a A7 de `docs/reviews/098-plano.md`, as decisões 7 a 9 do dono no pedido 098 e as regras do `CLAUDE.md`.

**Veredito: aprovado no conteúdo.** O merge depende da ordem de integração da 0042 (veja A1). A suíte inteira fica para o CI do PR, que precisa estar verde, com o e2e, antes do merge.

## O que foi conferido

- **Lista fechada (decisões 7 a 9).** São 45 nomes ativos, iguais à tabela do §3.2. Os times 17 e 49 levam o nome do quadro: Falcon (Escritório de Projetos) e Falcon (Marketing e Vendas). Os times 22 e 23 ficam como ATO e EXA Books, e nenhum nome tem `[revisar]`. Os times 24 e 25 ficam inativos com o nome atual. Os workflows 127 e 220 passam aos times 20 e 10, no quadro 24 em que já estavam pela 0019. Nenhum nome de pessoa aparece. A lista de segurança (R4) cabe ao security-engineer (E1.11).
- **Histórico nunca sobrescrito.** O `up` faz só INSERT e `UPDATE ... SET vigente_ate = current_date WHERE vigente_ate IS NULL`, o mesmo caso que o gatilho `proibir_alteracao_vigencia` (0018) aceita. Um teste estático novo de `migracoes.estatico.test.ts` trava isso: o `up` não tem DELETE, TRUNCATE nem ON CONFLICT, e o único UPDATE é o de `vigente_ate`.
- **Vigência (U-1, T2.6).** A gravação usa `motivo = 'correcao'`, e a versão `098-E4:nomes-dos-times` não tem linha de métrica, logo não há marca nos gráficos, como o plano decide. O T-B1.3 prova o nome novo pelo `vigenteEm` no dia de partida, e o time 20 para o wf 127.
- **Falha fechada (T-B1.2).** O bloco `DO` vem antes de qualquer escrita e confere quatro coisas: os 47 times seguem no nome provisório e no workflow da lista; os times 1 a 3 têm os nomes da 0019 (A6); nenhum time ativo está fora de 1 a 50; e a versão ainda não existe. A mensagem cita só o `time_id`. Os testes pg provam cada um desses ramos e que nada é gravado.
- **Slug único (A6).** `validarNomes` usa `slug.ts` sobre os 45 nomes mais os 3 da 0019. O teste unitário prova o slug repetido, inclusive com acento e caixa.
- **Down (A7, T-B1.5).** O `down` recusa quando existe vigência posterior, de outra origem ou fechada depois. Ele desliga o gatilho só na transação, reabre as vigências, apaga as linhas da correção e religa o gatilho, que o teste mostra ativo depois. O `up` seguinte reproduz o mesmo estado.
- **Segurança de SQL.** Os literais vêm de constantes, e `aspas` duplica o apóstrofo. Não há entrada externa.

## Ferramenta (citada, sem refazer)

Logs do assistente em `~/.metricas-k274/b1`, no commit 856804d2:
- `tsc --noEmit`: rc 0 (`4-tsc.log`).
- Checksums regerados: "42 checksums gravados" (`1-checksums.log`).
- Suíte pg: 54 arquivos e 368 testes, todos passaram (`3-pg.log`).
- Vitest sem banco: 35 de 36 (`2-vitest.log`). A única falha é `migracoes.estatico` "sequenciais": `0043_bm_nomes_times: expected 43 to be 42`, porque a 0042 do T8 ainda não está na `develop`.

## Achados

- A1 (recomendado) server/migrations/0043_bm_nomes_times.ts:1 · O teste "sequenciais" fica vermelho sem a 0042 (105/T8) na `develop`, onde a última é a 0041. Não é defeito: o plano (A5) prevê. O PR só entra depois da 0042 (merge da base e checksums) ou com o B1 renumerado.
- A2 (recomendado) server/migrations/0043_bm_nomes_times.ts:85 · `ddl()` chama `validarNomes()` com o `slug` vivo. Se o `slug.ts` mudar depois de aplicada, o `ddl()` pode lançar erro e quebrar todas as migrações e o `checksumDe`. Deixe o slug só no teste (T-B1.2a).
- A3 (recomendado) server/tests/referencia-times.pg.test.ts:82 · `arrayContaining` mais `<= 2` aceita qualquer segundo par `(registrado_por, motivo)`. Melhor afirmar o conjunto exato: carga inicial e `correcao-098-E4`/`correcao`.
- A4 (recomendado) server/tests/nomes-times.pg.test.ts:80 · O T-B1.4 cobre só o dado em `ref_time_workflow`. Ainda falta a parte do plano em que um card do wf 127 ou 220 projeta com o time 20 ou 10 e nenhuma métrica muda. Fica com o QA (E1.10) ou entra num teste do projetor.
- A5 (recomendado) server/migrations/0043_bm_nomes_times.ts:1 · Tamanho (H1): são 159 linhas de código (156 da migração e 3 do `checksums.json`), acima do teto de 150. Uma migração é uma unidade atômica, e 22 linhas são a lista fechada. O PR leva `teto: excedido, 159 linhas, migração atômica com lista fechada de 45 nomes`.
- A7 (bloqueante) deploy/sql/consolidado.sql:1611 · Falta o SQL da 0045 (delta 2): não há deploy/sql/0045_bm_nomes_times.sql, e o consolidado para na 0044. O guia 105-implantacao-vm.md:219 exige db:sql a cada migração nova; pela Forma B a base fica sem os nomes. Autor: rodar db:sql e commitar.

## Pendências de integração

- O PR para a `develop` só depois da 0042 na base (A1). O CI do head precisa estar todo verde, com o e2e.
- Os pareceres do QA (E1.10) e da segurança (E1.11, gatilho migração e R4) ficam no mesmo head.
- Depois de migrar (B3): `bm:projetar --reconstruir` (§3.2).

## Delta (856804d2..34793256)

Diff lido: `git diff 856804d2..34793256 -- server/` (4 arquivos: a migração 0043 e três de teste). Medida: fila324 (`~/.metricas-k274/b1-v3`), no head 34793256. Suíte pg: 376 de 376 (`pg.log`). Vitest sem banco: 38 de 39 (`vitest.log`). A única falha é a esperada, "sequenciais" (`expected 43 to be 42`). O teste de checksum passa, e o `checksums.json` não mudou porque o SQL gerado para a lista real é o mesmo.

**Veredito do delta: aprovado.** Nenhum achado bloqueante. O que muda em cada achado:

- A1 · segue aberto, como pendência de integração: a 0042 ainda precisa estar na base, ou o B1 é renumerado.
- A2 · resolvido. A migração não importa mais o `slug`. A checagem de slug passou para `validarSlugs(slug, ...)`, que só o teste chama. O `ddl()` guarda só as validações puras e duas novas: espaço nas pontas e cifrão, este porque fecharia o bloco `DO $$`. O teste unitário prova cada ramo, inclusive pelo `ddl(S, novos)`.
- A3 · resolvido. `referencia-times.pg.test.ts:82` afirma agora o conjunto exato: carga inicial e `correcao-098-E4`/`correcao`.
- A4 · resolvido. O novo T-B1.4 (projeção) carrega a referência pelo `carregarReferencia` do projetor. Ele prova que os workflows 127 e 220 projetam com os times 20 e 10, com o nome novo, no dia de partida e no de hoje. A parte de que nenhuma métrica muda segue com o QA (E1.10).
- A5 · segue aberto, e o número muda. A conta de `git diff --numstat --no-renames acb62951...34793256` dá **171 linhas de código**: 169 da migração e 2 do `checksums.json`. O `server/tests/migracoes.ts` é de teste e não conta. Cortar mais não cabe, porque a migração é atômica. **O PR leva `teto: excedido, 171 linhas, migração atômica com lista fechada de 45 nomes`**, e não mais as 159.
- Testes novos do delta: T-B1.2 cobre workflow diferente, situação diferente de time, time inativo e versão já existente, todos sem gravar nada. T-B1.5 cobre cada cláusula da guarda do `down`, com o estado intacto e os dois gatilhos ativos (`tgenabled = 'O'`), e o `down` religa os gatilhos de `ref_time` e de `ref_time_workflow`.

## Achados do delta

- A6 (recomendado) server/tests/nomes-times.test.ts:86 · O teste "a migração não importa o slug" lê o texto da fonte. A garantia de comportamento já está no `ddl(S_PADRAO)` sem `slug`, então este teste só repete essa prova. Pode sair num próximo toque, e não bloqueia.

## Delta (34793256..d6d823fa, E1.41: merge da develop e renumeração 0043 para 0045)

Lido só o delta de `forge-check parecer delta docs/reviews/098-b1-nomes-times.md`, no intervalo `34793256..d6d823fa` e sem o que veio da base. Entram a migração renomeada, `checksums.json`, `migracoes.ts`, `migracoes.estatico.test.ts`, `nomes-times.test.ts`, `nomes-times.pg.test.ts` e `referencia-times.pg.test.ts`. Este brief não roda pnpm, e a suíte fica para o CI do PR.

- **Conteúdo da migração.** `git diff 34793256:server/migrations/0043_bm_nomes_times.ts d6d823fa:server/migrations/0045_bm_nomes_times.ts` mostra uma linha só: a mensagem do `RAISE` do `down` (`posteriores à 0043` virou `0045`). A lista, as guardas, o `up` e o restante do `down` não mudaram. O checksum novo (`f0c63172...`) é esperado, porque o `checksumDe` cobre `up` e `down`, e a 0043 nunca foi aplicada fora de banco de teste.
- **0044 intacta.** `git diff origin/develop d6d823fa -- server/migrations/0044_bm_ref_workflow_habilitado.ts deploy/` sai vazio. No `checksums.json` e no `migracoes.ts`, a branch só acrescenta a linha da 0045 depois das linhas da 0042 e da 0044, que ficam iguais às da develop. A 0044 mexe em `ref_workflow.habilitado` e a 0045 em `ref_time` e `ref_time_workflow`, então uma não depende da outra.
- **Ordem a partir da main.** Os arquivos seguem a ordem `..., 0041, 0042, 0044, 0045`. O teste "sequenciais" aceita a lacuna só em `reservados = [43]` e continua exigindo os outros números contíguos. A falha esperada dos deltas anteriores (`expected 43 to be 42`) desaparece.
- **Testes que citam o número.** Os imports, os `describe` e a regex `vigências posteriores à 0045` foram atualizados em `nomes-times.test.ts` e `nomes-times.pg.test.ts`. O comentário em `referencia-times.pg.test.ts:81` também mudou, e o estático usa `CORRECAO_NOMES = '0045_bm_nomes_times'`. `COLUNAS_FORA_STG_ESPERADAS = 547` é o valor da develop (0042 e 0044), porque a 0045 não cria coluna. Não sobra nenhum `0043` no código da branch.

**Veredito do delta: reprovado** pelo A7. A falha não vem da renumeração em si: ela apareceu agora porque a base trouxe o `deploy/sql/0044`. Erro meu: a falta já existia em 34793256 e passou nos dois reviews anteriores.

- A1 · resolvido. A 0042 está na base, e o B1 foi renumerado para 0045.
- A5 · continua aberto, com a mesma conta. `git diff --numstat --no-renames origin/develop...d6d823fa` dá 169 linhas da migração e 2 adicionadas no `checksums.json`, **171 linhas de código**. O PR segue com `teto: excedido, 171 linhas, migração atômica com lista fechada de 45 nomes`.
- A6 · continua recomendado, sem mudança.

O A7 está no bloco `## Achados`, acima.

## Pendências de integração (delta 2)

- `docs/architecture/adr/0035-historico-da-sprint-em-tabela-de-versoes.md:36`, na develop e fora deste diff, ainda diz que a 0043 é da B1. A frase fica obsoleta com o merge. Vira cartão depois do merge, para o dono da ADR.

## Delta (d6d823fa..d38b39f0, E1.43: SQL de implantação da 0045)

Lido só o delta de `forge-check parecer delta docs/reviews/098-b1-nomes-times.md`. No domínio entram `deploy/sql/0045_bm_nomes_times.sql` e `deploy/sql/consolidado.sql`. `git show --stat d38b39f0` lista só esses dois arquivos, com 90 e 86 linhas, todas adicionadas. Este brief não roda pnpm nem `db:sql`. A prova de que o runner e o consolidado dão o mesmo esquema fica com o CI do PR.

- **O SQL bate com a migração.** Remontei o `up` da 0045 a partir de `NOMES_NOVOS`, `INATIVOS`, `UNIFICADOS` e `JA_NOMEADOS`, com o mesmo `aspas` e o mesmo `rastro`, e encontrei cada instrução no arquivo gerado:
  - o bloco `DO` com as quatro guardas;
  - a versão `098-E4:nomes-dos-times`;
  - o `UPDATE` e o `INSERT` de `ref_time`: os 47 ids, 45 ativos com o nome novo, mais o 24 e o 25 inativos como `Workflow 127` e `Workflow 220`;
  - o `UPDATE` e o `INSERT` de `ref_time_workflow`: o 127 vai ao time 20 e o 220 ao time 10, ambos no quadro 24.

  O arquivo não tem `DELETE`, gatilho nem `0043`. O `down` fica fora, como nos outros `.sql` de implantação.
- **Forma igual à da 0044.** O arquivo tem o cabeçalho de gerado, a transação `BEGIN`/`COMMIT` e o `INSERT` em `pgmigrations` com `0045_bm_nomes_times`.
- **Consolidado.** O trecho novo entra em `consolidado.sql:1613`, depois do registro da 0044 e antes dos `REVOKE` finais. O `diff` contra o corpo de `0045_bm_nomes_times.sql` dá igual, tirando a linha em branco do fim. Nenhuma linha antiga sai. A seção de GRANTs e o `9000_grants.sql` não mudam, e está certo assim, porque a 0045 não cria tabela nem coluna.

**Veredito do delta: aprovado.**

- A7 · resolvido. O `deploy/sql/0045_bm_nomes_times.sql` existe, e o consolidado chega até a 0045 com o mesmo conteúdo da migração.
- A5 · continua aberto, porque o código não mudou. O SQL gerado é de implantação e não entra no teto. O PR segue com `teto: excedido, 171 linhas, migração atômica com lista fechada de 45 nomes`.
- A6 · continua recomendado, sem mudança.
