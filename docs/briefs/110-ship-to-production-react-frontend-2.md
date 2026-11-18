Agente destino: forge:react-frontend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: develop   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: codigo   Cobre: E2.59

## Objetivo
Volta 1 da raiz do front: o pronto do front fica verde.

## Entregar
- "E2.59 (react-frontend): volta 1 da raiz do front: format:check (tirar e2e como no monorepo ou formatar), regras próprias do eslint do monorepo que o web/src/test/lint.meta.test.ts confere (22 falhas), e2e/tests-api sem importar server/, .githooks/pre-push sem os scripts do back-end, .dockerignore (K-424)." (E2.59)
- (E2.59, E2) (E1) nada aqui. (E2) Na pasta /home/rodrigoisensee/MetricasDSPD-wt/front, só com Edit/Write, faça o pnpm run pronto do front passar (medida do assistente em /home/rodrigoisensee/pedidos-assistente/fila395-ASSISTENTE-front-pronto.txt): (1) format:check: o monorepo nunca formatou e2e/ (o script da raiz de lá era prettier --check web packages tools ...); faça o mesmo no front (tirar e2e do format:check), sem reformatar 55 arquivos; (2) web/src/test/lint.meta.test.ts falha em 22 casos porque o eslint.config.js do front não traz as regras próprias do monorepo que esse teste confere (fronteiras BM x AC, core sem importar domínio, Math.min e max sem spread, sort e toSorted em métrica e afins): porte para o eslint.config.js do front, a partir do eslint.config.js do monorepo em /home/rodrigoisensee/Metricas/MetricasDSPD (só leitura), as regras que valem para web/** e e2e/**, sem afrouxar nenhuma e sem mexer no teste; (3) e2e/tests-api/sem-zero-ajuste-069-l9a.spec.ts não pode importar ../../server/...: troque pelo que o pacote publicado @metricas-dspd/metricas ou contratos 0.1.0 expõe ou pela constante equivalente, e diga qual; (4) .githooks/pre-push sem chamar scripts que não existem no front; (5) .dockerignore na raiz (copie o do monorepo, tirando o que é do back-end). Diga o comando de medida. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: package.json, eslint.config.js, e2e/, .githooks/, .dockerignore

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 7e1964758589e95fe8652700d9c0559597fd97871a4a43aa118bd1592a20aeb3 (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
- aplicáveis a E2.59 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-18 11:18): P-110-10: juntar sem force (merge --allow-unrelated-histories da origin/X sobre a gitlab/X em main, homolog e develop); develop e homolog o assistente envia; main o dono envia → "A, temos que levar os fontes mais atualizados para la ja com tudo que esta na main, homolog e dev. Para continuar o trabalho." · atributos: confere=seguro; forge=0.47.4
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"
- "E2.19"
- "E2.20"
- "E2.21"
- "E2.22"
- "E2.23"
- "E2.24"
- "E2.25"
- "E2.26"
- "E2.27"
- "E2.28"
- "E2.29"
- "E2.30"
- "E2.31"
- "E2.32"
- "E2.33"
- "E2.34"
- "E2.35"
- "E2.36"
- "E2.37"
- "E2.38"
- "E2.39"
- "E2.40"
- "E2.41"
- "E2.42"
- "E2.43"
- "E2.44"
- "E2.45"
- "E2.46"
- "E2.47"
- "E2.48"
- "E2.49"
- "E2.50"
- "E2.51"
- "E2.52"
- "E2.53"
- "E2.54"
- "E2.55"
- "E2.56"
- "E2.57"
- "E2.58"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e package.json`

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
