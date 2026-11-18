# 110 - Comandos dos jobs agendados de coleta real (E2.56)

Pedido 110-ship-to-production. Só comandos e parâmetros: sem manifesto do Kubernetes (GR01; o manifesto é do DevOps da Unifique). Fonte: `origin/develop` lida com `git show`/`git grep` (`deploy/systemd/*`, `docker-compose.prod.yml:72-91`, `server/src/entradas/coleta*.ts` e `ref-sync-*.ts`, `server/src/plataforma/config.ts`, `docs/devops/runbook-coleta-diaria.md`), mais `docs/devops/110-plano.md` (dimensão 5) e `docs/architecture/110-worker.md`. Nada foi executado, nenhum `.env` lido, só nomes de variáveis.

## 1. Convenções comuns

- Imagem: a do `server` (`server/Dockerfile`, `USER node`, `WORKDIR /repo/server`). Sem `command` de imagem útil para job: o `CMD` é a API, então o CronJob define `command` e `args`.
- Forma hoje (a imagem ainda executa TypeScript por `tsx`): `command: ["node","--import","tsx"]`, `args: ["<script>", ...]`, como o `entrypoint` do serviço `coleta` (`docker-compose.prod.yml:77`). Quando a imagem passar a compilar JS (plano 110, dimensão 2), troca-se por `command: ["node"]` e `args: ["dist/entradas/<script>.js", ...]`; os argumentos não mudam.
- Fuso: o cron do Kubernetes usa `spec.timeZone: America/Sao_Paulo` (campo estável desde o 1.27; se o cluster for mais antigo, o DevOps converte para UTC: Brasília é UTC-3 o ano todo, sem horário de verão desde 2019, então 06:00 = 09:00 UTC).
- Código de saída (todos os jobs): 0 ok; 3 parcial ou `em-uso` (coleta gravou o que pôde, ou outra execução segurava a trava); 1 erro (configuração, banco, API, TLS); 2 uso ou configuração ilegível (argumento inválido, falha ao ler `.env`). Saída em JSON no stdout, só contagens e códigos; nunca segredo.
- Todo job usa `pg_try_advisory_lock` por fonte: duas execuções da mesma fonte em paralelo não corrompem; a segunda desiste (BusinessMap: erro `trava`, saída 1; Acelerato: estado `em-uso`, saída 3).
- Os `ref-sync-*` só falam com o banco (papel `dspd_ref`); não chamam BusinessMap nem Acelerato e não precisam de credencial dessas fontes.
- Regra do `CLAUDE.md`: BusinessMap e Acelerato nunca se misturam. Cada CronJob recebe só as variáveis da própria fonte (separar no cofre); isso é mais restrito que o `coleta.env` único da VM.

## 2. Tabela dos jobs

Horários em America/Sao_Paulo. "Origem" é o cofre/Secret/ConfigMap do DevOps; os nomes abaixo são o que o código lê.

| Job | Comando (`node --import tsx` + args, cwd `/repo/server`) | Cron | Variáveis lidas (nomes) |
|---|---|---|---|
| coleta BusinessMap | `src/entradas/coleta-businessmap.ts incremental --projetar` | `0 6 * * *` | `BUSINESSMAP_URL_BASE`, `BUSINESSMAP_APIKEY`, `BUSINESSMAP_QUADROS_IDS`, `PG_COLETOR_URL`, `PG_REF_URL` (ou `DSPD_PWD_REF`), `PESSOA_ELIMINADA_SAL`; opcionais `BUSINESSMAP_LIMITE_POR_MINUTO` (teto 25), `BUSINESSMAP_TIMEOUT_MS`, `BUSINESSMAP_PAGINA_TAMANHO`, `DSPD_SCHEMA_PREFIXO`, `LOG_LEVEL` |
| coleta Acelerato | `src/entradas/coleta.ts ac` | `30 6 * * *` | `PG_COLETOR_URL`, `ACELERATO_MYSQL_HOST`, `_PORT`, `_DATABASE`, `_USER`, `_PASSWORD`, `_TLS_SHA256`, `_TLS_CERT_FILE`; opcionais `ACELERATO_MYSQL_MAX_EXEC_MS`, `ACELERATO_MYSQL_MARGEM_HORAS`, `DSPD_SCHEMA_PREFIXO`, `LOG_LEVEL` |
| releitura do Acelerato | `src/entradas/coleta.ts ac --releitura` | `30 7 * * 0` (domingo) | as mesmas da coleta do Acelerato |
| referências, passo 1 | `src/entradas/ref-sync-businessmap.ts` | `0 5 * * 0` (domingo) | `PG_REF_URL`, `LOG_LEVEL` |
| referências, passo 2 | `src/entradas/ref-sync-ac.ts` | segue o passo 1 | `PG_REF_URL`, `LOG_LEVEL` |
| referências, passo 3 | `src/entradas/ref-sync-calendario.ts` | segue o passo 2 | `PG_REF_URL`, `LOG_LEVEL` |
| referências, passo 4 | `src/entradas/ref-sync-apontamento.ts` | segue o passo 3 | `PG_REF_URL`, `LOG_LEVEL` |

Origem das variáveis (do cofre, via Secret, que é do DevOps): `BUSINESSMAP_*`, `ACELERATO_MYSQL_*` e `PESSOA_ELIMINADA_SAL` são segredos da fonte; `PG_COLETOR_URL` e `PG_REF_URL` são URLs de papéis distintos do Postgres (`dspd_coletor`, `dspd_ref`), cada uma com a própria senha (`DSPD_PWD_COLETOR`, `DSPD_PWD_REF`; na VM o Compose monta a URL, `docker-compose.prod.yml:84-85`); `DSPD_SCHEMA_PREFIXO` e `LOG_LEVEL` são configuração comum. Pontos de atenção:

- `ACELERATO_MYSQL_TLS_CERT_FILE` aponta para um arquivo (hoje `/segredos/acelerato.pem`): o PEM é público, mas precisa chegar como volume legível pelo uid 1000 (`node`); com 600 de root a coleta falha sempre na categoria `tls`. Não definir `NODE_TLS_REJECT_UNAUTHORIZED` (a partida é recusada).
- O Postgres exige CA própria: o serviço `coleta` monta o PEM da CA e define `NODE_EXTRA_CA_CERTS=/segredos-db/ca.pem` com `?sslmode=verify-full` nas URLs (`docker-compose.prod.yml:83-89`). O CronJob precisa do mesmo par (CA montada + `NODE_EXTRA_CA_CERTS`).
- `PESSOA_ELIMINADA_SAL` (32 caracteres ou mais): sem ele o worklog (Apontamento) deixa de existir como etapa da coleta do BusinessMap, com aviso; só entra depois da carga inicial do Apontamento (runbook 4a). Trocar o sal invalida a lista de supressão.
- Os `ref-sync-*` não precisam das variáveis de fonte; dar a eles só `PG_REF_URL` mantém o menor privilégio.
- O `coleta-businessmap.ts` tenta ler `.env` na raiz do repositório (`process.loadEnvFile`); na imagem não há `.env`, o `ENOENT` é ignorado e vale o ambiente do pod.

## 3. Comportamento por job

| Job | Idempotência e repetição | Duas vezes ou em paralelo | Falha e parcial | concurrencyPolicy | Timeout (`activeDeadlineSeconds`) | Retentativa |
|---|---|---|---|---|---|---|
| coleta BusinessMap | incremental por marca d'água no banco, staging idempotente; repetir é seguro (só reprocessa o que já passou) | trava por fonte: a segunda desiste com erro `trava` (saída 1) | 3 se parcial ou se a etapa do worklog/toque falhou (cards gravados); 1 erro; 2 uso | `Forbid` | 7200 (2 h, igual ao `TimeoutStartSec`) | `backoffLimit: 0` (a marca d'água recupera o atraso no dia seguinte); com retentativa, no máximo 1 e só depois do alerta |
| coleta Acelerato | incremental por marca d'água; seguro repetir | trava por fonte: a segunda sai com `em-uso` (código 3), sem erro | 3 se estado diferente de `ok` (inclui `em-uso`); 1 erro de configuração, TLS ou MySQL | `Forbid` | 7200 | `backoffLimit: 0` |
| releitura do Acelerato | releitura do recorte inteiro; idempotente (staging), custo maior | mesma trava da coleta diária: precisa não sobrepor a das 06:30 (já rodou 1 h antes; com `Forbid` por job não basta, ver abaixo) | idem | `Forbid` | 10800 (3 h) | `backoffLimit: 0` |
| referências (4 passos) | idempotentes: vigência por data, hash do arquivo versionado; INSERT e `UPDATE (vigente_ate)`, nada apagado | repetir no mesmo dia é inofensivo, exceto `ac:ref-sync`, que grava a vigência dos alvos com a data do dia (evitar duas vezes no mesmo dia, runbook seção 5); paralelo entre os passos não é desenhado: rodar em sequência | 1 erro (categoria do erro do banco); 2 uso; o passo 1 do `bm:ref-sync` recusa por campo mudado já vigente na data e lista em `recusados` (não é falha de execução) | `Forbid` | 1800 (30 min) | `backoffLimit: 1` (só banco, sem custo externo) |

Coordenação entre jobs, que o Kubernetes não dá por si: `concurrencyPolicy: Forbid` só impede sobreposição do mesmo CronJob. Coleta Acelerato (06:30) e releitura (07:30) usam a mesma trava, então se a coleta das 06:30 passar de 1 h, a releitura de domingo sai com `em-uso` (código 3) e não corrompe nada, mas não relê naquela semana: alertar o código 3 do domingo. Para as referências (4 passos) há duas opções do DevOps: um CronJob com `command: ["sh","-c"]` encadeando com `&&` (para no primeiro erro) ou quatro CronJobs escalonados; a recomendação do plano 110 é um agregador `ref-sync-tudo.ts`, que **não existe** (ver seção 6), então hoje vale o encadeamento por shell:

```
sh -c 'node --import tsx src/entradas/ref-sync-businessmap.ts && node --import tsx src/entradas/ref-sync-ac.ts && node --import tsx src/entradas/ref-sync-calendario.ts && node --import tsx src/entradas/ref-sync-apontamento.ts'
```

(a imagem final é `node:24-slim`, que tem `sh`). Ordem das manhãs de domingo: referências 05:00, coleta BusinessMap 06:00, coleta Acelerato 06:30, releitura 07:30; a coleta do BusinessMap depende dos dicionários carregados (`ref-sync-businessmap`), por isso as referências vêm antes.

Dois recados de timeout: (a) `activeDeadlineSeconds` mata o pod com SIGTERM e depois SIGKILL (`terminationGracePeriodSeconds` padrão 30 s); (b) nenhum dos programas de coleta registra manipulador de SIGTERM (`grep` de SIGTERM em `server/src/entradas` só acha `api.ts` e `worker.ts`), então o corte derruba o processo no meio; a trava de sessão do Postgres é liberada quando a conexão cai, e a marca d'água só avança no commit, então o dado fica consistente, mas a transação aberta é revertida. Verificar por teste, como pede o plano (dimensão 5, item 1).

## 4. Equivalente na VM provisória (existe hoje, `origin/develop`)

Todos: `docker compose --profile coleta run --rm coleta <script> [args]` com `COMPOSE_FILE=docker-compose.prod.yml`, `WorkingDirectory=/opt/metricas-dspd`, `EnvironmentFile=/etc/metricas-dspd/host.env`, `OnFailure=metricas-coleta-falha@%n.service` (e-mail por `aviso-falha.sh`), `Type=oneshot`, `Persistent=true` (roda a execução perdida no boot).

| Timer | `OnCalendar` | Unidade (ExecStart) | TimeoutStartSec |
|---|---|---|---|
| `metricas-coleta-businessmap.timer` | `*-*-* 06:00:00 America/Sao_Paulo` | `... run --rm coleta src/entradas/coleta-businessmap.ts incremental --projetar` | 2h |
| `metricas-coleta-acelerato.timer` | `*-*-* 06:30:00 America/Sao_Paulo` | `... run --rm coleta src/entradas/coleta.ts ac` | 2h |
| `metricas-coleta-acelerato-releitura.timer` | `Sun *-*-* 07:30:00 America/Sao_Paulo` | `... run --rm coleta src/entradas/coleta.ts ac --releitura` (After= a coleta diária) | 3h |
| `metricas-referencias.timer` | `Sun *-*-* 05:00:00 America/Sao_Paulo` | quatro `ExecStart` em sequência: `ref-sync-businessmap.ts`, `ref-sync-ac.ts`, `ref-sync-calendario.ts`, `ref-sync-apontamento.ts` | 30min |

Variáveis na VM: o serviço `coleta` recebe o `coleta.env` inteiro (`BUSINESSMAP_*`, `ACELERATO_MYSQL_*`, `PESSOA_ELIMINADA_SAL`) e, por `environment`, `PG_COLETOR_URL`, `PG_REF_URL`, `NODE_EXTRA_CA_CERTS`, `LOG_LEVEL`; volumes `/segredos` (PEM do Acelerato) e `/segredos-db/ca.pem`. No Kubernetes isso vira Secrets por job (ver seção 2).

## 5. Rodar cada um à mão uma vez (teste)

Kubernetes (comando só, a execução é do DevOps): criar um Job a partir do CronJob, sem esperar o horário:

```
kubectl create job --from=cronjob/<nome-do-cronjob> <nome>-teste-manual -n <namespace>
kubectl logs -f job/<nome>-teste-manual -n <namespace>
```

Ou, com o mesmo `command` e `args` do pod, `kubectl run`/`kubectl debug` com a imagem do server e as variáveis do Secret. Conferir o código de saída em `kubectl get job <nome>-teste-manual -o jsonpath='{.status}'`. Não rodar a releitura nem a coleta em horário de coleta em curso (trava devolve `em-uso`/`trava`, inofensivo). A primeira execução real é com o dono presente (runbook 4a: carga inicial antes do incremental; a carga inicial do BusinessMap, do Apontamento e do Acelerato não é agendada).

VM provisória (no host, como root):

```
systemctl start metricas-coleta-businessmap.service
systemctl start metricas-coleta-acelerato.service
systemctl start metricas-coleta-acelerato-releitura.service
systemctl start metricas-referencias.service
journalctl -u metricas-coleta-businessmap.service -n 100
```

Direto sem systemd (sem e-mail de falha): `docker compose -f docker-compose.prod.yml --profile coleta run --rm coleta src/entradas/coleta-businessmap.ts incremental --projetar` (e os demais scripts da tabela da seção 2). Os `ref-sync-*` aceitam `AAAA-MM-DD` opcional como data de vigência (padrão: hoje, Brasília); `ref-sync-sle.ts` não aceita argumento.

## 6. O que falta no repositório

1. `ref-sync-tudo.ts` (agregador das referências) não existe; o plano 110 o propõe (dimensão 5, item 2). Até lá, o encadeamento por `sh -c` acima, ou quatro CronJobs.
2. `ref-sync-sle.ts` (`bm:ref-sync-sle`) existe e **não entra no cron semanal** (`metricas-referencias.service` não o chama, nem este plano): roda no preparo de cada versão (passo 4 do `vm:preparar`; no Kubernetes, no preparo de execução única por versão, junto das referências do BusinessMap, depois do `bm:ref-sync` e antes do `ac:ref-sync`), porque o `businessmap-sle.json` só muda com release nova da imagem. Detalhe em `docs/architecture/110-ref-sync-sle.md`.
3. Também manuais, não agendados e que não devem virar cron (decisão registrada no runbook, ADR 0022 item 4, ADR 0023 §8): cargas iniciais (`coleta-businessmap.ts carga-inicial`, `apontamento-businessmap.ts carga-inicial`, carga do Acelerato), `bm:criterios-classe-servico` (usa o papel migrador, que o container de coleta não recebe), `bm:carga-toque`, `bm:projetar`, reprojeções do Acelerato e a pesquisa de percepção.
4. Nenhum job agendado drena a outbox: o worker (`worker.ts`, `tarefas: []`) só consome `coleta.concluida`, e a decisão do 110-worker.md é não ter o worker como deployable e fazer cada job de coleta do BusinessMap drenar a sua fonte ao terminar. Isso é código do `node-backend` ainda não feito: sem ele, os eventos ficam `pendente` (nenhum efeito funcional, só acúmulo).
5. Manipulador de SIGTERM nos jobs: ausente (seção 3). Teste de SIGTERM e de idempotência após falha: pendente do `node-backend`/`qa-engineer`.
6. Alerta de falha: na VM, e-mail por `OnFailure=`; no Kubernetes nada equivalente no repositório. É do DevOps da Unifique (o código de saída 1 e 3 do Job, ou o APM). Sem isso, falha de coleta passa em silêncio.
7. Os horários (06:00, 06:30, domingo 05:00 e 07:30) são os da VM; o plano 110 pede ao dono confirmar horários e se a releitura e as referências continuam (item 5, "Quem"). Sem confirmação, valem os da VM.
8. Discrepância a registrar: o `CLAUDE.md` descreve o Acelerato "somente pela API pública, só com GET", mas o código e a ADR 0023 leem a tabela MySQL com TLS fixado (`ACELERATO_MYSQL_*`). O job precisa de saída de rede ao MySQL do Acelerato e à API do BusinessMap. Decisão do dono (já na lista do plano 110), não resolvi.

## 7. O que muda com a partida do APM por `--import`

- O agente Elastic APM precisa ser carregado antes de qualquer outro módulo. A partida é por `--import` do módulo próprio (`src/entradas/apm-partida.ts`), que só ativa o agente com `ELASTIC_APM_SERVER_URL`; nunca `elastic-apm-node/start.js`. O plano 110 (dimensão 7) sugere `import 'elastic-apm-node/start.js'` na primeira linha, o que em ESM não garante ordem; vale o `--import`. Para jobs, a forma de comando é a melhor: o agente entra sem editar os scripts.
- O `command` do CronJob fica com duas opções de `--import`: `node --import tsx --import ./src/entradas/apm-partida.ts` hoje (`command: ["node","--import","tsx","--import","./src/entradas/apm-partida.ts"]`), e `node --import ./dist/entradas/apm-partida.js` + `dist/entradas/<script>.js` depois do build em JS (docs/devops/110-lote5-imagem.md, linha 24). O `args` (script e argumentos) não muda; só o `command`.
- Ativação só por variáveis `ELASTIC_APM_*` (nome do serviço por job, por exemplo `ELASTIC_APM_SERVICE_NAME=metricas-coleta-businessmap`, `ELASTIC_APM_SERVER_URL`, `ELASTIC_APM_SECRET_TOKEN`, valores do DevOps); sem `ELASTIC_APM_SERVER_URL` o módulo não carrega o agente, então o job continua rodando igual.
- Obrigatórios por regra de LGPD do projeto: `ELASTIC_APM_CAPTURE_BODY=off`, conferir a captura de SQL e de cabeçalhos (a apikey do BusinessMap vai em cabeçalho HTTP; o agente pode registrar cabeçalhos de saída: redigir `apikey`) e que nenhum parâmetro de consulta com pessoa saia. Nenhum nome, e-mail, `usuarioKey`, título ou descrição pode chegar ao APM.
- Job de vida curta: o agente envia em lote por intervalo; para o Job não terminar antes de enviar, o programa precisa encerrar com `apm.flush()`/`destroy` ou o intervalo ser curto (`ELASTIC_APM_API_REQUEST_TIME` pequeno). Sem isso, a última transação de um job de poucos minutos pode se perder. Verificar com o `node-backend`; não confirmei no código.
- Dependência nova de produção (`elastic-apm-node`): parecer do `security-engineer` (`R-SEGURANCA`). Nada disso foi adicionado.
- O código de saída continua sendo o sinal de falha do Job; APM complementa, não substitui o alerta do cluster.
- Mudança em `Dockerfile*`, `compose*` ou `deploy/` precisa de parecer de devops e de review; este documento não altera nenhum desses arquivos.
