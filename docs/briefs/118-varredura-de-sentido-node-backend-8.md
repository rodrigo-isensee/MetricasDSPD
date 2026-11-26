Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E5.14

## Objetivo
K-705: diagnóstico do EI-SUST com tempo do time quase zero.

## Entregar
- "E5.14 (node-backend): K-705, diagnóstico do EI-SUST com tempo do time de 0,01 h e 100% fora da nossa gestão, sem mudar código." (E5.14)
- (E5.14) (E3) (E5) Defeito de severidade alta da triagem do exploratório 118, seção S3 (achado N21, cartão K-705), no arquivo de triagem 118 em docs/qa: a espera invisível da Sustentação (EI-SUST) mostra tempo do time de 0,01 h e 100% fora da nossa gestão. Leia a seção S3 e o achado em /home/rodrigoisensee/pedidos-assistente/exploratorio-118/S3-sustentacao.md. Diagnostique pelo código, na worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/k695 (develop com o K-695 (outro repositório)): como o EI-SUST separa tempo do time e tempo fora (estados, situações, calendário, dicionário de etapas do Acelerato), por que quase tudo cai em fora, e se é dado de origem, configuração (WS4, mapeamento de etapas) ou defeito de cálculo. Acelerato nunca se mistura com BusinessMap. Escreva em docs/tecnica/118-k705-diagnostico.md (neste repositório MetricasDSPD), com consultas GET de contagem para o assistente confirmar e o conserto provável. Se depender de regra de negócio ou de configuração feita por pessoas, traga como pergunta ao dono com opções. Não mude código. Sem commit.
- (E5.14) O conserto vem depois. (E1) (E2) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/pedidos/118-varredura-de-sentido.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
