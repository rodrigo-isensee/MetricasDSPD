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

# Roteiro C1: carga do passado do BusinessMap (01/01/2025)

Este arquivo é um roteiro de execução, não um parecer de código: nada foi rodado, nem carga, nem consulta, nem banco. Cartão C1 de `docs/architecture/112-corte-2026.md` (seções 5 e 8). A execução é a C2, do dono ou do `devops-engineer`. Decisões do dono: corte geral em 01/01/2025 e carga do passado confirmada (22/11, 06:15 e 06:16); a carga do passado inclui o worklog de 01/2025 a 10/2025 (12a, 06:31); base-alvo: primeiro a homologação, para conferir, e depois a base real, com cópia de segurança antes de cada uma (17a, 06:42).

## Antes de começar

- A C0 (`docs/qa/112-corte-c0-roteiro.md`) está respondida **na mesma base da carga** e colada no pedido 112, com a base rotulada. Os números dela entram na seção "Tempo projetado".
- O parecer do `security-engineer` em `docs/security/112-corte-c0c1.md` (E1.334) reprovou a primeira versão deste roteiro; esta versão responde aos achados A1 a A5. **A C2 só começa com o parecer de segurança aprovado sobre esta versão** (regra da seção 8 da arquitetura: o worklog traz dado pseudonimizado de pessoa de 2025).
- Os segredos ficam onde já estão em cada ambiente (seção 0). Ninguém cria `.env` novo, copia segredo para outro lugar, nem cola o `.env`, a apikey, a URL do banco ou a saída crua do coletor no pedido: só as contagens pedidas aqui.

## 0. Bases-alvo, ordem e forma do comando em cada ambiente

A carga roda **duas vezes**, nesta ordem, e cada vez percorre o roteiro inteiro (C0, backup, seções 1 a 8, worklog da seção 4C):

1. **Homologação** (para conferir). O ambiente de homologação do DevOps é o do cluster (Kubernetes), não o Compose local de `docker-compose.homolog.yml`, que é só mock e não tem a apikey do BusinessMap.
2. **Base real**, só depois de o dono aceitar a conferência da homologação (critérios da seção 8 todos "ok" na homologação, registrados no pedido 112). Sem esse aceite escrito, a base real não é tocada.

Em cada rodada o backup, a parada da coleta, a C0, a carga e a volta são **da mesma base**. Se o `devops-engineer` não conseguir fixar uma delas, a rodada não começa. O roteiro não improvisa ambiente.

| | Homologação (cluster) | Base real (máquina da coleta: VM, contêiner) |
| --- | --- | --- |
| Segredos | no ambiente do processo no pod (apikey, `PG_COLETOR_URL`, `PG_REF_URL` ou `DSPD_PWD_REF`, `PESSOA_ELIMINADA_SAL`); nada é criado | `/etc/metricas-dspd/coleta.env` (modo 600, dono root) e `/etc/metricas-dspd/compose.env`, lidos pelo próprio Compose; **não há `.env` na raiz** nem se cria um |
| Parar a coleta agendada | o `devops-engineer` suspende o job de coleta do BusinessMap do cluster e confirma o nome dele no pedido (o repositório não o nomeia); sem esse nome, não rode | `systemctl disable --now metricas-coleta-businessmap.timer`; depois `systemctl is-active metricas-coleta-businessmap.service` tem de dizer `inactive` (se estiver `activating`, espere o fim) e `docker ps` não pode mostrar contêiner `coleta` vivo |
| Forma do comando de cards | no shell do pod pelo Rancher, a partir de `/repo/server`: `npx tsx src/entradas/coleta-businessmap.ts carga-inicial --inicio=2025-01-01` (`docs/devops/110-k211-verificacoes.md`). Se faltar variável, o coletor sai com `bm:coleta falhou` e só o nome dela: pare e avise o time | `cd /opt/metricas-dspd`, com `COMPOSE_FILE=docker-compose.prod.yml` e `COMPOSE_ENV_FILES=/etc/metricas-dspd/compose.env` (os mesmos da unidade systemd): `docker compose --profile coleta run --rm --name coleta-carga-2025 coleta dist/entradas/coleta-businessmap.js carga-inicial --inicio=2025-01-01`, como root ou com sudo, dentro de `tmux` ou `screen` (a carga leva horas; queda da sessão não pode matar o comando) |
| Forma do comando do worklog | `cd /repo/server && npx tsx src/entradas/apontamento-businessmap.ts carga-inicial --inicio=2025-01-01` | o mesmo `docker compose ... run --rm --name coleta-carga-2025-worklog coleta dist/entradas/apontamento-businessmap.js carga-inicial --inicio=2025-01-01` |
| Dicionário de subgrupos do worklog | `npx tsx src/entradas/ref-sync-apontamento.ts` (grava o dicionário com `dspd_ref`; só se a conferência 4C.0 disser que falta) | `docker compose --profile coleta run --rm coleta dist/entradas/ref-sync-apontamento.js` |
| Backup (fora de NTFS) | `scripts/db-backup.sh` por quem alcança o banco do cluster; se o banco for gerenciado pelo DevOps, ele entrega o dump com o inventário e a data | `scripts/db-backup.sh` do clone `/opt/metricas-dspd`, com `DSPD_BACKUP_DIR` em disco POSIX da VM, fora do clone e com a pasta em 0700 (por exemplo `/var/backups/metricas-dspd`, o diretório de um volume ext4/xfs), **nunca `/mnt/*`, NTFS ou compartilhamento Windows**, onde o modo 0600 não vale e o dump (que tem dado de pessoa) ficaria legível |
| Prova de que o backup presta | `scripts/db-restaurar-verificada.sh` contra o dump, que restaura num banco temporário e confere contagens com o inventário, sem tocar no banco vivo | o mesmo; `ultimo-backup-ok` com a data de hoje conferido |
| Voltar a coleta agendada | o `devops-engineer` retoma o job do cluster | `systemctl enable --now metricas-coleta-businessmap.timer`. Com `Persistent=true`, se o horário das 06:00 passou, o incremental roda na hora, com `--projetar`: é o incremental da seção 2, passo 1 |

Conexão e papéis desta C1 (dois papéis, em sessões separadas):

- **Consultas** (P4-eliminados, A, B, seção 3, 4A, 4B, W-* e 4C.x): sempre o papel de leitura já configurado no ambiente local, o do `devops-engineer`, com leitura em `dspd_bm`, `dspd_ac` e `dspd_core`, pela regra 4 do C0 (`docs/qa/112-corte-c0-roteiro.md`): só a configuração local, sem abrir, listar nem imprimir `.pgpass`, `PGPASSFILE`, arquivo de credenciais ou ambiente (nada de `cat`, `printenv`, `env`, `echo $PG*`, `\conninfo`), sem prompt, e `docker exec` só com `-U <papel de leitura>`. Nunca `dspd_migrador`, `dspd_coletor` nem `dspd_ref`. Antes de cada bloco, `SELECT current_user;` e conferência de que não é o migrador, sem colar o nome no pedido. Sem permissão em `dim_responsavel`, `fato_apontamento` (`pessoa_ref`) ou `cfg_pessoa_eliminada`, pare e peça o GRANT ao `devops-engineer`; não troque de papel.
- **Backup e prova do backup:** o papel do backup é outro e vem de quem o fornece (o `devops-engineer`, na configuração local dele). O `scripts/db-backup.sh` lê `PGHOST`, `PGPORT`, `PGUSER`, `PGDATABASE` e `PGPASSFILE` ou `PGPASSWORD` do ambiente (`docs/engineering/operacao-banco.md`) e, com `PGUSER` vazio, cai em `dspd_migrador` (`scripts/lib-pg.sh`). Por isso o backup roda **em sessão própria**, ou com as variáveis passadas só ao comando (`PGUSER=<papel do backup> scripts/db-backup.sh`), **nunca exportadas** no shell das consultas. Nunca rode consulta na sessão do backup.
- **Base real, TLS:** o backup e a prova levam `PGSSLMODE=verify-full` e `PGSSLROOTCERT=<arquivo da CA do banco, o mesmo do DB_CA_ARQUIVO>`; sem verificar o certificado o dump (que tem dado de pessoa) não é feito.
- **Papel que cria banco (prova do backup):** o `scripts/db-restaurar-verificada.sh` cria e apaga um banco temporário (`PGUSER_ADMIN`, padrão `postgres`, e `PGPASSWORD_ADMIN` ou `POSTGRES_PASSWORD`) e restaura a cópia inteira, com dado de pessoa. Na homologação e na base real, o papel que cria banco é do DBA ou do `devops-engineer`, que o usa; ninguém o improvisa nem o cola no pedido. Se ele não estiver disponível, a prova roda num servidor à parte que o `devops-engineer` indicar. Sem a prova, a P4 não fecha e a carga não roda.

## 1. Pré-condições (todas, nesta ordem; uma que falhe para o roteiro)

| # | Pré-condição | Como conferir | Se falhar |
| --- | --- | --- | --- |
| P1 | O incremental agendado está parado (ele já inclui o worklog) | pare como a seção 0 diz para a base da rodada (timer na VM; job suspenso no cluster) e espere a execução em curso terminar | não rode a carga; espere ou pare o agendamento |
| P2 | Trava livre: nenhuma coleta em andamento | consulta A abaixo devolve 0 linhas | uma linha `em_andamento` com a coleta ainda viva: espere. Sem processo vivo, a próxima execução a fecha como `falha` sem apagar nada (`coleta.ts:171-178`) |
| P3 | Última carga inicial de cards terminou com `sucesso` | consulta B abaixo | `parcial`, `falha` ou `em_andamento`: avise o `devops-engineer`; o ponto de retomada é outro |
| P4 | Backup da **base desta rodada** feito, fora de NTFS, e provado | backup e `db-restaurar-verificada.sh` da seção 0, `ultimo-backup-ok` de hoje, caminho do dump e do inventário anotados (só o caminho, nunca o conteúdo). Anote também `count(*)` de `cfg_pessoa_eliminada` **no momento do backup** (consulta P4-eliminados abaixo) | sem backup provado, a carga não roda: ele é o único retorno completo (seção 7) |
| P5 | Contagens de antes gravadas (seção 3) | consultas da seção 3, coladas com data e hora | não rode a carga sem elas: sem "antes", "nenhuma linha a menos" não se prova |
| P6 | Parecer do `security-engineer` em `docs/security/` | arquivo existe | não rode |
| P7 | Mesmo ambiente do backup, segredos onde já estão (seção 0), rede liberada para a API do BusinessMap | só GET; nada é escrito no BusinessMap | resolva antes; não mude o `BUSINESSMAP_LIMITE_POR_MINUTO` (25 é o máximo) |
| P8 | A C0 desta base foi rodada e colada, e é a mesma base do backup e da carga | pedido 112, bloco com a base rotulada | não rode a carga: a base de "antes" e a da carga seriam outras |
| P9 | Só na rodada da base real: o dono aceitou a conferência da homologação | registro no pedido 112 | não toque a base real |

Consulta P4-eliminados (só número, só leitura; é a referência da seção 7 para restaurar):

```sql
BEGIN READ ONLY;
SELECT count(*) AS cfg_pessoa_eliminada_no_backup FROM dspd_bm.cfg_pessoa_eliminada;
ROLLBACK;
```

Consulta A (trava livre), só leitura:

```sql
BEGIN READ ONLY;
SELECT tarefa, status, count(*) AS n
  FROM dspd_bm.ctl_coleta
 WHERE status = 'em_andamento'
 GROUP BY tarefa, status;
ROLLBACK;
```

Consulta B (última carga inicial de cards):

```sql
BEGIN READ ONLY;
SELECT status, parametros ->> 'inicio_carga' AS inicio_carga, finalizado_em AT TIME ZONE 'America/Sao_Paulo' AS finalizada_em
  FROM dspd_bm.ctl_coleta
 WHERE tarefa = 'coleta_incremental' AND parametros ->> 'tipo' = 'carga_inicial'
 ORDER BY coleta_id DESC LIMIT 1;
ROLLBACK;
```

## 2. Comando exato

No ambiente da rodada, **na forma da seção 0** (pod na homologação; `docker compose --profile coleta run --rm ...` na VM, com os segredos de `/etc/metricas-dspd/coleta.env` que o Compose já lê). Em nenhum ambiente se cria `.env` nem se copia segredo. Os argumentos são os mesmos nos dois:

```
carga-inicial --inicio=2025-01-01
```

Três coisas são parte do comando:

- **Sem `--projetar`.** É o que impede o coletor de gravar os responsáveis de **hoje** em cards de 2025, como se fossem retrato daquela época (decisão 4a do O26, P4 da arquitetura). Com `--projetar`, o roteiro está errado: pare e não prossiga.
- **`--inicio=2025-01-01` exatamente assim** (formato `AAAA-MM-DD`; o coletor recusa outro formato). Na retomada, o mesmo valor (seção 5).
- **Nada de `--motivo` nem `--motivo-chave`**: não há mudança de critério nesta carga.

A carga lê `archived_from` e `discarded_from` = `2025-01-01T00:00:00Z` (3 horas antes do dia civil de Brasília: traz 3 horas a mais, e o corte exato fica na biblioteca, C4). Os cards `active` vêm sem filtro de data. Sem `--fim`: a carga relê também os arquivados de 11/2025 em diante, que já estão na base. É inofensivo (card igual vira `ja_existente`, card mudado ganha versão nova, transição repetida não duplica pela chave `uq_stg_revision`), e só custa volume. Só há `--fim` se a C0 mostrar mais de 2 horas de execução: isso é código novo e volta ao `software-architect`.

Depois que a carga fechar com `sucesso`, **fora deste comando** e só depois das contagens da seção 4:

1. **Um** incremental com projeção, **disparado à mão** na forma da seção 0 (`incremental --projetar` no lugar de `carga-inicial --inicio=...`), **com o agendamento ainda parado**. É ele que projeta os cards novos (`dim_card`, `dim_card_versao`, `fato_transicao`). Os responsáveis só são gravados nos cards que esse incremental leu; os de 2025 não são relidos nele, então ficam com `responsaveis` vazio. Como o incremental também roda a etapa do worklog quando o sal existe e já há marca d'água, essa etapa lê só a janela curta e é inofensiva; ela não substitui a carga da seção 4C. Contagens da 4B depois dele.
2. **Worklog de 01/2025 a 10/2025** (decisão 12a): seção 4C, depois da 4B fechada e **ainda com o agendamento parado**. A leitura do `security-engineer` desta versão cobre a 4C.
3. Só depois da 4C fechada com `sucesso` o agendamento volta, como a seção 0 diz. Se a 4C parar, retome (seção 5); o agendamento não volta com o worklog pela metade.

## 3. Contagens de antes (cole com data e hora; repita iguais depois)

Todas só leitura, dentro de `BEGIN READ ONLY; ... ROLLBACK;`. Só números e datas.

```sql
BEGIN READ ONLY;
-- 3.1 Linhas por tabela e a última coleta existente (o "marco" para provar que nada sumiu)
SELECT (SELECT max(coleta_id) FROM dspd_bm.ctl_coleta) AS ultima_coleta_id_antes,
       (SELECT count(*) FROM dspd_bm.stg_card)         AS stg_card,
       (SELECT count(*) FROM dspd_bm.stg_revision)     AS stg_revision,
       (SELECT count(*) FROM dspd_bm.dim_card)         AS dim_card,
       (SELECT count(*) FROM dspd_bm.dim_card_versao)  AS dim_card_versao,
       (SELECT count(*) FROM dspd_bm.evt_card)         AS evt_card,
       (SELECT count(*) FROM dspd_bm.fato_transicao)   AS fato_transicao,
       (SELECT count(*) FROM dspd_bm.dim_responsavel)  AS dim_responsavel,
       (SELECT count(*) FROM dspd_bm.cfg_pessoa_eliminada) AS cfg_pessoa_eliminada;

-- 3.2 Cards arquivados ou descartados por mês de 2025 (antes: de janeiro a outubro deve ser 0 ou quase)
SELECT to_char(date_trunc('month', arquivado_em AT TIME ZONE 'America/Sao_Paulo'), 'YYYY-MM') AS mes, count(*) AS cards
  FROM dspd_bm.dim_card
 WHERE arquivado_em >= timestamptz '2025-01-01 00:00-03' AND arquivado_em < timestamptz '2026-01-01 00:00-03'
 GROUP BY 1 ORDER BY 1;

-- 3.3 Transições de 2025 e as que caem em coluna sem referência
SELECT count(*) AS transicoes_2025,
       count(*) FILTER (WHERE NOT EXISTS (
         SELECT 1 FROM dspd_bm.ref_coluna r WHERE r.quadro_id = t.quadro_id AND r.coluna_id = t.coluna_destino_id)) AS destino_sem_referencia
  FROM dspd_bm.fato_transicao t
 WHERE t.ocorrido_em >= timestamptz '2025-01-01 00:00-03' AND t.ocorrido_em < timestamptz '2026-01-01 00:00-03';

-- 3.4 Cards de 2025 com responsáveis preenchidos (coluna é text[] com padrão '{}': "preenchido" é cardinality > 0, não IS NOT NULL)
SELECT count(*) AS cards_2025_com_responsaveis
  FROM dspd_bm.dim_card
 WHERE arquivado_em >= timestamptz '2025-01-01 00:00-03' AND arquivado_em < timestamptz '2026-01-01 00:00-03'
   AND cardinality(responsaveis) > 0;

-- 3.5 O que o painel lê como início do histórico (menor inicio_carga com sucesso)
SELECT min(parametros ->> 'inicio_carga') AS historico_desde
  FROM dspd_bm.ctl_coleta
 WHERE tarefa = 'coleta_incremental' AND parametros ->> 'tipo' = 'carga_inicial' AND status = 'sucesso';
ROLLBACK;
```

**Atenção, `dim_responsavel` guarda nome de pessoa.** Mesmo sem `--projetar`, a carga de cards chama o diretório de usuários do BusinessMap (`/users`) para os co-responsáveis dos cards de 2025 e grava o **nome** deles em `dim_responsavel` (`coleta.ts:229,365`; mecanismo aprovado da ADR 0020 R3-1, fora do GRANT do `dspd_api`, com supressão por sal). Isso acontece mesmo que os `responsaveis` desses cards fiquem vazios pela decisão 4a. Por isso 3.1 e a 4B contam `dim_responsavel` (só o número, nunca o conteúdo), e quem roda registra no pedido a diferença. A tabela pode crescer, e esse crescimento é esperado. Se o dono não quiser guardar o nome de quem só aparece em cards de 2025, é código (não chamar `/users` na carga sem `--projetar`) e volta ao `software-architect`; este roteiro não decide isso. `cfg_pessoa_eliminada` **não pode mudar** entre antes e depois da carga: se mudar, é incidente (seção 7).

Nota para a leitura de 3.4: a arquitetura chama o critério de "responsáveis não nulo". A coluna nunca é nula (`DEFAULT '{}'`), então o teste que vale é `cardinality(responsaveis) > 0`. O resultado esperado, antes e depois, é **0** para os cards de 2025 que a carga traz. Se 3.4 já der mais que 0 **antes** da carga, são cards que a base já tinha (arquivados em 2025 e lidos na carga de 11/2025 com os responsáveis da época); anote o número e use a **diferença** como critério, não o zero absoluto.

## 4. Contagens de depois

Em duas rodadas, porque a projeção só acontece no incremental seguinte.

**4A. Logo depois da carga (antes do incremental com projeção; o agendamento segue parado).**

```sql
BEGIN READ ONLY;
-- 4A.1 A carga fechou com sucesso e com o início certo
SELECT coleta_id, status, parametros ->> 'inicio_carga' AS inicio_carga,
       iniciado_em AT TIME ZONE 'America/Sao_Paulo' AS iniciada_em,
       finalizado_em AT TIME ZONE 'America/Sao_Paulo' AS finalizada_em,
       round(extract(epoch FROM (finalizado_em - iniciado_em)) / 60) AS minutos
  FROM dspd_bm.ctl_coleta
 WHERE tarefa = 'coleta_incremental' AND parametros ->> 'tipo' = 'carga_inicial'
 ORDER BY coleta_id DESC LIMIT 1;

-- 4A.2 Lidos, inseridos, já existentes e falhas por estado (soma sobre os quadros; sem o quadro)
SELECT regexp_replace(n.entidade, '^card_.*_(active|archived|discarded)$', '\1') AS estado,
       sum(n.lidos) AS lidos, sum(n.inseridos) AS inseridos, sum(n.ja_existentes) AS ja_existentes, sum(n.falhas) AS falhas
  FROM dspd_bm.ctl_coleta_contagem n
 WHERE n.coleta_id = (SELECT max(coleta_id) FROM dspd_bm.ctl_coleta WHERE tarefa = 'coleta_incremental' AND parametros ->> 'tipo' = 'carga_inicial')
   AND n.entidade ~ '^card_.*_(active|archived|discarded)$'
 GROUP BY 1 ORDER BY 1;

-- 4A.3 Nada sumiu: as linhas que já existiam (coleta_id até o marco de 3.1) continuam iguais
--      (substitua <MARCO> pelo número de ultima_coleta_id_antes, copiado da seção 3.1)
SELECT (SELECT count(*) FROM dspd_bm.stg_card     WHERE coleta_id <= <MARCO>) AS stg_card_ate_marco,
       (SELECT count(*) FROM dspd_bm.stg_revision WHERE coleta_id <= <MARCO>) AS stg_revision_ate_marco,
       (SELECT count(*) FROM dspd_bm.stg_card)     AS stg_card_total,
       (SELECT count(*) FROM dspd_bm.stg_revision) AS stg_revision_total;

-- 4A.4 Falhas da carga (só contagem por tipo de erro)
SELECT f.erro, count(*) AS n
  FROM dspd_bm.ctl_coleta_falha f
 WHERE f.coleta_id = (SELECT max(coleta_id) FROM dspd_bm.ctl_coleta WHERE tarefa = 'coleta_incremental' AND parametros ->> 'tipo' = 'carga_inicial')
 GROUP BY f.erro ORDER BY n DESC;
ROLLBACK;
```

**4B. Depois do incremental com `--projetar` (seção 2, passo 1) terminar com sucesso.** Repita 3.1, 3.2, 3.3, 3.4 e 3.5 e cole ao lado das de antes (3.1 já traz `dim_responsavel` e `cfg_pessoa_eliminada`). Confirme também que a 4A.3 continua igual (as linhas até o marco não mudam).

**4C. Carga do worklog de 01/2025 a 10/2025 (decisão 12a; a regra vale também para o Apontamento e a PV1).** É a carga do Apontamento (`bm:apontamento carga-inicial`, ADR 0025 item 9), só GET em `/loggedTime` e `/users`, manual, nunca agendada, com o dono ou o `devops-engineer` presente. Traz dado pseudonimizado de pessoa de 2025 (ADR 0020 R4): a saída do comando, o `pessoa_ref`, o `user_id`, o nome e o comentário **nunca** vão ao pedido; só as contagens abaixo.

*4C.0 Pré-condições (todas; uma que falhe para a 4C):*

| # | Pré-condição | Como conferir | Se falhar |
| --- | --- | --- | --- |
| W1 | A 4B está fechada (a carga lê a lista de cards de `dim_card`) | 4B colada, `transicoes_2025` maior que 0 | volte à seção 2, passo 1 |
| W2 | O agendamento segue parado e **nenhum incremental rodou depois do backup, a não ser o disparado à mão do passo 1** | seção 0, parada; `ctl_coleta` sem execução do timer depois do backup (consulta W-trava abaixo) | não rode; avise o `devops-engineer` |
| W3 | Dicionário de subgrupos carregado | o dicionário já existe se a consulta W-dicionário abaixo der mais que 0 linhas; senão rode `ref-sync-apontamento` (seção 0; **grava** o dicionário `ref_apontamento_*` com o papel de referência `dspd_ref`, idempotente, nada é apagado, e abre uma versão de critério datada de hoje; não chama o BusinessMap) | sem dicionário o comando para com `dicionario` |
| W4 | `PESSOA_ELIMINADA_SAL` presente no ambiente da coleta, com 32 caracteres ou mais | **não imprima nem leia o valor**: o próprio comando recusa a partir sem ele (`erro-interno` ou `configuracao`; o esquema exige o sal em `plataforma/config.ts`); na VM, o dono confere que a variável está no `coleta.env` e que há cópia no cofre dele (trocar o sal invalida a lista de supressão) | o comando sai com `bm:apontamento falhou: erro-interno` (ou `configuracao`, aceite os dois); pare e avise o dono |
| W5 | Coleta de cards mais recente não está `falha` | consulta B da seção 1 | o comando para com `cards-falhou`; volte à 4A e 4B |
| W6 | Última carga do worklog (se houver) fechou com `sucesso` ou parou com o mesmo `--inicio=2025-01-01` | consulta W-carga abaixo | outro `--inicio` abre carga nova do zero; avise o `devops-engineer` |
| W7 | Backup da P4 ainda é o ponto de volta (nada além da 4B e do incremental à mão aconteceu depois dele) | data do backup anotada na P4 | faça backup novo e anote o `cfg_pessoa_eliminada` dele de novo (P4) |
| W8 | Contagens de antes da 4C gravadas (consulta 4C.1) | coladas com data e hora | sem "antes" não há "nada sumiu" |

```sql
-- W-trava: execuções depois do backup (só contagem por tarefa e estado)
BEGIN READ ONLY;
SELECT tarefa, status, count(*) AS n FROM dspd_bm.ctl_coleta
 WHERE coleta_id > <MARCO> AND tarefa IN ('coleta_incremental', 'apontamento')
 GROUP BY tarefa, status ORDER BY tarefa, status;
-- W-dicionário: só a contagem
SELECT count(*) AS subgrupos FROM dspd_bm.ref_apontamento_subgrupo;
-- W-carga: última carga do worklog
SELECT status, parametros ->> 'inicio_carga' AS inicio_carga FROM dspd_bm.ctl_coleta
 WHERE tarefa = 'apontamento' AND parametros ->> 'tipo' = 'carga_inicial' ORDER BY coleta_id DESC LIMIT 1;
ROLLBACK;
```

(`<MARCO>` é o `ultima_coleta_id_antes` de 3.1.) Se a C0.1 mostrou carga do worklog com `inicio_carga` por volta de 2025-11-01 e `sucesso`, o comando abaixo, com `--inicio=2025-01-01`, abre carga **nova** (uma carga fechada não se retoma) e relê o período desde 01/2025, inclusive o de 11/2025 em diante que já está na base; só custa volume.

*4C.1 Contagens de antes (só números; cole com data e hora; repita iguais depois):*

```sql
BEGIN READ ONLY;
SELECT (SELECT max(coleta_id) FROM dspd_bm.ctl_coleta) AS ultima_coleta_id_antes_worklog,
       (SELECT count(*) FROM dspd_bm.stg_apontamento) AS stg_apontamento,
       (SELECT count(*) FROM dspd_bm.evt_apontamento) AS evt_apontamento,
       (SELECT count(*) FROM dspd_bm.fato_apontamento) AS fato_apontamento,
       (SELECT count(*) FROM dspd_bm.fato_apontamento WHERE pessoa_ref IS NULL) AS fato_sem_pessoa_ref,
       (SELECT count(*) FROM dspd_bm.fato_apontamento WHERE excluido_em IS NOT NULL) AS fato_excluidos,
       (SELECT count(*) FROM dspd_bm.dim_responsavel) AS dim_responsavel,
       (SELECT count(*) FROM dspd_bm.cfg_pessoa_eliminada) AS cfg_pessoa_eliminada;

-- apontamentos por mês de 2025 (só a quantidade de registros por mês; sem pessoa, sem card)
SELECT to_char(date_trunc('month', data_apontamento), 'YYYY-MM') AS mes, count(*) AS registros
  FROM dspd_bm.fato_apontamento
 WHERE excluido_em IS NULL AND data_apontamento >= date '2025-01-01' AND data_apontamento < date '2026-01-01'
 GROUP BY 1 ORDER BY 1;
ROLLBACK;
```

*4C.2 Comando* (forma da seção 0; o mesmo valor de `--inicio` em toda retomada):

```
carga-inicial --inicio=2025-01-01
```

- Pessoa de 2025 chega só por `pessoa_ref` pseudonimizado em `fato_apontamento` e pelo nome em `dim_responsavel` (R4-3); nada de nome fora de `dim_responsavel`.
- Não use outro `--inicio`: abre carga nova. Não rode a carga de cards junto.
- Retomada: se parar (rede, limite, máquina, Ctrl+C), rode o mesmo comando com o mesmo `--inicio`; a execução anterior que morreu sem fechar é fechada como `falha` sem apagar nada e a carga retoma do último lote de cards concluído (`apontamento/coleta.ts:296-300`). Código de saída 0 = `sucesso`; 3 = parcial; 1 = erro; 2 = uso. Cole só o `estado` e as contagens do JSON (lidos, inseridos, já existentes, inválidos, excluídos, reaparecidos, usuários pedidos, resolvidos e não resolvidos).
- Mesmo ritmo e mesmo teto da seção 5.

*4C.3 Contagens de depois:* repita 4C.1 e acrescente:

```sql
BEGIN READ ONLY;
-- Nada sumiu: o que existia até o marco da 4C.1 continua (substitua <MARCO_W> por ultima_coleta_id_antes_worklog)
SELECT (SELECT count(*) FROM dspd_bm.stg_apontamento WHERE coleta_id <= <MARCO_W>) AS stg_apontamento_ate_marco,
       (SELECT count(*) FROM dspd_bm.evt_apontamento WHERE coleta_id <= <MARCO_W>) AS evt_apontamento_ate_marco,
       (SELECT count(*) FROM dspd_bm.stg_apontamento) AS stg_apontamento_total,
       (SELECT count(*) FROM dspd_bm.evt_apontamento) AS evt_apontamento_total;
-- A carga fechou com sucesso e com o início certo
SELECT status, parametros ->> 'inicio_carga' AS inicio_carga,
       round(extract(epoch FROM (finalizado_em - iniciado_em)) / 60) AS minutos
  FROM dspd_bm.ctl_coleta
 WHERE tarefa = 'apontamento' AND parametros ->> 'tipo' = 'carga_inicial' ORDER BY coleta_id DESC LIMIT 1;
ROLLBACK;
```

*4C.4 Critérios:*

- `stg_apontamento` e `evt_apontamento` até o marco **iguais** antes e depois (as duas são append-only, `proibir_alteracao`); `fato_apontamento` total **não diminui** e cresce nos meses de 01/2025 a 10/2025 (`fato_excluidos` pode subir só por exclusão real no BusinessMap: anote);
- `cfg_pessoa_eliminada` **igual** antes e depois: ela não pode mudar. Se mudar, é incidente (seção 7);
- `fato_sem_pessoa_ref` anotado antes e depois: registro sem `pessoa_ref` costuma ser de pessoa suprimida ou não resolvida (confirme com o `security-engineer` se o número surpreender); a proporção não pode destoar do que o dono espera. Se quase tudo ficar sem `pessoa_ref`, avise o `security-engineer` antes de seguir;
- `dim_responsavel`: a diferença é anotada (R4-3: parte desses nomes entra pelo worklog de qualquer modo);
- nenhum nome, `user_id`, `pessoa_ref`, comentário, id de card nem saída crua colados no pedido;
- a aba continua com `APONTAMENTO_NOMES` como está: este roteiro não mexe no interruptor.

## 5. Ritmo e retomada

- **Ritmo.** O teto é 25 chamadas por minuto (`BUSINESSMAP_LIMITE_POR_MINUTO`, padrão e máximo), páginas de 100 (`BUSINESSMAP_PAGINA_TAMANHO`), tempo esgotado em 30 s por chamada. Não aumente nada: acima disso o BusinessMap bloqueia a chave.
- **Retomada.** Cada página grava numa transação, com a marca da página em `ctl_coleta.parametros`. Se a execução parou (queda de rede, limite, máquina desligada, Ctrl+C), rode **o mesmo comando com o mesmo `--inicio=2025-01-01`**: o coletor retoma da última página (`coleta.ts:278-282`). Retomada só vale se a carga anterior não fechou em `sucesso` e o `--inicio` é igual; outro `--inicio` abre carga nova do zero.
- **Erro de autenticação ou de limite** para a execução sem apagar nada (`NAO_FATAIS`, `coleta.ts:147`). Corrija a causa (chave, espera) e retome.
- **Não pare no meio de propósito** para "ver como está": use a consulta 4A.1 e a de contagem, que só leem.
- Nunca rode duas cargas ao mesmo tempo: a trava da fonte barra, mas não tente.

### Tempo projetado

Com os números da C0, o tempo se projeta assim (cole a conta no pedido):

1. `N_passado` = arquivados e descartados que faltam, de 01/2025 a 10/2025. Se a C0.2 mostrar mês de 2025 vazio, estime com a média mensal de 2025-11 a 2026-10 vezes 10 meses.
2. `N_releitura` = arquivados e descartados de 11/2025 em diante (soma da C0.2). A carga os relê.
3. `N_ativos` = `ativos_hoje` da C0.4.
4. `chamadas` = `ceil((N_passado + N_releitura + N_ativos) / 100)` + 1 por quadro e estado (arredondamento de página; `quadros × 3`) + as chamadas da referência (quadros, colunas, tipos).
5. `minutos` = `chamadas / 25`, mais 30% de margem para retentativas.

Referência da arquitetura: 35 mil cards são 350 páginas, cerca de 14 minutos. Se a conta passar de **2 horas**, não rode: o `--fim` (código novo) volta ao `software-architect`. Compare o resultado real (4A.1, coluna `minutos`) com a projeção e anote a diferença.

## 6. Transições em coluna que não existe mais (limite de 5%)

A referência é sincronizada do quadro de hoje: transição de 2025 para coluna apagada não tem papel (risco c1 da arquitetura). Isso só aparece depois da projeção, então se mede na **4B** (consulta 3.3).

`pct = destino_sem_referencia / transicoes_2025` (só as de 2025, depois da carga; ignore o que já era da base antes, conferido em 3.3 de antes).

| Resultado | O que fazer |
| --- | --- |
| `pct` até 5% | seguir. Anote o número no pedido (C2 aceita) |
| `pct` acima de 5% | **pare e não publique 2025.** Avise o `software-architect` e o dono com os números de 3.3 e 4B. É critério de reversão da arquitetura (seção 8): a métrica afetada volta ao dono. **Ninguém mapeia coluna antiga para coluna nova, nem recria referência, nem deleta transição**: é regra de negócio (R-DECISAO) e a base não apaga |
| `transicoes_2025` = 0 depois da 4B | a projeção ainda não rodou ou falhou: não conclua nada; repita a 4B depois do incremental |

Atenção, risco real: o painel lê `historicoDesde` como o menor `inicio_carga` com `sucesso` (consulta 3.5). Quando a carga fecha, esse valor vira `2025-01-01` sozinho, **antes** de a projeção existir e de o `pct` ser medido. Faça a 4B na mesma janela de trabalho, e não deixe o ambiente em uso entre a carga e a 4B, nem divulgue números de 2025 antes dela.

## 7. Como voltar

A carga só insere. Não existe "desfazer" no banco: `stg_card`, `stg_revision`, `dim_card_versao`, `evt_card` e `fato_transicao` têm gatilho que barra `UPDATE`, `DELETE` e `TRUNCATE` (`proibir_alteracao`), e **ninguém contorna o gatilho**.

| Situação | Retorno |
| --- | --- |
| Carga parou no meio | retomar (seção 5). Nada a desfazer: a carga fica `parcial` ou `falha` e **não conta** como `historico_desde` (só `sucesso` conta) |
| Carga errada (comando sem querer com `--projetar`, `--inicio` errado) | mantenha o agendamento parado; avise o `devops-engineer`; o retorno completo é o **backup da P4 da mesma base** (seção "Restaurar o backup" abaixo), decisão do dono. Nunca `DELETE` à mão |
| `cfg_pessoa_eliminada` diferente entre antes e depois da carga (de cards ou do worklog) | **incidente**: pare tudo, não rode mais nada e avise o dono, o `security-engineer` e o `devops-engineer`. A carga não escreve nessa tabela |
| `pct` acima de 5% (seção 6) | não é falha da carga: vai ao dono. A carga já feita fica; o que muda é a regra de publicar |
| Número de 4A.3 menor que o do marco | **incidente**: pare tudo, não rode mais nada e avise o dono e o `devops-engineer`. É a prova que a regra "nunca sobrescrever histórico" exige |
| Fora da janela combinada ou com carga de máquina alta | pare o incremental seguinte, não force |

Voltar a produzir números sem 2025 é só leitura (a constante do corte e o início do histórico, C4 e C5): não depende de mexer na carga.

### Restaurar o backup (só por decisão do dono, na base da rodada)

Restaurar é o último recurso: ele devolve a base ao instante do backup e **perde tudo o que entrou depois** (inclusive o que o incremental à mão e a carga trouxeram). Quem decide é o dono; quem executa é o `devops-engineer`, com o dono presente. Não se improvisa `DROP`, `DELETE` nem `TRUNCATE`.

1. Mantenha o agendamento parado (seção 0). Pare também a API e o worker que escrevem na base, para ninguém gravar durante a volta (na VM: `docker compose -f docker-compose.prod.yml stop api web`, no diretório `/opt/metricas-dspd`, com `compose.env` como na seção 0; no cluster, o `devops-engineer` escala a aplicação a zero).
2. **Antes de restaurar, confira a eliminação a pedido** (a eliminação de pessoa a pedido apaga e anula em `dim_responsavel` e `fato_apontamento`, que não são append-only, ADR 0020 R4-6; restaurar traria de volta o que foi eliminado depois do backup): rode a consulta P4-eliminados no banco vivo e compare com o número anotado na P4 (`cfg_pessoa_eliminada_no_backup`). Se o vivo tiver **mais** linhas que o backup, não restaure sem o `security-engineer`: a diferença tem de ser reaplicada, pelo procedimento do `dspd_migrador`, em cima da base restaurada, antes de ela voltar a ser lida. Se forem iguais, siga.
3. Restaure o dump da P4 pelo caminho de recuperação de `docs/engineering/operacao-banco.md` ("Recuperação de desastre"): banco novo, `pg_restore --no-password --exit-on-error -d <banco novo>` com o dump (a mesma forma de `scripts/db-restaurar-verificada.sh`, sem senha na linha de comando), e só depois a aplicação passa a apontar para ele. O banco vivo antigo fica intocado até o dono aprovar o descarte.
4. Confira o resultado contra o `.inventario.txt` do backup (contagens e colunas) e repita a consulta P4-eliminados na base restaurada.
5. O `devops-engineer` sobe a aplicação e só então volta o agendamento (seção 0); o incremental seguinte recupera pela marca d'água o que a restauração perdeu.

## 8. Critérios de aceite da C1 e da C2

| Critério | Prova na execução | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Pré-condições P1 a P9 cumpridas, em cada base | tabela da seção 1 conferida, consultas A e B coladas, base rotulada | trava, incremental parado, backup fora de NTFS | a confirmar na C2 |
| Ordem das bases: homologação, depois base real | aceite do dono da homologação registrado antes de tocar a base real (P9) | base real só depois da conferência (decisão 17a) | a confirmar na C2 |
| Comando na forma do ambiente, sem criar `.env` nem copiar segredo | texto do comando registrado no pedido (sem valor de segredo) | credencial só onde já está | a confirmar na C2 |
| Comando sem `--projetar` | texto do comando registrado no pedido | responsáveis de hoje não vão para 2025 | a confirmar na C2 |
| `dim_responsavel` contado antes e depois | 3.1 contra 4B; diferença anotada | nome de pessoa guardado sem uso é visível (A3) | a confirmar na C2 |
| Worklog de 01/2025 a 10/2025 carregado | 4C.0 a 4C.4; `stg_apontamento` e `evt_apontamento` até o marco iguais; `fato_apontamento` não diminui | append-only, decisão 12a | a confirmar na C2 |
| `cfg_pessoa_eliminada` não mudou | 3.1 e 4C.1 contra 4B e 4C.3 | supressão de pessoa eliminada | a confirmar na C2 |
| Volta conferida antes de restaurar | `cfg_pessoa_eliminada` do vivo contra o do backup (seção 7) | eliminação a pedido não é desfeita | a confirmar na C2 |
| Carga com `sucesso` e `inicio_carga = 2025-01-01` | 4A.1 | início certo | a confirmar na C2 |
| Nenhuma linha a menos | 3.1 antes contra 4A.3 e 4B | nunca sobrescrever histórico | a confirmar na C2 |
| Arquivados de 01/2025 a 10/2025 deixam de ser 0 | 3.2 antes contra 4B | o passado entrou | a confirmar na C2 |
| Cards de 2025 com `responsaveis` preenchidos = 0 (ou sem aumento) | 3.4 antes contra 4B | decisão 4a, pessoa de hoje em 2025 | a confirmar na C2 |
| Transições de 2025 em coluna sem referência até 5% | 3.3 em 4B | critério de reversão | a confirmar na C2 |
| `historico_desde` = 2025-01-01 | 3.5 em 4B | início da tendência | a confirmar na C2 |
| Tempo real comparado com o projetado | 4A.1 contra seção 5 | ritmo de 25 por minuto | a confirmar na C2 |
| Nada de dado de pessoa, id, nome ou `.env` colado | só contagens no pedido | privacidade (ADR 0020) | a confirmar na C2 |
