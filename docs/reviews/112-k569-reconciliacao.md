---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: feature/112-k569-reconciliacao-corte
commit: 999b9e7e35bacffa5a323689ab195c7137b4b833
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: reconciliação do BusinessMap desde 01/01/2025 (K-569, L1; E1.395)

- Branch `feature/112-k569-reconciliacao-corte`, base `develop` em `114bf82b`. O `commit` do parecer é o `Revisar-sha:` do brief (`e011e0e9`, código, testes, data-model e runbook). Também li o head `43387aa4`, que só acrescenta ao runbook a linha "não agende a varredura antes do K-568".
- Diff: `varredura.ts` (+15 −16), `referencia/cortes.ts` (+3), `referencia/index.ts` (1), `varredura-businessmap.test.ts` (+50), `data-model.md` (1), `runbook-coleta-diaria.md` (+2 −1). Cerca de 20 linhas de código, abaixo do teto H1. Há um comportamento só.
- Desenho: `docs/architecture/112-k530-seguimentos.md` §4 (na branch `docs/112-k530-seguimentos`), decisão 7a com o corte de 01/01/2025.
- Suíte: não rodei a suíte inteira nem o `.pg` (brief: integração rodando). O PQ do autor (Histórico 08:06) dá 34/34, `tsc` e `eslint` limpos. Rodei só `tests/varredura-businessmap.test.ts` com 2 workers e carga abaixo de 4: 34/34. O CI do MR ainda não existe; ele fica para o merge.

## Conferência contra o desenho (§4)

- **Uma constante só: confere.** `INICIO_DOS_DADOS = '2025-01-01'` está em `server/src/modulos/referencia/cortes.ts:9` e é exportada por `referencia/index.ts:19`. Procurei `2025-01-01`, `2026-01-01` e `01/01/202x` em `server/src`, `web/src` e `packages/*/src` desta worktree e de `origin/develop`. O código só tem a constante e os feriados de `packages/metricas/src/core/calendario.ts`, que não são corte. Nas branches `feature/112-*` remotas a data só aparece em testes. O corte de 01/01/2026 da decisão 9A ainda não está no código, porque é de outro lote.
- **`recorte_desde` usa a constante: confere** (`varredura.ts:190`). O `inicioDoRecorte`, que lia a última carga inicial, saiu. `inicioDaCarga` segue em uso só na coleta. O teste `:372-381` prova que uma carga inicial de 2025-11-02 não muda o recorte.
- **Mesmo `dentroDoRecorte` nos dois lados, com fronteira `>=`: confere no caso comum.** `baseNoRecorte` (`:147-148`) chama o mesmo predicado da ferramenta (`:75-78`), e `cardsDaBase` traz `payload ->> 'archived_at'` e `payload ->> 'discarded_at'`. As chaves estão na allow-list (`allow-list.ts:19-20`). O teste `:364-370` cobre 31/12/2024 23:59:59 fora e 01/01/2025 00:00:00 dentro, nos dois estados e nos dois lados. A regra difere da ferramenta num caso só (A1).
- **Runbook e data-model: confere.** `runbook-coleta-diaria.md:124` explica o recorte novo e diz que a divergência até a carga do passado é verdadeira. `:125` traz a linha do A3 do desenho (não agendar antes do K-568). O data-model atualiza `ctl_reconciliacao` (`:349`).
- **Regras invioláveis: conforme.** Nada mistura as fontes. Não há visão por pessoa. A escrita continua só por `INSERT` (`ctl_reconciliacao`, append-only). Não há campo, tabela nem GRANT novo, e a leitura do payload fica só nas chaves da allow-list.

## Mutantes (cópia por `git archive` em `mktemp -d`, `tests/varredura-businessmap.test.ts`)

| Mutante                                                     | Linha              | Resultado     |
| ----------------------------------------------------------- | ------------------ | ------------- |
| M1 `c.discarded_at !== null ?` → `false ?`                  | `varredura.ts:148` | morto         |
| M2 ativo `: true` → `: false`                               | `:148`             | morto         |
| M3 `c.arquivado && c.discarded_at === null` → `c.arquivado` | `:249`             | **sobrevive** |
| M4 `dentroDoRecorte(c.archived_at…)` → `true`               | `:148`             | morto         |
| M5 `doRecorte.length` → `doQuadro.length`                   | `:248`             | morto         |
| M6 fronteira `t >= desde` → `t > desde`                     | `:77`              | morto         |
| M7 `INICIO_DOS_DADOS` → `'2025-01-02'`                      | `:190`             | morto         |

## Sondas

- S1 · card no estado archived com archived_at 2025-06-01 e discarded_at 2024-06-01, igual na base (arquivado=true) · espera: cards e arquivados 1/1, divergência 0 · obtido: ferramenta 1, base 0, divergência 100 nas duas linhas

## Achados

- A1 (bloqueante) server/src/modulos/businessmap/varredura.ts:148 · a base dá precedência a discarded_at mesmo com arquivado=true, e :249 tira o arquivado que tem discarded_at; a ferramenta decide pelo estado (:127). Resultado: divergência falsa (S1), e o M3 sobrevive. Resolvido em 2d8a461f (volta 1)
- A2 (recomendado) server/tests/varredura-businessmap.test.ts:384 · o teste lê o texto da SQL; a consulta nova de cardsDaBase não roda no Postgres em nenhum teste (o .pg não foi tocado). Segue aberto e vira cartão (o M11 da volta 1 sobrevive por isso)
- A3 (recomendado) server/src/modulos/businessmap/varredura.ts:154 · o payload ->> é extraído antes do DISTINCT ON, então a consulta lê o jsonb de todas as versões de stg_card. Resolvido em 2d8a461f (volta 1)
- A4 (recomendado) server/src/modulos/businessmap/varredura.ts:191 · o corte é comparado em UTC (00:00Z) e o dia da reconciliação usa o fuso local. Dependente da ADR do corte (E1.404): o inventário do corte (C4) já diz dia civil de Brasília, e a ADR decide a constante única; não vai ao dono
- A5 (recomendado) server/tests/varredura-businessmap.test.ts:31 · ramo morto no dublê para a consulta inicio_carga, que o código não faz mais. Resolvido em 2d8a461f (volta 1)
- A6 (bloqueante) server/src/modulos/businessmap/varredura.ts:192 · recorte_desde passa a ser o instante 2025-01-01T03:00:00.000Z; a ADR 0037 §3 diz que o recorte_desde gravado em ctl_coleta.parametros continua sendo a data 2025-01-01. Requisito da ADR aprovada (volta 2). Resolvido em 999b9e7e (volta 3)
- A7 (bloqueante) packages/metricas/src/core/criterios.ts:17 · INICIO_DOS_DADOS é o objeto { ano, mes, dia }; a ADR 0037 §1 fixa a string 2025-01-01, no molde de DATA_BLOQUEIO_COM_DADO_REAL, e a terceira parte do oráculo (o rg de 2025-01-01 devolve só criterios.ts) volta vazia. Requisito da ADR aprovada (volta 2). Resolvido em 999b9e7e (volta 3)
- A8 (bloqueante) server/tests/varredura-businessmap.test.ts:346 · faltam os dois casos que o oráculo da ADR 0037 §3 pede: a leitura da API sem parâmetro de data, e um card arquivado às 01:00Z de 01/01/2025, presente na base e devolvido pela API, que não é marcado como excluído. Requisito da ADR aprovada (volta 2). Resolvido em 999b9e7e (volta 3)

## Detalhe dos achados

- **S1:** o teste de sonda rodou só na cópia, com `montar` e `base` do próprio arquivo de teste. A ferramenta conta o card (archived, `archived_at` 2025-06-01T00:00:00Z) no recorte e nos arquivados. A base o tira das duas contagens porque olha primeiro o `discarded_at` de 2024-06-01.
- **A1:** a coleta grava `arquivado = true` só para `estado === 'archived'` (`coleta.ts:233`), e o desenho (§4) pede "a mesma `dentroDoRecorte`". Correção: decidir pelo estado gravado. Se `arquivado`, usar `archived_at`. Se não e houver `discarded_at`, usar `discarded_at`. Se não, o card é ativo e conta. Em `:249`, contar `doRecorte.filter((c) => c.arquivado)`. Somar um teste com o caso da S1, que também mata o M3.
- **A2:** falta um caso `.pg` com um arquivado de 2024 e um de 2025 na base, para conferir a contagem. Isso pode ficar com o QA (E1.396).
- **A3:** escolher o `stg_sk` da última versão no subselect e ler o payload fora dele, ou registrar o `EXPLAIN` na base de homolog. A tarefa é semanal e não há quebra de orçamento medida.
- **A4:** um card arquivado em 31/12/2024 entre 21h e 24h de Brasília conta como dentro. Como a regra é a mesma nos dois lados, não há divergência falsa. Mas o corte das métricas e o da reconciliação precisam ler `INICIO_DOS_DADOS` no mesmo fuso. O arquiteto leva a dúvida ao dono, sem decidir por inferência.
- **A5:** tirar o ramo e manter a opção `inicioCarga`, com um comentário de que ela fica para provar que nada muda.

## Entregar contra os commits

- E1.375 (código, testes, data-model): `e011e0e9`. Linha do A3 do desenho no runbook (E1.387): `43387aa4`. Não há item sem commit.

## Parecer

**Reprovado** pelo A1. A correção é pequena (`:148` e `:249`, mais um teste) e volta ao `node-backend`. Na revalidação, leio só o delta e rodo de novo o M3 e a S1. Os achados A2 a A5 são recomendados: viram cartão depois do merge, salvo se o autor os resolver na mesma volta.

## Revalidação

Na volta, conferir só o delta: base decide pelo estado gravado, arquivados no recorte pelo estado, teste da sonda S1, payload por JOIN em `stg_sk` (A3), dublê sem ramo morto (A5) e o M3 morto.

### Volta 1 (head `2d8a461f`, E1.406)

Delta lido: `forge-check parecer delta docs/reviews/112-k569-reconciliacao.md`, intervalo `e011e0e9..2d8a461f`; no domínio `server/src/modulos/businessmap/varredura.ts`, `server/tests/varredura-businessmap.test.ts` e `docs/devops/runbook-coleta-diaria.md` (este só com a linha do K-568 de `43387aa4`, já lida na rodada anterior).

1. **A1 fecha** (o achado fica no bloco `## Achados` como registro da rodada anterior). `baseNoRecorte` (`varredura.ts:147-148`) decide pelo estado gravado: `arquivado` usa só `archived_at`; senão, com `discarded_at`, usa ele; senão o card é ativo e conta. É o espelho de `lerQuadro` (`:127`), que escolhe a data pelo estado lido. `arquivados_no_recorte` da base (`:249`) conta `doRecorte.filter((c) => c.arquivado)`, como a ferramenta conta só o estado `archived` dentro do recorte (`:129`). Data ausente ou ilegível segue dentro nos dois lados.
2. **A sonda S1 virou teste:** `varredura-businessmap.test.ts:374-382`, arquivado com `archived_at` 2025-06-01 e `discarded_at` 2024-06-01 nos dois lados; espera 1/1 e divergência 0 nas duas linhas.
3. **A3 fecha.** `cardsDaBase` (`:153-157`) escolhe a última versão por `DISTINCT ON (id_origem) ... ORDER BY id_origem, stg_sk DESC` sem tocar o `jsonb` e lê `payload ->> 'archived_at'` e `'discarded_at'` só da linha escolhida, por `JOIN ... ON s.stg_sk = u.stg_sk`. `stg_sk` é a chave de `stg_card` (alvo da FK `fk_dim_card_versao_stg`, `0005_bm_historico.ts:29`), então o JOIN devolve uma linha por card. Filtros (`excluido_detectado`, `quadro_id`) e colunas iguais aos de antes; a leitura do payload fica nas chaves da allow-list. Sem `EXPLAIN` na base de homolog: a tarefa é semanal e não há orçamento quebrado medido.
4. **A5 fecha.** O ramo do dublê para `inicio_carga` saiu; a opção `inicioCarga` ficou, com o comentário de que só prova que a carga inicial recente não muda o recorte (`:18`). O dublê ainda casa a consulta pelo trecho `SELECT DISTINCT ON (id_origem) id_origem, quadro_id, arquivado, excluido_detectado`, que segue no subselect novo.
5. **A4 fica dependente da ADR do corte (E1.404)**, sem ir ao dono: o C4 do inventário já fixa o dia civil de Brasília; a ADR decide a constante única e o fuso da comparação, e o ajuste em `:191` sai com ela.
6. **Teste:** `vitest run tests/varredura-businessmap.test.ts --maxWorkers=2` no head, carga 3,52: 35/35. `tsc` limpo: cito o PQ do autor (Histórico 08:38), sem refazer. A suíte inteira e o `.pg` ficam com o CI do MR.
7. **Mutantes** (cópia por `git archive` do head numa pasta própria de `mktemp -d`, `node_modules` por link para a worktree, apagada depois; worktree intocada). A carga de 1 minuto estava em 4,58 quando os mutantes começaram, acima do limite de 4 do brief; a rodada foi curta (5 execuções de um arquivo, 2 workers):
   - M3 `:249` `c.arquivado` → `c.arquivado && c.discarded_at === null`: **morto** (1 falha, o teste da S1).
   - M8 `:148` ordem antiga (`discarded_at` antes do estado): **morto** (1 falha).
   - M9 `:148` `c.arquivado ?` → `false ?`: morto (3 falhas).
   - M10 `:148` descartado sempre dentro: morto (2 falhas).
   - M11 `:156` `ON s.stg_sk = u.stg_sk` → `ON s.stg_sk = u.stg_sk - 1`: **sobrevive** (35/35). É esperado: o dublê devolve as linhas prontas e não executa a SQL. É o A2, que segue recomendado e vira cartão (um caso `.pg` com duas versões do mesmo card e datas diferentes no payload mata este mutante).
8. Nada mais mudou: o delta não toca allow-list, migração, GRANT nem outra tabela; a escrita segue só por `INSERT` em `ctl_reconciliacao`. As regras invioláveis seguem conformes, como na rodada anterior.

Parecer da volta: **aprovado**. O A2 vira cartão depois do merge; o A4 segue a ADR do corte (E1.404).

### Volta 2 (head `fe6d48b9`, E1.427, ADR 0037)

Delta lido: `forge-check parecer delta docs/reviews/112-k569-reconciliacao.md`, intervalo `2d8a461f..fe6d48b9`. No domínio: `packages/metricas/src/core/criterios.ts`, `criterios.inicio-dos-dados.test.ts` (novo), `server/src/modulos/businessmap/varredura.ts`, `referencia/cortes.ts`, `referencia/index.ts` e `server/tests/varredura-businessmap.test.ts`. São cerca de 12 linhas de código a mais e 3 a menos, abaixo do teto H1. Conferi contra a ADR 0037 no texto da branch `docs/112-corte-2026` (§1 a §3).

1. **Constante só na biblioteca: confere na declaração.** `rg -n '(const|let|var)\s+INICIO_DOS_DADOS\b' server/src packages/*/src web/src` devolve uma linha só, `packages/metricas/src/core/criterios.ts:17`. A constante saiu de `referencia/cortes.ts` e de `referencia/index.ts`, e nenhum outro arquivo de `server/src` a importa. Ela é exportada por `@metricas-dspd/metricas/core` (`core/index.ts:9`).
2. **Instante derivado: confere.** `instanteInicioDosDados(cal)` (`criterios.ts:20-22`) monta o instante pelo dia civil e pelo fuso do calendário, sem segundo literal. O teste da biblioteca afirma `2025-01-01T03:00:00.000Z` e mostra que o valor muda com o fuso (`offsetMinutos: 0` dá 00:00Z). Isso fecha o **A4**: o corte agora é 00:00 de Brasília nos dois lados.
3. **Varredura: confere no corte.** `varredura.ts:6` importa da biblioteca, e `:191` aplica o mesmo instante em `dentroDoRecorte` (leitura da API, `:127`) e em `baseNoRecorte` (base, `:247`). A leitura da API segue sem filtro de data: `lerQuadro` (`:115-117`) manda só `board_ids`, `state`, `fields`, `per_page` e `page`. O conjunto `todos` (`:126`), que decide a exclusão (`:220-222`), não depende do recorte. O `filtroDeData` ficou só na coleta (`coleta.ts:286`).
4. **Bordas: conferem.** Os casos `:351-360` usam `02:59:59Z` (fora) e `03:00:00Z` (dentro), nos dois estados e nos dois lados. O teste da biblioteca repete a fronteira `>=`.
5. **Oráculo da ADR, terceira parte:** o `rg` de `2025-01-01` fora de teste e de `calendario.ts` volta **vazio**, e não só com `criterios.ts`, porque a constante virou objeto (A7). Não há literal do corte fora da biblioteca. A intenção (nenhum segundo literal) se cumpre, mas a forma diverge da ADR.
6. **Divergências da ADR aprovada:**
   - A6: a ADR §3 diz que o `recorte_desde` "continua sendo a data `2025-01-01`". O código grava o instante (`varredura.ts:192`), e o teste `:389` afirma o instante.
   - A7: a ADR §1 fixa `INICIO_DOS_DADOS = '2025-01-01'`, uma string no molde de `DATA_BLOQUEIO_COM_DADO_REAL` (`criterios.ts:159`). Os consumidores que vêm depois (C4, marca "dados desde", limite do período no front) leem essa string.
   - A8: a ADR §3 lista quatro casos no oráculo do teste do K-569. Dois existem: o import da biblioteca e as bordas. Faltam a leitura da API sem parâmetro de data e o card arquivado às 01:00Z que não vira excluído. O comportamento hoje está certo (item 3), mas é justamente o que a ADR quer travar contra regressão. O dublê já guarda os pedidos (`businessmap-coleta-duble.ts:81`, `consulta: u.searchParams`), então o primeiro caso só precisa afirmar a ausência de `archived_from`, `discarded_from` e `last_modified_from`.
   - Correção sugerida, pequena e num commit só:
     - `export const INICIO_DOS_DADOS = '2025-01-01'`;
     - `instanteInicioDosDados(cal = CALENDARIO_PADRAO)` devolve `instanteDeIso(INICIO_DOS_DADOS, cal)`, porque a data simples usa o fuso do calendário (`calendario.ts:176-188`);
     - `recorte_desde: INICIO_DOS_DADOS`, com o teste `:389` esperando `'2025-01-01'`;
     - os dois casos do A8.
   - Se o autor preferir a forma atual (objeto, `recorte_desde` como instante), a mudança é da ADR, com o arquiteto e o dono, e não deste review.
7. **Teste:** carga de 1 minuto em 3,89. Rodei `vitest run --maxWorkers=2` nos dois arquivos da entrega: `criterios.inicio-dos-dados.test.ts` deu 3/3 e `varredura-businessmap.test.ts` deu 35/35. Não rodei a suíte inteira, o `pronto` nem o `.pg` (brief). O delta não muda nenhuma guarda (`if`, `return` de erro), então não rodei mutante novo. Trocar o instante por `Date.parse('2025-01-01T00:00:00Z')` quebra as asserções de `criterios.inicio-dos-dados.test.ts:8`, de `varredura-businessmap.test.ts:390` e das bordas `:351-360`.
8. **Regras invioláveis: conformes.** A mesma constante vale para as duas fontes, mas nada as mistura. Não há campo, tabela, GRANT nem escrita nova, e a escrita segue só por `INSERT`.

Parecer da volta: **reprovado** pelos A6, A7 e A8, todos de conformidade com a ADR 0037 aprovada. A correção volta ao `node-backend`. Na volta 3, leio só o delta: a forma da constante, o `recorte_desde`, a terceira parte do oráculo (que precisa devolver `criterios.ts`) e os dois casos novos. O A2 segue recomendado e vira cartão. O A4 fecha nesta volta.

### Volta 3 (head `999b9e7e`, E1.447, ADR 0037)

Delta lido: `forge-check parecer delta docs/reviews/112-k569-reconciliacao.md`, intervalo `fe6d48b9..999b9e7e`. No domínio: `packages/metricas/src/core/criterios.ts` (+3 −3), `criterios.inicio-dos-dados.test.ts` (1 linha), `server/src/modulos/businessmap/varredura.ts` (+2 −2) e `server/tests/varredura-businessmap.test.ts` (+28 −2). São 5 linhas de código, abaixo do teto H1.

1. **A7 fecha.** `INICIO_DOS_DADOS = '2025-01-01'` (`criterios.ts:17`), string no molde de `DATA_BLOQUEIO_COM_DADO_REAL`. `instanteInicioDosDados(cal)` devolve `instanteDeIso(INICIO_DOS_DADOS, cal)` (`:20-22`). Com data simples, `instanteDeIso` usa o `offsetMinutos` do calendário (`calendario.ts:177-189`), então o instante segue derivado do dia civil de Brasília, sem segundo literal. Os imports que sobraram (`diasDesdeCivil`, `instanteDe`) saíram. O teste da biblioteca afirma a string e o instante `03:00:00.000Z`.
2. **Oráculo do literal: confere.** `rg -n "2025-01-01" server/src packages/*/src web/src`, sem testes e sem `calendario.ts`, devolve uma linha só: `packages/metricas/src/core/criterios.ts:17`.
3. **A6 fecha.** `recorte_desde` grava a data: `recorteDesde: string = INICIO_DOS_DADOS` (`varredura.ts:192`), em `ctl_coleta.parametros` (`:196`) e no resultado (`:270`). Fora do arquivo, nada lê `recorteDesde` ou `recorte_desde`. O teste `:389` espera a constante. A string literal fica presa pelo teste da biblioteca.
4. **A8 fecha.** Há dois casos novos:
   - `:393` lê os pedidos do dublê em `/cards` e afirma que nenhuma chave tem cara de data (`_from`, `_to`, `_since`, `date` e afins) e que nenhum valor traz `2025-01-01`.
   - `:405` usa um card arquivado às `01:00Z` de 01/01/2025, presente na API e na base. Ele não é candidato nem marcado, e as contagens dão 1/1 e 0/0. Com o corte em 00:00Z ele contaria como dentro, então o caso também prende o fuso.
5. **Bordas mantidas:** `:366` segue com `02:59:59Z` fora e `03:00:00Z` dentro, nos dois estados e nos dois lados.
6. **Teste:** carga de 1 minuto em 3,84. `vitest run --maxWorkers=2` nos dois arquivos da entrega: `varredura-businessmap.test.ts` 37/37 e `criterios.inicio-dos-dados.test.ts` 3/3. Não rodei a suíte inteira, o `pronto` nem o `.pg` (brief). Ficam com o CI do MR.
7. **Mutantes** (cópia de `server/` por `git archive` do head numa pasta de `mktemp -d`, `node_modules` por link, apagada depois; worktree intocada; carga entre 3,77 e 4,14):
   - M12 `varredura.ts:191` corte em `Date.parse('2025-01-01T00:00:00Z')`: **morto** (3 falhas: a borda `:366`, o `:389` e o caso das 01:00Z `:405`).
   - M13 `:117` acrescenta `archived_from: '2025-01-01'` à consulta: **morto**. Muitos testes caem porque o dublê responde 400. Rodado sozinho, o `:393` falha pela própria asserção (`expected [ 'archived_from' ] to deeply equal []`).
   - M14 `:192` `recorte_desde` volta a ser o instante ISO: **morto** (1 falha, `:389`).
8. **Regras invioláveis: conformes.** O delta não toca allow-list, migração, GRANT, outra tabela nem a escrita, que segue só por `INSERT`. Nada mistura as fontes.

Parecer da volta: **aprovado**. A6, A7 e A8 fecham. O A2 segue recomendado e vira cartão depois do merge.
