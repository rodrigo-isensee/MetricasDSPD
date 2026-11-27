Agente destino: forge:tech-lead
Pedido: 117-preferencias-exibidas
Tipo: review
Etapa: review   Cobre: E2.13

## Objetivo
Review do K-701. Acordo da noite: o arquivo /tmp/lote-integrado-rodando traz pid e hora de fim; com ele presente e o pid vivo, teste LEVE pode (vitest de até 3 arquivos com --maxWorkers=1 e tsc de um pacote), teste PESADO não (pronto, test-pg, playwright, suíte de pasta inteira); pid morto conta como livre. Worktree do front: o remoto é gitlab-front (não origin). Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m; heredoc e programa nunca na mesma chamada (grave com Write). Scratchpad compartilhado: use uma subpasta própria com o número da etapa. Autor: eslint e prettier --check nos arquivos do diff com rc 0 antes do commit (os MRs do front não têm pipeline que pegue isso).

## Entregar
- "E2.13 (tech-lead): review do K-701." (E2.13)
- (E2.13) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/k701 (branch fix/117-k701-suite-instavel, head feb6af2db, no origin, sobre a develop 1244d3986). Diagnóstico do autor: os dois testes são instáveis por tempo de parede sob carga, sem defeito de código. packages/mock/src/desempenho.test.ts tinha um só it com as cerca de 70 métricas sob o teto de parede de 120 s do vitest; virou um it por métrica com guarda de parede de 60 s (TETO_PAREDE_METRICA_MS), sem mudar as asserções nem os tetos de CPU time; o resumo de alertas foi para o afterAll. O preparar-versao.pg não mudou: por leitura, cada passo só grava se há diferença; passou 3 vezes com a máquina livre; a falha vem dos 8 filhos tsx com teto de 20 s cada sob load 45. Só o delta; teste leve (o desempenho.test.ts com --maxWorkers=1 e a máquina livre); sem carga sintética na máquina (há lotes integrados). Review: a divisão não perde o que o teste prova (mesmas métricas, mesmos tetos de CPU), a guarda de 60 s é razoável, o diagnóstico do preparar-versao se sustenta lendo o código. Parecer em docs/reviews/117-k701.md, commit fora do sandbox e push com o nome explícito para origin (HEAD:refs/heads/fix/117-k701-suite-instavel).
- (E2.13) Só os dois testes. (E1) nada aqui.

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até 0e2a8fd55b476bdb3d7faeb86360072097e301a9f7380be930ab907b0bd72eb4 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0003, ADR 0008
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.14 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k701/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
