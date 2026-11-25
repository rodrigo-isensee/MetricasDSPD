---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-o22-dado-real
commit: 3eda7eee8728365372623137888bad2d345b6d8d
parecer: aprovado
revisor: tech-lead
data: 2026-11-24
---

# Code review: cache do O22 vê a carga do primeiro toque (113, E18.38)

Diff `2d6a0625..3eda7eee` (um commit, `3eda7eee`): `servico.ts`, `repositorio.ts`, `primeiro-toque-servico.test.ts` e o fragmento `changelog.d/fix-113-o22-dado-real.md`. Fecha o A1 de `docs/reviews/112-k545-o22.md` (`carga_toque` fora da versão de carga).

## O que foi conferido

- **Causa e conserto.** `marca()` (`servico.ts:152-159`) montava a versão de carga só com a marca d'água da coleta e a versão de critério; a execução `carga_toque` não entra em `marcaDagua`, então, passado o TTL de 60 s, a versão relida era a mesma, `carga()` (`servico.ts:217-218`) devolvia a base antiga e o O22 seguia com `MOTIVO_O22_AGUARDANDO_CARGA`. Agora a versão do BusinessMap real ganha `:t<id>` da última `carga_toque` fechada com `sucesso` ou `parcial` (`servico.ts:157`); versão nova descarta `resultados` do domínio e de `ambos` e recarrega a base, que relê `lerCargaToqueConcluida`. Como pedido.
- **Leitor** `lerUltimoToqueGravado` (`repositorio.ts:271-276`): SQL fixo, sem parâmetro de entrada, só `ctl_coleta` (`coleta_id`, `tarefa`, `status`, `finalizado_em`). `coleta_id` é `bigint` identity (`deploy/sql/0002_bm_controle.sql:6`), então `max` é bem definido; `null` (nenhuma execução) vira `'0'`.
- **GRANT e pessoa.** Nenhuma migração nem GRANT novo: `dspd_api` já tem `SELECT` em `dspd_bm.ctl_coleta` (`deploy/sql/9000_grants.sql:149`), a mesma que `lerCargaToqueConcluida` e a marca d'água já usam. Nenhuma coluna de pessoa; só o id da execução entra numa chave de cache em memória.
- **Data de referência** inalterada: `finalizadoEm` continua vindo só da marca d'água; a mudança toca só a string `versao`.
- **Custo (ADR 0003).** Uma consulta a mais por domínio BusinessMap a cada releitura da marca (no máximo uma por 60 s), coberta pelo `ix_ctl_coleta_tarefa (tarefa, status, finalizado_em)` sobre uma tabela de controle pequena. A recarga da base só acontece quando uma `carga_toque` fecha, e continua limitada pelo TTL: no pior caso uma recarga por minuto durante a carga do passado em janelas, o mesmo teto de hoje com a incremental. Não fica cara.
- **Carga parcial.** `parcial` (`toque-coleta.ts:345`: houve falha, mas `lidos > 0`) gravou parte das projeções em `dim_card`; a versão muda e a base recarrega, o que é correto (o dado mudou). O portão não abre: `lerCargaToqueConcluida` (`repositorio.ts:256-263`) exige `sucesso`, `tipo = carga` e `pendentes = 0`; o O22 segue `sem-dado-real` até a carga concluída. Efeito de uma parcial: só uma recarga a mais, sem número publicado antes da hora. `falha` e `em_andamento` não mexem na versão.
- **Escopo do domínio.** O termo entra só com `dom === 'businessmap' && this.real`: Acelerato e modo mock mantêm a versão de antes; BusinessMap e Acelerato seguem sem se misturar.
- **Teste novo** (`primeiro-toque-servico.test.ts:85-111`): primeira leitura `sem-dado-real` com o motivo; a carga do toque fecha (`concluida`, id 42) sem nova coleta incremental (a marca d'água fica em 9); passado `TTL_VERSAO_MS + 1`, o número real aparece (`base.n = 1`). Relógio injetado, sem hora real. O dublê do teste antigo ganhou a resposta de `max(coleta_id)` antes do casamento por `tarefa = 'carga_toque'`, que também casaria a consulta nova.
- **Changelog**: fragmento em `### Corrigido`, descreve o efeito visível.

## Testes e ferramentas

- Rodado aqui, `--maxWorkers=1`: `server/tests/primeiro-toque-servico.test.ts`, 5 testes verdes.
- Mutante numa cópia por `git archive 3eda7eee` em pasta de `mktemp -d` (nunca na worktree): sem o `${t}` na versão (`servico.ts:158`), o teste novo falha com `expected 'sem-dado-real' to be undefined` (1 falho, 4 verdes). O teste prova o conserto.
- Typecheck, lint e a suíte inteira: CI do PR, não rerrodados aqui. O pronto inteiro não foi rodado (restrição do brief).
- `forge-check docs` nesta worktree: rc=0.
- Sem achados.
