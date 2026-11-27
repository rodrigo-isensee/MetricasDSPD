Agente destino: forge:tech-lead
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.534

## Objetivo
Docs do K-627 verdes; assistente e status salvos em docs. Ordem do dono de 27/11 15:35: no máximo 4 agentes com teste pesado ao mesmo tempo, com a carga abaixo de 8; você roda só teste leve (vitest de até 3 arquivos na pasta do pacote, tsc de um pacote, eslint e prettier dos arquivos do diff); nada de pronto, cobertura de pasta, suíte pg, playwright ou eslint do repositório, salvo se o brief pedir. Antes de aprovar ou entregar, a branch junta a develop atual. Worktree do front (as de nome front-*): o remoto é gitlab-front; as demais são do back, com o remoto origin. Git em worktree (fetch, merge, commit, push) e pnpm install rodam fora do sandbox. Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m; heredoc e programa nunca na mesma chamada (grave com Write); parecer só por Write ou Edit. Scratchpad: use uma subpasta própria com o número da etapa. Não mexa em sessões tmux nem mate processo que não seja seu (nada de tmux kill-server, kill-session, pkill ou killall); não rode find a partir de / nem de ~ (os arquivos têm caminho dado no brief). Push sempre com refspec explícito HEAD:refs/heads/<branch> (worktrees em HEAD solto).

## Entregar
- "E6.534 (tech-lead): docs do K-627 com docs:check verde na develop atual; o funcionamento do assistente do app e o status da tarde em docs/agile, pela ordem do dono (troca de conta)." (E6.534)
- (E6.534) (E5) O dono vai trocar de conta e o assistente do app some; a fila do portão segue sozinha (linha NOME|branch|-|titulo único em ~/assistente/fila20/back.txt). 1) A branch docs/118-k627-visao-diaria (worktree /home/rodrigoisensee/MetricasDSPD-wt/docs-k627, head 0c82e03ed) caiu no docs:check do caminho de docs (exit 1). Junte a develop atual (sem rebase, sem force), rode pnpm run docs:check, corrija o que for desta branch, commit e push com refspec explícito. 2) Pedido do dono: crie, da develop, a branch docs/118-assistente-e-status (worktree /home/rodrigoisensee/MetricasDSPD-wt/docs-status, git worktree add fora do sandbox) com docs/agile/assistente-do-app.md (cópia de ~/assistente/ASSISTENTE-COMO-FUNCIONA.md) e docs/agile/status-2026-11-27-tarde.md: contagem por coluna do KANBAN.md da branch docs/jarvis-2026-10-23 em /home/rodrigoisensee/Metricas/MetricasDSPD; o que está na homologação hoje (0.11.0 e swagger no back; front até W2-F9); filas (grupo 0.12.0 enfileirado às 16:44); decisões do dono de hoje (lista no Histórico de docs/pedidos/118-varredura-de-sentido.md da mesma branch, linhas DECISÃO DO DONO de 27/11); pendências do dono e do DevOps (K-627 ao DevOps, runner, K-529, PRs do GitHub); a meta do dia. docs:check verde, commit e push. 3) ponha as duas branches na fila do back (~/assistente/fila20/back.txt, fora do sandbox; tire antes a linha velha DOCS-K627 se ainda estiver lá), com título único. Relatório curto com heads e Provas.
- (E6.534) Só os docs do K-627, do assistente e do status. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: docs/architecture/, docs/ux/, docs/api/, docs/agile/, changelog.d/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.534` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 7f6b8ee73acbbb7356dbf3a466f8cb82d7b4adcc9e3f8bc381195b99b155c115 (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0038, ADR 0003, ADR 0034, ADR 0020, ADR 0023, ADR 0029, ADR 0041
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45, E6.46, E6.47, E6.48, E6.49, E6.50, E6.51, E6.52 · outras delegações
- E6.53, E6.54, E6.55, E6.56, E6.57, E6.58, E6.59, E6.60, E6.61, E6.62, E6.63, E6.64, E6.65, E6.66, E6.67, E6.68, E6.69, E6.70, E6.71, E6.72, E6.73, E6.74, E6.75, E6.76, E6.77, E6.78, E6.79, E6.80, E6.81, E6.82, E6.83, E6.84, E6.85, E6.86, E6.87, E6.88, E6.89, E6.90, E6.91, E6.92 · outras delegações
- E6.93, E6.94, E6.95, E6.96, E6.97, E6.98, E6.99, E6.100, E6.101, E6.102, E6.103, E6.104, E6.105, E6.106, E6.107, E6.108, E6.109, E6.110, E6.111, E6.112, E6.113, E6.114, E6.115, E6.116, E6.117, E6.118, E6.119, E6.120, E6.121, E6.122, E6.123, E6.124, E6.125, E6.126, E6.127, E6.128, E6.129, E6.130, E6.131, E6.132 · outras delegações
- E6.133, E6.134, E6.135, E6.136, E6.137, E6.138, E6.139, E6.140, E6.141, E6.142, E6.143, E6.144, E6.145, E6.146, E6.147, E6.148, E6.149, E6.150, E6.151, E6.152, E6.153, E6.154, E6.155, E6.156, E6.157, E6.158, E6.159, E6.160, E6.161, E6.162, E6.163, E6.164, E6.165, E6.166, E6.167, E6.168, E6.169, E6.170, E6.171, E6.172 · outras delegações
- E6.173, E6.174, E6.175, E6.176, E6.177, E6.178, E6.179, E6.180, E6.181, E6.182, E6.183, E6.184, E6.185, E6.186, E6.187, E6.188, E6.189, E6.190, E6.191, E6.192, E6.193, E6.194, E6.195, E6.196, E6.197, E6.198, E6.199, E6.200, E6.201, E6.202, E6.203, E6.204, E6.205, E6.206, E6.207, E6.208, E6.209, E6.210, E6.211, E6.212 · outras delegações
- E6.213, E6.214, E6.215, E6.216, E6.217, E6.218, E6.219, E6.220, E6.221, E6.222, E6.223, E6.224, E6.225, E6.226, E6.227, E6.228, E6.229, E6.230, E6.231, E6.232, E6.233, E6.234, E6.235, E6.236, E6.237, E6.238, E6.239, E6.240, E6.241, E6.242, E6.243, E6.244, E6.245, E6.246, E6.247, E6.248, E6.249, E6.250, E6.251, E6.252 · outras delegações
- E6.253, E6.254, E6.255, E6.256, E6.257, E6.258, E6.259, E6.260, E6.261, E6.262, E6.263, E6.264, E6.265, E6.266, E6.267, E6.268, E6.269, E6.270, E6.271, E6.272, E6.273, E6.274, E6.275, E6.276, E6.277, E6.278, E6.279, E6.280, E6.281, E6.282, E6.283, E6.284, E6.285, E6.286, E6.287, E6.288, E6.289, E6.290, E6.291, E6.292 · outras delegações
- E6.293, E6.294, E6.295, E6.296, E6.297, E6.298, E6.299, E6.300, E6.301, E6.302, E6.303, E6.304, E6.305, E6.306, E6.307, E6.308, E6.309, E6.310, E6.311, E6.312, E6.313, E6.314, E6.315, E6.316, E6.317, E6.318, E6.319, E6.320, E6.321, E6.322, E6.323, E6.324, E6.325, E6.326, E6.327, E6.328, E6.329, E6.330, E6.331, E6.332 · outras delegações
- E6.333, E6.334, E6.335, E6.336, E6.337, E6.338, E6.339, E6.340, E6.341, E6.342, E6.343, E6.344, E6.345, E6.346, E6.347, E6.348, E6.349, E6.350, E6.351, E6.352, E6.353, E6.354, E6.355, E6.356, E6.357, E6.358, E6.359, E6.360, E6.361, E6.362, E6.363, E6.364, E6.365, E6.366, E6.367, E6.368, E6.369, E6.370, E6.371, E6.372 · outras delegações
- E6.373, E6.374, E6.375, E6.376, E6.377, E6.378, E6.379, E6.380, E6.381, E6.382, E6.383, E6.384, E6.385, E6.386, E6.387, E6.388, E6.389, E6.390, E6.391, E6.392, E6.393, E6.394, E6.395, E6.396, E6.397, E6.398, E6.399, E6.400, E6.401, E6.402, E6.403, E6.404, E6.405, E6.406, E6.407, E6.408, E6.409, E6.410, E6.411, E6.412 · outras delegações
- E6.413, E6.414, E6.415, E6.416, E6.417, E6.418, E6.419, E6.420, E6.421, E6.422, E6.423, E6.424, E6.425, E6.426, E6.427, E6.428, E6.429, E6.430, E6.431, E6.432, E6.433, E6.434, E6.435, E6.436, E6.437, E6.438, E6.439, E6.440, E6.441, E6.442, E6.443, E6.444, E6.445, E6.446, E6.447, E6.448, E6.449, E6.450, E6.451, E6.452 · outras delegações
- E6.453, E6.454, E6.455, E6.456, E6.457, E6.458, E6.459, E6.460, E6.461, E6.462, E6.463, E6.464, E6.465, E6.466, E6.467, E6.468, E6.469, E6.470, E6.471, E6.472, E6.473, E6.474, E6.475, E6.476, E6.477, E6.478, E6.479, E6.480, E6.481, E6.482, E6.483, E6.484, E6.485, E6.486, E6.487, E6.488, E6.489, E6.490, E6.491, E6.492 · outras delegações
- E6.493, E6.494, E6.495, E6.496, E6.497, E6.498, E6.499, E6.500, E6.501, E6.502, E6.503, E6.504, E6.505, E6.506, E6.507, E6.508, E6.509, E6.510, E6.511, E6.512, E6.513, E6.514, E6.515, E6.516, E6.517, E6.518, E6.519, E6.520, E6.521, E6.522, E6.523, E6.524, E6.525, E6.526, E6.527, E6.528, E6.529, E6.530, E6.531, E6.532 · outras delegações
- E6.533 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/docs-k627/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
