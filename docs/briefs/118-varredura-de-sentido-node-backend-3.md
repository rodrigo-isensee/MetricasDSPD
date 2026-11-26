Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E5.1

## Objetivo
K-679: diagnóstico das entregas em lote no O4 e no O18.

## Entregar
- "E5.1 (node-backend): K-679, diagnóstico das entregas em lote no O4 e no O18 (semanas de 959 e 2.057 itens; novembro 2.166 contra 350 em outubro), sem mudar código." (E5.1)
- (E5.1) (E3) (E5) Defeito de severidade alta da triagem do exploratório S1 (achados do assistente em /home/rodrigoisensee/pedidos-assistente/exploratorio-118/S1-operacional.md; triagem do QA na seção S1 do arquivo de triagem 118 em docs/qa): o O4 mostra semanas com 959 e 2.057 itens entregues e o O18 mostra novembro com 2.166 entregas contra 350 em outubro, com o mesmo 413 em Melhoria e em Trabalho de produto. Diagnostique pelo código, na worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/t12 (develop c41d51b99 (outro repositório)): de onde vem a data de conclusão usada no O4 e no O18, se arquivamento em massa, mudança de coluna em lote ou reprocessamento de carga podem gerar isso, e por que o mesmo número aparece em dois tipos. Escreva as consultas GET da API da homolog (só contagens, sem nome nem título) que o assistente deve rodar para confirmar, e o conserto provável com lotes. Escreva em docs/tecnica/118-k679-diagnostico.md (neste repositório MetricasDSPD). Não mude código. Se a causa depender de regra de negócio, diga como pergunta ao dono com opções. Sem commit.
- (E5.1) O conserto vem depois do diagnóstico. (E1) (E2) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/pedidos/118-varredura-de-sentido.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
