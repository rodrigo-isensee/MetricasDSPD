Agente destino: forge:qa-engineer
Pedido: 115-bateria-de-testes-paineis
Tipo: qa
Etapa: qa   Cobre: E2.9

## Objetivo
QA dos textos da Sustentação (K-660) no head ee0acd6a (outro repositório).

## Entregar
- "E2.9 (qa-engineer): QA dos textos da Sustentação (K-660) no head ee0acd6a (outro repositório)." (E2.9)
- (E2.9) K-660 parte Sustentação, defeitos DEF-4 a DEF-9 do parecer docs/qa/115-sustentacao.md (neste repositório MetricasDSPD): só texto e apresentação, nenhum número muda. Commit ee0acd6a (outro repositório) na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-sust (branch fix/115-k660-textos-sust, base develop do front 6b3e8965 (outro repositório)); tocou também web/src/content/catalogo-metricas.ts (pergunta do S7) e web/src/features/operacional/atencao.ts (Pede atenção). DEF-9 ficou só no texto (incluir o primeiro atendimento muda a contagem). NÃO rode o pnpm run pronto inteiro; vitest dos arquivos tocados com 1 worker. Parecer na worktree, sem commit. QA: cada DEF-4 a DEF-9 conferido na tela (testes de tela e, se houver servidor de teste livre sem pesar a máquina, e2e da sustentação), plurais com 0, 1 e 2, nenhum número diferente da base. Parecer em docs/qa/.
- (E2.9) (E1) nada aqui. (E2) aqui, textos. (E3) aqui, QA.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.9` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.10 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-sust/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
