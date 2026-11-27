# 0038 - Congelamento e retirada do web/, do e2e/ e do docker/web do repositório do back

Estado: proposta. Data: 2026-11-22.
Propósito: congelar a interface que ficou no repositório do back e fixar a ordem em que ela sai, sem que nenhum controle que hoje roda no back (G1, G2, G4 e G3 da ADR 0030, orçamentos da ADR 0003, fronteiras BM × AC, "painel não calcula", hash da base mock, paridade D7/D15, cabeçalhos do proxy do apontamento) saia antes de o substituto estar verde, e levando ao dono o que for afrouxamento. Público: dono, tech-lead, node-backend, devops-engineer, qa-engineer, react-frontend, ux-designer, security-engineer. Revisão: 2027-01-22.

- Pedido: `docs/pedidos/112-prontos-e-recomendados.md`, etapa E1.507, cartão K-577; volta única do review E1.511 e do QA E1.512 na etapa E1.516. Parte da análise E1.506 (K-576, histórico de 2026-11-22 11:18): o web/ do back não se alinha ao front, fica congelado e sai depois.
- Base: ADR 0034, item 1 ("uma fonte, um publicador": a interface é o repositório `protheus/metricas-dspd-frontend`), item 8 (e2e `*-api` no front com Testcontainers) e item 9.
- Emenda 1 (2026-11-22, etapa E1.531, cartão K-581): recomendados do review (A4 a A7, E1.511 e E1.517) e do QA (A5 a A9, E1.512 e E1.518), mais o corte do L3 visto na E1.525. A decisão (congelamento, ordem, afrouxamento só no L6) não muda; mudam só os lotes: o L1 registra como o `gate.mjs` ficou; o L2 trata o `e2e/` do `hashesFixados.test.ts` e ganha oráculo com sha do front e mutante; o L3 vira L3a e L3b; o L5b nomeia a falha de cada controle; o L6 leva também o `mmdc` e ganha oráculo não circular; o L7 vira L7a (devops-engineer) e L7b (node-backend), com os arquivos que faltavam e o destino do `com-api-mock.sh`.
- Emenda 1, entrega (2026-11-27, pedido 118, etapa E6.250): o texto da emenda 1 foi escrito na E1.531 (commit `6957dea1`, worktree `k581-adr`) e não chegou à `develop`; volta aqui sem mudança na decisão nem nos lotes, com duas notas de situação no L1: o L1 também não está na `develop` (sem `tools/fronteiras/` em `55044044`) e está com QA pendente (reprovado em `08d59b2c`, sem parecer de QA depois). Na volta do review do pedido 118 (etapa E6.268, A1), o trecho "portões aprovados em `08d59b2c`" saiu do item "Como o `gate` fica" do L1, porque o QA desse commit é reprovado.
- Toca, sem editar: ADR 0001 (stack do front), ADR 0003 (orçamentos F1 a F11, F1m, F10m; A1), ADR 0011 D7 (paridade mock × API), ADR 0018 (homologação), ADR 0020 (coletor fora da interface), ADR 0021 (cálculo do mock em Worker), ADR 0030 (G1 a G4). Não toca as decisões do corte (9A, 15a; ADR 0037).

## Contexto

Pela ADR 0034, a interface vive no repositório do front e consome os pacotes publicados. O back ainda tem `web/`, `e2e/` e `docker/web/`, e o código do back depende deles nos pontos abaixo (lidos na worktree, base `d0023143`; varredura por `git grep` no review E1.511 e por `rg` no QA E1.512):

| Uso                              | Onde                                                                                                                                                                                                                                                                                                      | Dependência                                                                                                                                                         |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pronto`                         | `package.json:23` (`pnpm -r run pronto`), `web/package.json:21`                                                                                                                                                                                                                                           | roda typecheck, cobertura, build, `sem-mock` (G1) e `size` (F6 a F9, F11) do web/                                                                                   |
| homologação e compose            | `docker-compose.homolog.yml:80-91`, `docker-compose.yml:103`, `docker-compose.prod.yml:89`                                                                                                                                                                                                                | serviço `web` com build de `docker/web/Dockerfile` (homologação com `VITE_FONTE: mock`, porta 18080, conferida por `tools/homolog/src/comandos.ts:67-71`)           |
| proxy do apontamento (segurança) | `server/tests/apontamento-config.test.ts:89,92`                                                                                                                                                                                                                                                           | exige que `docker/web/nginx.conf` repasse `X-Forwarded-For` e `Host` em `location /api/` (P-110-36 C4: validação de Host e de origem do apontamento atrás do proxy) |
| imagem da API                    | `server/Dockerfile:13-14,39-40`                                                                                                                                                                                                                                                                           | copia `web/package.json` e `e2e/package.json` para o `--frozen-lockfile`                                                                                            |
| stub da API                      | `server/tests/pg/api-stub-065.ts:9`                                                                                                                                                                                                                                                                       | importa `NucleoMock` e `paginarO2` de `web/src/data/mock/nucleoMock.ts`; serve cinco specs de `e2e/tests-api/` (065, 069, 075, 099, O17)                            |
| hashes fixados                   | `packages/mock/src/hashesFixados.test.ts:38,54,62`                                                                                                                                                                                                                                                        | confere os hashes da base contra `web/src/data/mock/nucleoMock.paridade.test.ts`                                                                                    |
| coletor fora da interface        | `packages/metricas/src/coletor/classificarApontamento.test.ts:481-497`                                                                                                                                                                                                                                    | varre `web/src` atrás de `classificarApontamento`                                                                                                                   |
| portões em `e2e/`                | `e2e/scripts/gate.mjs` (chama `verificar-fronteiras.mjs:39-46,76`, `hash-base-mock.mjs --comparar` e `tamanho-bundle.mjs`), rodado no `ci.yml:191-192` e no `homolog.yml:87`                                                                                                                              | o lint de fronteiras BM × AC dos pacotes e a regra "painel não calcula" (sobre `web/src`) moram no `e2e/`                                                           |
| e2e de navegador no CI           | `ci.yml:194-247` (`e2e-parte` e `e2e`, em todo PR, inclusive para a `develop`; `e2e` é check obrigatório do ruleset), `ci.yml:248-283` (`perf` com Lighthouse, em PR para `homolog` ou `main` e à noite), jobs `e2e` e `perf` do `homolog.yml`, exigidos por `tools/homolog/src/artefatos.test.ts:90-115` | grupo mock do Playwright (`chromium`, `chromium-semente-alt`), projeto `perf` (F1 a F5), Lighthouse (F10, F1m, F10m)                                                |
| render dos diagramas             | `ci.yml:217-221` e `homolog.yml:152-154` (`docs:mermaid` com o Chromium do pacote `@metricas-dspd/e2e`)                                                                                                                                                                                                   | a conferência de que os diagramas Mermaid renderizam usa o navegador instalado pelo `e2e/`                                                                          |
| controles só do web/             | `web/src/test/lint.meta.test.ts` (G2), Vitest do web (G4), `web/paridade/paridade.test.ts` com `web/vitest.paridade.config.ts` (`test:paridade`, ADR 0011 D7 e D15)                                                                                                                                       | rodam no `pronto` do web (G2, G4) ou à mão (paridade)                                                                                                               |

O `.gitlab-ci.yml` (GitDev) não cita `web`, `e2e` nem `playwright`; os portões de navegador rodam só nos workflows do GitHub.

**Fato do QA (E1.512), que muda a premissa da primeira versão desta ADR:** hoje nenhum workflow do back roda `chromium-api`, `chromium-api-grafias` (G3), `perf-api` (A1) nem a paridade D7/D15. `rg "test:api|com-api-mock|perf:api|chromium-api|E2E_API_URL|paridade" .github .gitlab-ci.yml scripts/suite-unica.sh` não acha nada; o `ci.yml:223` roda só `chromium` e `chromium-semente-alt`. Esses quatro rodam só à mão, por `scripts/com-api-mock.sh`. Para eles, o L5 é a primeira execução em pipeline, e o oráculo do L5 tem de provar que rodaram, não só que existem.

## Decisão

### 1. Congelamento (vale desde a aceitação desta ADR)

1. `web/`, `e2e/` e `docker/web/` do back ficam congelados. Entram só:
   - correção que mantém um portão verde depois de mudança nos pacotes ou no contrato;
   - correção de segurança;
   - os lotes da seção 2.
2. Não entram: mudança de UX, cartão, tela ou teste novo de interface. Feature de interface vai ao repositório do front.
3. Quem confere é o `tech-lead`, no review que já existe (R-REVIEW): `git diff --stat origin/develop...HEAD -- web e2e docker/web` em PR fora dessas três exceções é recusado. Não há hook novo.

### 2. Ordem da retirada (lotes de até 150 linhas alteradas; `git rm` de pasta inteira conta à parte)

Cada lote só começa com o anterior na `develop`, salvo onde "Depende" diz outra coisa. L1, L2 e L3a podem correr em paralelo; o L3b vem depois do L3a (é ele que tira o stub); L5b pode correr em paralelo com L3a a L5; o L7 segue L7a → L7b → L7c, e o `git rm` fecha o L7b. Todo oráculo que lê o repositório do front cita o sha do front e o sha do back conferidos.

**L1 · fronteiras no back**

- Papel: node-backend.
- Faz: leva a parte de `verificar-fronteiras.mjs` que confere `packages/` (BM × AC em `metricas` e `mock`) e o `hash-base-mock.mjs` para `tools/fronteiras/` do back. A parte "painel não calcula" (`web/src`) fica em `e2e/scripts/verificar-fronteiras.mjs`, roda no `gate` até o L7a e sai com o `e2e/` no L7b.
- Como o `gate` fica (desenho do lote, feito na E1.524, commit `eed3eeaf`; situação dos portões na linha "Situação em 2026-11-27"): o CI continua chamando `pnpm --filter @metricas-dspd/e2e run gate` (`ci.yml`, job `build`, e `homolog.yml:87`, que não muda neste lote), e o `e2e/scripts/gate.mjs` passa de 3 para 4 etapas, cada uma por `spawnSync` com rc próprio: (1) "painel não calcula", `e2e/scripts/verificar-fronteiras.mjs`; (2) fronteiras de `packages/`, `tools/fronteiras/verificar-fronteiras.mjs`; (3) hash da base mock, `tools/fronteiras/hash-base-mock.mjs --comparar docs/qa/evidencias/hash-base-fase-a.json` (o `--comparar` da fase A vai junto); (4) `e2e/scripts/tamanho-bundle.mjs`. O job `rapida` do `ci.yml` ganha um passo que roda `node tools/fronteiras/verificar-fronteiras.mjs` direto, sem depender do `e2e/`. O comentário de `packages/provar-empacotado.mjs:5` passa a apontar `tools/fronteiras/`.
- Situação em 2026-11-27: o L1 não está na `develop` (`55044044` não tem `tools/fronteiras/` e o `e2e/scripts/gate.mjs` ainda tem 3 etapas); os commits estão na branch `chore/112-k577-l1-fronteiras` (worktree `k577-l1`). Em `08d59b2c`, review, DevOps e segurança aprovaram e o QA reprovou, com dois bloqueantes (`docs/qa/112-k577-l1-fronteiras.md` na branch do L1, A1 e A2: globais do "painel não calcula" e lados BM × AC sem caso no teste); os commits seguintes da branch não têm parecer de QA. O L1 segue com QA pendente e não integrado. Até ele entrar, vale a tabela do Contexto, e os lotes que dependem do L1 (L7a) esperam.
- Depende: nada.
- Oráculo: numa cópia por `git archive` (mktemp -d), um import de `businessmap` dentro de `acelerato` faz `tools/fronteiras/verificar-fronteiras.mjs` sair com rc≠0 e o `gate` reprovar a etapa 2; na mesma cópia, trocar um hash em `docs/qa/evidencias/hash-base-fase-a.json` faz a etapa 3 sair com rc≠0; na worktree, as 4 etapas com rc=0.

**L2 · testes de pacote só nos pacotes**

- Papel: node-backend.
- Faz: `hashesFixados.test.ts` deixa de ler `web/`: a tabela perde as entradas de `web/` e a varredura padrão passa de `['web', 'e2e']` para `['e2e']` (`:148`). O `e2e/` continua conferido até o L7b, porque ainda há consumidor lá (`e2e/tests-api/tatico-011-lote2.spec.ts`, entrada de `:69`) e um hash velho em `e2e/` deixaria a `develop` vermelha. `classificarApontamento.test.ts` perde a varredura de `web/src` (`:481-497`) e mantém a do `package.json` (`:473-478`).
- Depende: o front tem, verde na pipeline dele, a paridade do núcleo com os mesmos hashes contra a versão publicada e uma regra de fronteira que proíbe `@metricas-dspd/metricas/coletor` e `classificarApontamento`.
- Oráculo, com o sha do front e o sha do back fixados no parecer do `qa-engineer`:
  1. no front, no sha fixado, arquivo e linha dos dois testes e o job da pipeline em que rodam verdes;
  2. mutantes numa cópia por `git archive` do front (mktemp -d): um arquivo de painel com `import { classificarApontamento } from '@metricas-dspd/metricas/coletor'` derruba a regra de fronteira; um hash trocado na tabela de paridade do núcleo derruba a paridade;
  3. no back: `hashesFixados.test.ts` verde, e numa cópia por `git archive` do back um hash trocado na linha de `e2e/tests-api/tatico-011-lote2.spec.ts` citada pela entrada de `:69` o deixa vermelho (o `e2e/` segue guardado); `rg -n "'web'" packages/mock/src/hashesFixados.test.ts` sem resultado fora dos testes do próprio varredor.

**L3 · paridade do stub (cortado em L3a e L3b na E1.525)**

Na E1.525 o L3 inteiro passava de 150 linhas: três specs só trocam a URL do stub pela API em `DSPD_MODO_MOCK`, e dois pedem comportamento novo do servidor em modo mock. O corte separa os dois casos.

**L3a · specs que só trocam a URL**

- Papel: node-backend, qa-engineer.
- Faz: `bloqueio-sem-dado-065.spec.ts`, `motivo-nao-classificado-075-l5a.spec.ts` e `sem-dado-real-099.spec.ts` (`e2e/tests-api/`) passam a rodar contra a API em `DSPD_MODO_MOCK` (`scripts/com-api-mock.sh`), não contra o `api-stub-065` (`E2E_API_URL=http://127.0.0.1:3199`). O que a API em modo mock ainda não servir a esses três (ex.: `/referencia` completa, que hoje o `e2e/fixtures/referencia-completa.ts` completa por cima do stub) entra no servidor neste lote. O stub fica.
- Depende: nada.
- Oráculo: os três specs verdes contra `com-api-mock.sh`, 1 worker; `rg -n "api-stub-065|3199" <os três specs>` sem resultado; a rodada é feita sem o stub de pé (nada escutando na porta 3199), o que prova que os três rodam contra a API.

**L3b · O17 e sem-zero-ajuste no modo mock; o stub sai**

- Papel: node-backend, qa-engineer.
- Faz: `o17-sistema-qa.spec.ts` e `sem-zero-ajuste-069-l9a.spec.ts` passam a rodar contra a API em `DSPD_MODO_MOCK`. O O17: o stub responde 500 ao filtro de Sustentação e o spec fornece a resposta por interceptação (`o17-sistema-qa.spec.ts:5-6`); no modo mock, a API passa a responder ao filtro com o formato do contrato `resultados/O17`, ou o spec é revisto com o `qa-engineer` (risco r3), nunca apagado. O sem-zero-ajuste: o stub não aplica a regra do L9-a e o spec a aplica pela função do servidor (`sem-zero-ajuste-069-l9a.spec.ts:7-9`); contra a API em modo mock, ou o spec segue aplicando a regra pela mesma função do servidor (importada, sem cópia) sobre a resposta da API, ou a API em modo mock passa a aplicá-la; a escolha é do node-backend com o qa-engineer e não muda a regra do L9-a nem o portão `real && !AJUSTE_PRIORIDADE_COM_FONTE` do servidor (dúvida de regra vai ao dono, não ao código). No fim do lote, `server/tests/pg/api-stub-065.ts` sai, e com ele o import de `web/` em `server/` e as citações ao stub nos comentários de `e2e/`.
- Depende: L3a na `develop` (senão os três specs dele ficam sem servidor).
- Oráculo: os dois specs verdes contra `com-api-mock.sh`, 1 worker, e o `o17-sistema-qa` afirma a resposta da API em modo mock (não só passa); numa cópia por `git archive`, tirar do modo mock o tratamento do filtro do O17 (ou, se o spec foi revisto, trocar o valor que ele afirma) deixa o `o17-sistema-qa` vermelho, e tirar a aplicação da regra do L9-a (no spec ou na API, onde ela ficar) deixa o `sem-zero-ajuste` vermelho; a rodada é feita sem o stub de pé; `rg -n "web/src" server` e `rg -n "api-stub-065" server e2e` sem resultado.

**L4 · homologação com a imagem do front**

- Papel: devops-engineer (compose), node-backend (teste), security-engineer (parecer).
- Faz: o serviço `web` dos três compose troca o `build` de `docker/web` por `image:` do registry de contêiner do front, com a etiqueta numa variável. A homologação precisa da variante `VITE_FONTE=mock` (selo "Dados fictícios", pedido 060). No mesmo lote, `server/tests/apontamento-config.test.ts:89,92` deixa de ler `docker/web/nginx.conf`: passa a ler a configuração do proxy da imagem do front (fixada pela etiqueta) ou é trocado por uma conferência contra o ambiente que o `homolog:subir` sobe. O teste muda no L4, não no L7: do L4 em diante o `docker/web/nginx.conf` já não é implantado, e um teste que o lê confere um arquivo morto.
- Depende: o front publica a imagem, inclusive a variante de homologação, e o proxy dela repassa `Host $host` e `X-Forwarded-For $proxy_add_x_forwarded_for` em `location /api/`. O parecer do `security-engineer` pedido pela ADR 0034 cita esse ponto (P-110-36 C4); o L4 não começa sem ele.
- Oráculo: `pnpm run homolog:subir` e `homolog:smoke` com rc=0 e a imagem do front; `rg -n "docker/web" docker-compose*.yml server` sem resultado; numa cópia por `git archive`, tirar a linha `proxy_set_header Host` (ou `X-Forwarded-For`) da configuração que o teste novo lê deixa o teste vermelho; com o ambiente de homologação de pé, uma requisição a `/api/` pela porta 18080 chega à API com o `Host` original e com `X-Forwarded-For` (o log da API ou um `curl` contra rota que ecoe a validação de Host o mostra).

**L5 · e2e e paridade no front**

- Papel: qa-engineer (com o react-frontend no repositório do front).
- Faz: os grupos `chromium-api`, `chromium-api-grafias` e `perf-api` rodam na pipeline do front com Testcontainers (ADR 0034, item 8), e o grupo `@mock` (`chromium`, `perf`, `chromium-semente-alt`, `firefox`, `webkit`) também. A paridade D7/D15 (`web/paridade`, `test:paridade`) passa a ser do front, rodando na pipeline dele contra a API em `DSPD_MODO_MOCK` da imagem etiquetada. G3 (ADR 0030) e A1 (ADR 0003) ficam no portão do front.
- Depende: L3b (os cinco specs já rodam contra a API, sem stub).
- Oráculo, com o sha do back fixado no parecer (o commit da `develop` em que o L5 é conferido) e o sha do front da rodada:
  1. contagem: para cada projeto `<p>` em `chromium`, `chromium-semente-alt`, `firefox`, `webkit`, `perf`, `chromium-api`, `chromium-api-grafias` e `perf-api`, `npx playwright test --list --project=<p>` no front dá número ≥ o do mesmo comando no back no sha fixado; o `chromium-api-grafias` é listado e rodado com `MOCK_FORNECEDOR_GRAFIAS=1` (`playwright.config.ts:78`), dos dois lados;
  2. execução: 3 rodadas seguidas verdes na pipeline do front em que o relatório mostra, para `chromium-api`, `chromium-api-grafias` e `perf-api`, testes passados > 0 e nenhum pulado por falta de API ou de Docker (G3 e A1 de fato rodaram, não só existem);
  3. paridade: `test:paridade` (ou o equivalente do front) verde nas mesmas 3 rodadas, com o arquivo e a linha citados no parecer.

**L5b · controles da interface no front**

- Papel: react-frontend no repositório do front; qa-engineer confere.
- Faz: o front tem, verdes na pipeline dele, os controles que hoje só o web/ do back roda: G1 (`sem-mock` no `pronto` do front), G2 (meta-teste de lint, `lint.meta.test.ts`), G4 (testes de unidade do front com o limiar de cobertura da ADR 0030), a regra "painel não calcula" sobre o `src` do front, o `size` e o `tamanho-bundle` (F6 a F9 e F11, ADR 0003) e o Lighthouse (F10, F1m, F10m) com os limiares e o caráter (bloqueia ou alerta) da ADR 0003.
- Depende: nada no back; corre em paralelo com L3a a L5.
- Oráculo: o parecer do `qa-engineer` cita, para cada controle, arquivo, linha e job da pipeline do front no sha conferido, e mostra que cada um falha quando deve, com a falha nomeada, cada mutante numa cópia por `git archive` do front (mktemp -d), um por vez:
  - G1: um import do mock no build de produção derruba o `sem-mock`;
  - G2: desligar no `eslint.config` do front uma das regras que o meta-teste de lint fixa derruba o `lint.meta.test.ts` (ou o equivalente do front);
  - G4: apagar os testes de um módulo coberto até a cobertura ficar abaixo do limiar da ADR 0030 derruba o Vitest com cobertura;
  - "painel não calcula": um cálculo de métrica num componente de painel derruba a regra;
  - F6 a F9 (`size`): um chunk inicial inflado acima do F6 (200 KB gzip) derruba o `size`;
  - F11 (`tamanho-bundle`): um import estático do módulo de `exportar-pdf` numa rota (o chunk entra no inicial ou passa de 150 KB gzip) derruba o `tamanho-bundle`;
  - Lighthouse: com a nota de Performance desktop abaixo de 90 ou Acessibilidade abaixo de 95 (F10; ex.: um bloqueio síncrono no carregamento, ou um botão sem nome acessível), o job do Lighthouse fica vermelho; para F1m e F10m, o parecer mostra o caráter da ADR 0003 na execução: o que é alerta sai como alerta com o job verde, o que bloqueia (Acessibilidade móvel ≥ 95) deixa o job vermelho.

**L6 · portões de navegador do back**

- Papel: devops-engineer; a mudança do ruleset fica com quem administra o GitHub (tech-lead com o dono).
- Faz: tira do `ci.yml` os jobs `e2e-parte` e `e2e` (`:194-247`, todo PR, inclusive para a `develop`) e `perf` (`:248-283`, PR para `homolog` ou `main` e noturno), e do `homolog.yml` os jobs `e2e` e `perf`; tira o check obrigatório `e2e` do ruleset; ajusta `artefatos.test.ts:90-115` e `docs/engineering/fluxo-homologacao.md`. Antes de tirar o `e2e-parte`, o passo "Diagramas Mermaid renderizam" (`ci.yml:217-221`, `homolog.yml:152-154`) ganha um job próprio que não depende do pacote `@metricas-dspd/e2e` em nenhuma das duas peças: o Chromium (hoje achado por `pnpm --filter @metricas-dspd/e2e exec ... chromium.executablePath()`) e o `mmdc` (hoje `@mermaid-js/mermaid-cli` é devDependency de `e2e/package.json:29`, e `tools/docs-contratos/src/main.ts:30` monta o caminho `e2e/node_modules/.bin/mmdc`). O `@mermaid-js/mermaid-cli` passa para `tools/docs-contratos/package.json`, na mesma versão, e o `main.ts:30` passa a resolver o binário em `tools/docs-contratos`; o job novo não usa `.github/actions/playwright` (que chama o pacote `e2e`).
- Depende: L5, L5b e **decisão do dono** (seção "Afrouxa regra").
- Oráculo (não circular: o lote edita o `artefatos.test.ts`, então o teste editado não basta):
  1. pré-condição citada no PR do L6: a linha DECISÃO DO DONO que o autoriza e o job do front, no sha conferido no parecer do L5 e do L5b, verde na pipeline dele;
  2. fato fora do teste: `rg -n "e2e-parte|^  e2e:|^  perf:|@metricas-dspd/e2e" .github/workflows` sem resultado, e a lista de checks obrigatórios do ruleset da `develop` (lida no GitHub por quem o administra, saída colada no PR) sem `e2e`;
  3. o teste editado ainda guarda: numa cópia por `git archive` (mktemp -d), tirar do `homolog.yml` um job que continua na lista (ex.: `testes`) deixa o `artefatos.test.ts` vermelho;
  4. Mermaid: o job novo verde num PR, e vermelho numa cópia com um diagrama quebrado; `rg -n "'e2e'|e2e/" tools/docs-contratos/src` sem resultado, e numa cópia por `git archive` instalada sem `e2e/node_modules` (o pacote `e2e` fora do `pnpm install --filter` da cópia), `pnpm run docs:mermaid` segue com rc=0 (o `mmdc` e o Chromium já não vêm do `e2e/`).

**L7 · retirada (dividida em L7a, L7b e L7c na emenda 1)**

O L7 inteiro passava de 150 linhas e de 10 arquivos (review E1.511, A5) e misturava arquivos do `devops-engineer` (workflows, action, imagem) com os do `node-backend`. A ordem é L7a → L7b → L7c. Valem para os três: dependem de L1 a L6 e do L5b (cada controle da tabela do Contexto tem substituto verde no front, citado no parecer do L5 ou do L5b); controle que o front não tiver verde nessa hora não sai em silêncio, vai ao dono como afrouxamento antes do L7a.

**L7a · CI sem web/ nem e2e/**

- Papel: devops-engineer.
- Faz: no job `build` do `ci.yml` (`:176-192`), troca `pnpm --filter @metricas-dspd/e2e run gate` pela chamada direta a `tools/fronteiras/` (fronteiras de `packages/` e `hash-base-mock.mjs --comparar docs/qa/evidencias/hash-base-fase-a.json`) e tira `pnpm run build` da web e o `size` da web (`:190`); o mesmo no `homolog.yml:86-87`; tira `web/coverage` do upload de artefatos (`ci.yml:75`); apaga `.github/actions/playwright/action.yml`, que depois do L6 não tem mais quem a use (o job de `docs:mermaid` do L6 não a usa). A etapa "painel não calcula" e o `tamanho-bundle` saem com o `gate`: o substituto é o do L5b.
- Depende: L6 e L5b.
- Oráculo: `rg -n "@metricas-dspd/(web|e2e)|web/|e2e/|actions/playwright" .github` sem resultado; o job `build` verde num PR; numa cópia por `git archive` (mktemp -d), um import de `businessmap` em `acelerato` e, à parte, um hash trocado em `hash-base-fase-a.json` deixam o passo novo do `build` com rc≠0 (os dois controles do L1 seguem no CI sem o `e2e/`); `artefatos.test.ts` verde.

**L7b · workspace, scripts, imagem e `git rm`**

- Papel: node-backend; `devops-engineer` no `server/Dockerfile` e no `.dockerignore`, em commit próprio dentro do mesmo PR (não podem ir no L7a: o `--frozen-lockfile` da imagem quebra se o Dockerfile deixar de copiar `web/package.json` e `e2e/package.json` antes de o workspace e o lockfile mudarem).
- Faz: tira `web` e `e2e` do `pnpm-workspace.yaml` e regenera o lockfile; ajusta o `package.json` raiz (`dev`, `build`, `typecheck`, `format`, `format:check`, `test:e2e`, `e2e`, e `test:trava` sem `e2e/scripts/reuso-servidor.test.sh`); `scripts/dev.sh:12` sem o Vite da web; `scripts/typecheck-alterados.sh:33-36,73` sem `web` e `e2e`, e `scripts/typecheck-alterados.test.sh` com os casos que hoje usam `web/` como fixture (`:24-161`, inclusive o K-322 de nome com quebra de linha) migrados para outro pacote do back, sem perder caso; `server/Dockerfile:13-14,39-40` e `.dockerignore:9-10,18-21`; `packages/mock/src/hashesFixados.test.ts`: o bloco K-491 de consumidores fora do pacote (`:219-225` e a tabela de `:31`) sai, porque sem `e2e/` não há consumidor e `fixacoesExistentes(RAIZ).length > 0` (`:225`) ficaria vermelho; os testes do próprio pacote ficam. Por último, num commit só de `git rm`: `web/`, `e2e/`, `docker/web/`.
- `com-api-mock.sh` depois do L7b (QA E1.512, A8): fica no back (seção 3). Quem consome o `DSPD_MODO_MOCK` é a pipeline do front, pela imagem da API etiquetada (L5); o `com-api-mock.sh` fica como ferramenta de desenvolvimento para rodar os `*-api` do front contra a API local, e o L7b troca o "Uso" do cabeçalho dele (`scripts/com-api-mock.sh:4`) para o comando do front. O modo mock segue coberto no back por `server/tests/guarda-mock.test.ts` e `server/tests/plataforma2.test.ts`, que não dependem do `web/` nem do `e2e/`.
- Depende: L7a.
- Oráculo: `pnpm run pronto` e `build:imagem` com rc=0 (com a carga da máquina conferida); `git ls-files web e2e docker/web` vazio; `rg -n "@metricas-dspd/(web|e2e)" --glob '!docs/**' --glob '!CHANGELOG*'` sem resultado; `typecheck-alterados.test.sh` com o mesmo número de casos de antes do lote; o parecer do `qa-engineer` lista cada linha da tabela do Contexto com o lote que a resolveu e a prova (arquivo e linha no back ou no front, sha).

**L7c · lint sem os blocos do web/**

- Papel: node-backend.
- Faz: tira do `eslint.config.js` os blocos e ignores de `web/src/**` e `e2e/**` (`:47`, `:132-143`, `:165-270`, as entradas de `web/src` em `:418-424` e `:458-462`; cerca de 100 linhas só de remoção; o bloco de `:418` fica só com `packages/**`) e as dependências de lint que só eles usavam (`eslint-plugin-jsx-a11y`, `eslint-plugin-react-hooks`), se nenhum outro bloco as usar. Fica fora do L7b por tamanho; depois do `git rm`, esses blocos não casam com arquivo nenhum, então o intervalo não deixa código sem lint.
- Depende: L7b.
- Oráculo: `pnpm run lint` com rc=0; `rg -n "web/|e2e/" eslint.config.js` sem resultado; numa cópia por `git archive`, um `Math.max(...lista)` num arquivo de `packages/contratos/src` ainda é acusado pelo lint (o bloco de `:418`, que dividia `semSpreadEmMinMax` entre `web/src/**` e `packages/**`, ficou com `packages/**`).

### 3. O que não muda

- `scripts/com-api-mock.sh` e o `DSPD_MODO_MOCK` ficam no back (ADR 0034, item 8).
- Os três pacotes, o publicador e a versão única (ADR 0034, itens 1 a 5).
- A imagem da API continua sendo o que o e2e do front testa, na etiqueta igual à versão de `contratos`.

## Alternativas

- **Alinhar o web/ do back ao front.** Recusada na E1.506: seriam duas interfaces mantidas, contra a ADR 0034, item 1.
- **Retirar tudo de uma vez agora.** Recusada: G1, G2, G4, os orçamentos da ADR 0003, a regra "painel não calcula" e o lint BM × AC deixariam de rodar até o front ter cada um; é o afrouxamento que a E1.506 apontou.
- **Manter o web/ congelado para sempre.** Recusada: o `pronto`, a imagem da API e a homologação seguiriam pagando build e teste de uma interface que ninguém usa, e o congelamento sem fim viraria divergência silenciosa com o front.
- **Mover o `NucleoMock` para `packages/mock` só para o stub.** Recusada: o núcleo é do front (ADR 0021); o stub sai porque a API em `DSPD_MODO_MOCK` já é o servidor de teste que a ADR 0034 escolheu.
- **Declarar no L7 os controles da interface como afrouxamento, em vez de exigir o L5b.** Não escolhida: o front precisa deles de qualquer jeito (são portões da interface, não do back), e exigir o substituto verde custa menos que perder G1, G2, G4 e a ADR 0003 por um tempo. Fica como saída para o controle que o front não conseguir ter a tempo (L7, "Depende").

## Consequências

- **Melhora:** uma interface só; o `pronto` e a imagem do back deixam de depender do web/; o lint BM × AC passa a morar com o fonte dos pacotes; G3, A1 e a paridade D7/D15 passam a rodar em pipeline pela primeira vez (no front).
- **Piora:** até o L7, dois web/ coexistem e o do back envelhece; L4, L5 e L5b dependem de entregas do repositório do front e do DevOps; o PR para a `develop` do back deixa de ter e2e de navegador depois do L6.
- **A manter:** G1, G2, G3, G4 (ADR 0030), os orçamentos e o A1 (ADR 0003), ADR 0011 D7 e D15, ADR 0020, o repasse de `Host` e `X-Forwarded-For` (P-110-36 C4) e as regras invioláveis do `CLAUDE.md`. Nenhum lote tira um controle antes de o substituto estar verde, salvo o que o dono aceitar como afrouxamento (L6, e no L7 o que o front não tiver).
- **Riscos:**
  - (r1) Imagem do front sem a variante de homologação em mock, ou com proxy que não repassa `Host` e `X-Forwarded-For`. O L4 espera; não se troca o selo nem o cabeçalho por inferência.
  - (r2) Docker indisponível no job de e2e do front (risco já aberto na ADR 0034). Sem ele, o L5 não fecha e o L6 não começa.
  - (r3) Um spec depende de comportamento que só o stub tem (ex.: O17 responde 500 no stub; o stub não aplica a regra do L9-a). O L3b trata no servidor em modo mock ou o spec é revisto com o `qa-engineer`, nunca apagado.
  - (r4) A ADR 0034 ainda é proposta. Se ela for revertida (P-110-3, um repositório só), esta também é.
  - (r5) Correção "para manter o portão verde" virar porta de feature. O review do item 3 recusa.
  - (r6) Um `*-api` ou a paridade passar no front pulando testes (sem API, sem Docker). O oráculo 2 do L5 exige passados > 0 e nenhum pulado nesses projetos.
- **Segurança (R-SEGURANCA):** gatilho no L4 (imagem de registry externo no compose e proxy do apontamento): o L4 não começa sem o parecer do `security-engineer`, que cobre a imagem (ADR 0034) e o repasse de `Host` e `X-Forwarded-For` em `/api/` (P-110-36 C4). Testcontainers (L5) já está no parecer pedido pela ADR 0034.
- **Afrouxa regra:** não em L1 a L5 e L5b: cada controle muda de lugar e roda verde no destino antes de sair do back. Não no L7 (L7a, L7b e L7c), desde que o L5b esteja fechado; controle sem substituto verde nessa hora vai ao dono como afrouxamento antes do L7a. A emenda 1 não muda esta seção: o L7a tira do CI do back o "painel não calcula" e o `tamanho-bundle` porque o L5b já os tem verdes no front, e o L7b troca a varredura de consumidores do `hashesFixados.test.ts` pela paridade do front exigida no L2. **Sim no L6**, e vai ao dono antes dele (R-DECISAO). Pergunta ao dono: "Depois do L6, (a) todo PR para a `develop` do back deixa de rodar o e2e de navegador (`e2e-parte` e `e2e` do `ci.yml`, hoje check obrigatório do ruleset); (b) o PR para `homolog` ou `main` e a rodada noturna deixam de rodar o `perf` e o Lighthouse do `ci.yml`; (c) o portão de homologação (jobs `e2e` e `perf` de `homolog.yml`, `artefatos.test.ts:90-115`, `fluxo-homologacao.md`) deixa de rodar e2e de navegador e A1. No PR do back passam a valer os demais jobs do `ci.yml` (`rapida`, `testes`, `filtro`, `banco`, `openapi`, `imagem`, `build` (com o `gate` de `tools/`), `seguranca`) e o novo job de `docs:mermaid`; a garantia de interface passa a ser o portão do front contra a imagem etiquetada. Aceita?" Recomendação: aceitar, porque a API que o front testa é a imagem da mesma versão e os `*-api` e o A1 nunca rodaram no CI do back (fato do QA). Se o dono recusar, o back mantém um job que roda os `*-api` do front contra a imagem candidata, e o L6 é redesenhado.

## Por que o existente não basta

Esta ADR não cria hook, ferramenta, campo nem agente. O congelamento usa o review que já existe; os lotes movem ou retiram mecanismos. O que já existe para a mesma necessidade é a ADR 0034, que diz para onde a interface vai, mas não diz o que acontece com a cópia do back nem em que ordem os portões saem dela.

Evidência de execução: a tabela do Contexto foi conferida no review E1.511 (`git grep` por `web/`, `e2e/`, `docker/web` e pelos filtros `@metricas-dspd/web` e `@metricas-dspd/e2e` no head `3eb6c994`; `git grep -n "docker/web/nginx.conf" HEAD -- server` devolve `apontamento-config.test.ts:89,92`) e no QA E1.512 (`rg` sobre `.github`, `.gitlab-ci.yml` e `scripts/suite-unica.sh`, sem resultado para `*-api`, `perf:api` e `paridade`). O arquiteto não tem shell nesta volta; a evidência dos lotes está nos oráculos de cada um.

## Critério de reversão

A pipeline do front não consegue rodar os e2e `*-api` com Testcontainers (Docker indisponível ao job) até 2027-01-22. Nesse caso a retirada para no L4, o back mantém `e2e/` e o web/ congelado, e a ordem volta ao arquiteto e ao dono.

## Leituras

| Data                   | Medida                                                                                                                                                                                  | Veredito (manter, ajustar, reverter) |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| a cada PR na `develop` | diff em `web/`, `e2e/` ou `docker/web/` fora das três exceções do item 1                                                                                                                | pendente                             |
| fim do L3b             | cinco specs de `e2e/tests-api/` verdes contra a API em modo mock, sem o stub de pé; `api-stub-065` fora de `server` e `e2e`                                                             | pendente                             |
| fim do L4              | teste do proxy lê a configuração da imagem do front e falha sem `Host` ou `X-Forwarded-For`                                                                                             | pendente                             |
| fim do L5              | testes por projeto Playwright no front × no back (sha fixado, `MOCK_FORNECEDOR_GRAFIAS=1`); 3 rodadas verdes com `*-api` e `perf-api` passados > 0 e sem pulados; paridade D7/D15 verde | pendente                             |
| fim do L5b             | G1, G2, G4, "painel não calcula", F6 a F9, F11, F10, F1m e F10m verdes no front, cada um com mutante que o derruba                                                                      | pendente                             |
| fim do L6              | checks obrigatórios do ruleset sem `e2e`; `docs:mermaid` verde sem `e2e/node_modules`                                                                                                   | pendente                             |
| fim do L7b             | `git ls-files web e2e docker/web` vazio; `pronto` e `build:imagem` verdes; cada linha do Contexto com lote e prova                                                                      | pendente                             |
| 2027-01-22             | Docker disponível ao job de e2e do front e L5 fechado                                                                                                                                   | pendente                             |
