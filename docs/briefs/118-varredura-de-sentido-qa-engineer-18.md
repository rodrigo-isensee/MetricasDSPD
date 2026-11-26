Agente destino: forge:qa-engineer
Pedido: 118-varredura-de-sentido
Tipo: qa
Etapa: qa   Cobre: E6.3

## Objetivo
QA do K-728.

## Entregar
- "E6.3 (qa-engineer): QA do K-728 no head 6f3aae1f5." (E6.3)
- (E6.3) (E3) (E5) K-728 em 6f3aae1f5 na worktree /home/rodrigoisensee/MetricasDSPD-wt/k728 (branch fix/118-k728-o4-bug-interno, base develop 95b19bafb). Decisão do dono P-S1-2 (O4 conta Bug interno, mesmos tipos do O3). O autor declara: concluidosDeDemanda do O4 sem o filtro ehDemanda (mesma seleção do O3); a tendência mensal herda (concluidos passa a contar Bug interno) por ORIGEM_DA_TENDENCIA; versão criterio-2026-11-26-o4-bug-interno com afeta O4; teste de equivalência da tendência ajustado; pacotes 0.8.0. Julgue se a tendência precisa entrar no afeta e se o O11 deveria seguir o O4. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g. Sem commit. Casos: Bug interno entregue conta no O4 e na tendência; outros tipos iguais; mediana muda com o Bug interno; marca de critério no O4 e na tendência. Parecer em docs/qa/118-k728.md na worktree.
- (E6.3) Nada além do QA. (E1) (E2) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E6.1, E6.2, E6.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k728/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
