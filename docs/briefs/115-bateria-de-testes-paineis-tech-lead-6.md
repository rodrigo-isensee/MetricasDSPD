Agente destino: forge:tech-lead
Pedido: 115-bateria-de-testes-paineis
Tipo: review
Etapa: review   Cobre: E2.24

## Objetivo
Code review do lote B1a no head 37424bb6 (outro repositório).

## Entregar
- "E2.24 (tech-lead): code review do lote B1a (meses parciais) no head 37424bb6." (E2.24)
- (E2.24) Lote B1a de docs/architecture/115-consertos-calculo.md (neste repositório): mesesEntre corta o primeiro e o último mês no período, Balde com parcial interno, versão criterio-2026-11-26-meses-parciais com os 21 ids do afeta, 21 páginas geradas (fora do teto pela decisão do dono P-115-6 = 2a), testes novos (propriedade e as 21 métricas) e 4 testes legados ajustados. Worktree /home/rodrigoisensee/MetricasDSPD-wt/b1a-115 (branch fix/115-b1a-meses-parciais, commit 37424bb6 (outro repositório), base develop do back ec5090c5 (outro repositório)). Divergências do autor com o oráculo do QA do desenho: O12 12s com 36 vencidos (não 30) e O7 com 1.617 entradas (não 1.632; 15 excluídos): confira com recontagem própria. O11 com período personalizado no meio do mês agora devolve o balde parcial. NÃO rode o pnpm run pronto inteiro; vitest dos arquivos tocados com --maxWorkers=1; mutantes numa cópia própria (git archive em pasta mktemp -d), nunca na worktree. Parecer na worktree, sem commit. Review: corretude e as 20 chamadas de mesesEntre, T2.6, testes legados sem afrouxar, teto (4 à mão). Parecer em docs/reviews/.
- (E2.24) (E1) aqui, cálculo. (E2) nada aqui. (E3) aqui, review.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.24` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.25 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b1a-115/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
