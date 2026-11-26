Agente destino: forge:agile-coach
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E2.2

## Objetivo
Avaliação da simulação e triagem das 14 perguntas.

## Entregar
- "E2.2 (agile-coach): avaliação da simulação de uso pelos públicos reais com as capturas do assistente, e triagem das 14 perguntas da simulação e da varredura com o teste de bloqueante." (E2.2)
- (E2.2) (E2) (E3) O assistente capturou a simulação e a varredura de todos os painéis em /home/rodrigoisensee/pedidos-assistente/simulacao-118/ (operacional.md, tatico.md, sustentacao.md, apontamento.md, estrategico-visao-geral.md) e /home/rodrigoisensee/pedidos-assistente/varredura-118/. Escreva em docs/agile/118-simulacao-avaliacao.md: (1) para cada público (gerente, coordenador de time, diretoria), o que faz sentido e o que não faz em cada painel, em linguagem simples; (2) a triagem das 14 perguntas que o assistente marcou (4 Sustentação, 4 Apontamento, 6 Estratégico e Visão geral) aplicando o teste de bloqueante da skill falar-com-o-dono: para cada uma, se é pergunta ao dono (contexto curto, opções 1a e 1b, a recomendada e o que muda), decisão do time (só texto, reversível, não muda número nem regra: diga a decisão), duplicada de decisão já tomada (veja os blocos de decisão dos pedidos 113, 114, 115, 116, 117 e 118) ou duplicada de cartão aberto no KANBAN.md (K-668 a K-730). Ordene as perguntas ao dono por peso. Sem avaliação individual nem comparação entre times. Só documento, sem commit.
- (E2.2) Os consertos ficam nos cartões. (E1) (E4) (E5) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E2.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 431f5b62d17676836c98b86ce28c0dfcfee95e128feb2dca3ea2c2b0817cb519 (8 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): base em 3 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/agile/118-simulacao-roteiro.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
