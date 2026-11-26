Agente destino: forge:qa-engineer
Pedido: 115-bateria-de-testes-paineis
Tipo: qa
Etapa: qa   Cobre: E2.14

## Objetivo
QA do lote B3 no head 8be75ab8 (outro repositório).

## Entregar
- "E2.14 (qa-engineer): QA do lote B3 (situação da fila do T4) no head 8be75ab8." (E2.14)
- (E2.14) Lote B3 de docs/architecture/115-consertos-calculo.md (neste repositório): situacaoFila do T4 em 3 estados pela soma exata, versão criterio-2026-11-26-t4-situacao-da-fila, contrato e docs regerados; desvios do autor: mock também em 0.7.0 (versão única) e aceite transitório em aceitas.json. Worktree /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4 (branch fix/115-b3-t4-fila, commits 84009b5c (outro repositório) e 8be75ab8 (outro repositório), base develop do back e2216dd4 (outro repositório)). Ordem e versão (review E18.379 do pedido 113): o T12 entra antes e leva a 0.7.0; o B3 traz a develop depois e fica na 0.7.0, sem subir de novo; o changelog dele deixa de dizer que leva a 0.7.0. NÃO rode o pnpm run pronto inteiro; vitest de metricas e contratos tocados com --maxWorkers=1. Parecer na worktree, sem commit. QA: estável, cresce, diminui e o caso 251 contra 250 pela biblioteca; base fictícia 12 semanas na Crítica (razão 1,00 vira estável) contra o parecer docs/qa/115-tatico.md D1; marca de critério antes e depois da data. Parecer em docs/qa/.
- (E2.14) (E1) aqui, cálculo do T4. (E2) nada aqui. (E3) aqui, QA.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0034
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4/packages/metricas/src/businessmap/t4.ts · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
