Agente destino: forge:node-backend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.40

## Objetivo
B1a: develop nova e cobertura de ramos.

## Entregar
- "E2.40 (node-backend): B1a do 115 junta a develop nova e fecha a cobertura de ramos do pacote metricas (99,95% contra 100% no pronto do lote)." (E2.40)
- (E2.40) O lote do B1a do 115 (meses parciais; worktree /home/rodrigoisensee/MetricasDSPD-wt/b1a-115, branch fix/115-b1a-meses-parciais) ficou vermelho só no pronto do pacote metricas: ERROR Coverage for branches (99.95%) does not meet global threshold (100%) (log do assistente em /tmp/gd-fix-115-b1a-meses-parciais/pronto.log; pg 458 e e2e 100 verdes). Antes ele também tinha conflito com a develop em packages/metricas/src/core/criterios.ts. (1) Junte a origin/develop (merge, sem rebase nem force), resolvendo criterios.ts sem perder versões de critério de nenhum lado e com os pacotes em 0.8.0; (2) rode a cobertura do pacote metricas (de dentro do pacote, pelo config dele) e ache o ramo não coberto; cubra com teste (sem desligar a regra nem marcar como ignorado); (3) vitest do pacote com --maxWorkers=1 só com o load1 abaixo de 6; typecheck, docs:check e prettier. Commits locais, sem push.
- (E2.40) Nada além disso. (E3) nada aqui.
- arquivos: packages/metricas/src/, packages/*/package.json

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.40` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações
- E2.37, E2.38, E2.39 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b1a-115/package.json · existe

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
