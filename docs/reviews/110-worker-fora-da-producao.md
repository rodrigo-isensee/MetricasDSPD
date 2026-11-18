---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-worker-fora-da-producao
commit: 282c69f7b3234b978c64cb8ab18da350e1aeb114
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-18
---
# Review: 110-ship-to-production, worker fora da produção (E2.22, revisado em E2.26)

**Escopo:** `git diff ab7c0dae..4805196d`, 7 arquivos, +96 −13. Código fora de teste: cerca de 42 linhas (H1 dentro do teto), um comportamento só. Referência: `docs/architecture/110-worker.md` (repositório principal), §3 e §5. P-110-11: a VM é a produção provisória, então o `docker-compose.prod.yml` e o runbook da VM seguem valendo.

## Ferramentas (citadas, sem refazer)
Ainda não há pipeline no GitDev. Vale a medida do assistente (`fila370-ASSISTENTE-worker-131152.txt`) no head 4805196d: o teste da drenagem com rc=0 (4 passed), a suíte unit com rc=0 (2607 passed), a pg com rc=0 (361 passed), `tsc` rc=0, `eslint` rc=0 e `compose config` rc=0 (serviços: api, coleta, web, migrate). Não rodei a suíte nem o docker (brief: sem pnpm, sem docker).

**O CI do MR deve conferir:** unit, pg (com `outbox.pg.test.ts`), `tsc`, `eslint`, `docker compose -f docker-compose.prod.yml config` com valores fictícios, sem serviço `worker`, e `docker-compose.yml`/`docker-compose.homolog.yml` ainda com ele. Depois do A1, vale um teste pg que rode um job BM com erro interno e confira o evento `coleta.concluida` como `processado` na outbox.

## Análise
1. **Faz o que o desenho pede?** Quase tudo. O serviço sai do compose de produção e fica no de dev e no de homologação. Os três jobs que chamam `fecharColeta` (coleta, apontamento e carga do toque; conferido por `grep`, não há outro) drenam a fonte `businessmap` com o `dspd_coletor` (`PG_COLETOR_URL` nos três), e a drenagem nunca lança (try/catch com `warn` só com a categoria, sem mensagem). O `FOR UPDATE SKIP LOCKED` (`outbox.ts:63`) cobre o worker ainda ligado em homologação.
2. **Lacuna no caminho de falha (A1).** Quando um coletor BM pega um erro interno, ele fecha a coleta como `falha` (o que publica `coleta.concluida`) e relança (`modulos/businessmap/coleta.ts:385-386`, `apontamento/coleta.ts:390-391`, `toque-coleta.ts:338-339`). A entrada cai no `catch` e pula a drenagem, que está no `try` depois do `executar*` (`coleta-businessmap.ts:56` contra `:60`; o mesmo nas outras duas). Resultado: no único status que o consumidor avisa (`falha`), o `warn` não sai no log do próprio job, e o evento fica `pendente` até um job seguinte terminar sem exceção. Com a falha se repetindo, a outbox volta a crescer sem limite, e esse crescimento é o problema que o §3 do desenho quer resolver. Sugestão: drenar no `finally`, antes do `pool.end()`, quando o pool e os esquemas existirem; a drenagem já não lança.
3. **Duplicação do registro.** `consumidoresBusinessMap` diz ser "o mesmo do worker", mas o `entradas/worker.ts:15` monta o registro dele à mão. Hoje são iguais, mas um consumidor novo no worker não chegaria aos jobs (A2).
4. **Lote único de 20.** A drenagem chama `processarOutbox` uma vez, com o `limite` padrão de 20 (`outbox.ts:65`). Cada execução publica de 1 a 3 eventos, então o fluxo corrente se esgota, mas uma fila antiga só desce 20 por job. Isso não bloqueia: o desenho pede "uma vez". Fica como observação para o devops na virada.
5. **Testes.** `outbox-drenar.test.ts` cobre o registro (só `businessmap`), a chamada única com fonte, pool e esquemas, o aviso só em `falha` e `parcial`, e os dois ramos da categoria do erro (`TypeError` e valor que não é `Error`). Os testes são determinísticos (data fixa) e cobrem as guardas do `drenar.ts`. As entradas não têm teste, então o A1 passou sem que nenhum teste visse.
6. **Documentação afetada.** O runbook da VM ainda descreve o `worker` em produção: `105-implantacao-vm.md:94,225,243,244,262` (A3).
7. **Regras invioláveis.** BM e AC seguem separados (a fonte é fixa em `businessmap`), nenhum dado de pessoa vai ao log e nada é escrito em fonte externa.

## Achados
- A1 (bloqueante) server/src/entradas/coleta-businessmap.ts:56 · drenagem dentro do try: no erro interno o coletor fecha `falha`, publica e relança (coleta.ts:385-386), o catch pula a drenagem e o aviso de falha não sai no job; o mesmo em apontamento:42 e toque:38. Drenar no finally antes do pool.end.
- A2 (recomendado) server/src/entradas/worker.ts:15 · o worker monta o registro à mão enquanto drenar.ts:7 se diz "o mesmo do worker"; usar consumidoresBusinessMap (ou um registro por fonte comum) para não divergirem.
- A3 (recomendado) docs/devops/105-implantacao-vm.md:243 · o runbook da VM (produção provisória, P-110-11) ainda lista o worker em :94, :225, :243, :244 e :262; atualizar na mesma entrega (definição de pronto).

- A4 (recomendado) server/tests/entradas-drenam-outbox.test.ts:7 · (delta) o teste das entradas lê o texto da fonte; ele pega o mutante, mas não executa o caminho do erro interno. Quando houver CI com Postgres, trocar por um teste que rode uma entrada BM com erro interno e confira o `coleta.concluida` como `processado`.
- A5 (recomendado) server/src/entradas/worker.ts:13 · (delta) consumidor só para `businessmap`, mas `WORKER_FONTES` padrão segue com `acelerato` (config.ts:63); hoje só o BM chama `fecharColeta`, mas um `coleta.concluida` do AC ficaria `pendente`. Anotar ou mudar o padrão.

## Sondas

## Parecer
**Reprovado** pelo A1. É um requisito do desenho (§5: o aviso sai no log do próprio job; §3: a outbox não cresce sem limite) com gatilho no erro interno, provado pela leitura de `coleta.ts:385-386` contra `coleta-businessmap.ts:56,60`. A correção é pequena e fica nas três entradas. A2 e A3 não bloqueiam. Na volta, revalido só o delta.

## Delta (4805196d..e6b944cf)
**Escopo lido:** `git diff 4805196d..e6b944cf`, 7 arquivos, +104 −15. No total da branch (`ab7c0dae..e6b944cf`), o código fora de teste e documentação soma cerca de 67 linhas: H1 dentro do teto.

**Ferramentas (citadas, sem refazer):** a medida do assistente no head e6b944cf (`fila379-ASSISTENTE-worker-v2-134307.txt`) dá pg rc=0 (362 passed), unit do outbox rc=0 (14 passed), `tsc` rc=0, `eslint` rc=0 e `compose config` rc=0 (serviços: migrate, api, coleta, web; sem `worker`). O mutante (`fila373-ASSISTENTE-worker-v1-133351.txt`: `coleta-businessmap` sem `await drenar`) deu rc=1, 1 falha em 10: o teste novo pegou a falha. A falha da pg na volta 1 (banco compartilhado, lote de 20) foi corrigida no teste com drenagem em rodadas, e a regra de produção não mudou. Não rodei suíte nem docker (brief).

- **A1 resolvido.** Nas três entradas (`coleta-businessmap.ts:42,68`, `apontamento-businessmap.ts:35,52`, `carga-toque-businessmap.ts:34,49`), a drenagem virou um fechamento montado depois do pool e roda no `finally`, antes do `pool.end()`. No erro interno (fecha `falha`, publica e relança), o `catch` grava o código e o `finally` drena, então o aviso sai no log do próprio job. Erro de uso ou de configuração antes do pool deixa `drenar` indefinido e nada roda. A drenagem não lança (`drenar.ts:21-29`), então o `pool.end()` sempre roda. A coleta usa o `poolColetor` (papel `dspd_coletor`), nunca o `poolRef`.
- **A2 resolvido.** O `worker.ts:13` usa `consumidoresBusinessMap(log)`, um registro só. Efeito colateral em A5 (recomendado).
- **A3 resolvido.** O runbook ganhou a nota datada (`105-implantacao-vm.md:5`). O `worker` saiu de `:96` (depends_on), `:227` (TLS), `:245` (reinício), `:246` (log) e `:264` (rollback); `git grep -i worker` no arquivo só acha a nota.
- **Testes.** `outbox-drenar.pg.test.ts` roda a drenagem com a outbox real e o papel do coletor: o `coleta.concluida` do BM vira `processado`, o evento sem consumidor e o do Acelerato ficam `pendente` (BM e AC separados), e o aviso de `parcial` sai. `entradas-drenam-outbox.test.ts` é contrato sobre o texto das entradas (A4).

**O CI do MR deve conferir** (ainda sem pipeline visível no GitDev): unit (com `entradas-drenam-outbox` e `outbox-drenar`), pg (com `outbox-drenar.pg` e `outbox.pg`), `tsc`, `eslint`, `docker compose -f docker-compose.prod.yml config` com valores fictícios e sem serviço `worker`, e `docker-compose.yml`/`docker-compose.homolog.yml` ainda com ele. O merge espera esse CI verde no head.

**Parecer do delta: aprovado** no e6b944cf. A1 está fechado; A4 e A5 são recomendados e não bloqueiam.

## Delta (71460f86..282c69f7)
**Escopo lido:** `git diff 71460f86..282c69f7`, 2 arquivos, +15 −0. O merge da develop (`86e798f0`, pais `71460f86` e `709e15e2`) trouxe só o `.gitlab-ci.yml` (include do pipeline do DevOps, fora deste item), e o `282c69f7` acrescenta um teste ao fim de `server/tests/outbox-drenar.test.ts`. Nenhum código de produção mudou.

**Ferramentas (citadas, sem refazer):** medida do autor no head 282c69f7, `pnpm run pronto` rc=0 com cobertura de 100% em tudo (branches de 99,97% para 100%). Não rodei suíte (brief).

- **Worker continua fora da produção.** O merge não tocou `docker-compose*.yml`, `server/src/entradas/` nem `server/src/modulos/operacao/`. O `docker-compose.prod.yml:58-59` mantém a nota e não tem serviço `worker`, que segue em `docker-compose.yml:65` e `docker-compose.homolog.yml:64`.
- **Teste novo (`outbox-drenar.test.ts:55-61`).** Chama `drenarOutboxBusinessMap` sem `processar`, então o ramo `o.processar ?? processarOutbox` (`drenar.ts:23`) usa o `processarOutbox` real. Com `pool = {}`, o `emTransacao` (`pool.ts:77`) falha em `pool.connect()`, o `catch` (`drenar.ts:26-28`) gera o warn `'falha ao drenar a outbox'` e o retorno é `null`. Não depende de banco (o pool é um objeto vazio, sem rede) nem de relógio (`agora` fixo). As afirmações são `toBeNull`, `toHaveBeenCalledOnce` e o texto do warn, sem ordem nem tempo. Não é frágil: se o `processarOutbox` passasse a validar a entrada antes do `connect`, ainda lançaria e cairia no mesmo ramo.

**Parecer do delta: aprovado** no 282c69f7. A4 e A5 seguem como recomendados.
