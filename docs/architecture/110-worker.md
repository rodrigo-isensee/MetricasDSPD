# HA01 do worker: ele existe em produção? (pedido 110, E2.20)

Responde à pergunta aberta em `docs/devops/110-plano.md:18,23`. Só leitura; nada aplicado.

**Base lida.** A árvore de `docs/jarvis-2026-10-23` (este repositório) não tem os coletores (`server/src/entradas/coleta*.ts` não existem nela), então a busca por quem publica foi feita na worktree `../MetricasDSPD-main`. `worker.ts`, `concluida.ts`, `outbox.ts` e `plataforma/worker.ts` têm as mesmas linhas nas duas árvores. `docker-compose.prod.yml` não existe em nenhuma árvore local; as linhas dele vêm do plano de devops (lido em `origin/develop`).

## 1. O que o consumidor faz de fato

- O worker registra um único consumidor: `coleta.concluida` → `consumidorColetaConcluida`, por fonte (`server/src/entradas/worker.ts:15`). A lista de tarefas é vazia (`worker.ts:16-18`).
- O consumidor **só escreve um log `warn`** quando o status é `falha` ou `parcial`; em `sucesso`, não faz nada (`server/src/modulos/operacao/concluida.ts:35-41`; o comentário em `:32-33` diz "enquanto não há canal (I-7), o alerta é um log").
- Ele não grava em nenhuma tabela de negócio. O único efeito no banco é o do poller sobre a própria `core.outbox`: muda o status para `processando` e depois `processado` (`server/src/plataforma/eventos/outbox.ts:68,83`) e apaga os eventos `processado` com mais de 30 dias (`outbox.ts:99-101`).
- **Efeito real:** nenhum que já não exista por outro caminho. O estado da coleta já está em `ctl_coleta`, que o próprio `fecharColeta` grava (`concluida.ts:19-23`) e que a API expõe (`server/src/modulos/operacao/repositorio.ts:23-24,64`). O job de coleta já sinaliza `parcial` e `falha` pelo código de saída 3 (`../MetricasDSPD-main/server/src/entradas/coleta-businessmap.ts:55`).

## 2. Quem publica na outbox

| Tipo | Quem publica | Tem consumidor? |
|---|---|---|
| `coleta.concluida` | `fecharColeta` (`concluida.ts:25`), na mesma transação que fecha a coleta. Só é chamado pelos coletores do **BusinessMap**: `modulos/businessmap/coleta.ts:176,375,385`, `businessmap/apontamento/coleta.ts:259,378,390` e `businessmap/toque-coleta.ts:165,331,338` (worktree main) | sim, o do log |
| `bm.webhook.recebido` | webhook do BusinessMap (`server/src/modulos/businessmap/webhook.ts:51-54`), só quando `WEBHOOK_BM_SEGREDO` está definido (`docker-compose.yml:44-46`) | **não** |

Os projetores do **Acelerato** fecham `ctl_coleta` com um `UPDATE` direto, sem `fecharColeta` (`modulos/acelerato/projetor.ts:178`, `reprojecao-etapas.ts:72`, `reprojecao-fluxo.ts:56`, na worktree main). Por isso o Acelerato nunca publica `coleta.concluida`, e o worker não tem o que consumir nessa fonte.

## 3. O que acontece em produção sem o worker

- Painéis, API e coletas não mudam: nenhum deles lê a outbox, e a API nem tem GRANT nela (`server/src/plataforma/db/grants.ts:85-87`).
- Some o log `warn` de coleta com problema. O sinal continua no código de saída do job e em `/fontes/:dominio/estado`.
- Os eventos `coleta.concluida` ficam `pendente` para sempre, porque a limpeza só apaga os `processado` (`outbox.ts:99-101`). São poucas linhas por dia (uma por execução de coleta BM), mas o crescimento não tem limite.
- `bm.webhook.recebido` já cresce sem limite hoje, com ou sem worker: o poller só reserva tipos que têm consumidor (`outbox.ts:61`), então esses eventos nunca são processados nem apagados. É um risco à parte, que só existe com o webhook ligado.

## 4. Réplicas

Uma réplica basta e nenhuma é necessária. Mais de uma seria segura: a reserva usa `FOR UPDATE SKIP LOCKED` (`outbox.ts:63`) e o consumidor é idempotente (só log; o "pelo menos uma vez" pode duplicar a linha de log). Correção ao plano (`110-plano.md:23`): o `pg_try_advisory_lock` (`plataforma/worker.ts:36`) protege só as tarefas agendadas, que hoje são vazias. Ele não protege o poller da outbox.

## 5. Recomendação

**O worker não entra como deployable na ficha de produção.** O motivo: o processo fica sempre ligado e o único efeito é um log que o job de coleta já dá por outro caminho.

Para isso, o que muda:
- **Compose de produção (devops):** tirar o serviço `worker` de `docker-compose.prod.yml` (perto da `:60`, segundo o plano). O `docker-compose.yml` e o `docker-compose.homolog.yml` de desenvolvimento e homologação podem manter o serviço, porque ali ele serve de teste do contrato da outbox.
- **Código (node-backend, com o QA):** ao terminar, cada job de coleta BM drena a outbox da sua fonte uma vez, chamando `processarOutbox` com o mesmo `RegistroConsumidores` de `worker.ts:14-15`. O log `warn` passa a sair no log do próprio job, o evento vira `processado` e entra na limpeza de 30 dias. O contrato da outbox transacional (ADR 0014) e `fecharColeta` ficam como estão. Credencial: os jobs BM já rodam como `dspd_coletor`, que tem os GRANTs da outbox (`grants.ts:86-87`); o node-backend confirma isso por job.
- **Fora desta etapa, para o dono:** (a) `bm.webhook.recebido` sem consumidor acumula na outbox quando o webhook está ligado (limpar ou consumir); (b) o Acelerato não publica `coleta.concluida`, uma assimetria com o BM. Nenhum dos dois se resolve por inferência.

**Critério de reversão:** o worker volta a ser deployable (uma réplica, serviço contínuo) quando `worker.ts` registrar uma tarefa agendada ou um consumidor com efeito além de log, por exemplo o canal de alerta I-7 ou um consumidor de `bm.webhook.recebido`.

**Afrouxa?** Não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda. A decisão final cabe ao dono e entra na ADR de topologia do pedido 110.
