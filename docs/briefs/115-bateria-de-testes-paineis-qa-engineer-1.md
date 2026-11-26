Agente destino: forge:qa-engineer
Pedido: 115-bateria-de-testes-paineis
Tipo: qa
Etapa: qa   Cobre: E1.1

## Objetivo
Bateria de testes do painel Operacional: erros de cálculo e de texto, só leitura.

## Entregar
- "E1.1 (qa-engineer): bateria do painel Operacional (cálculo e texto)." (E1.1)
- (E1.1) Painel Operacional. Ordem do dono de 26/11 no bloco Decisões do pedido. Só leitura do código: nada de commit, push ou mudança nas worktrees compartilhadas /home/rodrigoisensee/MetricasDSPD-wt/qa-115-front (front, develop 039a6ac2 (outro repositório)) e /home/rodrigoisensee/MetricasDSPD-wt/qa-115-back (back, develop e2216dd4 (outro repositório)); outras 3 instâncias de QA usam as mesmas pastas ao mesmo tempo. Scripts e saídas só numa pasta sua criada com mktemp -d. Se faltar node_modules numa worktree, instale com flock: flock /tmp/claude-1000/qa115-<front|back>.lock env CI=true pnpm install --frozen-lockfile (nunca apague). Vitest só com 1 worker e só arquivos do seu painel. (1) Cálculo: para cada card do painel, refaça o número de forma independente a partir da base fictícia (gerador do mock no back) seguindo as regras do briefing docs/briefing-execucao-metricas.md (só as seções de regras de cálculo e do catálogo das métricas do seu painel): horas e dias úteis, P50/P85/P95 em janela de 12 semanas, amostra pequena abaixo de 20 com aviso (decisão 4a de 23/11 no pedido 113), BusinessMap e Acelerato nunca misturados, story, frente e projeto nunca no mesmo histograma; compare com o que a API do back e a tela mostram. (2) Texto: Como ler, Como é calculado, título, legenda, dica, unidade, plural e singular, mês em andamento, jargão para leigo; confira coerência entre texto e número. (3) Cada defeito: card, passos, esperado, obtido, evidência (arquivo:linha ou saída), severidade (bloqueante, alto, médio, baixo). Não corrija nada. Grave o parecer em docs/qa/115-operacional.md neste repositório (MetricasDSPD), sem commit.
- (E1.1) (E1) aqui, cálculo. (E2) aqui, texto. (E3) aqui, defeitos com passos.

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E1.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.2, E1.3, E1.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/qa/115-operacional.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
