# 110 - Normalização do GitDev (E2.19)

Base lida: `origin/develop` = ab7c0dae (git grep, só leitura). `origin` agora é o GitDev
(`ssh://git@gitdev02.redeunifique.com.br:2244/protheus/metricas-dspd.git`); o GitHub é o remote `github`
(só leitura, P-110-9). Não escrevo pipeline (GR01: `.gitlab-ci.yml` é do DevOps da Unifique) nem edito o CLAUDE.md.
Docs históricos (`docs/reviews`, `docs/qa`, `docs/security`, `docs/retrospectivas`, `docs/kanban`, `docs/pedidos`) citam GitHub como registro do que
aconteceu: ficam como estão, sem inventário linha a linha.

Legenda do destino: REMOVER, ADAPTAR (time, texto ou código) e ESPERAR (depende do pipeline do DevOps da Unifique).

## 1. Inventário do que depende do GitHub

### 1.1 `.github/`
| Arquivo:linha | Dependência | Destino |
|---|---|---|
| `.github/workflows/ci.yml:5-8`, `:11` | gatilhos `pull_request`, `schedule` (cron 05:00 UTC), `workflow_dispatch`; contexto `github.*` | ESPERAR: o DevOps reescreve como `.gitlab-ci.yml`; este arquivo sai no lote final |
| `ci.yml:24,41,85,112,153,169,179,238,254,288` | `runs-on: ubuntu-latest` / `ubuntu-24.04` (runner do GitHub) | ESPERAR: runner e imagem são do DevOps |
| `ci.yml:21-285` | jobs `rapida`, `testes`, `filtro`, `banco`, `openapi`, `imagem`, `build`, `e2e-parte`, `e2e`, `perf`, `seguranca` (nomes viram os checks exigidos) | ESPERAR: o pipeline novo deve manter estes nomes de job (ou o mapa novo entra na seção 2) |
| `ci.yml:27-29,44-46,94,224,275` | ações de terceiros (`actions/checkout`, `pnpm/action-setup`, `actions/setup-node`, `dorny/paths-filter`, `actions/upload-artifact`) | ESPERAR: viram `image:`/`script:`, `rules:changes:` e `artifacts:` no GitLab |
| `ci.yml:68,299` | `$GITHUB_STEP_SUMMARY` | ESPERAR: sem equivalente direto; resumo vai para o log ou artefato |
| `ci.yml:111,157-158,251-252` | `github.base_ref == 'homolog' / 'main'` | ESPERAR: vira `$CI_MERGE_REQUEST_TARGET_BRANCH_NAME` |
| `.github/workflows/homolog.yml:8-12` | push em `homolog` + `schedule` 02:30 BRT + `workflow_dispatch` | ESPERAR: pipeline de branch e agendamento (Schedules do GitDev) |
| `homolog.yml:26-276` | jobs `escopo`, `portao-docs`, `qualidade`, `banco-homolog`, `e2e-homolog`, `perf-homolog`, `migracao-smoke`, `portao <sha>` | ESPERAR |
| `homolog.yml:36,42-43,48-49` | `github.sha`, `github.event.before`, `$GITHUB_OUTPUT` | ESPERAR (`CI_COMMIT_SHA`, `CI_COMMIT_BEFORE_SHA`, `dotenv` report) |
| `.github/workflows/homolog-aprovada.yml:11-38,50` | check de PR para a `main`; lê as execuções do `homolog.yml` por `gh api repos/.../actions/workflows/...` | REMOVER na forma atual; ESPERAR a regra nova (ver 2.3): o GitDev não tem a API de Actions |
| `.github/workflows/homolog-reavalia.yml:19-34` | `workflow_run`, `gh api` para reexecutar o check | REMOVER: o pipeline de MR do GitLab revalida sozinho; sem substituto |
| `.github/workflows/restauracao.yml` (`workflow_dispatch` e mensal, `docs/engineering/operacao-banco.md:87`) | teste de restauração mensal | ESPERAR: vira schedule do GitDev |
| `.github/actions/preparar/action.yml:6-7`, `.github/actions/playwright/action.yml` | composite actions (pnpm, node, browsers) | ESPERAR: viram template/`before_script` ou imagem pronta |
| `.github/dependabot.yml:1-30` | Dependabot npm semanal e actions mensal, `target-branch: develop` | REMOVER (sem Dependabot no GitDev). ESPERAR: pergunta ao DevOps se há Renovate ou varredura equivalente; até lá `pnpm audit` do job `seguranca` é a única rede |
| `.github/pull_request_template.md` | modelo de PR | ADAPTAR: move para `.gitlab/merge_request_templates/Default.md` (mesmo conteúdo, só o nome "PR" vira "MR") |
| CODEOWNERS | não existe em `origin/develop` | nada a migrar; se o dono quiser, `CODEOWNERS` na raiz com aprovação obrigatória na `main` |

### 1.2 Código e ferramentas
| Arquivo:linha | Dependência | Destino |
|---|---|---|
| `tools/homolog/src/main.ts:46-52,92,97` | `GITHUB_REPOSITORY`, `GITHUB_TOKEN`, `fetch https://api.github.com/repos/...`, `GITHUB_STEP_SUMMARY` | ADAPTAR (node-backend) depois do pipeline: subcomando `aprovacao`/`escopo` troca para a API do GitDev (`/api/v4/projects/:id/pipelines`) ou sai se a regra 2.3 não precisar dele |
| `tools/homolog/src/github.ts:56` (e `github.test.ts`) | cliente da API de Actions do GitHub (`contents/.github/workflows/homolog.yml?ref=main`, lista de execuções) | ADAPTAR junto com `main.ts` (cliente `gitdev.ts`) ou REMOVER |
| `tools/homolog/src/aprovacao.ts:1-2,38,68` e `aprovacao.test.ts:179,289` | constantes `.github/workflows/homolog.yml` e `ci.yml`; contrato "Consultas ao GitHub" | ADAPTAR: caminhos passam a `.gitlab-ci.yml`; a regra de decisão (candidato = ponta de `homolog`, portão verde) é reaproveitável |
| `tools/homolog/src/artefatos.test.ts:82-84,105,112-126,135-158,179,193-200` | testes que leem `.github/workflows/*.yml` e `.github/actions/*` e conferem `github.base_ref` e `gh api` | ADAPTAR: reescrever contra o `.gitlab-ci.yml` quando ele existir; antes disso a suíte quebra se `.github/` sair (por isso o lote de remoção vem depois do pipeline) |
| `package.json:47-50` (`homolog:subir/derrubar/smoke/migracao`) | usam `tools/homolog`, mas sem GitHub (subir ambiente local) | manter; só `aprovacao`/`escopo` mudam |
| `scripts/typecheck-alterados.sh:38` | comentário "`.github`" | ADAPTAR: texto |
| `.githooks/pre-push:4-5` | bloqueia `refs/heads/main` (sem GitHub no código) | manter; é local. Continua válido para o `origin` GitDev |
| `.githooks/pre-push.local` | gancho local | manter |
| `.claude/settings.json:37-38` | `ask` para `Bash(gh pr merge*)` e `Bash(gh api * -X PUT*)` | ADAPTAR: acrescentar `Bash(glab mr merge*)`, `Bash(glab api * -X PUT*)` e `Bash(curl * -X PUT*gitdev02*)` se o assistente usar API do GitDev; manter os `gh` (GitHub só leitura, mas a trava não custa). É arquivo do assistente, não edito |

### 1.3 Documentos
| Arquivo:linha | Dependência | Destino |
|---|---|---|
| `CLAUDE.md:30` (link do Forge no GitHub), `:52-54` (PR, squash, merge commit, `homolog-aprovada`) | o link do Forge é leitura e fica; "pull request" vira "merge request"; `homolog-aprovada` vira o check novo | ADAPTAR: texto proposto na seção 4 (não editei) |
| `README.md:29` | "GitHub Actions (`.github/workflows/ci.yml`)... obrigatórios na `main`" | ADAPTAR (docs): "GitLab CI (`.gitlab-ci.yml`)" quando o pipeline existir |
| `docs/engineering/fluxo-homologacao.md:40,51,60,66,68,81,117,120,130,133,138,157-158,166-171,188-193,202` | rulesets do GitHub (ruleset 25003880), API de Actions, `gh pr merge`, `homolog-aprovada`, checks por nome de job | ADAPTAR: reescrever §Proteção e §Checks para GitDev (seção 2); manter as regras de fluxo |
| `docs/engineering/guia-do-desenvolvedor.md:140,161` | `.github/workflows/ci.yml`, "repositório público", Dependabot, proteção da `main` | ADAPTAR (custo zero em repositório público deixa de valer: a franquia é a do GitDev, perguntar ao DevOps) |
| `docs/engineering/praticas.md:136,141` | `homolog-aprovada.yml`, `EXIGIR_NOTURNA`, `gh run list` | ADAPTAR |
| `docs/engineering/operacao-banco.md:87` | `.github/workflows/restauracao.yml` | ADAPTAR ao schedule novo |
| `docs/engineering/ci-metricas.md:3`, `melhoria-continua.md:11` | medições por `gh run list` | ADAPTAR: medir pela API de pipelines do GitDev; histórico fica |
| `docs/engineering/auditoria-agentes.md`, `jarvis-enxugamento.md:17` | registro histórico do `gh` | manter (histórico) |
| `docs/engineering/economia-de-tokens.md:3`, `praticas-agentes-pesquisa.md:3`, `melhoria-continua.md:3` | links do Forge no GitHub | manter (leitura) |
| `docs/security/041-homolog-aprovada.md`, `042-protecao-develop-r2.md` | pareceres sobre o check e a proteção no GitHub | manter (histórico); parecer novo para o desenho GitDev |

### 1.4 Fila de merge
Não há `merge_group` nem fila de merge em `origin/develop` (git grep sem ocorrência). A "fila" de hoje é o fluxo de PR + `homolog-aprovada` + re-run manual
(`fluxo-homologacao.md:166-171`). No GitDev o equivalente é a regra "pipeline verde para mesclar" (2.2); fila de merge/merge trains só se o plano do GitDev oferecer (perguntar ao DevOps).

## 2. Configurações do projeto no GitDev (dono ou assistente aplica)
Projeto: `protheus/metricas-dspd` (back-end). O front (`protheus/metricas-dspd-frontend`) repete 2.1 a 2.4 com `develop`, `homolog`, `main` próprios.

### 2.1 Branches
1. Branch padrão: `develop` (Settings > Repository > Default branch). Atenção: o Dependabot não existe aqui, então a restrição "config só vale na padrão" some.
2. Protegidas: `develop`, `homolog`, `main` (Settings > Repository > Protected branches):
   - `develop`: push `No one`; merge `Maintainers` (inclui o tech-lead, que mescla); force push desligado.
   - `homolog`: push `No one`; merge `Maintainers` (tech-lead); force push desligado.
   - `main`: push `No one`; merge `somente o dono` (Allowed to merge = o usuário dono, nenhum outro); force push desligado.
3. Tags `v*` protegidas (criação só pelo dono).
4. O token do assistente: papel `Developer`, sem `Maintainer`, para cumprir "só o dono mescla na `main`" e `R-CONFORMIDADE`. Se o tech-lead precisa mesclar em `develop` e `homolog`, depende de `Maintainer` para ele; alternativa: aprovação do dono via MR. Pergunta ao dono (fila 2.7).

### 2.2 Regras de MR (Settings > Merge requests)
1. Método de merge: `Merge commit` no projeto; squash por MR:
   - MR com destino `develop`: Squash commits = `Require` (a opção "squash obrigatório" por branch só existe no GitLab Premium; no Free, `Encourage` mais a disciplina do tech-lead, que marca o squash). Conferir a edição do GitDev.
   - MR de `develop` para `homolog` e de `homolog` para `main`: merge commit, squash desligado (para o merge não reescrever a história que a promoção precisa preservar, `fluxo-homologacao.md:89`).
2. "Pipelines must succeed" ligado.
3. "All threads must be resolved" ligado.
4. "Delete source branch" ligado por padrão para `feature/*`; desligado nas MR de promoção.
5. Fast-forward desligado; "Remove source branch" só para `feature/*`.
6. Aprovações: `develop` e `homolog` 0 (como hoje); `main` 1, do dono, e autor não aprova a própria (a aprovação por usuário específico em `main` via Approval rules é Premium; no Free, a trava é o "Allowed to merge" de 2.1).
7. Restrição "a `main` só aceita MR de `homolog`" (hoje `homolog-aprovada` na origem): o GitDev não tem regra nativa; ESPERAR o job do pipeline (seção 2.3).
8. Template de MR padrão: `.gitlab/merge_request_templates/Default.md` (do `pull_request_template.md`).

### 2.3 O que exige o pipeline do DevOps existir (ESPERAR)
1. Checks exigidos de MR (nomes de job de `ci.yml` hoje): `rapida`, `testes`, `build`, `e2e`, `filtro`, `banco`, `openapi`, `imagem`, `seguranca` (e `perf` em MR para `homolog` e `main`). O pipeline novo deve preservar os nomes ou o DevOps entrega o mapa.
2. Portão de `homolog` (push) e rodada noturna 02:30 BRT: pipeline de branch `homolog` + Schedule.
3. Substituto do `homolog-aprovada`: job que falha se o MR para a `main` não tiver origem `homolog` ou `hotfix/*` (`CI_MERGE_REQUEST_SOURCE_BRANCH_NAME`) e se o portão do sha candidato não estiver verde. O DevOps escreve; `tools/homolog/src/aprovacao.ts` entrega a regra.
4. Dependências: substituto do Dependabot (Renovate ou auditoria agendada), imagens e registry npm (P-110-2).
5. Runner com Docker/Testcontainers (P-110-7), PostgreSQL 17 de serviço, Playwright.
6. "Pipelines must succeed" só tem efeito quando existe `.gitlab-ci.yml`; até lá ligar a regra bloquearia todo MR, então ligar junto com o primeiro pipeline.

### 2.4 Rótulos (Labels, Settings > Labels)
Em `origin/develop` o único rótulo que o fluxo cobra no projeto é o da catraca; as demais marcas são do Forge e vivem no repositório dele.
| Rótulo | Uso | Quem aplica |
|---|---|---|
| `afrouxa-regra` | MR que muda arquivo protegido de `.github/` (futuro: `.gitlab-ci.yml`, `.gitlab/`, hooks, `docs/regras`); vale enquanto o arquivo não muda; só o dono aplica | dono |
| `release` | MR `homolog` -> `main` (entra no modo `rotulados` da catraca, corpo do MR) | tech-lead |
| `hotfix` | MR `hotfix/*` -> `main` | tech-lead |
| `docs` | MR só de documentação (portão `docs:check` em `homolog`) | autor |
| `dependencias` | substitui o rótulo automático do Dependabot | DevOps |
Confirmar com o dono se `release`, `hotfix`, `docs` e `dependencias` entram; `afrouxa-regra` é o único que o Forge exige pelo nome.

### 2.5 Outras
- Mirror: `origin` GitDev é a verdade; nenhum push-mirror para o GitHub (congelado, só leitura).
- Variáveis de CI (Settings > CI/CD > Variables): do dono (`R-CONFORMIDADE`); nunca `.env` no repositório. Lista vem do `.env.example` (plano 110 lote 1, `docs/devops/110-env-exemplo-proposto.md`).
- Environments `homologacao` e `producao` com aprovação do dono: depois do ADR do Kubernetes (E2.3).

### 2.6 Já feito vs a fazer
Não verifiquei o estado do GitDev (sem acesso de rede nem de API nesta tarefa): as configurações acima são todas "a aplicar/conferir".

### 2.7 Perguntas ao dono
1. O tech-lead (agente) pode ter `Maintainer` para mesclar em `develop` e `homolog`, ou o dono mescla todos os degraus?
2. A edição do GitDev (Free/Premium/Ultimate)? Decide squash obrigatório por branch, aprovações por usuário e merge trains.
3. Há Renovate ou varredura de dependências no GitDev, e qual a franquia de minutos de CI?
4. Os rótulos `release`, `hotfix`, `docs`, `dependencias` entram?

## 3. Ordem dos lotes no repositório
1. Lote A (configuração, sem código): dono ou assistente aplica 2.1, 2.2 (itens 1, 3, 4, 5, 6, 8) e 2.4. Sem "pipelines must succeed" ainda.
2. Lote B (docs, time): CLAUDE.md (texto da seção 4, aprovado pelo dono), `README.md`, `docs/engineering/*` listados em 1.3, MR template; pode sair antes do pipeline porque descreve o fluxo.
3. Lote C (DevOps da Unifique): `.gitlab-ci.yml`, runner, schedules, Renovate; mantém os nomes de job. O time só revisa (parecer devops).
4. Lote D (node-backend, depois do C): `tools/homolog` (`main.ts`, `github.ts` -> `gitdev.ts`, `aprovacao.ts`) e `artefatos.test.ts` lendo o `.gitlab-ci.yml`; `.claude/settings.json` com os `ask` do GitLab.
5. Lote E (depois de C e D verdes): ligar "Pipelines must succeed" e a regra do `main` como obrigatória (2.2 itens 2 e 7, 2.3); remover `.github/` inteiro (`workflows`, `actions`, `dependabot.yml`, `pull_request_template.md`) e `homolog-reavalia`, num MR com o rótulo `afrouxa-regra`.
6. Lote F: o front-end repete A a E; a ordem entre front e back segue o plano de divisão (E2.2).
Nada pula degrau: cada lote vai por `feature/*` -> `develop` -> `homolog` -> `main`.

## 4. Texto proposto para o CLAUDE.md (não editado)
- Linha 52: "`tech-lead` envia a branch e abre o merge request para a `develop` (squash); mesclado por ele depois de review e QA."
- Linha 53: "o `tech-lead` promove `develop` -> `homolog` por MR (merge commit); o push em `homolog` dispara o portão do pipeline do GitDev (suíte completa, migração a partir da main, smoke) e a rodada noturna agendada."
- Linha 54: "O usuário valida e faz o merge na `main` do MR de release `homolog` -> `main` (merge commit), liberado pelo check de release (candidato = ponta de `homolog`, portão verde)."
- Seção "A main é do usuário": "pull request" -> "merge request"; "protegidas no GitHub" -> "protegidas no GitDev".
- Linha 30: acrescentar "A origem do trabalho é o GitDev (`origin`); o GitHub (`github`) é só leitura."

## 5. Lacunas
`actionlint`, `shellcheck` e `docker` não eram necessários (nenhum arquivo executável escrito). O GitDev não foi consultado (sem credencial nem rede); as configurações da seção 2 não foram conferidas lá.
