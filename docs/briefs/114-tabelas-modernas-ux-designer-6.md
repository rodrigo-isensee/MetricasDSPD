Agente destino: forge:ux-designer
Pedido: 114-tabelas-modernas
Tipo: review
Etapa: review   Cobre: E2.18

## Objetivo
Revisão de UX do L4a das tabelas (só leitura).

## Entregar
- "E2.18 (ux-designer): revisão de UX do L4a das tabelas no head 37768c6 (outro repositório) (só leitura)." (E2.18)
- (E2.18) O L4a (Operacional) está em 37768c6 (outro repositório) na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, em cima do L3 b7c50a6 (outro repositório), aprovado). Plano docs/architecture/114-tabelas-modernas.md (linha L4a e seção 11, regra de tamanho) e UX docs/ux/114-tabelas-modernas.md (neste repositório MetricasDSPD); decisões do dono P-114-1 = 1b com as condições do time (comPessoa sem barra, posição nem destaque). O autor declara: O3 e O7 ordenam com celula(), barra em Itens (O3) e Entrou e Saiu (O7), O9 e SerieMensal com ordemFixa; Bloqueados e O2 intocados (P1 aberta, mantêm o limite); recomendados do L3 incluídos; F6 sem variação, chunk ui 15,11 KB, OperacionalPage 22,09 KB. Você não roda comandos: o diff do L3 já está extraído em /tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/52ad3ff7-5be2-4b75-a130-1b2aebd4dedf/scratchpad/ux-114-l4a.diff. Confira contra a sua especificação e o protótipo aprovado (barras nos cartões, ordenação, vazio em duas linhas, alinhamento). Revisão em docs/ux/revisoes/114-l4a.md (neste repositório MetricasDSPD). Sem commit.
- (E2.18) Nada além da revisão. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.18` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até 0bdff321f7f4e38ab8747c441ab36892fbd56c9a36f904e3a9a81a27946ffc03 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
