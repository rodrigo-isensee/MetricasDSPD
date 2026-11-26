Agente destino: forge:qa-engineer
Pedido: 118-varredura-de-sentido
Tipo: qa
Etapa: qa   Cobre: E3.5

## Objetivo
Triagem da sessão S4 do exploratório.

## Entregar
- "E3.5 (qa-engineer): triagem da sessão S4 (Apontamento) do exploratório em defeitos com passos e evidência, perguntas ao dono separadas." (E3.5)
- (E3.5) (E5) O assistente executou a sua carta S4 (Apontamento) na homolog e gravou 15 achados em /home/rodrigoisensee/pedidos-assistente/exploratorio-118/S4-apontamento.md (só leitura; sem nome de pessoa). Faça a triagem na seção S4 do seu arquivo de triagem do 118 em docs/qa (o mesmo da S1, S2 e S3), no mesmo formato: defeito (passos, URL sem dado pessoal, esperado, visto, severidade, cartão provável back, front ou os dois), pergunta ao dono (opções 1a/1b e recomendada, só se passar no teste de bloqueante), duplicado (aponte o cartão aberto no KANBAN.md, inclusive os K-679 a K-717 e o K-668 (projeto no Apontamento); atenção especial a qualquer achado de avaliação individual ou comparação entre pessoas: a regra inviolável do CLAUDE.md vale e a decisão do dono P-114-1 (tabela com pessoa abre pelo nome, ordenar por valor só por clique, sem barra nem destaque) está no pedido 114) ou não é defeito. Junte achados da mesma causa e feche com a lista curta de cartões novos em ordem de severidade. Sem avaliação individual nem comparação entre times. Só documento, sem commit.
- (E3.5) Depois vem a simulação e a varredura restantes. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E3.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/qa/118-exploratorio.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
