# 0034 - Biblioteca compartilhada publicada no registry npm do GitDev

Estado: proposta. Data: 2026-11-18.
Propósito: fixar como `@metricas-dspd/contratos`, `@metricas-dspd/metricas` e `@metricas-dspd/mock` chegam ao repositório do front-end depois da divisão, sem criar um segundo calculador. Público: dono, tech-lead, node-backend, react-frontend, qa-engineer, security-engineer, devops-engineer e o DevOps da Unifique (pela ficha). Revisão: 2026-12-18.

- Pedido: `docs/pedidos/110-ship-to-production.md`, etapa E2.4. Decisões do dono: P-110-2 = A (2026-11-18 10:08: os três pacotes vão ao front publicados no registry npm do GitDev a partir do back-end, na mesma versão) e P-110-7 = A (2026-11-18 10:13: o pipeline do front usa a imagem da API do registry do GitDev; os e2e que conferem a API rodam com Testcontainers). Também 09:56 (dois projetos no GitDev) e P-110-9 = A (GitDev é o único lugar de trabalho).
- Base: `docs/architecture/110-divisao-repositorios.md` (E2.2), seções 2, 3, 4 e 6; ADR 0033 (runtime em Kubernetes, proposta).
- Reabre: ADR 0011 D2 ("TypeScript-fonte, sem build próprio"). Toca, sem editar: ADR 0002 (exports e fronteiras do pacote), ADR 0007 ("servidor e web importam os mesmos objetos"), ADR 0030 (G1 e G3), ADR 0003 (A1). As marcas nessas ADRs entram só quando esta passar a vigente.

## Contexto

- Hoje os três pacotes são `private: true`, versão `0.1.0`, e exportam `.ts` (`packages/metricas/package.json:7-14`, `packages/contratos/package.json:7-10`, `packages/mock/package.json:7-9`). Os consumidores os resolvem por `workspace:*` (`web/package.json:23-25`, `server/package.json:34-36`) e compilam o fonte com o `tsconfig.base.json` da raiz (`moduleResolution: bundler`, `allowImportingTsExtensions`, `noEmit`; imports relativos sem extensão, ex.: `packages/metricas/src/index.ts:1-5`).
- O dono decidiu dividir o monorepo em `protheus/metricas-dspd` (back-end, dono dos pacotes) e `protheus/metricas-dspd-frontend` (front-end). Fora do workspace, `workspace:*` não resolve e o `tsconfig.base.json` não existe no consumidor.
- A ADR 0011 previu esta revisão: "Pacote compilado (dist + d.ts) ... revisitar se surgir consumidor fora do monorepo". O consumidor fora do monorepo passa a existir.
- Pela ADR 0030, a web de uso diário (`VITE_FONTE=api`) não calcula: mostra o DTO da API. No front, `contratos` é de produção; `metricas` e `mock` só entram no modo mock (Vitest, E2E `@mock`, paridade do núcleo do Worker) por `import()` em `web/src/data/mock/**`. O único cálculo de produção continua no back-end.
- Os e2e `chromium-api`, `chromium-api-grafias` e `perf-api` (G3 da ADR 0030, A1 da ADR 0003) sobem hoje a API com `DSPD_MODO_MOCK` e um PostgreSQL semeado por `scripts/com-api-mock.sh`, no mesmo repositório. No front, a API não existe como código.

## Decisão

1. **Uma fonte, um publicador.** Os três pacotes vivem só em `packages/` do back-end. O front nunca tem cópia, submódulo ou fonte deles; consome apenas o artefato publicado. Dentro do back-end, `server` continua por `workspace:*` (fonte), então a paridade D15 e "SQL não calcula" (ADR 0004) não mudam.
2. **Substitui a ADR 0011 D2.** Os pacotes passam a ter build próprio e publicam JavaScript ESM e declarações `.d.ts`. Continuam valendo da ADR 0011: D1 (única implementação de cálculo), D3 (funções puras e determinísticas, lint no pacote), D4 (calendário como parâmetro), D5 (`REGRAS_METRICA`), D6 (Monte Carlo reservado) e D7 (paridade mock × API).
3. **Forma do pacote publicado.**
   - `package.json` sem `private`, com `version`, `files: ["dist"]` (mais `openapi.json` em `contratos`), `publishConfig.registry` do projeto do back-end no GitDev e `sideEffects: false`.
   - `exports` com as mesmas subentradas de hoje (`contratos`: `.`, `./validacao`, `./openapi.json`; `metricas`: `.`, `./core`, `./regras`, `./businessmap`, `./acelerato`, `./pesquisa`; `mock`: `.`), cada uma com as condições `types` (primeiro) e `import` apontando para `dist/`. Nenhuma subentrada nova nem removida nesta mudança; a tabela de fronteiras da ADR 0002 continua a mesma.
   - **Requisito do artefato, não da ferramenta:** o `dist` carrega em Node ESM puro, sem transpilador nem resolução `bundler` (o Vitest do front executa a dependência em Node). Oráculo: `node -e "import('@metricas-dspd/metricas').then(m => console.log(Object.keys(m).length))"` num diretório fora do workspace, com o pacote instalado do registry, sai com código 0; e `tsc --noEmit` de um consumidor com `moduleResolution: nodenext` sobre um arquivo que importa cada subentrada passa.
   - A ferramenta de build (`tsc` com `rewriteRelativeImportExtensions` e extensões nos imports, ou um empacotador) é escolha do `node-backend`, decidida **junto** com a decisão de compilar o servidor ou manter `tsx` (plano 110, dimensão 2; ADR 0033, decisões do dono em aberto): um mecanismo de build só. Empacotador novo é dependência nova e passa pelo `security-engineer` antes (R-SEGURANCA).
   - `dist/` não é versionado no git; é gerado no job de publicação.
4. **Versão única.** Os três pacotes têm sempre a mesma `version` (semver). Uma publicação publica os três, nessa versão; `pnpm publish -r` troca `workspace:*` pela versão exata, então `mock@X` depende de `metricas@X` e `contratos@X`. Um teste do `pronto` do back-end confere que as três versões são iguais (oráculo: o teste falha com versões diferentes). Mudança só de `metricas` também sobe a versão dos três. Versão publicada é imutável: corrigir é publicar a seguinte.
5. **Quem publica e quando.**
   - Publica só o pipeline do back-end no GitDev, com token de publicação do cofre; nenhuma estação publica depois da prova inicial (item 9).
   - Versão estável `X.Y.Z`: publicada a partir de `homolog`, pela publicação de homologação do DevOps, quando a versão dos pacotes mudou (P-110-34, revisão de 2026-11-19). Não há rc obrigatório antes da estável.
   - Pré-release `X.Y.Z-rc.N`: opcional, a partir de `homolog`, quando o time quiser uma candidata antes da estável; não é passo exigido.
   - A imagem da API publicada no registry de contêiner do GitDev recebe a mesma etiqueta da versão dos pacotes daquele commit (`X.Y.Z` ou `X.Y.Z-rc.N`), além das etiquetas que o DevOps usar. É o que liga "versão do contrato" a "API que a implementa".
   - Ordem: back-end antes do front. O front só sobe a versão fixada depois que a API daquela versão estiver no ambiente (seção 3 do documento de divisão; regras de compatibilidade da ADR 0007 inalteradas: `/api/v1`, campo novo opcional, incompatível vai a `/api/v2` em paralelo).
   - **Mecanismo (P-110-34, 2026-11-19 06:20, opção B; substitui o da E2.214, registrado em "Revisões"):**
     - A `version` dos três pacotes no git é a que será publicada pela `homolog`: estável `X.Y.Z` quando o time decide liberar, `X.Y.Z-rc.N` só se quiser uma candidata antes. O PR `homolog` → `main` não precisa tirar sufixo.
     - Publica o job de publicação de homologação do DevOps; não há job de publicação na `main` nem trava que recuse versão sem `-rc` na `homolog`.
     - A imutabilidade (item 4) continua: versão já publicada não se republica.
   - A `0.1.0` estável, publicada da `homolog` em `b54584d1` em 2026-11-18, deixa de ser exceção: segue a mesma regra.
6. **Consumo no front.**
   - `@metricas-dspd/contratos` em `dependencies`; `@metricas-dspd/metricas` e `@metricas-dspd/mock` em `devDependencies` (o build com `VITE_FONTE=api` não os inclui; a G1 da ADR 0030 continua provando, agora também por declaração de dependência).
   - Versão **exata** (sem `^` nem `~`), a mesma nos três; o lock com `integrity` vai ao git. Um teste do `pronto` do front confere que as três versões declaradas são iguais.
   - A verificação de "só versão estável na `main` do front" foi dispensada pelo dono (P-110-34); não é passo obrigatório do pipeline do front. Pré-release fixada no front continua possível em qualquer branch.
   - `.npmrc` do front aponta o escopo `@metricas-dspd` ao endpoint de projeto do back-end, com o token só por variável (`${...}`), nunca valor no arquivo.
7. **Contrato da API dentro do pacote.** Os schemas zod de `contratos` seguem como a fonte do contrato (ADR 0007). O `docs/api/openapi.json` (gerado das rotas, conferido por `openapi:verificar`) é copiado no build de publicação para `@metricas-dspd/contratos/openapi.json`. O front, o QA e o DevOps leem o contrato da versão que fixaram. O caminho no servidor (`server/src/entradas/openapi.ts`) não muda.
8. **E2E da API no front com Testcontainers (P-110-7 = A).**
   - Os grupos `chromium-api`, `chromium-api-grafias` e `perf-api` passam ao front. O setup global do Playwright sobe, com a biblioteca `testcontainers` (Node), um PostgreSQL 17 e a **imagem da API do registry do GitDev na etiqueta igual à versão de `contratos` fixada no front**, em modo mock (`DSPD_MODO_MOCK`), semeado pelo comando de seed da própria imagem; derruba os dois ao fim.
   - A etiqueta da imagem é lida do `package.json` do front, nunca digitada à parte: versão do contrato e API testada não divergem.
   - Os mesmos testes rodam na estação (Docker do WSL) e no pipeline. Substituem, no front, o `scripts/com-api-mock.sh`, que fica no back-end.
   - A G3 (ADR 0030) e o A1 (ADR 0003) continuam no portão do front; não saem.
   - `testcontainers` é dependência nova do `e2e`: passa pelo `security-engineer` antes de entrar.
9. **Prova antes da divisão** (passo 2 do documento de divisão). Ainda no monorepo, o `node-backend` torna os três pacotes publicáveis e publica uma `0.x` de prova; a `web/` do monorepo troca `workspace:*` pela versão publicada e roda `pnpm run pronto` e o E2E inteiro. Oráculo: mesmo número de testes por projeto Playwright e mesmo hash de `hash-base-mock` do commit anterior. Sem essa prova, a divisão não começa. Se o pipeline ainda não existir, essa única publicação usa um token de publicação de escopo mínimo entregue por variável, revogado logo depois; o `security-engineer` aprova antes.

### Como a regra "todo cálculo passa pela biblioteca única" se preserva

- **Uma implementação:** o código de cálculo existe só em `packages/metricas` do back-end. O front não tem fonte de cálculo, só o artefato de uma versão.
- **Um calculador em produção:** a API. O front de produção não calcula (ADR 0030) e não tem `metricas` em `dependencies`; a regra "painel não calcula" de `verificar-fronteiras` vai com o front e passa a ser também de dependência.
- **Mesma versão nos dois lados:** a versão única dos três pacotes, a fixação exata no front e a etiqueta da imagem da API igual à versão fixada fazem do modo mock do front, da paridade do núcleo do Worker e dos e2e da API a mesma biblioteca, por construção. Desencontro aparece como falha dos e2e `*-api` ou como `safeParse` em erro no cartão (ADR 0007), não em produção.
- **BusinessMap × Acelerato:** as subentradas `./businessmap` e `./acelerato` continuam separadas e o lint de fronteiras BM × AC de `metricas` e `mock` fica no back-end, onde está o fonte.

## Alternativas

- **B de P-110-2: dependência git por tag.** Recusada pelo dono. O pnpm baixaria o repositório do back-end inteiro a cada instalação, com fonte `.ts` em `node_modules` e dependência entre pacotes por git.
- **Manter TS-fonte e publicar `.ts`.** Evita o build. Mas o Vitest do front executaria TypeScript de `node_modules` em Node, e o `tsc` do front checaria o fonte com outro `tsconfig`. Funciona hoje só porque o `tsconfig.base.json` é o mesmo. Descartada pelo mesmo fato que reabre a ADR 0011.
- **Versões independentes por pacote.** Daria mais granularidade. Mas permite `mock@X` com `metricas@Y` no front e quebra a garantia de mesma biblioteca. Descartada pela decisão do dono (mesma versão).
- **E2E da API no front com `services` do pipeline em vez de Testcontainers.** Não roda igual na estação e amarra o teste à sintaxe do pipeline do DevOps. O dono escolheu Testcontainers.
- **Tirar G3 e A1 do portão do front.** Afrouxaria controle (ADR 0030 G3, ADR 0003 A1). Recusada pelo dono em P-110-7.

## Consequências

- **Melhora:** o front consome um artefato imutável e verificável. A versão do contrato fica explícita nos dois repositórios, e o OpenAPI vai junto com a versão. A paridade e os e2e da API passam a ligar versão de biblioteca e imagem testada.
- **Piora:**
  - Mudança de contrato passa a ter dois tempos (publicar no back-end, subir no front): dois MRs onde hoje há um PR.
  - Os três pacotes ganham build, `dist` e job de publicação.
  - Os e2e `*-api` do front dependem do Docker (estação e pipeline) e do registry de contêiner.
  - O tempo do E2E sobe com a partida dos contêineres; orçamento a medir na primeira leitura.
- **A manter:** ADR 0011 D1 e D3 a D7; fronteiras da ADR 0002; compatibilidade da ADR 0007; G1 e G3 da ADR 0030; A1 da ADR 0003; regras invioláveis do `CLAUDE.md`.
- **Riscos:**
  - Escopo `@metricas-dspd` recusado pelo endpoint escolhido. O endpoint de instância do GitLab exige escopo do grupo raiz; os de projeto e de grupo, não. Se só o de instância servir, vale P-110-8 (renomear para `@protheus/...`), pergunta ainda aberta ao dono.
  - O registry aceitar republicar a mesma versão. Isso quebra a imutabilidade e precisa ser recusado na configuração; confirmar com o DevOps.
  - Imagem da API sem a etiqueta da versão: o e2e `*-api` do front fica vermelho por falta de imagem, e não passa em silêncio.
  - Docker no pipeline do front (socket ou serviço Docker) ainda não confirmado.
  - Na estação, os contêineres do e2e somam memória ao teto de 8 GB do Forge.
- **Segurança (R-SEGURANCA), parecer do `security-engineer` antes da implementação:**
  - origem nova de dependência (registry do GitDev);
  - token de leitura (estação e CI do front) e de publicação (só CI do back-end);
  - `.npmrc` só com variável;
  - dependências novas (`testcontainers`; empacotador, se houver);
  - Docker no pipeline do front;
  - o pacote publicado não leva teste, fixture com dado de pessoa nem `.env`. `files: ["dist"]` limita o que sai; oráculo: `npm pack --dry-run` lista só `dist/`, `package.json` e, em `contratos`, `openapi.json`.
- **Afrouxa regra:** sim, na revisão de 2026-11-19: sai o controle proposto "só versão estável na `main` do front" e a trava de `-rc` no `publish-homolog` (nenhum dos dois chegou a existir). Decidido pelo dono em P-110-34 (`R-DECISAO`). Nenhum texto de `docs/regras/` nem item de `tests/config.json` sai. G1, G3, A1, lint de fronteiras, paridade e `openapi:verificar` mudam de lugar e continuam rodando.
- **Fica para o DevOps da Unifique** (pela ficha, pedido do dono):
  - registry npm no projeto `protheus/metricas-dspd`, com o endpoint de projeto e o escopo confirmados;
  - recusa de versão duplicada;
  - token de publicação no cofre, entregue só ao job de publicação do back-end;
  - token de leitura para o pipeline do front e as estações do time;
  - registry de contêiner com a imagem da API e a etiqueta por versão;
  - Docker disponível ao job de e2e do front, para o Testcontainers;
  - permissão de leitura do projeto do front sobre os pacotes e a imagem do projeto do back-end.

## Por que o existente não basta

Mecanismos novos: build e publicação dos pacotes, teste de versão única e Testcontainers no e2e do front. (A verificação de pré-release na `main` do front saiu na revisão de 2026-11-19, P-110-34.)
- `workspace:*` é o que hoje garante a biblioteca única, e só resolve dentro de um repositório (`web/package.json:23-25`). Com dois projetos, decisão do dono de 09:56, o front não enxerga `packages/`.
- Exports em `.ts` (`packages/metricas/package.json:7-14`) dependem do `tsconfig.base.json` da raiz (`moduleResolution: bundler`, `allowImportingTsExtensions`) e de imports sem extensão, que não carregam em Node ESM fora de um empacotador.
- `scripts/com-api-mock.sh` sobe a API a partir do fonte do servidor, que não existe no repositório do front. Não há `testcontainers` no `pnpm-lock.yaml` (busca sem ocorrência).
- Evidência de execução: **não produzida** nesta sessão (sem shell). O item 9 (prova no monorepo, com contagem de testes e hash iguais) é a evidência exigida antes da divisão; sem ela, esta ADR não passa a vigente.

## Critério de reversão

A prova do item 9 não fechar: o `pnpm run pronto` ou o E2E da `web/` do monorepo, consumindo a versão publicada no registry do GitDev, dá contagem de testes ou hash de `hash-base-mock` diferente do commit anterior, ou o registry recusa a publicação ou a instalação do escopo. Nesse caso volta ao dono P-110-3 (um repositório com dois pipelines, sem dividir).

## Leituras

| Data | Medida | Veredito (manter, ajustar, reverter) |
|---|---|---|
| 2026-12-18 | resultado da prova do item 9 (contagem de testes por projeto Playwright e hash antes × depois; publicação e instalação aceitas pelo registry) e duração do E2E `*-api` com Testcontainers | pendente |
| a cada publicação | versão publicada por job que não é o de publicação de homologação do back-end, ou versão já existente republicada (item 4) | pendente |

## Revisões

### 2026-11-19 · P-110-34 (decisão do dono)

- Decisão: `DECISÃO DO DONO (2026-11-19 06:20): P-110-34`, opção B, contra a recomendação A do Jarvis, em `docs/pedidos/110-ship-to-production.md` (`## Decisões`): a versão estável dos pacotes compartilhados continua saindo da publicação de homologação do DevOps; a ADR se ajusta à prática; o controle de a `main` do front usar só versão estável fica dispensado.
- Mudou: item 5 (estável publicada da `homolog`; rc opcional; sem job na `main` nem trava no `publish-homolog`; a `0.1.0` deixa de ser exceção), item 6 (verificação de "só estável na `main` do front" retirada), "Afrouxa regra", "Por que o existente não basta" e a segunda linha de Leituras.
- Texto anterior, mantido como histórico (mecanismo da decisão técnica E2.214, 2026-11-19 00:02, opção B):
  - Item 5: "Versão estável `X.Y.Z`: publicada a partir de `main`, depois do merge do dono no PR de release" e "Pré-release `X.Y.Z-rc.N`: publicada a partir de `homolog`".
  - Em `develop` e `homolog`, a `version` levava sempre `-rc.N`; o commit de release tirava o sufixo; a `main` só recebia estável.
  - O job `publish-homolog` deveria recusar versão sem `-rc`; um job na `main` publicaria a estável depois do merge do dono (os dois pendentes no DevOps, nunca criados).
  - A `0.1.0` estável da `homolog` (`b54584d1`) era exceção registrada.
  - Item 6: "Na `main` do front, só versão estável; pré-release só em `develop` e `homolog`. Oráculo: verificação no pipeline do front falha se a `main` tiver `-rc` nos três pacotes."
  - Leitura: "versão sem `-rc` publicada fora da `main`".
- Consequência: some o passo de release que tirava o sufixo e o job que faltava no DevOps; perde-se a garantia por pipeline de que o que vai à produção do front passou por uma candidata. A ligação versão do contrato × imagem da API (item 5) e a imutabilidade (item 4) não mudam.
- Reabre se: uma versão estável publicada da `homolog` chegar à produção do front e precisar ser substituída por defeito que uma candidata `-rc` em homologação teria mostrado.
