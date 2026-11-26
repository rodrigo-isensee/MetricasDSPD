Agente destino: forge:tech-lead
Pedido: 115-bateria-de-testes-paineis
Tipo: review
Etapa: review   Cobre: E2.17

## Objetivo
Revalida o review do B3 e decide o aceite na v1 do situacaoFila.

## Entregar
- "E2.17 (tech-lead): revalida o review do B3 pela volta (changelog, teste do diminui) e aprova ou não o aceite na v1 do situacaoFila." (E2.17)
- (E2.17) Seu parecer docs/reviews/115-b3-t4-fila.md na worktree /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4 (branch fix/115-b3-t4-fila) reprovou o 8be75ab8 (outro repositório) por A1 (contrato sem o documento de aceite) e A2 (changelog). Com revalida: sim: a volta tirou do changelog a linha da 0.7.0 e o teste do diminui confere 2,2; o arquiteto escreveu docs/architecture/115-b3-t4-aceite.md (objeto aberto, linha do §2 campo obrigatório novo na resposta, A1 a A4 com arquivo e linha, uso único em aceitas.json, reversão e parada, trava da release: o F1a trata semanasParaZerar null antes da main). Pela política §2 e §5 você aprova ou não o aceite (como fez no L13 do pedido 113) e diz o que o node-backend faz com o hash na entrada de uso único (copiar de 84009b5c (outro repositório) ou refazer o ciclo). Atualize o parecer. Vitest de metricas t4 e contratos com --maxWorkers=1; NÃO rode o pnpm run pronto inteiro. Sem commit.
- (E2.17) (E1) aqui, contrato do T4. (E2) nada aqui. (E3) aqui, revalidação.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.17` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b3-115-t4/packages/contratos/src/schemas.ts · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
