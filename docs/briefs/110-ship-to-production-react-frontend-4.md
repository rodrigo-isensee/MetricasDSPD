Agente destino: forge:react-frontend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: develop   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: codigo   Cobre: E2.91

## Objetivo
O gate do front mede o mesmo que o pronto e não passa vazio (cartão K-426).

## Entregar
- "E2.91 (react-frontend): K-426 no front: F8 de gráficos com a mesma medida no gate.mjs e no pronto, hash-base do e2e/package.json resolvido, verificar-fronteiras sem verificação que passa vazia." (E2.91)
- (E2.91, E2) (E1) nada aqui. (E2) Na pasta do front /home/rodrigoisensee/MetricasDSPD-wt/front-k426 (branch feature/110-front-k426, head d2c24572 (outro repositório), pnpm install feito), leia docs/reviews/110-front-k424.md (A1, A2) e docs/qa/110-front-k424.md (A1) da mesma pasta e: (1) explique e elimine a diferença do F8 de gráficos, 133.81 KB no e2e/scripts/gate.mjs contra 127.32 KB no tamanho do pronto do web: as duas medidas passam a usar a mesma regra (mesmo build, mesma compressão, mesmos chunks); se o tamanho real passa do teto de 130 KB, diga o número certo e NÃO mude o teto, só reporte; (2) hash-base do e2e/package.json:20, chamado sem --mock: aponte para o gerador do pacote publicado @metricas-dspd/mock se ele estiver em node_modules, senão retire o script e a etapa, dizendo o motivo; (3) e2e/scripts/verificar-fronteiras.mjs:28 e :71: as verificações BM x AC e de tempo e sorteio passam a olhar web/src (o que existe no front) ou saem com o motivo escrito, e o script falha se a lista de arquivos lida vier vazia. Não mexa em web/src, docker/, no hook nem no pipeline. Rode pnpm run pronto e o gate e cole as saídas finais com rc, na mesma chamada, sem segundo plano. Git só leitura, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: e2e/scripts/, e2e/package.json

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 57683b2787a4c3194d81d1d74159076ca3f0165365c63a579161a623195542e2 (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033
- aplicáveis a E2.91 (copiadas literalmente):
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
- "E2.59"
- "E2.60"
- "E2.61"
- "E2.62"
- "E2.63"
- "E2.64"
- "E2.65"
- "E2.66"
- "E2.67"
- "E2.68"
- "E2.69"
- "E2.70"
- "E2.71"
- "E2.72"
- "E2.73"
- "E2.74"
- "E2.75"
- "E2.76"
- "E2.77"
- "E2.78"
- "E2.79"
- "E2.80"
- "E2.81"
- "E2.82"
- "E2.83"
- "E2.84"
- "E2.85"
- "E2.86"
- "E2.87"
- "E2.88"
- "E2.89"
- "E2.90"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/develop` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 110-ship-to-production --branch develop --base develop --base-sha acb62951646cfebc2243c8429e1f6582bc9d1175 --etapa codigo` · espera: rc=0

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
