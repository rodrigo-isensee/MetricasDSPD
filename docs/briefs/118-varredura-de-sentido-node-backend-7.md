Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E5.12

## Objetivo
K-696: diagnóstico das três contagens de frentes concluídas.

## Entregar
- "E5.12 (node-backend): K-696, diagnóstico das três contagens de frentes concluídas (T7 170, E5 159, EI-FL2 140), sem mudar código." (E5.12)
- (E5.12) (E3) (E5) Achado N18 da triagem do exploratório 118, seção S2 (cartão K-696), no arquivo de triagem 118 em docs/qa: três contagens diferentes de frentes concluídas na mesma janela, T7 170, E5 159 e EI-FL2 140. Leia a seção S2 e o achado em /home/rodrigoisensee/pedidos-assistente/exploratorio-118/S2-tatico.md. Diagnostique pelo código, na worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/k695 (develop com o K-695 (outro repositório)): a definição de frente concluída, o marco de data e o recorte de cada cartão; se a diferença é esperada (definições diferentes, que a tela deve explicar) ou defeito; e a ligação com o K-679 (data de entrega por última transição). Escreva em docs/tecnica/118-k696-diagnostico.md (neste repositório MetricasDSPD), com as consultas GET de contagem que o assistente pode rodar para confirmar e o conserto provável. Se depender de regra de negócio, traga como pergunta ao dono com opções. Não mude código. Sem commit.
- (E5.12) O conserto vem depois. (E1) (E2) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.12` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/pedidos/118-varredura-de-sentido.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
