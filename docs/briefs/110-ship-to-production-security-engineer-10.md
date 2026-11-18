Agente destino: forge:security-engineer
Pedido: 110-ship-to-production
Tipo: review
Branch: develop   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: review   Cobre: E2.65
Revisar-sha: acb62951646cfebc2243c8429e1f6582bc9d1175

## Objetivo
Portão da raiz do repositório do front: security-engineer.

## Entregar
- "E2.65 (security-engineer): segurança da raiz do front (.npmrc, .gitleaksignore, Dockerfile com segredo montado, dependências) no mesmo intervalo." (E2.65)
- (E2.65, E2) (E1) nada aqui. (E2) Faça a revisão de segurança (inclusive o .gitleaksignore e se a história filtrada não traz segredo) da raiz nova do front e grave docs/security/110-front-raiz.md com o commit 0679f037 (outro repositório). O intervalo é 301e0d56 (outro repositório)..0679f037 (outro repositório) na pasta do repositório do front (git diff, só leitura): a raiz nova (package.json, pnpm-workspace.yaml, .npmrc do escopo no registro do projeto 893 sem token, eslint.config.js com as regras do monorepo, tsconfig.base.json, .prettierrc, .gitignore, .dockerignore, CLAUDE.md, docker/web/Dockerfile com o token montado como segredo de build) e a troca de workspace:* pelos pacotes publicados 0.1.0 na web; e a spec e2e/tests-api/sem-zero-ajuste-069-l9a.spec.ts, que deixou de importar o server trocando por uma função local (avaliar se isso duplica regra de cálculo, contra a regra do CLAUDE.md de biblioteca única, e se a spec deveria voltar ao back-end, já que depende de um stub de API que só existe lá). A divisão está em docs/architecture/110-divisao-repositorios.md e na ADR 0034 do repositório principal /home/rodrigoisensee/Metricas/MetricasDSPD. Medida do assistente em /home/rodrigoisensee/pedidos-assistente/fila397-ASSISTENTE-front-verde.txt (pronto da raiz, typecheck do e2e e web 1928/1928 verdes). O .githooks/pre-push ainda chama scripts do back-end e é do dono. Grave o parecer na própria pasta do front. Write, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 7e1964758589e95fe8652700d9c0559597fd97871a4a43aa118bd1592a20aeb3 (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
- aplicáveis a E2.65 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-18 11:18): P-110-10: juntar sem force (merge --allow-unrelated-histories da origin/X sobre a gitlab/X em main, homolog e develop); develop e homolog o assistente envia; main o dono envia → "A, temos que levar os fontes mais atualizados para la ja com tudo que esta na main, homolog e dev. Para continuar o trabalho." · atributos: confere=seguro; forge=0.47.4
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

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
- "E2.59"
- "E2.60"
- "E2.61"
- "E2.62"
- "E2.63"
- "E2.64"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/security/110-front-raiz.md`
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
