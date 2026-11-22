---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-corte-c0c1
commit: 93700a0896d986d4449eb0f6735dde8a0faf69ff
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# Roteiro C0: conferência de leitura do corte de 01/01/2025

Este arquivo é um roteiro de execução, não um parecer de código: nada foi rodado, nem consulta nem banco. Cartão C0 de `docs/architecture/112-corte-2026.md` (seção 8). Quem roda é o dono ou o `devops-engineer`. Decisão 17a do dono (22/11, 06:42): a carga do passado vai primeiro à homologação, para conferir, e depois à base real, com cópia de segurança antes de cada uma. Por isso o C0 roda **duas vezes**, cada uma na mesma base da carga que ele antecede (homologação, depois base real). O resultado (só números e datas) volta colado no pedido 112, com a base rotulada (`homologação` ou `real`).

## Para que serve

A leitura do código deduziu, sem consultar o banco, onde começa cada dado. O C0 troca o "esperado" por valor real e entrega à C1 o que ela precisa para projetar o tempo da carga do passado. Decisões do dono que valem aqui: corte geral em 01/01/2025 e carga do passado confirmada (22/11, 06:15 e 06:16).

## Regras de execução

1. **Só leitura.** Cada bloco roda dentro de `BEGIN READ ONLY; ... ROLLBACK;`. Só `SELECT`. Nenhum `INSERT`, `UPDATE`, `DELETE`, `CREATE`, nem `bm:coleta`.
2. **Só números e datas.** Nada de `card_id`, `quadro_id`, `coluna_id`, nome, título ou texto livre na saída. As consultas já agregam; se uma coluna de id aparecer na saída, apague antes de colar.
3. **Base certa: a mesma da carga que vem depois.** O C0 é a linha de base da C1 e só vale se rodar na base onde a carga vai rodar (decisão 17a): primeiro a homologação, depois a base real, cada uma com a sua rodada completa do C0 e da C1 (`docs/qa/112-corte-c1-roteiro.md`, seção 0). Papel com leitura em `dspd_bm`, `dspd_ac` e `dspd_core` (o do `devops-engineer`), nunca o migrador. Ninguém cola URL, usuário nem senha no pedido.
4. **Conexão do `psql`: só da configuração local, sem ler credencial.** A conexão vem só da configuração que já existe no ambiente de quem roda: `PGHOST`, `PGPORT`, `PGDATABASE`, `PGUSER` (o papel de leitura do `devops-engineer`, regra 3) e `~/.pgpass` ou `PGPASSFILE` (modo `0600`, em disco POSIX como o ext4; em `/mnt/*` o modo não vale). A senha nunca vai como argumento nem dentro de uma URL `postgres://usuario:senha@...` (ficaria no histórico do shell e em `/proc/<pid>/cmdline`).
   - **Quem roda, sendo agente, não abre, não lista e não imprime** o `.pgpass`, o `PGPASSFILE`, o arquivo de credenciais nem o ambiente: nada de `cat`, `less`, `grep`, `head`, `printenv`, `env`, `set`, `echo $PG*` nem `\conninfo`. Não há prompt de senha para agente: o `psql` interativo com prompt fica só para o dono, de modo interativo.
   - **Sem configuração local, ou com falha de autenticação, a rodada para** e se pede ao dono. No relato basta "falha de conexão" ou "falha de autenticação", sem colar a mensagem do `psql`, que traz host e usuário.
   - **Contêiner local** (só na máquina local; na homologação o banco é o do cluster e na base real é o da empresa, onde esta forma não se aplica): `docker exec -i <contêiner> psql -U <papel de leitura> ...`, com `-U` explícito (sem ele a sessão sai com o usuário padrão do contêiner, que pode ser superusuário) e `-e PGPASSWORD` **sem valor**, para herdar do ambiente de quem roda.
   - Na base real da VM o banco é o da empresa, com TLS: acrescente `PGSSLMODE=verify-full` e `PGSSLROOTCERT=<arquivo da CA do banco, o mesmo do DB_CA_ARQUIVO>`.
   - Na homologação, o `psql` roda de onde o `devops-engineer` alcança o banco; a mesma regra vale.
   - Antes de cada bloco, `SELECT current_user;` e confira que não é `dspd_migrador`, `dspd_coletor` nem `dspd_ref`, sem colar o nome no pedido. Sem permissão em alguma tabela, pare e peça o GRANT ao `devops-engineer`; não troque de papel.
5. **Instante.** Anote a data e a hora da consulta (Brasília). A coleta incremental pode mexer nas contagens entre duas consultas: rode os blocos em sequência e anote se um incremental rodou no meio.
6. **Fuso.** Os meses abaixo usam `America/Sao_Paulo`, igual ao corte (dia civil de Brasília).

## Consultas

Rode com `psql -X -v ON_ERROR_STOP=1` (conexão pela regra 4, só da configuração local) ou cole bloco a bloco. Cada bloco é independente.

### C0.1: menor `inicio_carga` das cargas iniciais com sucesso (cards e apontamento)

Cards (é o valor que `lerHistoricoDesdeBM` usa) e apontamento (tarefa própria). Esperado: cerca de 2025-11-01 nas duas.

```sql
BEGIN READ ONLY;
SELECT 'cards' AS carga, count(*) AS cargas_sucesso,
       min(parametros ->> 'inicio_carga') AS menor_inicio_carga,
       max(parametros ->> 'inicio_carga') AS maior_inicio_carga,
       min(finalizado_em AT TIME ZONE 'America/Sao_Paulo') AS primeira_finalizada_em
  FROM dspd_bm.ctl_coleta
 WHERE tarefa = 'coleta_incremental' AND parametros ->> 'tipo' = 'carga_inicial' AND status = 'sucesso'
UNION ALL
SELECT 'apontamento', count(*),
       min(parametros ->> 'inicio_carga'), max(parametros ->> 'inicio_carga'),
       min(finalizado_em AT TIME ZONE 'America/Sao_Paulo')
  FROM dspd_bm.ctl_coleta
 WHERE tarefa = 'apontamento' AND parametros ->> 'tipo' = 'carga_inicial' AND status = 'sucesso';
ROLLBACK;
```

Há carga inicial que **não** terminou com sucesso (`parcial`, `falha` ou `em_andamento`)? Se sim, a C1 não pode assumir base limpa.

```sql
BEGIN READ ONLY;
SELECT tarefa, status, count(*) AS n
  FROM dspd_bm.ctl_coleta
 WHERE parametros ->> 'tipo' = 'carga_inicial'
 GROUP BY tarefa, status ORDER BY tarefa, status;
ROLLBACK;
```

### C0.2: cards arquivados e descartados por mês

Mês da data de arquivamento ou descarte (`dim_card.arquivado_em`, que guarda o descarte quando houver: `normalizador.ts:395`). A coluna `com_motivo_descarte` é só indício: o que separa arquivado de descartado com segurança é o estado lido na carga (C0.3).

```sql
BEGIN READ ONLY;
SELECT to_char(date_trunc('month', arquivado_em AT TIME ZONE 'America/Sao_Paulo'), 'YYYY-MM') AS mes,
       count(*) AS cards,
       count(*) FILTER (WHERE motivo_descarte IS NOT NULL) AS com_motivo_descarte
  FROM dspd_bm.dim_card
 WHERE arquivado_em IS NOT NULL
 GROUP BY 1 ORDER BY 1;
ROLLBACK;
```

Esperado: nenhum mês antes de 2025-11 (ou poucos) e meses cheios de 2025-11 em diante. Para a C1 projetar o tempo, anote a **média mensal** de 2025-11 a 2026-10 (meses fechados) e o **total** desde 2025-11.

Totais e faixas (uma linha):

```sql
BEGIN READ ONLY;
SELECT count(*) FILTER (WHERE arquivado_em IS NULL) AS sem_data_de_arquivamento,
       count(*) FILTER (WHERE arquivado_em < timestamptz '2025-01-01 00:00-03') AS antes_do_corte,
       count(*) FILTER (WHERE arquivado_em >= timestamptz '2025-01-01 00:00-03' AND arquivado_em < timestamptz '2025-11-01 00:00-03') AS jan_a_out_2025,
       min(arquivado_em AT TIME ZONE 'America/Sao_Paulo') AS menor_arquivado_em,
       count(*) AS total_dim_card,
       count(*) FILTER (WHERE excluido_em IS NOT NULL) AS excluidos_detectados
  FROM dspd_bm.dim_card;
ROLLBACK;
```

### C0.3: volume lido por estado na carga inicial de cards

Lidos e inseridos por estado (`active`, `archived`, `discarded`) nas cargas iniciais com sucesso, somados sobre os quadros, sem mostrar o quadro. Separa arquivado de descartado e dá o tamanho da carga que já houve.

```sql
BEGIN READ ONLY;
SELECT regexp_replace(n.entidade, '^card_.*_(active|archived|discarded)$', '\1') AS estado,
       sum(n.lidos) AS lidos, sum(n.inseridos) AS inseridos,
       sum(n.ja_existentes) AS ja_existentes, sum(n.falhas) AS falhas
  FROM dspd_bm.ctl_coleta_contagem n
  JOIN dspd_bm.ctl_coleta c USING (coleta_id)
 WHERE n.entidade ~ '^card_.*_(active|archived|discarded)$'
   AND c.tarefa = 'coleta_incremental' AND c.parametros ->> 'tipo' = 'carga_inicial' AND c.status = 'sucesso'
 GROUP BY 1 ORDER BY 1;
ROLLBACK;
```

Número de quadros lidos e duração da maior carga que já houve (referência de ritmo real, em minutos):

```sql
BEGIN READ ONLY;
SELECT count(DISTINCT regexp_replace(n.entidade, '^card_(.*)_(active|archived|discarded)$', '\1')) AS quadros,
       round(max(extract(epoch FROM (c.finalizado_em - c.iniciado_em)) / 60)::numeric, 1) AS minutos_da_maior_carga
  FROM dspd_bm.ctl_coleta_contagem n
  JOIN dspd_bm.ctl_coleta c USING (coleta_id)
 WHERE n.entidade ~ '^card_.*_(active|archived|discarded)$'
   AND c.tarefa = 'coleta_incremental' AND c.parametros ->> 'tipo' = 'carga_inicial' AND c.status = 'sucesso';
ROLLBACK;
```

(A consulta devolve só a contagem de quadros, nunca o id.)

### C0.4: transições e cards de antes do corte (linha de base)

O que a base já tem de 2025 e de antes. A C1 repete estes números antes e depois da carga.

```sql
BEGIN READ ONLY;
SELECT count(*) AS transicoes_total,
       count(*) FILTER (WHERE ocorrido_em < timestamptz '2025-01-01 00:00-03') AS antes_de_2025,
       count(*) FILTER (WHERE ocorrido_em >= timestamptz '2025-01-01 00:00-03' AND ocorrido_em < timestamptz '2026-01-01 00:00-03') AS em_2025,
       min(ocorrido_em AT TIME ZONE 'America/Sao_Paulo') AS menor_ocorrido_em
  FROM dspd_bm.fato_transicao;

SELECT count(*) AS cards,
       min(criado_em AT TIME ZONE 'America/Sao_Paulo') AS menor_criado_em,
       count(*) FILTER (WHERE criado_em < timestamptz '2025-01-01 00:00-03') AS criados_antes_de_2025,
       count(*) FILTER (WHERE arquivado_em IS NULL AND excluido_em IS NULL) AS ativos_hoje
  FROM dspd_bm.dim_card;
ROLLBACK;
```

### C0.5: Acelerato, menor `aberto_em`

O Acelerato fica em schema próprio e nunca se mistura com o BusinessMap: esta consulta não toca `dspd_bm`.

```sql
BEGIN READ ONLY;
SELECT min(aberto_em AT TIME ZONE 'America/Sao_Paulo') AS menor_aberto_em,
       count(*) AS chamados,
       count(*) FILTER (WHERE aberto_em < timestamptz '2025-01-01 00:00-03') AS abertos_antes_de_2025,
       count(*) FILTER (WHERE aberto_em IS NULL) AS sem_aberto_em
  FROM dspd_ac.dim_chamado;
ROLLBACK;
```

### C0.6: anos que o calendário real cobre (2024?)

Risco r4 da arquitetura: calendário sem 2024 erra o tempo útil de item iniciado em 2024. O código tem `FERIADOS_NACIONAIS` só de 2025 e 2026 (`core/calendario.ts:26`, provisório); o banco tem o calendário por domínio (ADR 0027). A consulta mostra o que a base cobre, por ano.

```sql
BEGIN READ ONLY;
SELECT extract(year FROM f.data)::int AS ano, f.escopo, count(*) AS feriados
  FROM dspd_core.ref_feriado f
 GROUP BY 1, 2 ORDER BY 1, 2;

SELECT count(DISTINCT c.calendario_id) AS calendarios,
       min(t.vigente_de) AS menor_vigente_de_turno
  FROM dspd_core.ref_calendario c
  LEFT JOIN dspd_core.ref_calendario_turno t USING (calendario_id);

SELECT dominio, min(vigente_de) AS menor_vigente_de_aplicacao, count(*) AS linhas
  FROM dspd_core.ref_calendario_aplicacao
 GROUP BY dominio ORDER BY dominio;
ROLLBACK;
```

Leia assim: há linha de 2024 em `ref_feriado`? A aplicação de cada domínio tem `vigente_de` em 2024 ou antes? Se não, o item criado em 2024 e entregue em 2025 conta o tempo de 2024 sem feriado nem turno.

## O que o C0 devolve e quem usa

| Pergunta | Bloco | Quem usa | Esperado (código) |
| --- | --- | --- | --- |
| Menor `inicio_carga` de cards e de apontamento | C0.1 | C1 (pré-condição), C5 (E1 "carga pendente") | cerca de 2025-11-01 |
| Há carga inicial sem sucesso? | C0.1 | C1 | nenhuma |
| Arquivados e descartados por mês | C0.2 | C1 (antes e depois), C2 | 0 antes de 2025-11 |
| Volume por estado e tempo da carga anterior | C0.3 | C1 (tempo projetado) | arquivados e descartados dominam |
| Transições de 2025 e antes | C0.4 | C1, C2 (nenhuma linha a menos) | só as de cards hoje na base |
| Menor `aberto_em` do Acelerato | C0.5 | C3 (ADR do corte) | anterior a 2025 |
| Anos do calendário real | C0.6 | C3, C4 (r4) | 2024 a confirmar |

## Critério de aceite do C0

| Critério | Prova | Resultado |
| --- | --- | --- |
| Nada foi escrito | cada bloco em `BEGIN READ ONLY ... ROLLBACK`; nenhum `bm:coleta` | a confirmar na execução |
| Mesma base da carga | cada rodada rotulada `homologação` ou `real`, igual à base da C1 que a segue (regra 3) | a confirmar na execução |
| Conexão sem senha em argumento | configuração local (regra 4); ninguém lê nem imprime credencial; nenhum argumento com senha nem URL com senha | a confirmar na execução |
| Saída sem id nem nome | colar só agregados, datas e contagens | a confirmar na execução |
| Blocos C0.1 a C0.6 respondidos | resultado colado no pedido 112, com data e hora da consulta | a confirmar na execução |
| Diferença com o esperado anotada | coluna "Esperado" contra o valor real; valor fora do esperado vai ao `software-architect` antes da C1 | a confirmar na execução |

## Se o resultado fugir do esperado

- Menor `inicio_carga` já em 2025-01-01 ou antes: a carga do passado já foi feita; a C1 vira só conferência de contagens.
- Meses de 2025-01 a 2025-10 com muitos cards arquivados: a base já tem parte do passado; a C1 usa esses números como "antes".
- Carga inicial com status `parcial`, `falha` ou `em_andamento`: parar e avisar o `devops-engineer`; a C1 só começa com a trava livre.
- Calendário sem 2024: vira pergunta ao dono; o calendário de 2024 não se infere no código.
