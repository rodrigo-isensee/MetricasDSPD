---
tipo: revisao-devops
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-worker-fora-da-producao
commit: e6b944cf142d32971d13dd76713c128d4b552e85
parecer: aprovado
revisor: forge:devops-engineer
data: 2026-11-18
---
# Review de devops: worker fora da produção (E2.29, lote 4 do 110)

## Achados
- A1 (recomendado) server/src/entradas/coleta-businessmap.ts:56 · job que cai no catch antes da drenagem deixa eventos pendentes até o próximo job BM terminar; sem perda, só atraso do log (o código 3 já sinaliza).
- A2 (recomendado) server/src/modulos/businessmap/webhook.ts:51 · bm.webhook.recebido não tem consumidor e cresce sem limite, com ou sem worker; pedir retenção ao arquiteto antes de ligar WEBHOOK_BM_SEGREDO em produção.

## Detalhes
Aprovado, sem achado bloqueante. Lido por `git diff ab7c0dae..4805196d` (só leitura) contra `docs/architecture/110-worker.md`. Sem pipeline no GitDev ainda: a medida é a do assistente (fila370: drenar 4, unit 2607, pg 361, `tsc`, `eslint` e `compose config` verdes, serviços `api coleta web migrate`). Não rodei suíte, docker nem workflow.

- `docker-compose.prod.yml:58-59`: serviço `worker` removido, fica só um comentário. Nenhuma referência órfã: `DB_CA_ARQUIVO`, `DSPD_PWD_COLETOR` e `PG_COLETOR_URL` seguem usados por `migrate` e `coleta`; `grep worker` em `deploy/` e no compose não acha mais nada. Aprovado.
- `docker-compose.yml` e `docker-compose.homolog.yml` mantêm o worker, como a decisão manda: a homologação segue testando o contrato da outbox.
- Operação sem o worker na VM provisória: painéis, API e coletas não leem a outbox (a API nem tem GRANT nela), então nada muda para o usuário. Os 3 jobs BM (`coleta`, `apontamento`, `carga-toque`) rodam como `dspd_coletor`, que tem SELECT, INSERT, DELETE e UPDATE por coluna na outbox (`grants.ts:130-132`); a drenagem usa o pool do próprio job, sem credencial nem segredo novo.
- `server/src/modulos/operacao/drenar.ts`: nunca lança (falha vira `warn`) e não muda o código de saída, então a unit systemd não passa a falhar por causa da drenagem. `FOR UPDATE SKIP LOCKED` evita processar em dobro se o worker de dev ou homologação estiver ativo. A chamada fica antes do `finally` que fecha o pool, nos 3 jobs.
- O Acelerato não publica `coleta.concluida` (fecha `ctl_coleta` direto), então não precisa de drenagem.
- Ferramentas: `actionlint`, `docker compose config` e `shellcheck` não rodados por mim (regra do brief); o `compose config` verde vem da medida do assistente. Sem Dockerfile nem workflow alterado.

O que o CI deve conferir no head 4805196d, quando houver pipeline: `docker compose -f docker-compose.prod.yml config` com as variáveis obrigatórias de teste (lista de serviços sem `worker`); unit (com `outbox-drenar.test.ts`), pg (outbox com `dspd_coletor`), `tsc` e `eslint` do server; na homologação, um job BM contra banco de teste com evento pendente na outbox que termine `processado`. A aprovação vale com o CI do head todo verde, e2e incluso, quando houver PR.

## Custo e rollback
Sem minuto de CI, serviço ou recurso novo (`R-CUSTO`); nada escreve na `main` (`R-MAIN`); nada desligado ou pulado (`R-VERIFY`). Rollback: reverter o commit e reimplantar a versão anterior do `docker-compose.prod.yml`, que sobe o worker de volta; sem migração nem estado envolvido, e os eventos pendentes acumulados são consumidos ao religar.

## Delta 4805196d..e6b944cf (E2.49)
Aprovado, sem achado bloqueante. Lido por `git diff 4805196d..e6b944cf` (só leitura); não rodei suíte, docker nem workflow. Medida do assistente: fila379 (pg 362, unit do outbox 14, `tsc`, `eslint`, `compose config` com `migrate api coleta web`, todos rc=0); fila373 (mutante sem `await drenar` em `coleta-businessmap`: pg rc=1, o teste novo pegou a falha).

- A1 (fechado): a drenagem foi para o `finally` das 3 entradas (`coleta-businessmap.ts`, `apontamento-businessmap.ts`, `carga-toque-businessmap.ts`), antes de `pool.end()`, e saiu do `try`. Roda também quando a coleta falha e relança. `drenar` é atribuída logo após criar o pool do coletor, então só roda com pool existente (`drenar?.()`), e `drenarOutboxBusinessMap` nunca lança (`drenar.ts`, o `catch` vira `warn`), de modo que o `pool.end()` seguinte não fica pulado. Usa `poolColetor` (papel `dspd_coletor`), nunca o de referência.
- `worker.ts`: usa `consumidoresBusinessMap(log)`, o mesmo registro da drenagem dos jobs (um só ponto de verdade). Mudança de comportamento no worker de dev e homologação: o registro agora é só da fonte `businessmap`; antes registrava `coleta.concluida` para cada fonte de `WORKER_FONTES` (padrão `businessmap,acelerato`). Sem efeito prático porque o Acelerato não publica `coleta.concluida` (o teste pg confirma: o evento do Acelerato fica `pendente`, intocado). Informativo.
- `entradas-drenam-outbox.test.ts`: teste de contrato sobre o texto da fonte (ordem no `finally`, uma chamada, pool do coletor, nada no `try`, worker sem registro próprio). É frágil a reformatação, mas o mutante da fila373 mostra que pega a regressão que interessa; o comportamento real está no teste seguinte.
- `outbox-drenar.pg.test.ts`: outbox real com `dspd_coletor`, sem `processarOutbox` mockado: `coleta.concluida` vira `processado`, `bm.webhook.recebido` e o do Acelerato ficam `pendente`, e o aviso de coleta parcial sai. Cobre o caminho de GRANT dos jobs. O `AGORA` adiantado em 1 h compensa o `now()` do banco; ok.
- `docs/devops/105-implantacao-vm.md`: sem `worker` na produção em todos os pontos tocados (TLS/CA, reinício, logs, `down` do rollback, falha do `vm:preparar`), mais a nota do pedido 110. Confere com o `docker-compose.prod.yml` sem o serviço.
- A2 segue em aberto (recomendado: retenção de `bm.webhook.recebido` antes de ligar `WEBHOOK_BM_SEGREDO`), sem mudança.

O que o CI deve conferir no head e6b944cf, quando houver pipeline: `docker compose -f docker-compose.prod.yml config` com variáveis de teste (serviços `migrate api coleta web`, sem `worker`); unit (`outbox-drenar.test.ts` e `entradas-drenam-outbox.test.ts`); pg (`outbox-drenar.pg.test.ts` com `dspd_coletor`, 362 testes); `tsc` e `eslint` do server; ao subir a homologação, um job BM contra banco de teste com evento pendente que termine `processado`. A aprovação vale com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR.

Sem custo novo (`R-CUSTO`), nada na `main` (`R-MAIN`), nada pulado (`R-VERIFY`); o rollback acima segue valendo.
