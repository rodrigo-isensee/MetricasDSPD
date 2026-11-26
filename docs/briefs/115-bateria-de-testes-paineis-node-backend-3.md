Agente destino: forge:node-backend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.15

## Objetivo
Volta única do B3: campo opcional, changelog e teste do diminui.

## Entregar
- "E2.15 (node-backend): volta única do B3 (review A1 situacaoFila opcional, A2 changelog, A4 valor exato do diminui)." (E2.15)
- (E2.15) Review docs/reviews/115-b3-t4-fila.md e QA docs/qa/115-b3-t4-situacao-da-fila.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4 (branch fix/115-b3-t4-fila, head 8be75ab8 (outro repositório)). DECISÃO DO TIME (Jarvis, pela saída mais simples que o review ofereceu, sem aceite de quebra): A1, situacaoFila passa a OPCIONAL no schema (compatível pela política, docs/contratos/politica-de-mudanca.md §2), com a biblioteca sempre preenchendo; regere openapi, docs e fotografia pelos geradores (sem entrada em aceitas.json). A2, tire a linha 7 de changelog.d/fix-115-t4-situacao-da-fila.md que diz que o B3 leva os pacotes a 0.7.0 (quem leva é o T12; o B3 fica na 0.7.0 sem subir). A4, o teste do caso diminui confere o valor exato backlog ÷ (médiaV − médiaC). A3 (texto do front com fila estável) fica no F1a. Vitest de metricas e contratos com --maxWorkers=1, docs:check, typecheck e prettier; NÃO rode o pnpm run pronto inteiro. Sem commit.
- (E2.15) (E1) aqui, cálculo do T4. (E2) nada aqui. (E3) aqui, volta do B3.
- arquivos: packages/contratos/src/schemas.ts, packages/metricas/src/businessmap/, docs/api/openapi.json, docs/contratos/, changelog.d/

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.15` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0034
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4/packages/contratos/src/schemas.ts · existe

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
