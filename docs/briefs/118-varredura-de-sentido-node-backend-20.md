Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E6.35

## Objetivo
Grupo BD: diagnóstico da Sustentação no back.

## Entregar
- "E6.35 (node-backend): grupo BD, diagnóstico da Sustentação no back: K-707, K-708, K-711, K-713 e K-733, sem mudar código." (E6.35)
- (E6.35) (E3) (E5) Ordem do dono coloque para fazer e plano em /home/rodrigoisensee/pedidos-assistente/plano-correcoes-118-jarvis.md (grupo BD). Leia a seção S3 do arquivo de triagem 118 em docs/qa (N23, N24, N27, N29) e /home/rodrigoisensee/pedidos-assistente/exploratorio-118/S3-sustentacao.md, a avaliação da simulação docs/agile/118-simulacao-avaliacao.md (grupo PROC) e o KANBAN.md (K-707 S7 com fora maior que o recorte e ajustes diferentes do S3; K-708 bases do S2 e do S4 que não fecham em 12 meses; K-711 reincidência que o S12 nega e o S8 publica; K-713 contagens do S10, do S11 e do cabeçalho; K-733 grupo PROC no S6). Diagnostique pelo código, na worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/ba-sust (develop com o grupo BA (outro repositório)): para cada cartão, a causa provável, se é defeito, definição diferente que a tela deve explicar ou dado de origem, e o conserto provável. Confira no bloco Decisões dos pedidos 113, 115 e 118 se há decisão do dono que já responde (por exemplo a 15b sobre o S7 contar todas as naturezas). Escreva em docs/tecnica/118-bd-diagnostico.md (neste repositório MetricasDSPD), com as consultas GET de contagem que o assistente pode rodar para confirmar e, se algo depender de regra de negócio, a pergunta ao dono com opções 1a e 1b. Acelerato nunca se mistura com BusinessMap. Não mude código. Sem commit.
- (E6.35) Os consertos vêm depois. (E1) (E2) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.35` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13, E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19 · outras delegações
- E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/pedidos/118-varredura-de-sentido.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
