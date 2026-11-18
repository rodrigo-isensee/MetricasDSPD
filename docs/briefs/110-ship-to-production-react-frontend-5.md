Agente destino: forge:react-frontend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: develop   Base: develop   Base-sha: b5b4f6b66e2602498b54b9d71d8e1553a2dd48b2
Etapa: codigo   Cobre: E2.121

## Objetivo
O F8 do front mede o que a ADR 0003 define, com o teto novo de 135 KB (P-110-32 = B).

## Entregar
- "E2.121 (react-frontend): volta do K-426 com a P-110-32 = B: F8 = graficos-* + charts-* (ADR 0003) no gate (e2e/scripts/tamanho-bundle.mjs) e no pronto (web/scripts/size.mjs), teto 135 KB nos dois." (E2.121)
- (E2.121, E2) (E1) nada aqui. (E2) Na pasta do front /home/rodrigoisensee/MetricasDSPD-wt/front-k426 (branch feature/110-front-k426, head f2ecd021 (outro repositório)), cumpra o A1 do parecer docs/reviews/110-front-k426.md da mesma pasta com a decisão P-110-32 = B: o F8 soma graficos-* e charts-* (Recharts + components/charts, como a ADR 0003 define) nos dois lugares, e2e/scripts/tamanho-bundle.mjs e web/scripts/size.mjs, com a mesma regra de chunks e gzip, e o teto do F8 passa de 130 para 135 KB nos dois (tamanho-bundle.mjs:28 e size.mjs:11). Nada mais muda. Rode o gate (de dentro de e2e) e o pnpm run pronto e cole as saídas com rc e o número do F8 nos dois. Git só leitura, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: e2e/scripts/, web/scripts/

## Ler
- comece por `forge-check proximo 110-ship-to-production --etapa E2.121` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 71b2b7588c4b5e2e2c6909405835047e67e8a882821a229e1fda5293d43284a4 (34 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0003, ADR 0033
- aplicáveis a E2.121 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-18 11:18): P-110-10: juntar sem force (merge --allow-unrelated-histories da origin/X sobre a gitlab/X em main, homolog e develop); develop e homolog o assistente envia; main o dono envia → "A, temos que levar os fontes mais atualizados para la ja com tudo que esta na main, homolog e dev. Para continuar o trabalho." · atributos: confere=seguro; forge=0.47.4
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39 · outras delegações
- E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69, E2.70, E2.71, E2.72, E2.73, E2.74, E2.75, E2.76, E2.77, E2.78, E2.79 · outras delegações
- E2.80, E2.81, E2.82, E2.83, E2.84, E2.85, E2.86, E2.87, E2.88, E2.89, E2.90, E2.91, E2.92, E2.93, E2.94, E2.95, E2.96, E2.97, E2.98, E2.99, E2.100, E2.101, E2.102, E2.103, E2.104, E2.105, E2.106, E2.107, E2.108, E2.109, E2.110, E2.111, E2.112, E2.113, E2.114, E2.115, E2.116, E2.117, E2.118, E2.119 · outras delegações
- E2.120, E2.122 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/develop` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 110-ship-to-production --branch develop --base develop --base-sha b5b4f6b66e2602498b54b9d71d8e1553a2dd48b2 --etapa codigo` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
