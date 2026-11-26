Agente destino: forge:tech-lead
Pedido: 115-bateria-de-testes-paineis
Tipo: review
Etapa: review   Cobre: E2.26

## Objetivo
Code review de quatro itens de front da bateria, um parecer por item.

## Entregar
- "E2.26 (tech-lead): code review de quatro itens de front da bateria (K-662, K-661, textos do Tático, textos do Apontamento), um parecer por item." (E2.26)
- (E2.26) (1) K-662, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-k662 (branch fix/115-k662-o9-relogios, commits 2054d401 (outro repositório) versão de metricas e mock para 0.6.0 e b3c5da56 (outro repositório) textos do O9 pela decisão 32a e testes da 0.6.0; parecer docs/qa/115-operacional.md D1 e D10); (2) K-661, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661 (branch fix/115-k661-mapa-diario, commit 683abd0c (outro repositório): célula zero como ausência no mapa e na tabela, fixture como a biblioteca; docs/qa/115-apontamento.md A1); (3) textos do Tático, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico (branch fix/115-k660-textos-tatico, commit c1e0cf89 (outro repositório): D5, D7, D8, D10, D11 a D14 de docs/qa/115-tatico.md; conferir o mapeamento do D14 contra o t3.ts do back); (4) textos do Apontamento, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-apont (branch fix/115-k660-textos-apont, commit 63f62f04 (outro repositório): A3, A4, A6, A7 e jargão de docs/qa/115-apontamento.md). Base de todos: develop do front a8f62b82 (outro repositório) ou 039a6ac2 (outro repositório) no K-662. NÃO rode o pnpm run pronto inteiro; vitest dos arquivos tocados com --maxWorkers=1; mutantes numa cópia própria em pasta mktemp -d. Um parecer por item, na worktree do item, sem commit. Review: o texto diz o que o cálculo faz, nenhum número muda sem motivo, testes sem afrouxar. Parecer em docs/reviews/ de cada worktree.
- (E2.26) (E1) aqui, cálculo e versão. (E2) aqui, textos. (E3) aqui, review.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.26` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.27, E2.28 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-k662/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
