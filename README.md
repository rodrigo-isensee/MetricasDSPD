# MetricasDSPD

Sistema de métricas ágeis do DSPD: painéis de fluxo (Operacional, Tático, Estratégico), Espera invisível e Sustentação, a partir do BusinessMap e do Acelerato (nunca misturados). Nenhuma métrica serve para avaliar pessoas ou comparar equipes.

> **Painel só com dado real (pedido 060).** O painel lê a API por padrão (`VITE_FONTE=api`) e o cartão sem fonte real mostra "Sem dado real" e o motivo, sem número. Os dados fictícios (mock determinístico) só existem por escolha explícita: `VITE_FONTE=mock` (desenvolvimento de interface, testes, E2E) e a homologação, sempre com o selo "Dados fictícios".

## Pré-requisitos

Node 24 ou superior (`nvm install 24 && nvm use 24`).

## Computador novo (checklist)

Na ordem; os itens com `sudo` são do dono da máquina (K-137).

- [ ] Node 24 (`nvm install 24 && nvm use 24`) e `corepack enable` (pnpm fixado no `packageManager`).
- [ ] Docker no WSL2 (Docker Desktop com a integração da distro, ou Docker Engine pelo apt), conforme `docs/architecture/server.md` (seção "Instalar Docker no WSL2").
- [ ] Usuário no grupo `docker` (`sudo usermod -aG docker $USER`, dono) e sessão nova (feche o terminal ou `wsl --shutdown`) **antes de abrir o Claude Code**: a sessão aberta antes não herda o grupo. Confira com `docker run --rm hello-world`, sem `sudo`.
- [ ] `cp .env.example .env` e as senhas preenchidas pelo dono (o `scripts/db.sh` carrega o `.env` da raiz). Para a homologação local (`pnpm run homolog:subir`), o mesmo com `.env.homolog.example` → `.env.homolog`. Credenciais só nesses arquivos, que não vão para o git; agentes não os leem.
- [ ] `pnpm install` na raiz.
- [ ] Navegador e bibliotecas de sistema do Playwright, para a E2E: `cd e2e && pnpm exec playwright install chromium` e, pelo dono, `sudo pnpm exec playwright install-deps chromium` (sem as bibliotecas o Chromium não abre: falta `libnspr4`, `docs/qa/bugs/ENV-025-001-chromium-sem-libnspr4.md`). Sem `sudo`, o contorno é `pnpm run chromium:local` em `e2e/` (seção Verificar).
- [ ] `git config core.hooksPath .githooks` (ativa o `pre-push`, que bloqueia envio para a `main` e roda lint e typecheck).
- [ ] `pnpm run db:up && pnpm run db:migrate` (banco local, seção abaixo).
- [ ] `pnpm run pronto` verde na raiz.

## Rodar

```bash
pnpm install        # na raiz do monorepo (instala todos os workspaces)
pnpm run dev        # na raiz: sobe o painel em http://localhost:5173
```

Também funciona a partir de `web/`: `cd web && pnpm install && pnpm run dev`.

## Banco local (Docker)

O banco é PostgreSQL 17 no Docker Compose (custo zero). `cp .env.example .env`, depois `pnpm run db:up && pnpm run db:migrate` (não há `db:seed` na raiz: o mock só é semeado em homologação, na CI e nos testes, com `PG_SEED_URL` explícita, e o seed recusa esquema com coleta real, plano 060); `pnpm run test:pg` roda os testes de banco num Postgres descartável, subido e derrubado a cada execução (precisa de Docker; com `PG_TESTE_URL` no ambiente, usa essa URL e não sobe nada; se o processo for morto com `kill -9`, limpe com `docker compose -p metricasdspd-teste-<id> down -v`). Instalação do Docker no WSL2 e detalhes: `docs/architecture/server.md`.

## Coleta diária no servidor interno

A coleta agendada (BusinessMap 06:00, Acelerato 06:30, releitura de domingo) roda em container chamado por timers systemd da VM. Instalação, segredos, reexecução e rollback: `docs/devops/runbook-coleta-diaria.md`.

## Verificar

- `pnpm run pronto` (raiz): lint, formatação, tipos (inclusive do `e2e`), testes, build e tamanho do bundle. `pnpm test` roda só os testes unitários e de propriedade; a E2E não entra.
- E2E: `cd e2e && pnpm run chromium:local` (uma vez, baixa o Chromium local) e depois `pnpm run test:e2e` (ou `pnpm run test:e2e` na raiz); `pnpm run gate` para o gate completo. Porta 4173 ou 4174 ocupada faz a E2E parar no início; um preview já de pé só é reaproveitado com `E2E_REUSAR=1` (K-120). As evidências dos specs `*-evidencias` e do `a11y` vão para `e2e/evidencias-local/` (ignorada pelo git); só `pnpm run test:evidencias-qa` (QA, explícito) grava na pasta versionada de evidências do QA.

## CI

Pipeline do GitDev, mantido pelo DevOps da Unifique em `devops/pipelines` (o `.gitlab-ci.yml` deste repositório só o inclui; mudança de pipeline é pedido ao DevOps). Os testes ainda não rodam no pipeline (decisão do dono): antes de cada merge roda-se `pnpm run pronto` localmente e a saída verde vai anexada ao merge request. O `.github/` é do GitHub congelado (só leitura) e não roda mais. Detalhes em [`docs/engineering/guia-do-desenvolvedor.md`](docs/engineering/guia-do-desenvolvedor.md). O hook `pre-push` roda lint e typecheck.

## Estrutura

- `web/`: aplicação React (painéis, componentes, camada de dados). Guia: `web/README-dev.md`.
- `packages/contratos`: tipos e schemas dos resultados. `packages/metricas`: biblioteca de cálculo. `packages/mock`: gerador de dados fictícios.
- `e2e/`: testes ponta a ponta (Playwright), acessibilidade e desempenho.
- `docs/`: documentação.

## Documentação

- Briefing (fonte da verdade): `docs/briefing-execucao-metricas.md`; proposta: `docs/proposta-metricas-ageis.md`
- UX: `docs/ux/` · Arquitetura: `docs/architecture/` · Práticas: `docs/engineering/praticas.md` · QA: `docs/qa/`
