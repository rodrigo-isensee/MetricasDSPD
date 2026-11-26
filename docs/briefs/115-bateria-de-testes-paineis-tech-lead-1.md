Agente destino: forge:tech-lead
Pedido: 115-bateria-de-testes-paineis
Tipo: review
Etapa: review   Cobre: E2.3

## Objetivo
Review do desenho dos consertos de cálculo K-656 e K-657 e classe de cada lote.

## Entregar
- "E2.3 (tech-lead): review do desenho dos consertos de cálculo (115-consertos-calculo.md) e classe de cada lote." (E2.3)
- (E2.3) Revise docs/architecture/115-consertos-calculo.md (neste repositório MetricasDSPD) contra os pareceres docs/qa/115-*.md e o código da develop do back (worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/qa-115-back, e2216dd4 (outro repositório)): a causa única em mesesEntre, o efeito nas 20 chamadas, a versão de critério (T2.6), o contrato aditivo e os lotes B1, F1, B2 e F2 (teto, testes, oráculo). Dê a classe de cada lote (forge-check classe) e os portões. Diga se B1 e F1 podem começar já e com que restrições. Parecer em docs/reviews/115-consertos-calculo.md, sem commit. Só leitura e documento, sem rodar pronto.
- (E2.3) (E1) aqui, cálculo. (E2) nada aqui. (E3) aqui, review do desenho.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/architecture/115-consertos-calculo.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
