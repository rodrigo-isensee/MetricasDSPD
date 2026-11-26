Agente destino: forge:ux-designer
Pedido: 115-bateria-de-testes-paineis
Tipo: review
Etapa: review   Cobre: E2.37

## Objetivo
Revalida a revisão de UX do K-662 e dos textos do Tático (só leitura).

## Entregar
- "E2.37 (ux-designer): revalida a revisão de UX do K-662 e dos textos do Tático pela volta E2.30 (só leitura)." (E2.37)
- (E2.37) Revalidação da revisão de UX pela volta E2.30, só com leitura (sem comandos). Deltas já extraídos: /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/52ad3ff7-5be2-4b75-a130-1b2aebd4dedf/scratchpad/ux-k662.diff (K-662, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-k662, de b3c5da56 (outro repositório) a 42c60f3 (outro repositório)) e /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/52ad3ff7-5be2-4b75-a130-1b2aebd4dedf/scratchpad/ux-tatico.diff (textos do Tático, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico, de c1e0cf89 (outro repositório) a 23234d5 (outro repositório)). Confira contra os pontos das suas revisões em docs/ux/revisoes/115-k662-o9-relogios.md e docs/ux/revisoes/115-k660-textos-tatico.md de cada worktree; o autor registrou as duas contagens do cycle-time no glossário e deixou como possível decisão de vocabulário do dono: diga se precisa ser pergunta ao dono. Atualize cada revisão na worktree com veredito e head novos. Sem commit.
- (E2.37) Nada além da revalidação. (E3) nada aqui.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.37` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-k662/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
