# 0038 - Congelamento e retirada do web/, do e2e/ e do docker/web do repositório do back

Estado: proposta. Data: 2026-11-22.
Propósito: congelar a interface que ficou no repositório do back e fixar a ordem em que ela sai, sem que nenhum controle que hoje roda no back (G1, G2, G4 e G3 da ADR 0030, orçamentos da ADR 0003, fronteiras BM × AC, "painel não calcula", hash da base mock, paridade D7/D15, cabeçalhos do proxy do apontamento) saia antes de o substituto estar verde, e levando ao dono o que for afrouxamento. Público: dono, tech-lead, node-backend, devops-engineer, qa-engineer, react-frontend, ux-designer, security-engineer. Revisão: 2027-01-22.

- Pedido: `docs/pedidos/112-prontos-e-recomendados.md`, etapa E1.507, cartão K-577; volta única do review E1.511 e do QA E1.512 na etapa E1.516. Parte da análise E1.506 (K-576, histórico de 2026-11-22 11:18): o web/ do back não se alinha ao front, fica congelado e sai depois.
- Base: ADR 0034, item 1 ("uma fonte, um publicador": a interface é o repositório `protheus/metricas-dspd-frontend`), item 8 (e2e `*-api` no front com Testcontainers) e item 9.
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

Cada lote só começa com o anterior na `develop`, salvo onde "Depende" diz outra coisa. L1, L2 e L3 podem correr em paralelo; L5b pode correr em paralelo com L3 a L5. Todo oráculo que lê o repositório do front cita o sha do front e o sha do back conferidos.

**L1 · fronteiras no back**

- Papel: node-backend.
- Faz: leva a parte de `verificar-fronteiras.mjs` que confere `packages/` (BM × AC em `metricas` e `mock`) e o `hash-base-mock.mjs` para `tools/` do back; o CI passa a chamá-los de lá. A parte "painel não calcula" (`web/src`) fica no `e2e/` até o L7.
- Depende: nada.
- Oráculo: numa cópia por `git archive` (mktemp -d), um import de `businessmap` dentro de `acelerato` faz o script novo sair com rc≠0; na worktree, rc=0.

**L2 · testes de pacote só nos pacotes**

- Papel: node-backend.
- Faz: `hashesFixados.test.ts` deixa de ler `web/` (tabela só com o pacote). `classificarApontamento.test.ts` perde a varredura de `web/src` (`:481-497`) e mantém a do `package.json` (`:473-478`).
- Depende: o front tem, verde na pipeline dele, a paridade do núcleo com os mesmos hashes contra a versão publicada e uma regra de fronteira que proíbe `@metricas-dspd/metricas/coletor` e `classificarApontamento`.
- Oráculo: o `qa-engineer` lê os dois testes no repositório do front e cita arquivo, linha e sha do front no parecer.

**L3 · paridade do stub**

- Papel: node-backend, qa-engineer.
- Faz: a API em `DSPD_MODO_MOCK` (`scripts/com-api-mock.sh`) passa a servir o que os cinco specs pedem ao `api-stub-065`; os specs trocam o stub pela API. O stub sai (e com ele o import de `web/` em `server/`).
- Depende: nada.
- Oráculo: os cinco specs verdes contra `com-api-mock.sh`, 1 worker; `rg -n "web/src" server` sem resultado.

**L4 · homologação com a imagem do front**

- Papel: devops-engineer (compose), node-backend (teste), security-engineer (parecer).
- Faz: o serviço `web` dos três compose troca o `build` de `docker/web` por `image:` do registry de contêiner do front, com a etiqueta numa variável. A homologação precisa da variante `VITE_FONTE=mock` (selo "Dados fictícios", pedido 060). No mesmo lote, `server/tests/apontamento-config.test.ts:89,92` deixa de ler `docker/web/nginx.conf`: passa a ler a configuração do proxy da imagem do front (fixada pela etiqueta) ou é trocado por uma conferência contra o ambiente que o `homolog:subir` sobe. O teste muda no L4, não no L7: do L4 em diante o `docker/web/nginx.conf` já não é implantado, e um teste que o lê confere um arquivo morto.
- Depende: o front publica a imagem, inclusive a variante de homologação, e o proxy dela repassa `Host $host` e `X-Forwarded-For $proxy_add_x_forwarded_for` em `location /api/`. O parecer do `security-engineer` pedido pela ADR 0034 cita esse ponto (P-110-36 C4); o L4 não começa sem ele.
- Oráculo: `pnpm run homolog:subir` e `homolog:smoke` com rc=0 e a imagem do front; `rg -n "docker/web" docker-compose*.yml server` sem resultado; numa cópia por `git archive`, tirar a linha `proxy_set_header Host` (ou `X-Forwarded-For`) da configuração que o teste novo lê deixa o teste vermelho; com o ambiente de homologação de pé, uma requisição a `/api/` pela porta 18080 chega à API com o `Host` original e com `X-Forwarded-For` (o log da API ou um `curl` contra rota que ecoe a validação de Host o mostra).

**L5 · e2e e paridade no front**

- Papel: qa-engineer (com o react-frontend no repositório do front).
- Faz: os grupos `chromium-api`, `chromium-api-grafias` e `perf-api` rodam na pipeline do front com Testcontainers (ADR 0034, item 8), e o grupo `@mock` (`chromium`, `perf`, `chromium-semente-alt`, `firefox`, `webkit`) também. A paridade D7/D15 (`web/paridade`, `test:paridade`) passa a ser do front, rodando na pipeline dele contra a API em `DSPD_MODO_MOCK` da imagem etiquetada. G3 (ADR 0030) e A1 (ADR 0003) ficam no portão do front.
- Depende: L3 (os specs já rodam contra a API, sem stub).
- Oráculo, com o sha do back fixado no parecer (o commit da `develop` em que o L5 é conferido) e o sha do front da rodada:
  1. contagem: para cada projeto `<p>` em `chromium`, `chromium-semente-alt`, `firefox`, `webkit`, `perf`, `chromium-api`, `chromium-api-grafias` e `perf-api`, `npx playwright test --list --project=<p>` no front dá número ≥ o do mesmo comando no back no sha fixado; o `chromium-api-grafias` é listado e rodado com `MOCK_FORNECEDOR_GRAFIAS=1` (`playwright.config.ts:78`), dos dois lados;
  2. execução: 3 rodadas seguidas verdes na pipeline do front em que o relatório mostra, para `chromium-api`, `chromium-api-grafias` e `perf-api`, testes passados > 0 e nenhum pulado por falta de API ou de Docker (G3 e A1 de fato rodaram, não só existem);
  3. paridade: `test:paridade` (ou o equivalente do front) verde nas mesmas 3 rodadas, com o arquivo e a linha citados no parecer.

**L5b · controles da interface no front**

- Papel: react-frontend no repositório do front; qa-engineer confere.
- Faz: o front tem, verdes na pipeline dele, os controles que hoje só o web/ do back roda: G1 (`sem-mock` no `pronto` do front), G2 (meta-teste de lint, `lint.meta.test.ts`), G4 (testes de unidade do front com o limiar de cobertura da ADR 0030), a regra "painel não calcula" sobre o `src` do front, o `size` e o `tamanho-bundle` (F6 a F9 e F11, ADR 0003) e o Lighthouse (F10, F1m, F10m) com os limiares e o caráter (bloqueia ou alerta) da ADR 0003.
- Depende: nada no back; corre em paralelo com L3 a L5.
- Oráculo: o parecer do `qa-engineer` cita, para cada controle, arquivo, linha e job da pipeline do front no sha conferido, e mostra que cada um falha quando deve: numa cópia por `git archive` do front, um import do mock no build de produção derruba o `sem-mock`, um cálculo de métrica num componente de painel derruba a regra "painel não calcula" e um chunk inflado acima do F6 derruba o `size`.

**L6 · portões de navegador do back**

- Papel: devops-engineer; a mudança do ruleset fica com quem administra o GitHub (tech-lead com o dono).
- Faz: tira do `ci.yml` os jobs `e2e-parte` e `e2e` (`:194-247`, todo PR, inclusive para a `develop`) e `perf` (`:248-283`, PR para `homolog` ou `main` e noturno), e do `homolog.yml` os jobs `e2e` e `perf`; tira o check obrigatório `e2e` do ruleset; ajusta `artefatos.test.ts:90-115` e `docs/engineering/fluxo-homologacao.md`. Antes de tirar o `e2e-parte`, o passo "Diagramas Mermaid renderizam" (`ci.yml:217-221`, `homolog.yml:152-154`) ganha um job próprio que instala o Chromium sem depender do pacote `@metricas-dspd/e2e`.
- Depende: L5, L5b e **decisão do dono** (seção "Afrouxa regra").
- Oráculo: `artefatos.test.ts` verde com a lista nova e sem `e2e` nem `perf` nela; o job novo de `docs:mermaid` verde num PR, e vermelho numa cópia com um diagrama quebrado; o PR do L6 cita a linha DECISÃO DO DONO que o autoriza.

**L7 · retirada**

- Papel: node-backend.
- Faz: tira `web` e `e2e` do `pnpm-workspace.yaml`; ajusta `package.json` (`dev`, `build`, `typecheck`, `format`, `test:e2e`, `test:trava` com `e2e/scripts/reuso-servidor.test.sh`), `eslint.config.js` (blocos `web/src/**`), `server/Dockerfile:13-14,39-40`, o `gate` do CI (a regra "painel não calcula" sai, o resto já está em `tools/` desde o L1) e o lockfile. Depois, num commit só de `git rm`: `web/`, `e2e/`, `docker/web/`.
- Depende: L1 a L6 e L5b (cada controle da tabela do Contexto tem substituto verde no front, citado no parecer do L5 ou do L5b). Controle que o front não tiver verde nessa hora não sai em silêncio: vai ao dono como afrouxamento antes do L7.
- Oráculo: `pnpm run pronto` e `build:imagem` com rc=0 (com a carga da máquina conferida); `git ls-files web e2e docker/web` vazio; o parecer do `qa-engineer` do L7 lista cada linha da tabela do Contexto com o lote que a resolveu e a prova (arquivo e linha no back ou no front, sha).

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
  - (r3) Um spec depende de comportamento que só o stub tem (ex.: O17 responde 500 no stub). O L3 trata no servidor em modo mock ou o spec é revisto com o `qa-engineer`, nunca apagado.
  - (r4) A ADR 0034 ainda é proposta. Se ela for revertida (P-110-3, um repositório só), esta também é.
  - (r5) Correção "para manter o portão verde" virar porta de feature. O review do item 3 recusa.
  - (r6) Um `*-api` ou a paridade passar no front pulando testes (sem API, sem Docker). O oráculo 2 do L5 exige passados > 0 e nenhum pulado nesses projetos.
- **Segurança (R-SEGURANCA):** gatilho no L4 (imagem de registry externo no compose e proxy do apontamento): o L4 não começa sem o parecer do `security-engineer`, que cobre a imagem (ADR 0034) e o repasse de `Host` e `X-Forwarded-For` em `/api/` (P-110-36 C4). Testcontainers (L5) já está no parecer pedido pela ADR 0034.
- **Afrouxa regra:** não em L1 a L5 e L5b: cada controle muda de lugar e roda verde no destino antes de sair do back. Não no L7, desde que o L5b esteja fechado; controle sem substituto verde nessa hora vai ao dono como afrouxamento antes do L7. **Sim no L6**, e vai ao dono antes dele (R-DECISAO). Pergunta ao dono: "Depois do L6, (a) todo PR para a `develop` do back deixa de rodar o e2e de navegador (`e2e-parte` e `e2e` do `ci.yml`, hoje check obrigatório do ruleset); (b) o PR para `homolog` ou `main` e a rodada noturna deixam de rodar o `perf` e o Lighthouse do `ci.yml`; (c) o portão de homologação (jobs `e2e` e `perf` de `homolog.yml`, `artefatos.test.ts:90-115`, `fluxo-homologacao.md`) deixa de rodar e2e de navegador e A1. No PR do back passam a valer os demais jobs do `ci.yml` (`rapida`, `testes`, `filtro`, `banco`, `openapi`, `imagem`, `build` (com o `gate` de `tools/`), `seguranca`) e o novo job de `docs:mermaid`; a garantia de interface passa a ser o portão do front contra a imagem etiquetada. Aceita?" Recomendação: aceitar, porque a API que o front testa é a imagem da mesma versão e os `*-api` e o A1 nunca rodaram no CI do back (fato do QA). Se o dono recusar, o back mantém um job que roda os `*-api` do front contra a imagem candidata, e o L6 é redesenhado.

## Por que o existente não basta

Esta ADR não cria hook, ferramenta, campo nem agente. O congelamento usa o review que já existe; os lotes movem ou retiram mecanismos. O que já existe para a mesma necessidade é a ADR 0034, que diz para onde a interface vai, mas não diz o que acontece com a cópia do back nem em que ordem os portões saem dela.

Evidência de execução: a tabela do Contexto foi conferida no review E1.511 (`git grep` por `web/`, `e2e/`, `docker/web` e pelos filtros `@metricas-dspd/web` e `@metricas-dspd/e2e` no head `3eb6c994`; `git grep -n "docker/web/nginx.conf" HEAD -- server` devolve `apontamento-config.test.ts:89,92`) e no QA E1.512 (`rg` sobre `.github`, `.gitlab-ci.yml` e `scripts/suite-unica.sh`, sem resultado para `*-api`, `perf:api` e `paridade`). O arquiteto não tem shell nesta volta; a evidência dos lotes está nos oráculos de cada um.

## Critério de reversão

A pipeline do front não consegue rodar os e2e `*-api` com Testcontainers (Docker indisponível ao job) até 2027-01-22. Nesse caso a retirada para no L4, o back mantém `e2e/` e o web/ congelado, e a ordem volta ao arquiteto e ao dono.

## Leituras

| Data                   | Medida                                                                                                                                                                                  | Veredito (manter, ajustar, reverter) |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| a cada PR na `develop` | diff em `web/`, `e2e/` ou `docker/web/` fora das três exceções do item 1                                                                                                                | pendente                             |
| fim do L4              | teste do proxy lê a configuração da imagem do front e falha sem `Host` ou `X-Forwarded-For`                                                                                             | pendente                             |
| fim do L5              | testes por projeto Playwright no front × no back (sha fixado, `MOCK_FORNECEDOR_GRAFIAS=1`); 3 rodadas verdes com `*-api` e `perf-api` passados > 0 e sem pulados; paridade D7/D15 verde | pendente                             |
| fim do L5b             | G1, G2, G4, "painel não calcula", F6 a F9, F11, F10, F1m e F10m verdes no front, cada um com mutante que o derruba                                                                      | pendente                             |
| 2027-01-22             | Docker disponível ao job de e2e do front e L5 fechado                                                                                                                                   | pendente                             |
