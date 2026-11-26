Agente destino: forge:software-architect
Pedido: 117-preferencias-exibidas
Tipo: review
Etapa: review   Cobre: E2.11

## Objetivo
Revisa a Emenda C4 na ADR 0003 (texto do arquiteto).

## Entregar
- "E2.11 (software-architect): revisa o texto da Emenda C4 na ADR 0003 escrito pelo tech-lead no E2.9 (ADR 0040, Decisão 7: o texto é do arquiteto), antes do PR de documentação." (E2.11)
- (E2.11) O tech-lead escreveu, a pedido do Jarvis, o texto da Emenda C4 em /home/rodrigoisensee/MetricasDSPD-wt/b2-117/docs/architecture/adr/0003-orcamento-de-performance.md (worktree do B2, sem commit; 3 inserções: linha de alteração no cabeçalho, parágrafo Marcação de exibição depois de Fonte única dos ids, uma linha em Leituras). Pela ADR 0040 Decisão 7 o texto é seu: revise-o contra a ADR 0040 Decisão 5 e o seu desenho docs/architecture/117-preferencias-exibidas.md (neste repositório MetricasDSPD), e contra o review do B2 em /home/rodrigoisensee/MetricasDSPD-wt/b2-117/docs/reviews/117-preferencias-exibidas-b2.md. Ajuste o texto no próprio arquivo da worktree se precisar, e diga o que mudou. Leitura e edição só (sem comandos). Sem commit.
- (E2.11) Nada além da emenda. (E1) (E2) nada aqui.

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até 0e2a8fd55b476bdb3d7faeb86360072097e301a9f7380be930ab907b0bd72eb4 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0003, ADR 0008
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/architecture/117-preferencias-exibidas.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
