Agente destino: forge:node-backend
Pedido: 110-ship-to-production
Tipo: codigo
Branch: feature/110-te-lotes   Base: develop   Base-sha: d6c1f11f849b66bddf90ae6bf6fa0122cb70362d
Etapa: codigo   Cobre: E2.714

## Objetivo
Plano das táticas e estratégicas: lotes L1 (T7 e EI_FL2) e L2 (E5) no mapa real.

## Entregar
- "E2.714 (node-backend): plano T e E, lotes L1 (T7 e EI_FL2) e L2 (E5) no mapa real." (E2.714)
- (E2.714, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-lotes (branch feature/110-te-lotes, base develop d6c1f11f), implemente os lotes L1 e L2 do plano docs/architecture/110-plano-taticas-estrategicas.md da branch docs/110-plano-taticas-estrategicas (leia na worktree /home/rodrigoisensee/MetricasDSPD-wt/plano-taticas-estrategicas só as seções 1, L1, L2 e 5):
  - L1: T7 e EI_FL2 entram em METRICAS_ORIGEM_REAL (packages/contratos/src/origem.ts), no padrão das linhas 31-60, com o comentário do pedido 110 e da decisão D-T7; versão de critério criterio-AAAA-MM-DD-t7-dado-real com afeta T7 e EI_FL2, em packages/metricas/src/core/criterios.ts depois da última constante e em VERSOES_DA_BIBLIOTECA;
  - L2: E5 entra no mapa real; versão criterio-AAAA-MM-DD-e5-dado-real com afeta E5.
Use a data de hoje no id (a data do merge pode mudar; o tech-lead ajusta no merge). Nenhum cálculo muda: confira em t7.ts e e5.ts que eles já usam só a base, e que o server calcula as duas pela base (fora de COM_EXTENSAO_TAMBEM). Testes: o mapa real com as três métricas e as duas versões em VERSOES_DA_BIBLIOTECA. Rode o typecheck e os testes de packages/contratos, packages/metricas e o vitest do server que cobre origem e metricas, com no máximo 2 workers. Sem commit: o worktree do back não aceita commit de agente; o assistente commita. Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: packages/contratos/src/, packages/metricas/src/, server/tests/

## Ler
- comece por `forge-check proximo 110-ship-to-production --etapa E2.714` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 49b523bb10a917fd350fa34a8ae020d1673f6acdb3d321cffbe81795e81046fb (90 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0003, ADR 0030, ADR 0035, ADR 0025, ADR 0033
- aplicáveis a E2.714 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:15): Q-6 (E2): o campo 50 Objetivo Estratégico ganha as opções Manutenção, Obrigação legal e Sem objetivo estratégico além dos objetivos, como pede o briefing; a configuração no BusinessMap é do dono ou de quem administra o quadro → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:09): Q-14a (E2, L10): projeto com o campo 50 Objetivo Estratégico vazio vira não informado, fora do denominador e contado à parte, visível no painel; Sem objetivo estratégico é a opção explícita do campo → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39 · outras delegações
- E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69, E2.70, E2.71, E2.72, E2.73, E2.74, E2.75, E2.76, E2.77, E2.78, E2.79 · outras delegações
- E2.80, E2.81, E2.82, E2.83, E2.84, E2.85, E2.86, E2.87, E2.88, E2.89, E2.90, E2.91, E2.92, E2.93, E2.94, E2.95, E2.96, E2.97, E2.98, E2.99, E2.100, E2.101, E2.102, E2.103, E2.104, E2.105, E2.106, E2.107, E2.108, E2.109, E2.110, E2.111, E2.112, E2.113, E2.114, E2.115, E2.116, E2.117, E2.118, E2.119 · outras delegações
- E2.120, E2.121, E2.122, E2.123, E2.124, E2.125, E2.126, E2.127, E2.128, E2.129, E2.130, E2.131, E2.132, E2.133, E2.134, E2.135, E2.136, E2.137, E2.138, E2.139, E2.140, E2.141, E2.142, E2.143, E2.144, E2.145, E2.146, E2.147, E2.148, E2.149, E2.150, E2.151, E2.152, E2.153, E2.154, E2.155, E2.156, E2.157, E2.158, E2.159 · outras delegações
- E2.160, E2.161, E2.162, E2.163, E2.164, E2.165, E2.166, E2.167, E2.168, E2.169, E2.170, E2.171, E2.172, E2.173, E2.174, E2.175, E2.176, E2.177, E2.178, E2.179, E2.180, E2.181, E2.182, E2.183, E2.184, E2.185, E2.186, E2.187, E2.188, E2.189, E2.190, E2.191, E2.192, E2.193, E2.194, E2.195, E2.196, E2.197, E2.198, E2.199 · outras delegações
- E2.200, E2.201, E2.202, E2.203, E2.204, E2.205, E2.206, E2.207, E2.208, E2.209, E2.210, E2.211, E2.212, E2.213, E2.214, E2.215, E2.216, E2.217, E2.218, E2.219, E2.220, E2.221, E2.222, E2.223, E2.224, E2.225, E2.226, E2.227, E2.228, E2.229, E2.230, E2.231, E2.232, E2.233, E2.234, E2.235, E2.236, E2.237, E2.238, E2.239 · outras delegações
- E2.240, E2.241, E2.242, E2.243, E2.244, E2.245, E2.246, E2.247, E2.248, E2.249, E2.250, E2.251, E2.252, E2.253, E2.254, E2.255, E2.256, E2.257, E2.258, E2.259, E2.260, E2.261, E2.262, E2.263, E2.264, E2.265, E2.266, E2.267, E2.268, E2.269, E2.270, E2.271, E2.272, E2.273, E2.274, E2.275, E2.276, E2.277, E2.278, E2.279 · outras delegações
- E2.280, E2.281, E2.282, E2.283, E2.284, E2.285, E2.286, E2.287, E2.288, E2.289, E2.290, E2.291, E2.292, E2.293, E2.294, E2.295, E2.296, E2.297, E2.298, E2.299, E2.300, E2.301, E2.302, E2.303, E2.304, E2.305, E2.306, E2.307, E2.308, E2.309, E2.310, E2.311, E2.312, E2.313, E2.314, E2.315, E2.316, E2.317, E2.318, E2.319 · outras delegações
- E2.320, E2.321, E2.322, E2.323, E2.324, E2.325, E2.326, E2.327, E2.328, E2.329, E2.330, E2.331, E2.332, E2.333, E2.334, E2.335, E2.336, E2.337, E2.338, E2.339, E2.340, E2.341, E2.342, E2.343, E2.344, E2.345, E2.346, E2.347, E2.348, E2.349, E2.350, E2.351, E2.352, E2.353, E2.354, E2.355, E2.356, E2.357, E2.358, E2.359 · outras delegações
- E2.360, E2.361, E2.362, E2.363, E2.364, E2.365, E2.366, E2.367, E2.368, E2.369, E2.370, E2.371, E2.372, E2.373, E2.374, E2.375, E2.376, E2.377, E2.378, E2.379, E2.380, E2.381, E2.382, E2.383, E2.384, E2.385, E2.386, E2.387, E2.388, E2.389, E2.390, E2.391, E2.392, E2.393, E2.394, E2.395, E2.396, E2.397, E2.398, E2.399 · outras delegações
- E2.400, E2.401, E2.402, E2.403, E2.404, E2.405, E2.406, E2.407, E2.408, E2.409, E2.410, E2.411, E2.412, E2.413, E2.414, E2.415, E2.416, E2.417, E2.418, E2.419, E2.420, E2.421, E2.422, E2.423, E2.424, E2.425, E2.426, E2.427, E2.428, E2.429, E2.430, E2.431, E2.432, E2.433, E2.434, E2.435, E2.436, E2.437, E2.438, E2.439 · outras delegações
- E2.440, E2.441, E2.442, E2.443, E2.444, E2.445, E2.446, E2.447, E2.448, E2.449, E2.450, E2.451, E2.452, E2.453, E2.454, E2.455, E2.456, E2.457, E2.458, E2.459, E2.460, E2.461, E2.462, E2.463, E2.464, E2.465, E2.466, E2.467, E2.468, E2.469, E2.470, E2.471, E2.472, E2.473, E2.474, E2.475, E2.476, E2.477, E2.478, E2.479 · outras delegações
- E2.480, E2.481, E2.482, E2.483, E2.484, E2.485, E2.486, E2.487, E2.488, E2.489, E2.490, E2.491, E2.492, E2.493, E2.494, E2.495, E2.496, E2.497, E2.498, E2.499, E2.500, E2.501, E2.502, E2.503, E2.504, E2.505, E2.506, E2.507, E2.508, E2.509, E2.510, E2.511, E2.512, E2.513, E2.514, E2.515, E2.516, E2.517, E2.518, E2.519 · outras delegações
- E2.520, E2.521, E2.522, E2.523, E2.524, E2.525, E2.526, E2.527, E2.528, E2.529, E2.530, E2.531, E2.532, E2.533, E2.534, E2.535, E2.536, E2.537, E2.538, E2.539, E2.540, E2.541, E2.542, E2.543, E2.544, E2.545, E2.546, E2.547, E2.548, E2.549, E2.550, E2.551, E2.552, E2.553, E2.554, E2.555, E2.556, E2.557, E2.558, E2.559 · outras delegações
- E2.560, E2.561, E2.562, E2.563, E2.564, E2.565, E2.566, E2.567, E2.568, E2.569, E2.570, E2.571, E2.572, E2.573, E2.574, E2.575, E2.576, E2.577, E2.578, E2.579, E2.580, E2.581, E2.582, E2.583, E2.584, E2.585, E2.586, E2.587, E2.588, E2.589, E2.590, E2.591, E2.592, E2.593, E2.594, E2.595, E2.596, E2.597, E2.598, E2.599 · outras delegações
- E2.600, E2.601, E2.602, E2.603, E2.604, E2.605, E2.606, E2.607, E2.608, E2.609, E2.610, E2.611, E2.612, E2.613, E2.614, E2.615, E2.616, E2.617, E2.618, E2.619, E2.620, E2.621, E2.622, E2.623, E2.624, E2.625, E2.626, E2.627, E2.628, E2.629, E2.630, E2.631, E2.632, E2.633, E2.634, E2.635, E2.636, E2.637, E2.638, E2.639 · outras delegações
- E2.640, E2.641, E2.642, E2.643, E2.644, E2.645, E2.646, E2.647, E2.648, E2.649, E2.650, E2.651, E2.652, E2.653, E2.654, E2.655, E2.656, E2.657, E2.658, E2.659, E2.660, E2.661, E2.662, E2.663, E2.664, E2.665, E2.666, E2.667, E2.668, E2.669, E2.670, E2.671, E2.672, E2.673, E2.674, E2.675, E2.676, E2.677, E2.678, E2.679 · outras delegações
- E2.680, E2.681, E2.682, E2.683, E2.684, E2.685, E2.686, E2.687, E2.688, E2.689, E2.690, E2.691, E2.692, E2.693, E2.694, E2.695, E2.696, E2.697, E2.698, E2.699, E2.700, E2.701, E2.702, E2.703, E2.704, E2.705, E2.706, E2.707, E2.708, E2.709, E2.710, E2.711, E2.712, E2.713 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `pnpm -r run typecheck` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-lotes/packages/contratos/src/origem.ts`

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
