# MetricasDSPD (front-end)

Painéis de métricas ágeis do DSPD (FL1 operacional, FL2 tático, FL3 estratégico e sustentação). Este repositório tem só o front: `web/` (React), `e2e/` (Playwright) e `docker/web/`. O back-end, a base analítica, os pedidos, as ADRs, o quadro e o QA ficam em `protheus/metricas-dspd`; a fonte da verdade (briefing, regras de métrica, contrato da API) está lá.

## Regras invioláveis que valem para a tela
- **Nenhuma métrica serve para avaliação individual.** Sem ranking individual como visão principal, meta por pessoa nem comparação entre times. Se aparecer como requisito, recusar e sinalizar.
- **BusinessMap e Acelerato nunca se misturam** em gráfico, histograma, percentil ou previsão. Story, frente e projeto nunca no mesmo histograma.
- Percentis 50/85/95 em janela de 12 semanas; abaixo de 20 itens a tela mostra "sem dado suficiente", nunca a estatística. Média de tempo de ciclo sem percentis é proibida.
- **O front não calcula.** Em produção (`VITE_FONTE=api`) mostra o DTO da API; `metricas` e `mock` só entram no modo mock (`web/src/data/mock/**`), por `import()` dinâmico. Cálculo novo vai ao back-end.
- A biblioteca (`@metricas-dspd/contratos`, `metricas`, `mock`) vem publicada no registry do GitDev, em versão exata e igual nos três (ADR 0034 do back-end). Sem cópia, submódulo nem caminho relativo.
- Credenciais só em `.env` e fora do bundle (só `VITE_*` públicas). O token do registry nunca entra no `.npmrc` versionado.
- Dúvida de regra de negócio não se resolve por inferência: vira pergunta ao usuário.

## Comandos
`pnpm run dev`, `build`, `typecheck`, `lint`, `format`, `test`, `e2e` e `pronto` (comando de pronto: `pnpm run pronto`).

## Fluxo
`feature/*` → `develop` → `homolog` → `main`. A `main` é do usuário: ninguém faz commit, merge ou push nela (o `.githooks/pre-push` bloqueia). Mudança de agentes, skills e processo vai ao repositório Forge, nunca aqui; não crie `.claude/agents/` nem `.claude/skills/`.
