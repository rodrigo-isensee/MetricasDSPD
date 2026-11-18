Agente destino: forge:react-frontend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: develop   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: codigo   Cobre: E2.54

## Objetivo
Raiz nova do repositório do front-end.

## Entregar
- "E2.54 (react-frontend): passo 4 da divisão: raiz nova do repositório do front-end (package.json com web e e2e, eslint, tsconfig base, prettier, .npmrc do registro do GitDev sem token, CLAUDE.md mínimo, .githooks, docker/web com contexto na raiz) na worktree do front, sobre a história filtrada." (E2.54)
- (E2.54, E2) (E1) nada aqui. (E2) Na pasta /home/rodrigoisensee/MetricasDSPD-wt/front (história filtrada só com web/, e2e/, docker/web/ e .githooks/, sem remote), escreva a raiz nova pelo passo 4 de docs/architecture/110-divisao-repositorios.md e pela ADR 0034 (ambos no repositório principal /home/rodrigoisensee/Metricas/MetricasDSPD, só leitura; use também a raiz do monorepo de lá como modelo, sem copiar o que é só do back-end): package.json da raiz com o workspace web e e2e e os scripts (dev, build, typecheck, lint, format, test, e2e, pronto) só desses dois; pnpm-workspace.yaml; .npmrc apontando o escopo @metricas-dspd para o registro npm do GitDev https://gitdev02.redeunifique.com.br/api/v4/projects/893/packages/npm/ sem token; em web/package.json e e2e/package.json, troque workspace:* de @metricas-dspd/contratos, metricas e mock pela versão publicada exata 0.1.0 (contratos como dependência; metricas e mock só como devDependencies, como a ADR diz; nada do coletor); eslint.config.js com os blocos de web/** e e2e/** da ADR 0002; tsconfig.base.json; .prettierrc; .gitignore; CLAUDE.md mínimo do front (regras invioláveis que valem para a tela, link ao back-end); docker/web/Dockerfile com o contexto na raiz do front. Não gere lockfile (o assistente roda o install). Liste o que da e2e depende da API (projetos *-api) e como ficam (Testcontainers, decisão do dono P-110-7). Diga o comando de medida. Edit e Write, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: package.json, pnpm-workspace.yaml, .npmrc, web/package.json, e2e/package.json, eslint.config.js, tsconfig.base.json, .prettierrc, .gitignore, CLAUDE.md, docker/web/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 45f75c15169414a58a2ab12d16c476aba1a173a3355a9d96640ceab3bb1d5b74 (16 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
- aplicáveis a E2.54 (copiadas literalmente):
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
- "E2.55"
- "E2.56"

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
