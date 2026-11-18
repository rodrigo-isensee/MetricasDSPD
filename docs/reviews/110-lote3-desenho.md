---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/jarvis-2026-10-23
commit: a2bf8f3989f263c5acdbd0ffc6e848374cf1737a
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Review do desenho do lote 3: jobs e migração (E2.101)

Objeto: `docs/architecture/110-lote3-jobs.md` (commit `82188021`, E2.99, do `software-architect`). As linhas citadas foram conferidas na `origin/develop` (`b5b4f6b6`) por `git show`, no worker (`~/MetricasDSPD-wt/110-l4-worker`, `282c69f7`) e no APM (`~/MetricasDSPD-wt/110-l5-apm`, `a068a956`). É revisão de desenho: não há código, então nada de suíte, mutação nem `forge-check classe` sobre um diff. A classe de cada fatia sai do caminho dos arquivos e é conferida pela ferramenta no head de cada fatia.

## Parecer
**Reprovado até os ajustes A1 e A4; o resto está aprovado.** O contrato de job está certo e dá para testar. As lacunas que o arquiteto apontou existem nas linhas citadas, e o tratamento proposto para cada uma resolve o problema. Faltam quatro ajustes no texto antes de o `node-backend` abrir F0 a F4 e F7: A1 (uma branch por fatia, por causa do teto H1), A2 (quando o processo sai depois do SIGTERM), A3 (o que "projetar dentro da mesma trava" quer dizer) e A4 (o intervalo do teste do F6, que já está em andamento pelo E2.100). Nenhum desses ajustes muda decisão do dono nem regra de cálculo.

## O que foi conferido e está certo
- **Códigos de saída.** A divergência existe como o desenho diz: o BusinessMap sai 1 com a trava ocupada (worker, `coleta-businessmap.ts:66`; o `codigo` 'trava' cai no `: 1`) e o Acelerato sai 3 (`coleta.ts:34`). A reprojeção já usa o 4 (`reprojetar-etapas-ac.ts:20`). Unificar em 3 no F3 é coerente com o `parcial` do BM (worker, `:60`).
- **SIGTERM, ROLLBACK e histórico.** O staging só recebe INSERT. A linha `sucesso` do Acelerato entra só no fim (`controle.ts:112-118`), a projeção grava dentro de `emTransacao` (`projetor.ts:150-158`, `pool.ts:76-92`), e o BM fecha a `em_andamento` órfã como falha sem apagar nada (`modulos/businessmap/coleta.ts:171-178`). Matar a conexão faz ROLLBACK e não sobrescreve nada.
- **Marca d'água.** Só avança dentro da linha `sucesso` (`controle.ts:103-118`). Os testes pg de SIGTERM no meio (F3, F4) provam isso no nível do comando.
- **Fuso.** São 8 cópias de `Date.now() - 3 * 3_600_000` (`git grep` em `server/src/entradas`, 8 linhas). `hojeEmBrasilia` existe em `trava-down.ts:8-9`. O comportamento atual é igual ao de America/Sao_Paulo desde 2019-02-17.
- **APM.** `apm.ts` (branch do APM) não exporta `flush` (`grep` sem resultado). `descarregarApm` com import condicional segue a regra do item 1 do parecer de segurança.
- **Lacunas citadas:**
  - Projeção fora da trava: confirmado, `coleta.ts:29` roda depois de `coletarAcelerato` soltar a trava (`coletor.ts:179-183`).
  - Reprojeções sem trava: confirmado (`reprojecao-etapas.ts:86-87`, `reprojecao-fluxo.ts:22`).
  - `max: 1`: confirmado nas três entradas `reprojetar-*-ac.ts:13-14`, e `comTravaDaFonte` segura uma conexão (`trava.ts:12`) enquanto `emTransacao` pede outra. Ver A5 sobre o efeito.
  - `migrar.ts` sem `try/catch`: confirmado (`migrar.ts:5-7`).
  - `spawnSync` sem repasse de sinal: confirmado (`entradas/vm-preparar.ts:50`).
- **Cortes por arquivo.** Cruzei as listas da seção 4 e nenhum arquivo aparece em duas fatias. F2 importa `executarPassos` sem editá-lo. O F6 mexe em `ref-sync-*`, que F2 só chama como processo. O F7 é o único dono dos dois `package.json`. Ressalva: o fallback do F3 sai do corte (A6).
- **Ordem e dependências.** F0 depende do APM (`apm.ts`). F3 depende do worker (`coleta-businessmap.ts` e o `finally` com `drenar`). F5 depende do worker (`worker.ts`). F6 é independente. F7 vem depois de F1 e F2. Está correto.
- **K-422 (F5).** Filtrar sem registrar consumidor do Acelerato é a menor mudança e fecha o A5 do review do worker. O critério de reversão está escrito.
- **P-110-12, P-110-21, P-110-22 e P-110-23** (pedido, linhas 157 e 167 a 169): o desenho segue as quatro. A janela de P-110-22 continua como procedimento, sem horário no código, e isso está certo: inferir o horário seria decidir regra de negócio por inferência.
- **Reversão** (seção 6): os dois critérios são observáveis.

## Classe e portões por fatia (a conferir com `forge-check classe` no head de cada uma)
| Fatia | Classe esperada | Portões | Por quê |
|---|---|---|---|
| F0 | C | review, QA e segurança no mesmo head, mais CI | delta em `plataforma/apm.ts`, que tem parecer de segurança; o código é de controle (sinal e saída) |
| F1 | N | review e QA, mais CI | entradas e plataforma/db, sem infraestrutura |
| F2 | N | review e QA, mais CI | entrada nova |
| F3 | N | review e QA, mais CI | entrada; o novo código de saída vai para a ficha do DevOps (K-423), sem parecer de DevOps no código |
| F4 | N | review e QA, mais CI | entradas; concorrência provada por teste pg |
| F5 | N | review e QA, mais CI | fecha o A2 da segurança do worker: avisar a segurança para baixar o achado, sem novo portão |
| F6 | N | review e QA, mais CI | entradas, sem mudar comportamento |
| F7 | N, ou C se a ferramenta tratar `package.json` como gatilho | o que `forge-check classe` disser | só scripts, sem dependência nova |

## Achados
- A1 (bloqueante) docs/architecture/110-lote3-jobs.md:152 · uma branch só para F0 a F7 fere o teto H1 (decisão do dono: 150 linhas e um comportamento por item); uma branch e um PR por fatia, com F0 na develop primeiro
- A2 (recomendado) docs/architecture/110-lote3-jobs.md:42 · o SIGTERM termina em process.exit(143) depois do teto, não só exitCode; o BM não drena no sinal; o job roda com node como PID 1, sem pnpm
- A3 (recomendado) docs/architecture/110-lote3-jobs.md:111 · a trava nova envolve só projetarAcelerato, depois da coleta; aninhada à do coletor (outra sessão), a coleta sairia 3 sempre
- A4 (bloqueante) docs/architecture/110-lote3-jobs.md:165 · o teste do F6 "de 2019 a 2026" falha antes de 2019-02-17, por causa do horário de verão (S1); o intervalo começa em 2019-02-17
- A5 (recomendado) docs/architecture/110-lote3-jobs.md:118 · com max: 1 a reprojeção não trava para sempre: sai 1 depois de 5 s (S2); o remédio max: 2 continua, e o teste (c) afirma o código 0
- A6 (recomendado) docs/architecture/110-lote3-jobs.md:91 · o fallback do F3 por AbortSignal edita modulos/businessmap, fora do corte; use um servidor HTTP local pela URL do .env do teste
- A7 (recomendado) docs/architecture/110-lote3-jobs.md:34 · na VM, a saída 143 conta como falha no systemd (OnFailure); levar SuccessExitStatus=143 à ficha do DevOps (K-423)
- A8 (recomendado) docs/architecture/110-lote3-jobs.md:88 · o teste pg do F0 consulta a linha e a trava em laço com prazo; a queda da conexão é assíncrona

## Detalhe dos achados
- **A1**: o teto H1 é decisão do dono (até 150 linhas de código e um comportamento por item). "Branch única `feature/110-lote3-jobs`" com F0 a F7 junta oito comportamentos num item só, e o `forge-check classe` e o teto passariam a medir o lote inteiro. Mudança: uma branch e um PR por fatia (`feature/110-l3-f0-job`, `feature/110-l3-f1-preparo`…). F0 entra na `develop` antes; F1 a F4 saem da `develop` depois disso; F7 sai depois de F1 e F2. Os cortes por arquivo continuam os mesmos.
- **A2**: "marca `exitCode = 143` e sai" deixa o fluxo principal vivo durante o `aoSair`. Ele pode chegar ao `finally`, drenar a outbox ao mesmo tempo ou escrever `exitCode = 0` por cima. Mudança: o manipulador termina em `process.exit(143)` depois do teto, sem depender do laço esvaziar, e o `aoSair` do BM **não drena** a outbox no SIGTERM. A drenagem é idempotente (`FOR UPDATE SKIP LOCKED`, worker `drenar.ts:18`), fica para a próxima execução e não come os 30 s de tolerância do Kubernetes. Junto, deixar escrito no contrato: o comando do contêiner do job é `node --import tsx [--import ./src/entradas/apm-partida.ts] src/entradas/<x>.ts`, como o `CMD` do `server/Dockerfile:24`, e não `pnpm run`, para o SIGTERM chegar ao processo que tem o manipulador.
- **A3**: "projetar dentro da mesma trava" pode ser lido como envolver também o `coletarAcelerato`. Só que a trava é de sessão e o coletor toma a dele em outra conexão (`coletor.ts:179`), então o `pg_try_advisory_lock` aninhado devolveria `false` e a coleta sairia 3 sempre. Mudança: escrever "um `comTravaDaFonte(pool, 'acelerato', …)` novo só em volta de `projetarAcelerato`, depois que `coletarAcelerato` devolveu", e acrescentar o teste "coleta sem concorrência sai 0 e projeta".
- **A4**: o teste "`hojeEmBrasilia` igual a `Date.now() - 3 h` para instantes de 2019 a 2026" falha em janeiro de 2019, quando ainda havia horário de verão (S1). Defeito provado, e o F6 já está com o `node-backend` (E2.100). Mudança: o intervalo começa em 2019-02-17. Recomendado, sem bloquear: como `ref-sync-ac` e `criterios-ac` são vigências do domínio do Acelerato, fixado em -03:00 por P-DS-2 (`modulos/acelerato/tempo.ts:3,8`), uma função única com deslocamento fixo de -03:00 dá "nenhuma mudança de comportamento" para qualquer instante e não depende da base de fusos da imagem. Fica a critério do arquiteto, porque o E2.100 nomeia `hojeEmBrasilia`.
- **A5**: o processo não fica "esperando para sempre" com `max: 1`. O `pg-pool` aplica `connectionTimeoutMillis` (5 s, `pool.ts` `TIMEOUTS_PADRAO.conexaoMs`) também à fila de espera (`pg-pool/index.js:205-224`), então toda reprojeção sairia 1 após 5 s e o preparo pararia nela em toda release. O remédio (`max: 2`) continua o mesmo. Corrigir o texto do risco e fazer o teste (c) afirmar o código 0, não só que o processo termina.
- **A6**: o fallback "no nível de `executarColeta` com `AbortSignal`" levaria o F3 a editar `modulos/businessmap/`, que não está no corte. Mudança: tirar o fallback. O teste de comando aponta `BUSINESSMAP_URL_BASE` (e a URL da API do Acelerato, no F4) para um servidor HTTP local do teste que segura a segunda página. O comando não muda, e o corte também não.
- **A7**: na VM, o `systemctl stop` (deploy, reboot) faz o job sair 143, e o systemd conta status 143 como falha, disparando o `OnFailure`. Levar à ficha do DevOps (K-423): `SuccessExitStatus=143` nas units de coleta, se o dono não quiser alerta em parada pedida. O código não muda.
- **A8**: o teste pg do F0 ("de outra conexão, a linha não existe e a trava está livre") precisa consultar em laço com prazo (ex.: 5 s). O backend percebe a queda do cliente de forma assíncrona, e uma leitura única logo depois do `exit` deixa o teste intermitente.

## Sondas
- S1 · `hojeEmBrasilia(2019-01-10T02:30Z)` contra `Date.now()-3h` (node, Intl America/Sao_Paulo) · espera: as duas iguais (premissa do teste do F6) · obtido: `2019-01-10` contra `2019-01-09`; em `2019-03-10T02:30Z` e `2026-06-10T02:30Z` as duas coincidem
- S2 · `pg-pool@3.14.0/index.js:199-225`, `connect()` com o pool cheio e `connectionTimeoutMillis` definido · espera: fila sem prazo (premissa do R-4) · obtido: timer que rejeita com "timeout exceeded when trying to connect"

## O que muda no desenho antes de implementar
1. Seção 4: uma branch por fatia, com F0 mesclado antes de F1 a F4 (A1).
2. Seção 2, linha do SIGTERM: `process.exit(143)` depois do teto, sem drenar no sinal, e o comando do contêiner sem `pnpm` (A2).
3. Seção 3.4: a trava em volta só da projeção (A3), e o texto do R-4 corrigido (A5).
4. Seção 3.3: o fallback sai e os testes usam um servidor HTTP local (A6); o teste pg do F0 consulta em laço com prazo (A8).
5. F6: o intervalo do teste começa em 2019-02-17 (A4). Avisar já o `node-backend` do E2.100.
6. Para o DevOps (K-423): saída 143 e `SuccessExitStatus` (A7), e a mudança de 1 para 3 no BM.

## Delta
Revalidação da volta E2.102 (E2.138). Li só `git diff 82188021 a2bf8f39 -- docs/architecture/110-lote3-jobs.md`; o arquivo não mudou depois de `a2bf8f39` até `4bbc99d1`. O que já estava aprovado não foi reaberto.

**Veredito novo: aprovado.** Os dois bloqueantes foram fechados e os recomendados entraram no texto. O `node-backend` pode abrir F0, e as outras fatias seguem a ordem da seção 5.

- A1 (fechado): a seção 4 traz a tabela com uma branch e um PR por fatia (`feature/110-l3-f0-job` … `feature/110-l3-f7-scripts`), com F0 mesclado na `develop` antes de F1 a F4 e F7 depois de F1 e F2. A fatia que passar de 150 linhas se divide antes de abrir o PR. A seção 5 diz o mesmo e põe review e QA em cada PR de fatia. Os cortes por arquivo não mudaram.
- A4 (fechado): o teste do F6 vale a partir de 2019-02-17 e cita a sonda S1. A sonda S3 abaixo confirma que o intervalo novo não diverge em nenhum instante. A alternativa com -03:00 fixo ficou registrada como opção e não foi adotada: é decisão do arquiteto, como o parecer deixava.
- A2 (incorporado): seção 2, `process.exit(143)` ao fim do teto, sem drenar no sinal, e o job roda com `node` direto como PID 1, sem `pnpm`. Na 3.3, o `aoSair` só fecha pools, e há um teste novo de unidade em que o `finally` não roda e o código não vira 0.
- A3 (incorporado): na 3.4, a trava nova fica só em volta de `projetarAcelerato`, depois do coletor, e entrou o teste (c2), em que a coleta sem concorrência sai 0 e projeta.
- A5 (incorporado): o R-4 foi reescrito (sai 1 depois de 5 s pelo `connectionTimeoutMillis`; `max: 2` continua) e o teste (c) afirma o código 0.
- A6 (incorporado): o fallback por `AbortSignal` saiu. F3 e F4 usam um servidor HTTP local pela URL do `.env` do teste, e o corte não muda.
- A7 (incorporado): está como nota para a ficha do DevOps (K-423), com `SuccessExitStatus=143` e a mudança de 1 para 3 no BM. O código não muda.
- A8 (incorporado): o teste pg do F0 consulta em laço a cada 100 ms, com prazo de 5 s, e estourar o prazo é falha.
- Seção 7 (Histórico): registra E2.99 e E2.102, achado por achado, e diz que nenhuma decisão do dono nem regra de cálculo mudou. Confere com o diff.

### Achados do delta
Nenhum.

### Sondas do delta
- S3 · `Intl` America/Sao_Paulo contra `Date.now()-3h`, a cada 15 min, de 2019-02-17T00:00Z a 2027-01-01 (node) · espera: 0 divergências (premissa do teste do F6 corrigido) · obtido: n=276000, divergencias=0
