Agente destino: forge:node-backend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.22

## Objetivo
Lote B1a: mesesEntre com o mês parcial inicial e a versão de critério.

## Entregar
- "E2.22 (node-backend): lote B1a do desenho 115-consertos-calculo (mesesEntre com o mês parcial e versão de critério), com a exceção da P-115-6." (E2.22)
- (E2.22) Siga a seção B1a de docs/architecture/115-consertos-calculo.md (neste repositório MetricasDSPD): conserto único em mesesEntre (core/series.ts:56-66) para o mês parcial entrar e a soma dos meses fechar com o total do período, versão de critério criterio-AAAA-MM-DD-meses-parciais (data de hoje, 2026-11-26; o tech-lead corrige se o merge escorregar) com a lista fechada do afeta (21 ids, A6 e A7 do review), testes com os números do QA como oráculo (S3 4 semanas: 202 em vez de 77) e o teste core.cobertura.test.ts:178 que espera o defeito. Decisão do dono P-115-6 = 2a (bloco Decisões): o B1a vai inteiro; as páginas geradas entre gerado:inicio e gerado:fim não contam no teto, os 4 arquivos à mão contam. Lição do B3: se o docs:fotografar pedir aceite, PARE e relate o texto exato da ferramenta, sem registrar aceite. O mesmo agente vai depois do B3 nos mesmos arquivos (criterios.ts); a versão dos pacotes não sobe neste lote (o T12 leva a 0.7.0). Na worktree /home/rodrigoisensee/MetricasDSPD-wt/b1a-115 (branch fix/115-b1a-meses-parciais, base develop do back ec5090c5 (outro repositório)). Prove o vermelho na base antes do verde. NÃO rode o pnpm run pronto inteiro: vitest dos pacotes tocados com --maxWorkers=1, typecheck, docs:check e prettier; o .pg roda pelo assistente. Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar (fora do sandbox). Sem commit.
- (E2.22) (E1) aqui, cálculo. (E2) nada aqui. (E3) aqui, conserto do K-656.
- arquivos: packages/metricas/src/core/, packages/metricas/src/, docs/contratos/, changelog.d/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.22` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21 · outras delegações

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
