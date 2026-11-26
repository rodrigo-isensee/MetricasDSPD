Agente destino: forge:ux-designer
Pedido: 115-bateria-de-testes-paineis
Tipo: review
Etapa: review   Cobre: E2.34

## Objetivo
Revalida a revisão de UX do K-661 e dos textos do Apontamento (só leitura).

## Entregar
- "E2.34 (ux-designer): revalida a revisão de UX do K-661 e dos textos do Apontamento pela volta E2.31." (E2.34)
- (E2.34) Revalidação da revisão de UX pela volta E2.31, só com leitura (você não tem Bash; nada de comando). O delta desde a sua revisão anterior já está extraído: /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/52ad3ff7-5be2-4b75-a130-1b2aebd4dedf/scratchpad/ux-k661.diff (K-661, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661, de 683abd0c (outro repositório) a dfc28b1 (outro repositório)) e /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/52ad3ff7-5be2-4b75-a130-1b2aebd4dedf/scratchpad/ux-k660.diff (textos do Apontamento, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-apont, de 63f62f04 (outro repositório) a c9ab3ab (outro repositório)). Confira o delta contra os pontos das suas revisões anteriores, que estão em docs/ux/revisoes/115-k661-mapa-diario.md e docs/ux/revisoes/115-k660-textos-apont.md de cada worktree, e atualize cada revisão na própria worktree com o veredito e o head novos. Sem commit.
- (E2.34) Nada além da revalidação. (E3) nada aqui.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.34` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
