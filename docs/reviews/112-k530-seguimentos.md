---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k530-seguimentos
commit: dd0c1b52879a0fba065566b39b73be7a2ad22fb9
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: desenho dos seguimentos do K-530 (K-567, K-568, K-569; E1.377)

- Branch `docs/112-k530-seguimentos`, base `develop` em `ac4a7f35`, head `dd0c1b52`. Diff: um arquivo, `docs/architecture/112-k530-seguimentos.md` (186 linhas). Só documentação, sem código: não há suíte nem mutante a rodar. Conferi as citações de código do desenho contra a base desta worktree.
- Decisões aplicadas: 5a, 6a e o complemento, 7a com a troca de 06:15 (corte em 01/01/2025, que substitui o 01/01/2026 da decisão B e da 9A para 7a, 8a e 9a) e 15a. A data de 01/01/2025 do desenho é a vigente.

## Conferências

1. **Viabilidade.** As premissas batem com o código:
   - `uq_stg_card` é `(id_origem, anterior_sk)` (`deploy/sql/0004_bm_staging.sql:18`). Uma cópia com o mesmo `payload_sha256` entra sem conflito. A volta do K-567 e a marca do K-568 podem usar o mesmo INSERT por cópia de `marcarExcluidos` (`varredura.ts:167-180`).
   - Hoje `gravarStgCard` compara só o hash (`staging.ts:33-35`), e a coleta sempre grava `excluidoDetectado: false` (`coleta.ts:233`). A comparação "hash e marcas" é o ponto certo para a volta pela coleta.
   - `evt_card` já aceita `restaurado` (`0005_bm_historico.sql:35`), e `uq_evt_card (card_id, tipo, ocorrido_em)` torna a derivação idempotente.
   - A conferência `GET /cards?card_ids=...&fields=card_id,board_id&state=...` passa nas listas fechadas que já existem: `card_ids` com até 200 ids (`plataforma/http.ts:33, 42`), e `state` e `fields` (`:58-61`). O precedente é `toque-coleta.ts:140`.
   - `archived_at` e `discarded_at` estão na allow-list do card (`allow-list.ts:19-20`). A simetria da base no K-569 sai do `payload`, sem coleta nova.
   - Os GRANTs da `dspd_api` saem do catálogo (`grants.ts:101-138`): a coluna nova em `dim_card` entra sem linha nova.
2. **Lotes e ordem.** A série L1 → L2 → L3a → L3b (→ L3c) é feita por um mesmo `node-backend`, por causa dos arquivos em comum. A justificativa está certa: `varredura.ts` aparece em L1, L2 e L3b; `staging.ts`, `normalizador.ts` e `projetor.ts`, em L2 e L3a/L3b; `cortes.ts`, em L1 e L3a. O desenho conta "código e testes" no teto, e a H1 conta só o código, fora testes e documentação (A4). Com a conta da H1, todos os lotes cabem com folga. Nenhum precisa de corte.
3. **Migração do K-568.** A última da `develop` é a `0047` (conferido em `deploy/sql/`). A coluna `boolean NOT NULL DEFAULT false` tem default constante e só mexe no catálogo, com `down` por `DROP COLUMN`. Uma mudança por migração. É a mesma forma do Acelerato (`0016`). A modelagem está aprovada por mim. O nome repete o de `stg_chamado`, a chave natural não muda e não há índice novo, porque a coluna só entra como filtro no `CORTE_CARDS`, junto de colunas que já são filtradas. Falta citar `COLUNAS_VERSAO` (A5).
4. **Versão de critério (T2.6) e 15a.** Nos três cartões, o desenho diz "não", com o motivo certo: a varredura nunca rodou na base real (runbook §9: "sem timer: agendar é do dono"), então nenhum valor publicado muda. Isso segue a 15a (versão só onde o valor muda). A condição "se a varredura for agendada antes, volta ao arquiteto" está escrita, mas entra tarde no runbook (A3).
5. **Gatilhos de segurança.** O K-567 escreve em staging. O K-568 tem leitura externa nova, migração com GRANT derivado e escrita em staging. O K-569 não tem gatilho. Os três estão corretos e coincidem com o que a fábrica pede. Não refaço a leitura do `security-engineer`.
6. **Regras invioláveis.** BusinessMap e Acelerato não se misturam. Nada é por pessoa. O histórico é append-only, com versões novas e nunca UPDATE. O corte fica num ponto só (`CORTE_CARDS`, `cortes.ts:5`), sem cálculo fora da biblioteca.
7. **Perguntas do §5: são do dono.**
   - **P-K568-1:** a 6a fala do card que muda de quadro e da volta "se o quadro entrar na lista". Ela não fala do quadro que sai da lista. Se os dados dele ficam nas métricas é regra de negócio, e decidir por simetria seria inferência.
   - **P-K568-2:** o alcance de "sai das métricas" sobre o worklog do Apontamento também é regra de negócio. A 12a trata da data do corte, não deste caso.
   - Os dois casos estão bem formados (opções, recomendada e reversível). O L3c fica preso à resposta, como deve.
8. **Constante da data (K-569).** Não existe constante de início dos dados no código de `server/src` nem de `packages/*/src`. O único `2025-01-01` está em `packages/metricas/src/core/calendario.ts:28`, que é a lista de feriados. Por isso o L1 cria `INICIO_DOS_DADOS` em `referencia/cortes.ts`, e o lote do corte (E1.324) a reusa. Confiro isso de novo no review do L1 e do lote do corte, para não sair uma segunda data.

## O desenho muda o L1?

Quase nada. O L1 (`feature/112-k569-reconciliacao-corte`) segue como está desenhado: a constante em `cortes.ts`, `inicioDoRecorte` com a data de corte e a simetria da base pela mesma `dentroDoRecorte`. A única mudança é a do A3: a linha do runbook "não agendar a varredura antes do K-567 e do K-568" deve entrar já no L1, que reescreve o §9 (`:124`). Hoje ela só entra no L3b, e L1 e L2 chegam à `develop` antes. Isso é documentação e não pesa no teto.

## Achados

- A1 (recomendado) docs/architecture/112-k530-seguimentos.md:36 · A volta pela varredura copia a última versão mesmo com o card visto em outro quadro da lista, e quadro e payload antigos vão a dim_card. Restaure só o visto no mesmo quadro (LeituraQuadro.todos); o outro só conta e fica para a coleta.
- A2 (recomendado) docs/architecture/112-k530-seguimentos.md:41 · restaurado sai da cadeia, excluido_detectado só da última versão (normalizador.ts:370, projetor.ts:218); marca e volta entre projeções geram restaurado órfão. Derive os dois da cadeia; o teste do :52 nomeia 2 excluido_detectado e 1 restaurado.
- A3 (recomendado) docs/architecture/112-k530-seguimentos.md:107 · A condição da T2.6 ("não agendar a varredura antes do K-568") só chega ao runbook no L3b (`:166`). Sugestão: levar a linha para o runbook §9 no L1 e retirá-la quando o L3b entrar.
- A4 (recomendado) docs/architecture/112-k530-seguimentos.md:159 · O teto aparece como "até 150 linhas cada, contando código e testes". A H1 conta só o código, fora testes e documentação. Sugestão: refazer as estimativas só com o código, para o PR declarar o teto na mesma unidade da H1.
- A5 (recomendado) docs/architecture/112-k530-seguimentos.md:87 · Para "a versão nova registra quando o card saiu e quando voltou", `fora_do_recorte` precisa entrar em `COLUNAS_VERSAO` (`projetor.ts:296`). Sem isso, `dim_card` muda sem versão nova em `dim_card_versao`. Sugestão: nomear `COLUNAS_VERSAO` no L3a e cobrir no teste de projeção.

## Conclusão

Nenhum achado bloqueia. Os cinco são precisões para os lotes e viram cartão depois do merge, ou entram como nota no brief de cada lote.

- **A1 por extenso.** Visto em outro quadro da lista, o card que volta pela varredura levaria a `dim_card` o `quadro_id` e o `board_id` antigos, até a coleta relê-lo. É o mesmo motivo que o §3.2 (`:86`) dá para a varredura não tirar `fora_do_recorte`. A coleta relê esse card, porque mudar de quadro altera o `last_modified`.
- **A2 por extenso.** O ciclo excluído → restaurado → excluído dá dois `excluido_detectado` e um `restaurado`, com `ocorrido_em` distintos. Hoje o `excluido_detectado` sai só da última versão (`DISTINCT ON`), e uma marca seguida de volta entre duas projeções não deixa rastro dele.

## Verificação

- Sem suíte nem mutante: o diff é só documentação.
- Não li o `.env` nem o banco. Nada foi commitado ou enviado: o assistente commita.
- `forge-check docs` rodou na worktree. O resultado está no relatório deste parecer.
