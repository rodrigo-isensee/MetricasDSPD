Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E6.13

## Objetivo
K-747 no front: diagnóstico do cabeçalho do O15.

## Entregar
- "E6.13 (react-frontend): K-747 no front, diagnóstico de onde o cabeçalho do O15 pode mostrar a base do O18, sem mudar código." (E6.13)
- (E6.13) (E5) O assistente consultou a homolog (/home/rodrigoisensee/pedidos-assistente/exploratorio-118/k747-consulta.md): a API do O15 com equipe=analytics devolve base bugs registrados, n 0, bugsSemFase 5; a do O18 devolve cards entregues, n 335, complemento 0 bugs vinculados. A API está certa. Na tela, o achado S1 mostrou no O15 a base do O18. O diagnóstico do servidor está em docs/tecnica/118-k747-diagnostico.md (neste repositório MetricasDSPD). Pelo código do front, na worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/front-115-k661 (develop do front (outro repositório)): o CartaoO15, o selo do cabeçalho e o que mais lê p.base no Operacional; se algum ponto monta o cabeçalho do O15 com dados do O18 (props trocadas, chave de consulta, cartão composto); e o texto que o O15 mostra quando n é 0 e bugsSemFase é 5. Acrescente uma seção Front ao mesmo documento docs/tecnica/118-k747-diagnostico.md, com o conserto provável. Não mude código. Sem commit.
- (E6.13) O conserto vem depois. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/tecnica/118-k747-diagnostico.md · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
