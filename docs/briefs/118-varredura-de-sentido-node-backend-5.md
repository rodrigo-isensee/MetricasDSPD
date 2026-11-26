Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E5.2

## Objetivo
K-679: reavaliar o diagnóstico com as contagens reais.

## Entregar
- "E5.2 (node-backend): K-679, reavaliar o diagnóstico com as contagens reais (picos isolados em 16/11, 18/11, 24/11, 24/08 e 10/08), em especial a hipótese H3 (coletor gravando a hora da coleta como início de transição)." (E5.2)
- (E5.2) (E3) (E5) Continuação do seu diagnóstico em docs/tecnica/118-k679-diagnostico.md (neste repositório MetricasDSPD). O assistente rodou as consultas da seção 4 e gravou em /home/rodrigoisensee/pedidos-assistente/exploratorio-118/k679-consultas.md: O18 por dia com outubro de 0 a 45 por dia e três picos isolados em novembro (16/11 = 266, 18/11 = 539, 24/11 = 753; vizinhos de 0 a 94); O4 em 12 meses com picos em 24/08 = 2.057 (Trabalho de produto 1.732) e 10/08 = 356; o 413 igual em Melhoria e Trabalho de produto na semana de 16/11 vem da API; o O3 ignora período de 1 dia. Observe que a janela de calibração inicio-coleta começa em 18/11 e há versões de critério de 24/11 (ver /api/v1/criterios na conferência inicial em /home/rodrigoisensee/pedidos-assistente/varredura-118/conferencia-inicial.md). Reavalie as hipóteses, em especial a H3 (coletor gravando a hora da coleta como início de transição em carga inicial, recoleta ou reprocessamento), lendo o coletor e o histórico de coletas no código, na worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/t12. Diga qual hipótese os dados sustentam, o que falta para fechar (consulta SQL de contagem para o DevOps, se só o banco responder) e se a pergunta ao dono continua necessária. Atualize o documento numa seção nova. Não mude código. Sem commit.
- (E5.2) O conserto vem depois. (E1) (E2) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E5.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/tecnica/118-k679-diagnostico.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
