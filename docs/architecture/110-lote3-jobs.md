# 110 - Desenho do lote 3: jobs e migração (E2.99)

Pedido 110-ship-to-production. Desenho para o `node-backend` começar assim que `feature/110-worker-fora-da-producao` (worker) e `feature/110-apm` (APM) entrarem na `develop`. Parte de `docs/devops/110-plano.md` (Ordem em lotes, lote 3; lista A itens 2 e 3), de `docs/architecture/110-ref-sync-sle.md`, `docs/architecture/110-worker.md`, `docs/devops/110-crons-coleta.md` e dos cartões K-422 e K-423. Nada foi implementado, executado ou commitado.

Decisões do dono que este desenho segue (pedido 110, `## Decisões do usuário`): P-110-12 (no Kubernetes a migração roda sozinha a cada versão, sem confirmação; na VM a confirmação de backup continua), P-110-21 (horários em America/Sao_Paulo: BusinessMap 06:00, Acelerato 06:30, releitura domingo 07:30, referências domingo 05:00), P-110-22 (reprocessamento do Acelerato só em janela fora do horário de coleta, aviso de 1 dia útil, coleta do Acelerato parada só durante a janela), P-110-23 (jobs de coleta sem réplica), P-110-11 e P-110-13 (VM é a produção provisória e a homologação; Kubernetes vem depois). Linha do histórico citada: 2026-11-18 14:45 (E2.60, `ref-sync-sle` uma vez por release, no preparo).

## 0. De onde li cada arquivo

Esta sessão não tem ferramenta de shell, então não rodei `git show`. Li os arquivos nas worktrees que o repositório registra em `.git/worktrees/`, conferindo a branch pelo `HEAD` de cada uma:

| Worktree | Branch | O que li dela |
|---|---|---|
| `~/MetricasDSPD-wt/110-l4-worker` | `feature/110-worker-fora-da-producao` | `server/src/entradas/{vm-preparar,migrar,worker,coleta,coleta-businessmap,reprojetar-*-ac,ref-sync-*,criterios-ac}.ts`; `server/src/plataforma/db/{vm-preparar,trava,migrar,trava-down}.ts`; `server/src/plataforma/config.ts:60-72`; `server/src/modulos/acelerato/{coletor,projetor,reprojecao-*,controle}.ts`; `server/src/modulos/operacao/drenar.ts`; `server/src/plataforma/eventos/consumidores.ts`; `server/tests/vm-preparar.test.ts`; `server/package.json`; `docker-compose.prod.yml`; `docs/devops/105-implantacao-vm.md:104-115`; `docs/devops/110-worker-fora-da-producao.md` |
| `~/MetricasDSPD-wt/110-l5-apm` | `feature/110-apm` | `server/src/plataforma/apm.ts`, `server/src/entradas/apm-partida.ts`, `server/package.json` (scripts e dependência), `server/Dockerfile:24` |

O que vale como "o que está na `develop`": os arquivos acima que a branch do worker não alterou (ela mudou só `worker.ts`, `coleta-businessmap.ts`, `apontamento-businessmap.ts`, `carga-toque-businessmap.ts`, `modulos/operacao/drenar.ts`, `docker-compose.prod.yml` e docs, segundo `docs/devops/110-worker-fora-da-producao.md:20-39`). Ressalva: a worktree pode ter mudança não commitada que eu não vejo sem `git status`. O `node-backend`, ao abrir a branch do lote 3 a partir da `develop` já com worker e APM, confere as linhas citadas antes de editar.

## 1. Requisitos e suposições

Funcionais: (R1) migrar uma vez por deploy, sem confirmação no Kubernetes e com confirmação de backup na VM; (R2) preparo da versão (referências versionadas na imagem, `ref-sync-sle`, reprojeções e critérios) uma vez por versão; (R3) um comando agregador para as referências semanais; (R4) todo job termina com código de saída que diz o que houve; (R5) reprojeção do Acelerato e coleta do Acelerato nunca correm juntas; (R6) worker de dev e homologação coerente com `WORKER_FONTES`.

Não funcionais: idempotência (repetir não muda nada), SIGTERM sem transação meio gravada e sem sobrescrever histórico, marca d'água só avança em commit, data civil do dia em America/Sao_Paulo independente do `TZ` do contêiner, nenhum texto de erro do banco, URL ou senha na saída.

Suposições (a confirmar, nenhuma é regra de negócio): (S1) o Kubernetes manda SIGTERM ao PID 1 do pod e espera `terminationGracePeriodSeconds` (padrão 30 s) antes do SIGKILL; (S2) o DevOps roda o preparo como Job único por versão, depois do `migrar` e antes ou junto da troca da API; (S3) o `emTransacao` dos módulos do Acelerato pega uma conexão nova do pool (o F4 confirma, ver risco R-4).

## 2. Contrato dos jobs (vale para todos os itens)

Todo comando agendado ou de uma vez (`migrar`, `preparar-versao`, `ref-sync-tudo`, `coleta-businessmap incremental --projetar`, `coleta ac`, `coleta ac --releitura`) segue isto:

| Ponto | Contrato | Já existe? |
|---|---|---|
| Código de saída | 0 ok; 1 erro (banco, configuração lida, fonte, TLS); 2 uso (argumento inválido, `.env` ilegível); 3 parcial ou "outra execução em andamento" (trava da fonte); 4 recusa de regra sem gravar (já usado por `reprojetar-etapas-ac.ts:20`); 143 interrompido por SIGTERM. Nunca 0 em falha. | Quase: 0/1/2/3 nas coletas, 4 na reprojeção de etapas. Diferença: o BusinessMap sai 1 com a trava ocupada (`coleta-businessmap.ts:66`, código `trava`) e o Acelerato sai 3 (`coleta.ts:34`, `em-uso`). O contrato unifica em 3 (F3). Para o systemd da VM nada muda: 3 continua sendo falha e dispara o `OnFailure`. |
| Idempotência | Repetir depois de sucesso não grava nada novo; repetir depois de falha retoma pelo que foi commitado. | Sim nos módulos: marca d'água só em sucesso (`modulos/acelerato/controle.ts:12`, ADR 0006), staging só INSERT, `ref-sync-*` com vigência e hash, reprojeções sem mudança não gravam nem `ctl_coleta` (K-397). Falta prova no nível do comando para SIGTERM (F0, F3, F4). |
| SIGTERM | O processo não tenta terminar a carga. Registra uma linha `{evento:"sigterm", job}`, roda o `aoSair` (fechar pools) e descarrega o APM dentro de um teto (2 s) e termina com `process.exit(143)` ao fim do teto ou antes, se tudo acabou; não basta marcar `exitCode`, porque o fluxo principal seguiria vivo durante o `aoSair`, chegaria ao `finally` (drenagem concorrente) ou escreveria `exitCode = 0` por cima (review A2). No sinal o BusinessMap **não drena** a outbox: a drenagem é idempotente (`FOR UPDATE SKIP LOCKED`, `modulos/operacao/drenar.ts:18`) e fica para a próxima execução, sem gastar os 30 s de tolerância do Kubernetes. O comando do contêiner do job é `node --import tsx [--import ./src/entradas/apm-partida.ts] src/entradas/<x>.ts`, como o `CMD` de `server/Dockerfile:24`, nunca `pnpm run`, para o SIGTERM chegar ao processo que tem o manipulador (o `node` é o PID 1). A conexão cai, o Postgres faz ROLLBACK da transação aberta e solta a trava consultiva de sessão. O que já foi commitado (staging INSERT-only, linhas de vigência) fica: nada é apagado nem sobrescrito. Linha `ctl_coleta` `em_andamento` órfã é fechada como falha pela próxima execução, que já faz isso no BusinessMap (`modulos/businessmap/coleta.ts:171-174`, `toque-coleta.ts:161`, `apontamento/coleta.ts:255`); no Acelerato a linha de coleta só é inserida no fim (`controle.ts:115`) e a de projeção dentro da transação (`projetor.ts:151-158`), então não sobra órfã. | Não: nenhum job registra SIGTERM (`110-crons-coleta.md:54`; só `api.ts` e `worker.ts`). |
| Processo filho | Agregadores (`vm-preparar`, `preparar-versao`, `ref-sync-tudo`) rodam cada passo com `spawn` assíncrono e repassam SIGTERM ao filho; esperam o filho sair (até 20 s) e saem 143. | Não: `vm-preparar.ts:50` usa `spawnSync`, que bloqueia o laço de eventos; o manipulador de sinal não roda enquanto o filho está vivo. |
| Marca d'água | Só avança no commit da execução bem-sucedida; job interrompido não move a marca; a próxima execução recupera o atraso. | Sim (ADR 0006, `controle.ts:12,103-105`). Falta o teste de SIGTERM no meio (F3, F4). |
| Fuso | "Hoje" das vigências = data civil de America/Sao_Paulo calculada do relógio UTC, sem depender do `TZ` do processo. O agendamento (cron com `timeZone: America/Sao_Paulo` ou systemd `OnCalendar ... America/Sao_Paulo`) é do DevOps. | Sim no comportamento: as entradas usam `Date.now() - 3 h` (8 cópias, ex. `ref-sync-ac.ts:16`, `ref-sync-sle.ts:17`, `criterios-ac.ts:10`), que não depende do `TZ` e coincide com America/Sao_Paulo (sem horário de verão desde 2019; o domínio fixa -03:00 por P-DS-2, `modulos/acelerato/tempo.ts:3`). Já existe `hojeEmBrasilia` com `Intl` e `America/Sao_Paulo` (`plataforma/db/trava-down.ts:8-9`). F6 junta as cópias numa função só. |
| Saída | stdout em JSON com contagens e códigos; stderr só categoria (`categoriaDoErro`) ou texto fixo nosso. | Sim nas coletas e no `vm-preparar`. Exceção: `migrar.ts:5-7` não tem `try/catch`; uma rejeição sai pelo manipulador padrão do Node com a mensagem do erro do `pg` (código 1 correto, texto não). F1 corrige. |
| APM | Jobs iniciados com `--import ./src/entradas/apm-partida.ts` mandam a última transação antes de sair. | Não: `apm.ts` (branch do APM) não tem `flush`; job curto pode perder a última transação (`110-crons-coleta.md:109`). F0 resolve. |

## 3. Itens do brief

### 3.1 Separar `vm-preparar` em `migrar` e preparo de uma vez por versão (com o `ref-sync-sle`)

O que já existe: `server/src/plataforma/db/vm-preparar.ts:14-24` (`PASSOS`: migrar, calendário, `bm:ref-sync`, `bm:ref-sync-sle`, `ac:ref-sync`, três reprojeções, `ac:criterios`), `executarPassos` (`:58-69`, para no primeiro erro), `recusaDeBackup` (`:45-53`); entrada `server/src/entradas/vm-preparar.ts` (backup só no passo `migrar`, `:42-49`; passos por `spawnSync` com `--import tsx`, `:50`); `server/src/entradas/migrar.ts` (migração pura, sem trava de backup, já é o `start:migrar`); `server/tests/vm-preparar.test.ts` (ordem, backup, parada no erro). O `ref-sync-sle` já é o passo 4, no lugar que `110-ref-sync-sle.md` pede.

Desenho:
- `PASSOS_PREPARO` = os passos de `PASSOS` sem o `migrar`, na mesma ordem. `PASSOS` do VM vira `[migrar, ...PASSOS_PREPARO]`, então a VM não muda de comportamento (P-110-12: confirmação de backup continua só lá).
- Kubernetes: dois comandos. `migrar` (`entradas/migrar.ts`, sem confirmação, P-110-12; seguro com dois pods pelo lock consultivo do runner, `plataforma/db/migrar.ts:74,83`) e `preparar-versao` (`entradas/preparar-versao.ts`, novo), que roda só `PASSOS_PREPARO`, com o mesmo `executarPassos`. Backup antes da troca fica com DBA ou DevOps (P-110-12).
- `preparar-versao` não roda primeira carga, `bm:ref-sync-apontamento` nem `bm:criterios-classe-servico` (mesmo recorte de hoje, `vm-preparar.ts:11-13`).
- Os passos de reprojeção (`ac:reprojetar-*`) tomam a trava da fonte do Acelerato (3.4). Se a coleta estiver rodando, o passo sai 3 e o preparo para nomeando o passo, sem gravar; o DevOps repete o Job fora do horário de coleta.
- Execução dos passos por `executarEntrada` assíncrona (F0), com repasse de SIGTERM, no lugar do `spawnSync`. O comando do filho (`node --import tsx src/entradas/<x>.ts`) fica numa função só, para o lote 5 (JS compilado) trocar em um lugar.

Testes que provam: unidade, `PASSOS` = `migrar` + `PASSOS_PREPARO` e `PASSOS_PREPARO` sem `migrar`, com `bm:ref-sync-sle` depois de `bm:ref-sync` e antes de `ac:ref-sync` (estende `vm-preparar.test.ts:10`); unidade, `preparar-versao` não pede confirmação de backup (nenhuma leitura de `DSPD_BACKUP_*`); pg, `preparar-versao` duas vezes seguidas na mesma base: a segunda não grava linha nova em nenhuma `ref_*`, `ref_versao_criterio` nem `ctl_coleta`; pg, `migrar.ts` com URL inválida sai 1 e o stderr não contém a URL nem o texto do `pg`.

Riscos: o `PROXIMO_PASSO` (`vm-preparar.ts:72-75`) fala de timers; no Kubernetes o texto vale para o `preparar-versao` sem citar timer (texto próprio). Mudar `spawnSync` para `spawn` muda a ordem de saída no stdout entre pai e filho: o teste de ordem não pode depender de intercalação.

### 3.2 Agregador `ref-sync-tudo`

O que já existe: nada (`110-crons-coleta.md:94`). Hoje a VM encadeia quatro `ExecStart` (`deploy/systemd/metricas-referencias.service:17-20`, segundo `110-crons-coleta.md:65`): `ref-sync-businessmap`, `ref-sync-ac`, `ref-sync-calendario`, `ref-sync-apontamento`. Cada um aceita `AAAA-MM-DD` opcional e sai 0/1/2.

Desenho:
- `entradas/ref-sync-tudo.ts` roda, com `executarPassos` e `executarEntrada` (F0), os quatro passos semanais e para no primeiro erro, nomeando o passo. Aceita uma data opcional e a repassa aos quatro (todos aceitam).
- Ordem: `ref:sync-calendario`, `bm:ref-sync`, `ac:ref-sync`, `bm:ref-sync-apontamento`. É a ordem do preparo (`vm-preparar.ts:10`: "o calendário vem antes do `ac:ref-sync`, os alvos em dias úteis conferem o expediente gravado"), não a do systemd (calendário em terceiro). Na rotina semanal os dois agregadores ficam iguais na parte comum. Esta troca de ordem não muda regra de cálculo: cada passo é idempotente e independente de dado de coleta; o efeito é só o calendário estar gravado quando os alvos o conferem.
- Fora do agregador: `bm:ref-sync-sle` (só no preparo, `110-ref-sync-sle.md:45`), reprojeções e critérios.
- Papel: só `PG_REF_URL` (`dspd_ref`), menor privilégio (`110-crons-coleta.md:34`).

Testes que provam: unidade, lista e ordem dos passos, sem `ref-sync-sle`; unidade, para no primeiro código diferente de 0 e devolve esse código; pg, duas execuções no mesmo dia com os mesmos arquivos: a segunda devolve `inseridos: 0, fechados: 0` em todos os passos (o comportamento de `ac:ref-sync` no mesmo dia está em `105-implantacao-vm.md:110`).

Riscos: `ref-sync-apontamento` recusa numa base sem cards (`vm-preparar.ts:12`); no domingo da primeira semana, antes da primeira carga, o agregador sai 1 nesse passo depois de gravar os três anteriores. Aceitável (os três já commitaram e são idempotentes), mas o DevOps precisa saber que o primeiro domingo pode falhar até a primeira carga.

### 3.3 Contrato dos jobs de coleta e referência

O que já existe: ver a tabela da seção 2. Trava por fonte `comTravaDaFonte` (`plataforma/db/trava.ts:7-26`, `pg_try_advisory_lock` de sessão). Drenagem da outbox no `finally` dos jobs BM (`coleta-businessmap.ts:67-69`, branch do worker), coberta por teste de texto (`entradas-drenam-outbox.test.ts`, segundo `110-worker-fora-da-producao.md:37`).

Desenho:
- Módulo novo `server/src/plataforma/job.ts` (F0) com três peças pequenas: `instalarSinais(nome, aoSair)`, que registra SIGTERM e SIGINT uma vez e aplica a linha "SIGTERM" da seção 2; `executarEntrada(entrada, args, sinal)`, `spawn` assíncrono com repasse de sinal e o comando do filho num lugar só; `CODIGO` (constantes 0, 1, 2, 3, 4, 143). Sem framework, sem dependência nova.
- `coleta-businessmap.ts` (F3) e `coleta.ts` (F4) chamam `instalarSinais` logo depois de criar os pools, com `aoSair` = fechar pools sem esperar cliente preso (`pool.end()` com teto; se passar, sai assim mesmo com `process.exit(143)`, a queda da conexão faz o ROLLBACK). O `aoSair` do BM não drena a outbox (seção 2, review A2); a drenagem continua só no `finally` do caminho normal.
- BusinessMap com a trava ocupada passa a sair 3, como o Acelerato (F3).

Testes que provam:
- unidade (F0): um script de teste pequeno usa `instalarSinais`, recebe SIGTERM e sai 143 com a linha `sigterm` no log; com `aoSair` lento além do teto, sai mesmo assim.
- unidade (F0): com o fluxo principal ainda pendente, o SIGTERM termina o processo em 143 (o `finally` do fluxo principal não chega a rodar; o código não vira 0).
- pg (F0): script de teste abre transação, toma `pg_try_advisory_lock('dspd:fonte:teste')`, insere uma linha e espera; o teste manda SIGTERM e espera a saída 143; de outra conexão, consulta **em laço com prazo** (ex.: a cada 100 ms, até 5 s) até a linha não existir e a trava estar livre; estourar o prazo é falha. Uma leitura única logo depois do `exit` deixa o teste intermitente, porque o backend percebe a queda do cliente de forma assíncrona (review A8).
- pg (F3): coleta BM com `BUSINESSMAP_URL_BASE` do `.env` do teste apontando para um servidor HTTP local do próprio teste, que responde a primeira página e segura a segunda; SIGTERM no meio: código 143, nenhuma `ctl_coleta` nova com `sucesso`, `max(marca_dagua_ate)` igual ao de antes, outbox não drenada no sinal; a execução seguinte, com o servidor local respondendo normal, sai 0, fecha a `em_andamento` órfã como `falha` e avança a marca. Sem fallback por `AbortSignal` em `executarColeta`: ele editaria `modulos/businessmap/`, fora do corte do F3 (review A6). O comando e o corte não mudam.
  - Correção (E2.140, vista na implementação do F3): o servidor local é **https local**, não HTTP. `BUSINESSMAP_URL_BASE` exige `https` (`server/src/plataforma/config.ts:91`), então o teste gera na hora um certificado autoassinado para `127.0.0.1` (`openssl req -x509`, com `subjectAltName=IP:127.0.0.1`), sobe um `https.createServer` que segura a segunda página e repassa o resto ao dublê HTTP do BusinessMap, e entrega o certificado só ao processo filho por `NODE_EXTRA_CA_CERTS` (nunca `NODE_TLS_REJECT_UNAUTHORIZED=0`). Sem `openssl` ou sem `PG_TESTE_URL`, o teste é pulado. O resto da prova (143, sem `sucesso` novo, marca igual, outbox não drenada, execução seguinte sai 0) não muda. Referência: `server/tests/coleta-bm-sinal.pg.test.ts` da branch do F3.
- pg (F4): o mesmo para o Acelerato, com a URL da API do Acelerato do `.env` do teste apontando para o servidor HTTP local do teste (sem editar `modulos/acelerato/`).
  - Correção (E2.140, vista na implementação do F4): o Acelerato **não tem origem HTTP**. A origem é MySQL com TLS fixado por impressão SHA-256 (`ACELERATO_MYSQL_*`, `server/src/modulos/acelerato/config.ts:35-44`; driver só em `cliente-mysql.ts`), e a entrada `coleta.ts` não injeta conector. A prova acima não se aplica; vale esta, redesenhada:
    - **Prova que vale (pg, processo real, sem editar `modulos/acelerato/` nem a entrada):** o teste sobe um servidor **TCP local** em `127.0.0.1:0` que aceita a conexão e não manda o handshake do MySQL; o filho roda `coleta.ts ac` com `ACELERATO_MYSQL_HOST=127.0.0.1`, a porta desse servidor e um certificado gerado na hora (`gerarCertificado()` de `tests/acelerato-tls-helper.ts`, como em `coleta-ac-trava.pg.test.ts`), o que passa a validação da configuração. O `accept` no servidor local é o sinal de que o job chegou à leitura da origem: nesse ponto ele já tem a trava `dspd:fonte:acelerato` (a leitura roda dentro de `comTravaDaFonte`, `coletor.ts:179`) e ainda não gravou nada (a gravação é uma transação só, depois da leitura, `coletor.ts:258`). O teste manda SIGTERM logo após o `accept` (bem antes do `connectTimeout` de 10 s do driver) e espera: código 143; em laço com prazo (100 ms, até 5 s, como no F0) a trava livre; `count(*)` de `ctl_coleta` do Acelerato e `max(marca_dagua_ate)` iguais aos de antes (o sinal sai sem passar pelo `catch` que grava a falha); `dim_chamado` igual. Pré-condição: o esquema do teste passa as guardas antes da conexão (sem seed, listas lidas, parâmetros); se o filho sair antes do `accept`, o teste falha por prazo, nunca passa por engano.
    - **SIGTERM com a trava tomada, não adotada como prova do meio:** com a trava ocupada o job sai 3 antes de ler a origem (já provado por `coleta-ac-trava.pg.test.ts`); não há coleta em curso para interromper.
    - **Dublê do leitor injetado, não adotado no nível de processo:** `DepsColeta.cliente.conectar` existe (`cliente-mysql.ts:32-36`), mas a entrada não o expõe; injetar no filho pediria editar `coleta.ts` para isso ou um `--import` que troque módulo em ESM, frágil e fora do corte. Esse dublê já serve aos testes unitários do coletor.
    - **Fica só unitária:** a "execução seguinte sai 0 e avança a marca". Sem MySQL real no teste, o processo não chega a sucesso; a regra "marca só avança no commit" segue provada nos testes unitários do coletor com conector dublê e em `controle.ts:12,103-105` (ADR 0006). SIGTERM com a transação de gravação aberta é o caso genérico do pg do F0.
- unidade (F3): trava ocupada sai 3; `entradas-drenam-outbox.test.ts` continua verde (a drenagem segue no `finally`, antes do `pool.end()`).

Riscos: o teste de texto da drenagem é frágil a reformatação (`110-worker-fora-da-producao.md:37`); F3 roda esse teste antes de entregar. Mudar o código da trava ocupada de 1 para 3 no BusinessMap muda o que um alerta por código distingue; na VM os dois são falha. Registrar na ficha (DevOps, K-423).

Nota para a ficha do DevOps (K-423, review A7; o código não muda): na VM, `systemctl stop` (deploy, reboot) faz o job sair 143, e o systemd conta status 143 como falha e dispara o `OnFailure`. Se o dono não quiser alerta em parada pedida, as units de coleta levam `SuccessExitStatus=143`. Vai junto a mudança de 1 para 3 do BusinessMap com a trava ocupada.

### 3.4 Proteção contra reprojeção com coleta ativa

Decisão do dono (P-110-22): reprocessamento do Acelerato só em janela fora do horário de coleta (ex.: 20h às 05h), com aviso de 1 dia útil; a coleta do Acelerato fica parada só durante a janela.

O que já existe e a lacuna:
- A coleta do Acelerato toma a trava da fonte (`coletor.ts:179-183`), mas a projeção que vem depois roda **fora** da trava (`coleta.ts:29`, `projetarAcelerato` depois de `coletarAcelerato` devolver).
- As três reprojeções (`reprojecao-etapas.ts:86-87`, `reprojecao-fluxo.ts:22`, `reprojecao-escala.ts:21`) e o projetor (`projetor.ts:150-151`) rodam numa transação cada, **sem** a trava da fonte. Hoje a proteção é procedimento humano: parar os timers antes do `up` (`105-implantacao-vm.md:114`).

Desenho (mecânico, sem regra de horário no código):
- As três entradas `reprojetar-*-ac.ts` chamam a reprojeção dentro de `comTravaDaFonte(pool, 'acelerato', ...)`. Sem a trava, não gravam nada e saem 3 com texto fixo "coleta do Acelerato em andamento". `criterios-ac.ts` não precisa (só registra versão de critério).
- `coleta.ts` passa a projetar sob a trava da fonte: um `comTravaDaFonte(pool, 'acelerato', …)` **novo, só em volta de `projetarAcelerato`**, chamado depois que `coletarAcelerato` devolveu (e soltou a trava dele). Não envolve `coletarAcelerato`: a trava é de sessão e o coletor toma a dele em outra conexão (`coletor.ts:179`), então um `pg_try_advisory_lock` aninhado devolveria `false` e a coleta sairia 3 sempre (review A3). A projeção só roda se a trava vier; sem ela (reprojeção em curso), a projeção fica para a próxima coleta (o projetor projeta "o que ainda não foi projetado", `projetor.ts:146-153`) e o job sai 3.
- Resultado: coleta e reprojeção do Acelerato ficam mutuamente exclusivas pelo banco, em qualquer runtime. Durante a reprojeção a coleta sai 3 (`em-uso`), que é a "coleta parada só durante a janela" da decisão.
- A janela e o aviso de 1 dia útil ficam como procedimento do dono e do DevOps (quando rodar o `preparar-versao` de uma release que traz reprojeção com mudança). Não ponho checagem de relógio no código: a decisão autoriza janelas, não fixa um horário que o código possa conferir, e inferir esse horário seria decidir regra por inferência.

Testes que provam (pg): (a) com a trava `dspd:fonte:acelerato` tomada por outra conexão, cada `reprojetar-*-ac` sai 3 e nenhuma linha muda em `dim_chamado`, nos intervalos nem em `ctl_coleta`/`ref_versao_criterio`; (b) com a trava tomada, `coleta ac` sai 3 e não projeta; (c) sem trava, cada `reprojetar-*-ac` sai **0** e grava como hoje (os testes atuais continuam verdes); (c2) `coleta ac` sem concorrência sai 0 e projeta (prova que a trava da projeção não colide com a do coletor, review A3); (d) `preparar-versao` com a trava tomada para no primeiro `ac:reprojetar-*`, nomeia o passo e sai diferente de 0.

Riscos:
- R-4 (deadlock de pool): as entradas de reprojeção criam o pool com `max: 1` (`reprojetar-etapas-ac.ts:14` e as outras duas). `comTravaDaFonte` segura uma conexão (`trava.ts:12`) e a transação pede outra: com `max: 1` o pedido da transação espera na fila do pool até o `connectionTimeoutMillis` (5 s, `TIMEOUTS_PADRAO.conexaoMs` em `pool.ts`), que o `pg-pool` aplica também à fila (`pg-pool/index.js:205-224`), e a reprojeção sai 1 depois de 5 s, sem gravar; o preparo pararia nela em toda release (review A5). F4 sobe para `max: 2`, e o teste (c) afirma o código 0, não só que o processo termina.
- A trava de sessão vale só enquanto a conexão do `comTravaDaFonte` vive; a transação da reprojeção usa outra conexão do mesmo processo. Se o processo morre, as duas caem juntas. Ok.

### 3.5 K-422: `WORKER_FONTES` e o consumidor do Acelerato no worker de dev e homologação

O que já existe: `config.ts:63-67` (padrão `businessmap,acelerato`, fonte desconhecida derruba a partida); `worker.ts:13-16` (branch do worker) registra só `consumidoresBusinessMap` e passa `cfg.WORKER_FONTES` inteiro ao `criarWorker`; `RegistroConsumidores.tipos(fonte)` (`plataforma/eventos/consumidores.ts:24`). O Acelerato não publica `coleta.concluida` (`110-worker.md:21`), então um consumidor dele seria código morto. Achados abertos: A2 da segurança e A5 do review do worker.

Decisão: **não registrar consumidor do Acelerato.** O worker roda só as fontes de `WORKER_FONTES` que têm consumidor registrado; fonte listada sem consumidor gera um `warn` na partida com o nome da fonte ("sem consumidor; o Acelerato não publica coleta.concluida") e é ignorada. `WORKER_FONTES` e o padrão em `config.ts` não mudam (nenhuma configuração de dev ou homologação quebra; não achei `WORKER_FONTES` em compose nem em `.env*.example` na branch do worker).

Alternativas descartadas: registrar um consumidor do Acelerato (código sem evento que o acione); mudar o padrão para `businessmap` e derrubar a partida com `acelerato` listado (quebra quem já tem a variável e muda `config.ts`, que é de todos).

Arquivos: só `server/src/entradas/worker.ts` (o filtro e o aviso, 3 a 5 linhas) e o teste. A decisão entra numa linha de `docs/architecture/110-worker.md` (seção 5), pelo arquiteto, junto da entrega do F5.

Testes que provam (unidade, com `criarWorker` injetado ou extraindo o filtro numa função pura em `worker.ts`): com `WORKER_FONTES=businessmap,acelerato`, o worker recebe só `businessmap` e sai um `warn` citando `acelerato`; com `WORKER_FONTES=businessmap`, nenhum aviso.

Critério de reversão: o Acelerato passar a publicar `coleta.concluida` (ex.: projetor chamando `fecharColeta`), ou o canal de alerta I-7 entrar; aí registra-se o consumidor e o aviso some sozinho.

### 3.6 Partes de servidor do K-423

K-423 junta texto do `devops-engineer` e código. As partes de servidor são:

| Parte | Onde neste desenho | Fatia |
|---|---|---|
| `ref-sync-tudo` | 3.2 | F2 |
| `ref-sync-sle` agendado ou aposentado | Nem cron nem aposentado: fica no `preparar-versao` (3.1), uma vez por versão (E2.60) | F1 |
| SIGTERM nos jobs de coleta | 3.3 | F0, F3, F4 |
| APM em job curto (a última transação some se o job sai antes do envio, `110-crons-coleta.md:109`) | `job.ts` chama, ao sair (normal ou SIGTERM), uma função `descarregarApm()` nova em `plataforma/apm.ts` que só age se o agente estiver ligado (sem `ELASTIC_APM_SERVER_URL` não importa o pacote, mantendo a regra do APM) e espera o `flush` por no máximo 2 s | F0 |
| Alerta de falha no Kubernetes | Não é servidor: é do DevOps pelo código de saída (seção 2) | fora |
| Linha do APM `--import` e correção de `110-crons-coleta.md:95` | Docs do `devops-engineer` (K-423) | fora |

Testes que provam (F0, unidade): `descarregarApm()` sem `ELASTIC_APM_SERVER_URL` não importa `elastic-apm-node` (mesmo padrão de `apm-partida.test.ts`); com agente falso injetado chama `flush` uma vez e não passa de 2 s.

Risco: `descarregarApm` mexe em `plataforma/apm.ts`, que tem parecer de segurança (`docs/security/110-elastic-apm.md`); a mudança não toca opções nem filtros, mas o `security-engineer` confere o delta no review do F0.

## 4. Fatias por arquivo para o `node-backend`

Uma branch e um PR por fatia (review A1), no lugar da branch única `feature/110-lote3-jobs` da primeira versão deste desenho: o teto H1 é decisão do dono (até 150 linhas de código e um comportamento por item), e a branch única juntaria oito comportamentos num item só, fazendo o teto e o `forge-check classe` medirem o lote inteiro. Cada fatia sai da `develop` na sua vez, cabe no teto e entrega um comportamento; a que passar de 150 linhas se divide antes de abrir o PR. Cada fatia é dona exclusiva dos arquivos listados; nenhuma edita arquivo de outra (os cortes não mudaram).

| Fatia | Branch | PR para |
|---|---|---|
| F0 | `feature/110-l3-f0-job` | `develop`, **primeiro**: F1 a F4 só saem da `develop` depois do merge do F0 |
| F1 | `feature/110-l3-f1-preparo` | `develop` |
| F2 | `feature/110-l3-f2-ref-sync-tudo` | `develop` |
| F3 | `feature/110-l3-f3-coleta-bm` | `develop` |
| F4 | `feature/110-l3-f4-acelerato` | `develop` |
| F5 | `feature/110-l3-f5-worker-fontes` | `develop` |
| F6 | `feature/110-l3-f6-fuso` | `develop` |
| F7 | `feature/110-l3-f7-scripts` | `develop`, depois do merge de F1 e F2 |

| Fatia | Arquivos (exclusivos) | Depende de |
|---|---|---|
| F0 contrato de job | `server/src/plataforma/job.ts` (novo), `server/src/plataforma/apm.ts` (só `descarregarApm`), `server/tests/job.test.ts`, `server/tests/job.pg.test.ts`, fixture `server/tests/fixtures/job-sinal.ts` | worker e APM na `develop` |
| F1 migrar e preparo | `server/src/plataforma/db/vm-preparar.ts` (`PASSOS_PREPARO`; `executarPassos` fica onde está), `server/src/entradas/vm-preparar.ts`, `server/src/entradas/preparar-versao.ts` (novo), `server/src/entradas/migrar.ts` (`try/catch` com categoria), `server/tests/vm-preparar.test.ts`, `server/tests/preparar-versao.pg.test.ts` | F0 |
| F2 referências | `server/src/entradas/ref-sync-tudo.ts` (novo), `server/tests/ref-sync-tudo.test.ts`, `server/tests/ref-sync-tudo.pg.test.ts` | F0 (importa `executarPassos` sem editá-lo) |
| F3 coleta BusinessMap | `server/src/entradas/coleta-businessmap.ts`, `server/tests/coleta-bm-sinal.pg.test.ts`, ajuste em `server/tests/entradas-drenam-outbox.test.ts` só se o texto mudar | F0 |
| F4 Acelerato e reprojeção | `server/src/entradas/coleta.ts`, `server/src/entradas/reprojetar-etapas-ac.ts`, `reprojetar-fluxo-ac.ts`, `reprojetar-escala-ac.ts`, `server/tests/reprojecao-trava.pg.test.ts`, `server/tests/coleta-ac-sinal.pg.test.ts` | F0 |
| F5 K-422 | `server/src/entradas/worker.ts`, `server/tests/worker-fontes.test.ts` | nada (pode começar já) |
| F6 fuso | `server/src/entradas/ref-sync-{businessmap,ac,calendario,apontamento,sle}.ts`, `server/src/entradas/criterios-{ac,apontamento,classe-servico}.ts` (troca de `new Date(Date.now() - 3 * 3_600_000)...` por `hojeEmBrasilia(new Date())`), `server/tests/entradas-dia-civil.test.ts` | nada (pode começar já) |
| F7 fechamento | `server/package.json` (scripts `preparar:versao`, `ref:sync-tudo`), `package.json` da raiz (atalho `preparar:versao`, se o `vm:preparar` tem), `docker-compose.prod.yml` não muda (a VM segue com `vm-preparar`) | F1 e F2 |

Teste do F6: com `TZ=UTC`, `TZ=America/Sao_Paulo` e `TZ=Pacific/Kiritimati`, às 02:30 UTC a data padrão de cada entrada é a do dia anterior em UTC; e um teste que confere `hojeEmBrasilia` igual a `Date.now() - 3 h` para instantes **a partir de 2019-02-17** (fim do último horário de verão no Brasil) até 2026 (prova que a troca não muda vigência nenhuma). A primeira versão dizia "de 2019 a 2026", e isso falha antes de 2019-02-17: em `2019-01-10T02:30Z` `hojeEmBrasilia` dá `2019-01-10` e `Date.now() - 3 h` dá `2019-01-09` (review A4, sonda S1); o E2.100 já em andamento segue o intervalo novo. Alternativa registrada no review e não adotada agora (o E2.100 nomeia `hojeEmBrasilia`): uma função única com deslocamento fixo de -03:00, que daria "nenhuma mudança" para qualquer instante e não dependeria da base de fusos da imagem; fica como opção se a base de fusos da imagem virar problema. Se algum dia o Brasil voltar a ter horário de verão, `hojeEmBrasilia` segue o fuso oficial e o domínio do Acelerato segue fixo em -03:00 (P-DS-2): aí é pergunta ao dono, não ajuste de código.

Documentação que acompanha (não é do `node-backend`): `docs/devops/105-implantacao-vm.md` (a VM continua com `vm-preparar`; a nota sobre parar os timers antes de uma release com reprojeção passa a dizer que o código recusa com 3 se a coleta estiver rodando) e `110-crons-coleta.md` (K-423) ficam com o `devops-engineer`; a linha da decisão do K-422 em `110-worker.md`, com o arquiteto.

## 5. Ordem

1. Worker e APM entram na `develop` (pré-requisito do brief). F5 e F6 podem começar antes, cada um na sua branch (seção 4), porque não tocam arquivo do worker nem do APM (o `worker.ts` da `develop` precisa já estar com a versão do worker: F5 começa depois do merge do worker).
2. F0 (contrato de job), com review, QA e segurança no mesmo head, mesclado na `develop`. Bloqueia F1 a F4.
3. F1, F2, F3 e F4 em paralelo, cada um na sua branch a partir da `develop` já com o F0 (arquivos distintos). `qa-engineer` escreve os testes pg da seção 3 em paralelo, sobre os mesmos arquivos de teste de cada fatia.
4. F7 depois de F1 e F2.
5. Review do `tech-lead` e QA com parecer em `docs/qa/` em cada PR de fatia (com o `security-engineer` no delta de `apm.ts`, no F0), devops nas docs (K-423). Só depois disso o `preparar-versao` vai à ficha (lote 6).

## 6. Segurança, afrouxa e reversão

- Gatilhos de segurança: nenhum papel, GRANT, credencial ou dependência novos. As reprojeções continuam com o migrador; a trava consultiva não precisa de GRANT. O único delta em arquivo com parecer é `apm.ts` (F0), conferido pelo `security-engineer`.
- Afrouxa? Não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda. A VM mantém a confirmação de backup; nada é apagado ou sobrescrito; BusinessMap e Acelerato seguem em travas e jobs separados.
- Critério de reversão: (a) se o Kubernetes do DevOps não rodar Job de preparo por versão (só `initContainer` em cada pod), o `preparar-versao` volta a ser encadeado ao `migrar` num comando só, como o `vm-preparar` sem a confirmação de backup; (b) se a trava nas reprojeções fizer o `preparar-versao` falhar em toda release por coleta em curso (observado em duas releases seguidas), o DevOps passa a agendar o preparo na janela de P-110-22 em vez de logo após o `migrar`.

## 7. Histórico

- 2026-11-18 · E2.99 · primeira versão (commit `82188021`).
- 2026-11-18 · E2.102 · volta do review `docs/reviews/110-lote3-desenho.md` (reprovado em A1 e A4). A1: uma branch e um PR por fatia, F0 na `develop` primeiro (seção 4 e 5). A4: teste do F6 a partir de 2019-02-17 (seção 4). A2: `process.exit(143)` depois do teto, sem drenar no sinal, job com `node` direto (seção 2 e 3.3). A3: trava nova só em volta de `projetarAcelerato` e teste (c2) (3.4). A5: texto do R-4 (sai 1 depois de 5 s; `max: 2` fica) e teste (c) com código 0 (3.4). A6: fallback por `AbortSignal` retirado, servidor HTTP local no teste (3.3). A8: teste pg do F0 em laço com prazo (3.3). A7: nota para a ficha do DevOps (3.3). Nenhuma decisão do dono nem regra de cálculo mudou.
- 2026-11-18 · E2.140 · correção do 3.3 pelo que a implementação mostrou (texto anterior mantido). F3: o teste pg usa servidor https local com certificado gerado na hora e `NODE_EXTRA_CA_CERTS` só no filho (`BUSINESSMAP_URL_BASE` exige https, `plataforma/config.ts:91`). F4: o Acelerato é MySQL com TLS fixado (`modulos/acelerato/config.ts:35-44`), sem origem HTTP; a prova do SIGTERM no meio da coleta passa a ser um servidor TCP local que aceita e não responde (trava tomada, nada gravado), com 143, trava livre em laço com prazo e `ctl_coleta`, marca e `dim_chamado` iguais; "SIGTERM com a trava tomada" e dublê do leitor no processo foram considerados e não adotados; a retomada na execução seguinte fica só unitária. Nenhuma decisão do dono nem regra de cálculo mudou; nada afrouxa.
