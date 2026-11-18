---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-worker-fora-da-producao
commit: e6b944cf142d32971d13dd76713c128d4b552e85
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: worker fora da produção (110, E2.28; delta E2.48)

Diff revisado: `ab7c0dae..4805196d` (7 arquivos), conforme `docs/architecture/110-worker.md`; delta `4805196d..e6b944cf` na seção Delta.

## Gatilhos
Gatilhos: infraestrutura de produção (`docker-compose.prod.yml`, `R-SEGURANCA`).

## Resumo
- **Superfície menor:** sai de produção um contêiner de longa duração (`restart: unless-stopped`) que guardava a senha do papel `dspd_coletor` no ambiente e a CA do banco montada. A senha desse papel passa a existir só no contêiner pontual `coleta` (`docker-compose.prod.yml:65-80`, `restart: "no"`), que já a recebia. Nenhum serviço novo, porta, volume ou variável.
- **Mesmo papel, mesmo privilégio:** os três jobs drenam a outbox com o pool já aberto em `PG_COLETOR_URL`, o mesmo papel que o worker usava. Os grants de `dspd_coletor` na outbox não mudam (`server/src/plataforma/db/grants.ts:131-132`: SELECT, INSERT, DELETE e UPDATE por coluna). TLS `verify-full` e CA continuam como estavam no serviço `coleta`.
- **Sem dado pessoal novo em log:** o consumidor registrado é o mesmo do worker (`server/src/modulos/operacao/drenar.ts:7-8`, só `coleta.concluida` da fonte `businessmap`); ele loga `fonte`, `coletaId`, `status`, `eventoId` (`concluida.ts`). A falha de drenagem loga só o nome da classe do erro (`drenar.ts:27`), nunca mensagem, URL ou senha. O `info` loga só contadores (`drenar.ts:24`).
- **Segregação de fontes preservada:** a drenagem filtra `fonte = 'businessmap'` (`drenar.ts:23`; `outbox.ts:61`); `server/tests/outbox-drenar.test.ts:13-17` e, no delta, `server/tests/outbox-drenar.pg.test.ts` provam que a fonte `acelerato` não é consumida.
- **Concorrência:** `FOR UPDATE SKIP LOCKED` com reserva (`server/src/plataforma/eventos/outbox.ts:60-71`) impede processamento em dobro se houver worker ativo (dev, homologação) ou dois jobs simultâneos.
- **Disponibilidade:** a drenagem nunca lança (`drenar.ts:21-29`) e não muda o código de saída; o alerta de coleta com falha segue pelo código 3 e pelo `metricas-coleta-falha@.service` do systemd. Aceitável.

## Achados
- A1 (recomendado) docs/devops/105-implantacao-vm.md:243 · o runbook de produção citava o serviço worker (linhas 94, 225, 243, 244, 262: depends_on, CA, restart, logs, down). Estado: corrigido em e6b944cf (ver Delta).
- A2 (recomendado) server/src/entradas/worker.ts:13 · o worker de dev e homologação registra consumidor só para businessmap, mas segue lendo WORKER_FONTES (padrão businessmap,acelerato): coleta.concluida do Acelerato fica pendente e sem aviso no log; decidir e registrar.

## Sondas

## Detalhe dos achados
- **A1:** corrigido; detalhe da rodada anterior no git (`4805196d`).
- **A2:** evidência `server/src/entradas/worker.ts:13` e `:16` (`fontes: cfg.WORKER_FONTES`), `server/src/modulos/operacao/concluida.ts:25` (`fecharColeta` publica `coleta.concluida` para qualquer fonte, Acelerato incluso), `drenar.ts:7-8`. Antes do delta o worker registrava o consumidor para cada fonte de `WORKER_FONTES`. Caminho de ataque: nenhum (efeito operacional: o aviso de falha ou parcial da coleta do Acelerato some do log do worker em dev e homologação, e os eventos acumulam pendentes na outbox). Em produção o Acelerato já não tinha consumidor desde a rodada anterior, e o alerta de falha segue pelo código 3 e pelo systemd. Severidade: informativa. Correção mínima: ou o worker registra o consumidor também para `acelerato` (registro por fonte, sem misturar), ou a decisão de deixar o Acelerato sem consumidor fica escrita em `docs/architecture/110-worker.md`. Esforço P. Dono: `node-backend`, pela via do `tech-lead` (não é achado de segurança).

## Delta (4805196d..e6b944cf)
Lido: `forge-check parecer delta` (no domínio: as 3 entradas do BusinessMap e `worker.ts`; fora: os 2 testes novos, lidos mesmo assim) e o diff de `docs/devops/105-implantacao-vm.md`.
- **Drenagem no `finally`:** `coleta-businessmap.ts:42,68`, `apontamento-businessmap.ts:35,52`, `carga-toque-businessmap.ts:34,49`. Roda também quando a coleta relança. Sem efeito negativo de segurança: `drenarOutboxBusinessMap` nunca lança (`drenar.ts:21-29`), então o `end()` do pool que vem depois sempre roda e o `exitCode` do `catch` não muda; o erro loga só o nome da classe. Falha antes de criar o pool deixa `drenar` indefinido (`drenar?.()`), sem conexão nova. Banco fora do ar no caminho de erro: espera limitada pelo `connectionTimeoutMillis` e pelo `statement_timeout` do pool (`server/src/plataforma/db/pool.ts:57-62`). Sempre o pool do papel `dspd_coletor`, nunca o `poolRef` (a coleta usa `poolColetor!`); sem privilégio novo.
- **`worker.ts:13`:** um só registro (`consumidoresBusinessMap`) para worker e jobs; a segregação de fontes fica mais estrita. Efeito colateral registrado em A2.
- **Testes:** `server/tests/entradas-drenam-outbox.test.ts` é contrato sobre a fonte (drena uma vez, no `finally`, antes do `end`, com o pool do coletor); o mutante sem `await drenar` em `coleta-businessmap` o derrubou (fila373: 1 failed, 9 passed). `server/tests/outbox-drenar.pg.test.ts` usa o papel real `dspd_coletor` e prova que `coleta.concluida` do Acelerato e o `bm.webhook.recebido` ficam intocados.
- **A1:** `docs/devops/105-implantacao-vm.md` só cita o worker na nota da linha 5 (fora da produção); as linhas 94, 225, 243, 244 e 262 foram alinhadas. Nenhum valor secreto no diff.

## Suíte e CI
Sem pipeline visível no GitDev. Vale a medida do assistente no head `e6b944cf` (fila379): pg 362/362, unit da outbox 14/14, `tsc`, `eslint` e `compose config` de produção verdes (serviços `migrate api coleta web`); mutante da fila373 pego pelo teste novo. O CI do PR deve conferir, no head: (1) unit e pg inteiras, incluindo `server/tests/entradas-drenam-outbox.test.ts`, `server/tests/outbox-drenar.test.ts` e `server/tests/outbox-drenar.pg.test.ts` com banco (o teste pg usa `describe.skip` sem URL: o job precisa falhar se a suíte pg não rodar); (2) `docker compose -f docker-compose.prod.yml config --services` sem `worker`; (3) varredura de segredos com redação e auditoria de dependências do gerenciador de pacotes; (4) o teste de grants que prova `dspd_coletor` sem privilégio novo na outbox.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Revisão estática do diff e da vizinhança. Ferramentas ausentes no PATH (lacuna, não instaladas): varredura de segredos, auditoria de dependências, SAST, linters de workflow e varredor de imagem; o delta não toca dependência, workflow nem Dockerfile.
