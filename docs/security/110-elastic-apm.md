---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: docs/jarvis-2026-10-23
commit: bb663f264ee6f46bd6a183fc6c4aaa25c3bbd37b
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Parecer prévio: dependência `elastic-apm-node` no server (pedido 110, lote 4, E2.23)

Propósito: dizer se o agente Elastic APM pode entrar no `server`, em que versão e com que configuração, antes de qualquer código do lote 4 (`docs/devops/110-plano.md`, seção 7). Público: dono do lote 4 (`node-backend`), `devops-engineer`, `tech-lead`, Jarvis.

Gatilhos: dependência nova de produção, dado de pessoa e segredo saindo do processo para um serviço de terceiro (APM do DevOps da Unifique) (`R-SEGURANCA`, regra de pessoa do `CLAUDE.md`, ADR 0020).

## O que pôde e o que não pôde ser conferido
- **Sem rede** (o proxy recusou `registry.npmjs.org`) e **sem cópia local**: o pacote não está em `node_modules`, nem no store do pnpm (`~/.local/share/pnpm/store/v10`, busca por `elastic-apm` vazia), nem no cache do npm. Por isso a versão exata, a árvore transitiva, os scripts de instalação e a precedência das variáveis vêm do conhecimento da linha 4.x do agente e **não foram conferidos no pacote**. Cada ponto assim está marcado *(não conferido)* e vira verificação obrigatória no review do lote 4 (abaixo, "Provas exigidas no lote 4").
- Conferido no repositório (commit acima): `server` é ESM (`server/package.json:5`), Node `>=24` (`server/package.json:10`), roda por `node --import tsx` (`server/Dockerfile:22`); pnpm 10.34.6 com `onlyBuiltDependencies: [esbuild]` (`pnpm-workspace.yaml`); redação do pino em `server/src/plataforma/log.ts:5-15`; o webhook usa o cabeçalho `x-webhook-secret` (`server/src/modulos/businessmap/webhook.ts:12`) e corpo com o cartão do BusinessMap; SQL do server parametrizado (`$1`, `$2`); as únicas interpolações em `query()` são nome de schema (`${S.core}`) e o utilitário de teste `limpar-testes.ts:8`. As chamadas de saída ao BusinessMap e ao Acelerato não estão no `server/src` (busca por `fetch`, `apikey`, `Authorization` vazia fora do `log.ts`).

## Versão e fixação
- **Versão:** a mais recente estável da linha **4.x** no dia da instalação, desde que o `engines.node` dela aceite Node 24 *(não conferido: as versões 4.x antigas declaravam até Node 22)*. Não usar 3.x (fim de suporte).
- **Fixação:** versão exata em `server/package.json` (`"elastic-apm-node": "4.y.z"`, sem `^` nem `~`), lockfile versionado e instalação congelada (`--frozen-lockfile`), como as demais.
- **Idade mínima:** só instalar versão publicada há pelo menos 7 dias (recomendo `minimumReleaseAge: 10080` no `pnpm-workspace.yaml`, pnpm 10.16+; decisão do `devops-engineer`, vale para todo o repositório).

## Cadeia de suprimentos
- **Mantenedor:** Elastic (organização, vários mantenedores, licença BSD-2-Clause *(não conferido)*, repositório `elastic/apm-agent-nodejs`). Risco de mantenedor único: baixo.
- **Transitivas *(não conferido, da linha 4.x)*:** árvore grande, na ordem de 60 a 90 pacotes. As de maior peso: `require-in-the-middle` e `import-in-the-middle` (interceptam o carregamento de módulos; são o mecanismo de instrumentação), `@opentelemetry/api`, `@opentelemetry/core` e `@opentelemetry/sdk-metrics`, um `pino` próprio (segunda cópia, versão diferente da `^10` do server), `@elastic/ecs-pino-format`, `agentkeepalive`, `json-bigint`, `lru-cache`, `semver`, `source-map`, `error-stack-parser`, `fast-safe-stringify`, `stream-chopper`, `sql-summary`, `shallow-clone-shim`, `monitor-event-loop-delay`, `measured-reporter`, `basic-auth`, `cookie`, `original-url`, `http-headers`, `readable-stream`, `end-of-stream`.
- **Scripts de instalação:** não conheço `preinstall`/`postinstall` na árvore *(não conferido)*. Com pnpm 10 e `onlyBuiltDependencies: [esbuild]`, qualquer script de instalação de outro pacote **não roda**; o pnpm só avisa. A lista **não** pode ganhar entrada por causa deste pacote sem novo parecer.
- **Auditoria:** `pnpm audit --prod` e `osv-scanner` sobre o lockfile novo, no CI, sem achado alto ou crítico sem tratamento.

## O que o agente captura por padrão (linha 4.x)
| Item | Padrão | Risco no projeto |
|---|---|---|
| Corpo da requisição (`captureBody`) | `off` | O webhook traz o cartão do BusinessMap (pode ter nome de pessoa). Fica `off`, explícito. |
| Cabeçalhos de requisição e resposta (`captureHeaders`) | `true`, com `sanitizeFieldNames` | A lista padrão (`password`, `passwd`, `pwd`, `secret`, `*key`, `*token*`, `*session*`, `*credit*`, `*card*`, `*auth*`, `set-cookie`, `pw`, `pass`, `connect.sid`) tem `secret` **exato**: **`x-webhook-secret` sai em claro** *(lista não conferida no pacote)*. |
| SQL do `pg` | texto da consulta em `span.context.db.statement` | Os parâmetros (`$1`...) não são enviados; o texto sim. Hoje o texto não leva valor; consulta futura com literal interpolado levaria. |
| Erros (`captureExceptions`) | `true`: mensagem, pilha e **propriedades próprias do erro** (`exception.attributes`) | O `DatabaseError` do `pg` traz `detail` (ex.: `Key (col)=(valor)`), `where`, `table`, `column`: valor de linha vai ao APM. |
| URL da requisição | caminho e query string | Sem dado de pessoa na API hoje (papel `dspd_api` sem coluna de pessoa). |
| Chamadas HTTP de saída | URL do destino em span | Se uma entrada de coleta for instrumentada e algum dia puser credencial na query string, ela sai. Hoje a apikey vai em cabeçalho (fora do span). |
| Configuração central (`centralConfig`) | `true`: o agente busca configuração no APM Server | Quem opera o APM muda `capture_body` remotamente, sem passar por este repositório. |
| Provedor de nuvem (`cloudProvider`) | `auto`: sonda os endereços de metadados (169.254.169.254) na partida | Tráfego inútil no Kubernetes local, atraso de partida. |
| Métricas de processo e sistema | ligadas | Sem pessoa nem segredo. |
| Logs da aplicação | não envia (só correlação) | Nada. |

## Configuração obrigatória
Um módulo próprio de partida (ex.: `server/src/plataforma/apm.ts`, carregado por `node --import ./<módulo> --import tsx ...` no `server/Dockerfile` e nos scripts `start:*`), e **não** `elastic-apm-node/start.js`:

1. **Inativo sem as variáveis:** `active: Boolean(process.env.ELASTIC_APM_SERVER_URL)`. O `start.js` liga o agente com `active` padrão `true` e, sem URL, tenta `http://127.0.0.1:8200` e loga erro de envio; não é "inativo". Sem a URL, o módulo **não chama** `start()` (nem carrega o pacote).
2. `captureBody: 'off'`.
3. `captureHeaders: false` (nenhum cabeçalho de requisição ou resposta; elimina `authorization`, `cookie` e `x-webhook-secret` de uma vez).
4. `sanitizeFieldNames`: a lista padrão **mais** `*secret*`, `*senha*`, `*apikey*`, `*email*`, `*cookie*`, `x-webhook-secret` (defesa em profundidade se alguém religar cabeçalhos).
5. `centralConfig: false`.
6. `cloudProvider: 'none'`.
7. **Filtro de erro** (`apm.addErrorFilter`): apagar `exception.attributes` e `log.param_message`/`context.custom` do payload; mantém mensagem, tipo, código e pilha.
8. **Filtro de span** (`apm.addSpanFilter`): para spans `db`, manter `context.db.statement` só se não contiver literal entre aspas simples (`'...'`) com mais que identificador; caso contrário, trocar o texto pelo resumo (nome do span). Regra simples e testável; o resumo já identifica a consulta.
9. **Valores fixos não sobrescrevíveis por ambiente:** antes de carregar o agente, o módulo apaga do `process.env` `ELASTIC_APM_CAPTURE_BODY`, `ELASTIC_APM_CAPTURE_HEADERS`, `ELASTIC_APM_CENTRAL_CONFIG`, `ELASTIC_APM_SANITIZE_FIELD_NAMES` e `ELASTIC_APM_ACTIVE` *(a precedência entre variável de ambiente e opção do `start()` não foi conferida; apagar torna a ordem irrelevante)*.
10. **Do ambiente, só:** `ELASTIC_APM_SERVER_URL`, `ELASTIC_APM_SECRET_TOKEN` ou `ELASTIC_APM_API_KEY`, `ELASTIC_APM_SERVICE_NAME`, `ELASTIC_APM_ENVIRONMENT`, `ELASTIC_APM_SERVER_CA_CERT_FILE` (se a CA for interna). Token e chave só no `.env`/segredo do cluster, entram no `.env.example` sem valor. `verifyServerCert` fica no padrão (`true`); nunca `false`.
11. `logLevel: 'warn'` para o logger interno do agente (a linha de configuração na partida não pode levar o token; *redação no preâmbulo não conferida*).

**Comportamento sem as variáveis:** com a configuração acima, sem `ELASTIC_APM_SERVER_URL` o pacote nem é carregado: nenhuma instrumentação, nenhuma conexão, nenhum custo de partida. É o comportamento do ambiente local, do CI e de quem não tem o APM.

## Instrumentação em ESM *(não conferido)*
O server é ESM sob `tsx`. `pg` e `fastify` são CommonJS e o `require-in-the-middle` os alcança; `http` importado como ESM pode exigir o hook `elastic-apm-node/loader.mjs` (`import-in-the-middle`). Se a instrumentação não aparecer, a correção é o loader no comando, não reescrever imports. Não é risco de segurança, é de utilidade; vai na prova do lote 4.

## Veredito
**Pode entrar**, com a configuração obrigatória acima, que vira critério do review de segurança do lote 4 (falta de qualquer item 1 a 9 lá é `bloqueante`). O item 2 do plano (`docs/devops/110-plano.md:113`, `import 'elastic-apm-node/start.js'`) precisa trocar pelo módulo próprio (A1).

## Provas exigidas no lote 4
- Lockfile com a versão exata e a árvore real; lista de pacotes com script de instalação (`pnpm ls --prod --depth Infinity` ou o aviso de build ignorado do pnpm), conferida contra o item "Scripts de instalação".
- `engines` da versão escolhida aceitando Node 24.
- Teste: sem `ELASTIC_APM_SERVER_URL`, o módulo não carrega o pacote (ex.: `elastic-apm-node` ausente de `require.cache`/sem chamada a `start`).
- Teste dos filtros 7 e 8 (erro com `detail` do `pg` sai sem `attributes`; SQL com literal sai sem `statement`).
- Teste do item 9 (com `ELASTIC_APM_CAPTURE_BODY=all` no ambiente, a configuração efetiva continua `off`).

## Achados
- A1 (recomendado) docs/devops/110-plano.md:113 · O plano manda `import 'elastic-apm-node/start.js'`, que liga o agente com active=true sem URL e sem os filtros; trocar por módulo próprio de partida com os itens 1 a 11 da configuração obrigatória.
- A2 (recomendado) server/src/modulos/businessmap/webhook.ts:12 · O cabeçalho x-webhook-secret não casa com `secret` exato da lista padrão de sanitizeFieldNames e iria em claro ao APM com captureHeaders ligado; exigir captureHeaders false e `*secret*` na lista.
- A3 (recomendado) server/src/modulos/businessmap/webhook.ts:52 · Erro do pg leva detail com valor de linha em exception.attributes e SQL com literal leva valor em db.statement; exigir addErrorFilter e addSpanFilter (itens 7 e 8) com teste.
- A4 (recomendado) pnpm-workspace.yaml:1 · Sem idade mínima de versão; recomendar minimumReleaseAge de 7 dias para a dependência nova e as demais (dono devops-engineer).

## Riscos aceitos
Nenhum.
