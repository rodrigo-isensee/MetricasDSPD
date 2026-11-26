Agente destino: forge:node-backend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.5

## Objetivo
Lote B3: situação da fila do T4 em 3 estados (cresce, estável, diminui), com versão de critério.

## Entregar
- "E2.5 (node-backend): lote B3 do desenho 115-consertos-calculo: situação da fila do T4 em 3 estados com versão de critério (K-657 D1)." (E2.5)
- (E2.5) Siga a seção B3 de docs/architecture/115-consertos-calculo.md (neste repositório MetricasDSPD): arquivos que contam (9), teto de 40 linhas de produção e 100 de teste, testes (inclui o caso A10: somaC 251 e somaV 250 dá cresce com razão 1) e oráculo. Ordem trocada pelo Jarvis: o B3 vem ANTES do B1a (o B1a espera decisão do dono P-115-6); os dois mexem em criterios.ts, então o B1a vai ao mesmo agente depois. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4 (branch fix/115-b3-t4-fila, base develop do back e2216dd4 (outro repositório)). Prove o vermelho do teste do estável na base antes do verde. Vitest só dos pacotes tocados (metricas e contratos) com 1 worker, docs:check, typecheck e prettier; NÃO rode o pnpm run pronto inteiro (o assistente roda no lote). Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar. Sem commit.
- (E2.5) (E1) aqui, cálculo do T4. (E2) nada aqui. (E3) aqui, conserto do D1.
- arquivos: packages/metricas/src/businessmap/t4.ts, packages/metricas/src/core/criterios.ts, packages/contratos/src/schemas.ts, docs/api/openapi.json, docs/contratos/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4/packages/metricas/src/businessmap/t4.ts · existe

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
