---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-worker-fora-da-producao
commit: e6b944cf142d32971d13dd76713c128d4b552e85
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---
# Parecer de QA: worker fora da produção (E2.27)

Diff lido: `git diff ab7c0dae..4805196d` (7 arquivos, só leitura). Especificação: `docs/architecture/110-worker.md` (HA01, E2.20): o serviço `worker` sai de `docker-compose.prod.yml`; os 3 jobs do BusinessMap drenam a outbox da fonte ao terminar (`server/src/modulos/operacao/drenar.ts`).

## Escopo
Coberto: `drenarOutboxBusinessMap`/`consumidoresBusinessMap`, a fiação nos 3 jobs (`coleta-businessmap.ts`, `apontamento-businessmap.ts`, `carga-toque-businessmap.ts`) e a remoção do serviço do compose de produção. Fora: `bm.webhook.recebido` sem consumidor e o Acelerato sem `coleta.concluida` (já registrados no documento como decisões do dono).

## Critério -> teste -> resultado
Os `CA-n` aqui são as obrigações do HA01 (a etapa E2.22 não tem especificação de UX; sem interface, sem acessibilidade).

| Obrigação | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| O registro é o do worker: só `coleta.concluida` na fonte `businessmap` | `outbox-drenar.test.ts` it 1 | verde (medida do assistente) | outra fonte (`acelerato`) fica vazia |
| Drena uma vez, na fonte `businessmap`, com `S` e `agora` do job | it 2 | verde | exatamente 1 chamada |
| Aviso em log só em `falha`/`parcial`, não em `sucesso` | it 3 | verde | `sucesso` não avisa |
| Falha na drenagem não lança nem muda o código de saída | it 4 (`Error` e valor não-Error) | verde | rejeição com string |
| Compose de produção sem `worker`; `coleta` mantém `PG_COLETOR_URL` e GRANTs da outbox | `compose config` do assistente: serviços `api coleta web migrate`; `grants.ts:131-132` dá SELECT/INSERT/DELETE e UPDATE por coluna ao `dspd_coletor` | verde | n/a |
| Cada um dos 3 jobs chama a drenagem | nenhum teste | **sem teste** (A1) | n/a |
| Drenagem real: evento `pendente` vira `processado` no banco | nenhum teste (só `processarOutbox` mockado) | **sem teste** (A2) | n/a |

## Execução
Sem pipeline no GitDev e sem `pnpm` nesta rodada: valho-me da medida do assistente (`/home/rodrigoisensee/pedidos-assistente/fila370-ASSISTENTE-worker-131152.txt`, head 4805196d): drenar 4 testes, unit 2607, pg 361, `tsc`, `eslint` e `compose config` verdes. Não rodei a suíte; não é prova minha. O CI do PR deve conferir: unit e pg inteiros no sha 4805196d (check-run `bateria`), `tsc`, `eslint`, `docker compose -f docker-compose.prod.yml config` sem o serviço `worker`, e e2e.

## Vermelho antes do verde
Não executado aqui (sem `pnpm`, sem escrita na árvore do autor). Por leitura: sem `drenar.ts` o módulo de teste não importa (falha de carga), o que só prova que o módulo é novo. O vermelho real (cada teste falha com a regra removida) vai no CI ou no autor: `git stash`-equivalente em cópia, rodando `server/tests/outbox-drenar.test.ts` contra `ab7c0dae`.

## Mutantes (por leitura, não rodados)
| Mutante | Morre em |
|---|---|
| `fonte: 'businessmap'` -> `'acelerato'` | it 1 e it 2 |
| registrar também o tipo `bm.webhook.recebido` | it 1 (`toEqual` exato) |
| remover o `try/catch` (propagar o erro) | it 4 |
| `agora: o.agora()` -> data fixa | it 2 (`toMatchObject agora`) |
| `o.log.info?.` removido | it 2 (`info` chamado uma vez) |
| `status` de aviso trocado (alertar em `sucesso`) | it 3 |
| apagar a linha `await drenarOutboxBusinessMap(...)` de um dos 3 jobs | **sobrevive** (A1) |
| trocar `pool: poolColetor` por `poolRef` em `coleta-businessmap.ts` (o `poolRef` não tem GRANT na outbox; só falharia em runtime e viraria `warn`) | **sobrevive** (A1) |
| voltar o serviço `worker` ao compose de produção | só o `compose config` do CI, sem teste que afirme a ausência (A3) |

## Observações
- Em `coleta-businessmap.ts` a drenagem ocorre antes do `finally` que fecha o pool; nos outros dois também. Correto.
- Se `executar*` lançar (`ErroColetaBm` como `trava`), a drenagem não roda; os eventos já publicados ficam `pendente` até a próxima execução bem-sucedida. É aceitável (a próxima coleta drena), mas vale uma linha no documento.
- A drenagem engole falha como `warn`: um GRANT quebrado deixa a outbox acumulando sem alterar o código de saída. O contrato decidido é esse; o monitor do `warn 'falha ao drenar a outbox'` fica com o devops.
- Em `apontamento-businessmap.ts` e `carga-toque-businessmap.ts`, `montarEsquemas(...)` é chamado duas vezes (cosmético).

## Achados
- A1 (recomendado) server/src/entradas/coleta-businessmap.ts:55 · Nenhum teste garante que os 3 jobs chamam `drenarOutboxBusinessMap` com o pool do coletor; apagar a linha de um job passa a suíte. Teste de contrato: ler os 3 arquivos e exigir a chamada.
- A2 (recomendado) server/tests/outbox-drenar.test.ts:1 · Falta um teste pg com outbox real: evento `coleta.concluida` `pendente` vira `processado` após a drenagem, e `bm.webhook.recebido` segue `pendente`. Hoje `processarOutbox` está mockado.
- A3 (recomendado) docker-compose.prod.yml:58 · Nada impede o `worker` de voltar ao compose de produção. Um teste que leia o YAML e afirme a ausência do serviço (e a presença de `coleta`) guarda a decisão do HA01.

## Resultado da execução
Aprovado com ressalvas, condicionado ao check-run `bateria` verde do sha 4805196d no PR (e2e incluso). A1 a A3 viram cartão ou commit de teste do autor.

## Delta

Lido: `git diff 4805196d..e6b944cf` (7 arquivos, só leitura), contra A1 a A3 acima.

| Achado | Estado | Evidência |
|---|---|---|
| A1 (3 jobs chamam a drenagem com o pool do coletor) | resolvido | `entradas-drenam-outbox.test.ts`: por entrada, 1 chamada com `pool: <pool>!` e sem `poolRef!`; drenagem no `finally`, antes do `pool.end`; o `try` não drena. Mutante do assistente (fila373, sem o `await drenar` em `coleta-businessmap`): rc=1, o teste novo pegou. |
| A2 (drenagem com outbox real) | resolvido | `outbox-drenar.pg.test.ts`, papel `dspd_coletor`: `coleta.concluida` `pendente` vira `processado`; `bm.webhook.recebido` e o `coleta.concluida` do Acelerato seguem `pendente`; o aviso `coleta concluída com problema` sai. |
| A3 (nada impede o `worker` de voltar ao compose de produção) | aberto, recomendado | o delta não traz teste do YAML; só o `compose config` do assistente (serviços `migrate api coleta web`). |

Mudança de comportamento: a drenagem saiu do `try` para o `finally` nas 3 entradas, então roda também quando a coleta falha e relança (a observação "erro interno deixa o evento pendente" deixa de valer). A drenagem nunca lança (`drenar.ts`), então o `finally` não mascara o erro da coleta nem muda o código de saída; antes de o pool existir `drenar` é `undefined` (`?.`), sem efeito em erro de configuração ou de uso.

`worker.ts` passa a usar `consumidoresBusinessMap(log)` (um só registro, o mesmo da drenagem). Efeito: o worker de dev e homologação só consome `businessmap`; antes registrava `coleta.concluida` para cada fonte de `WORKER_FONTES`, que por padrão inclui `acelerato`. O Acelerato não publica `coleta.concluida` (decisão do dono já registrada) e o pg test fixa o `pendente`, então não há perda hoje; se passar a publicar, o worker não o consome. Não bloqueia.

`docs/devops/105-implantacao-vm.md`: sem `worker` nas menções de produção (TLS, `depends_on`, reinício, log, rollback) e com a nota do pedido 110 no topo. Confere com o compose de produção.

Mutantes por leitura sobre o delta: apagar a linha `drenar = ...` ou o `await drenar?.()`, movê-lo para fora do `finally` ou depois do `pool.end`, trocar o pool pelo `poolRef` e voltar `new RegistroConsumidores` no worker morrem nos testes de contrato. Não rodei `forge-mutante` nem `forge-check docs` (sem `pnpm`, sem escrita fora do parecer); vale a medida do assistente.

Execução: medida do assistente no head e6b944cf (`fila379`): pg 362 verdes, unit da outbox 14, `tsc`, `eslint` e `compose config` verdes (serviços `migrate api coleta web`). Não rodei a suíte; não é prova minha. Vermelho antes do verde: o mutante da fila373 é o vermelho do teste de contrato; o pg test novo não teve vermelho próprio (por leitura, sem `drenar.ts` o módulo não carrega).

O CI deve conferir no sha e6b944cf: check-run `bateria` (unit e pg inteiros, e2e incluso), com `outbox-drenar.pg.test.ts` rodando de fato (o arquivo usa `describe.skip` sem `url`; sem banco ele passa vazio, então o log do CI precisa mostrá-lo executado); `tsc`; `eslint`; `docker compose -f docker-compose.prod.yml config` sem o serviço `worker`; `forge-check docs`.

## Achados (delta)
- A3 (recomendado) docker-compose.prod.yml:58 · segue aberto: sem teste que leia o YAML e afirme a ausência do serviço `worker` e a presença de `coleta`. Vira cartão ou teste do autor; não bloqueia.

Parecer do delta: aprovado com a ressalva A3, condicionado ao `bateria` verde do sha e6b944cf no PR.
