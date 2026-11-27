Agente destino: forge:node-backend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Etapa: codigo   Cobre: E1.570

## Objetivo
Volta do K-577 L1: deixar o verificador verde na árvore integrada. Ordem do dono de 27/11 07:50: não há mais pausa por lote; rode os testes que precisar (no front, rode também a cobertura dos arquivos que você tocou com os testes da pasta, porque o pronto exige 100% de branches). Worktree do front: o remoto é gitlab-front (não origin). Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m; heredoc e programa nunca na mesma chamada (grave com Write). Scratchpad compartilhado: use uma subpasta própria com o número da etapa. Autor: eslint, prettier --check nos arquivos do diff e tsc -b do pacote (no front, tsc -b em web, que inclui os testes) com rc 0 antes do commit (os MRs do front não têm pipeline que pegue isso).

## Entregar
- "E1.570 (node-backend): volta do K-577 L1 (lint das ferramentas, teste do Acelerato que importa o BusinessMap e mutante sobrevivente)." (E1.570)
- (E1.570) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/k577-l1 (branch chore/112-k577-l1-fronteiras, head local 4ab799083 com o merge da develop af8c7c6ac, ainda sem push; links de node_modules já reapontados). Review (docs/reviews/112-k577-l1-fronteiras.md desta worktree) reprovado: A4, eslint . falha em tools/fronteiras/hash-base-mock.mjs e verificar-fronteiras.mjs (was not found by the project service): acerte o eslint.config.js. A5, o verificador acusa packages/metricas/src/acelerato/incidente.test.ts:5 e :6, que importam ../businessmap/indice e ../businessmap/testing só para montar o ContextosMetricas do calcularMetrica. Encaminhamento técnico (o teste não mistura cálculo; o review revalida e, se discordar, vira pergunta ao dono): nenhuma isenção para teste; o teste sai de acelerato/ para um lugar neutro que já monta os dois contextos (por exemplo junto de calcular, em packages/metricas/src), ou ganha um auxiliar neutro de contexto vazio; nenhuma asserção muda. A6 recomendado: o mutante || !comGlobais.includes(nome) sobrevive; um caso que o mate. Entregar: as três correções em commits próprios; node tools/fronteiras/verificar-fronteiras.mjs rc 0; bash scripts/fronteiras.test.sh ok; pnpm run pronto rc 0; commit fora do sandbox e push com o nome explícito para origin.
- (E1.570) Só o K-577 L1. (E1) (E3) nada aqui.
- arquivos: tools/, packages/metricas/src/, eslint.config.js

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.570` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 33d6fe403b937a3dcce41ec054f43a1767594a6cb642c5e00424b54ce6dc2bb7 (47 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0036, ADR 0037, ADR 0038, ADR 0032, ADR 0034, ADR 0030, ADR 0021, ADR 0023, ADR 0013, ADR 0003
- aplicáveis a E1.570 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-22 06:14): "9A (corte P2: quando a janela de 12 semanas não cabe inteira depois de 01/01/2026, a estatística não sai; contagens e séries aparecem com a marca dados desde 01/01/2026; 12m e período personalizado começam no máximo em 01/01/2026; E1 sem comparação anual até 25/03/2027)" · atributos: confere=seguro; forge=0.47.14
- DECISÃO DO DONO (2026-11-22 06:36): "15a (corte P6: versão de critério e calibração só nas métricas cujo valor muda: E1, T11, tendência do fluxo e Apontamento; as outras ganham a marca dados desde 01/01/2025 quando o período cruza o corte)" · atributos: confere=seguro; forge=0.47.14
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40, E1.41, E1.52, E1.53 · outras delegações
- E1.54, E1.55, E1.56, E1.57, E1.58, E1.60, E1.63, E1.69, E1.70, E1.71, E1.72, E1.73, E1.74, E1.75, E1.79, E1.81, E1.82, E1.84, E1.85, E1.87, E1.89, E1.90, E1.91, E1.92, E1.93, E1.94, E1.95, E1.96, E1.97, E1.98, E1.99, E1.100, E1.101, E1.102, E1.103, E1.104, E1.105, E1.106, E1.107, E1.108 · outras delegações
- E1.109, E1.110, E1.111, E1.112, E1.113, E1.114, E1.115, E1.116, E1.117, E1.118, E1.119, E1.120, E1.122, E1.123, E1.124, E1.125, E1.126, E1.127, E1.128, E1.129, E1.130, E1.131, E1.132, E1.133, E1.134, E1.135, E1.136, E1.138, E1.139, E1.140, E1.141, E1.142, E1.143, E1.144, E1.145, E1.146, E1.147, E1.148, E1.149, E1.150 · outras delegações
- E1.152, E1.153, E1.154, E1.155, E1.156, E1.157, E1.158, E1.159, E1.160, E1.161, E1.162, E1.163, E1.164, E1.165, E1.166, E1.167, E1.168, E1.169, E1.170, E1.171, E1.172, E1.173, E1.174, E1.175, E1.176, E1.177, E1.178, E1.179, E1.180, E1.181, E1.182, E1.183, E1.184, E1.185, E1.186, E1.187, E1.188, E1.189, E1.190, E1.191 · outras delegações
- E1.192, E1.193, E1.194, E1.195, E1.196, E1.197, E1.198, E1.199, E1.200, E1.201, E1.202, E1.203, E1.204, E1.205, E1.206, E1.207, E1.208, E1.209, E1.210, E1.211, E1.212, E1.213, E1.214, E1.215, E1.219, E1.220, E1.221, E1.222, E1.223, E1.224, E1.225, E1.226, E1.227, E1.228, E1.229, E1.230, E1.231, E1.232, E1.233, E1.234 · outras delegações
- E1.235, E1.236, E1.237, E1.238, E1.239, E1.240, E1.244, E1.245, E1.246, E1.247, E1.248, E1.249, E1.251, E1.252, E1.253, E1.254, E1.255, E1.256, E1.257, E1.258, E1.259, E1.260, E1.261, E1.262, E1.263, E1.264, E1.265, E1.266, E1.267, E1.268, E1.269, E1.270, E1.271, E1.272, E1.273, E1.274, E1.275, E1.276, E1.277, E1.278 · outras delegações
- E1.279, E1.280, E1.281, E1.282, E1.283, E1.284, E1.285, E1.286, E1.287, E1.288, E1.289, E1.290, E1.291, E1.292, E1.293, E1.294, E1.295, E1.296, E1.297, E1.298, E1.299, E1.300, E1.301, E1.302, E1.303, E1.304, E1.305, E1.306, E1.307, E1.308, E1.309, E1.310, E1.311, E1.312, E1.313, E1.314, E1.315, E1.316, E1.317, E1.318 · outras delegações
- E1.319, E1.320, E1.321, E1.322, E1.323, E1.324, E1.325, E1.326, E1.327, E1.328, E1.329, E1.330, E1.331, E1.332, E1.333, E1.334, E1.336, E1.337, E1.338, E1.342, E1.343, E1.344, E1.347, E1.349, E1.350, E1.351, E1.352, E1.359, E1.360, E1.361, E1.362, E1.363, E1.364, E1.365, E1.366, E1.367, E1.368, E1.369, E1.370, E1.371 · outras delegações
- E1.372, E1.373, E1.374, E1.376, E1.377, E1.378, E1.379, E1.380, E1.382, E1.383, E1.384, E1.385, E1.386, E1.388, E1.389, E1.390, E1.391, E1.392, E1.393, E1.394, E1.397, E1.398, E1.399, E1.400, E1.401, E1.402, E1.404, E1.405, E1.406, E1.407, E1.409, E1.411, E1.412, E1.413, E1.414, E1.416, E1.418, E1.419, E1.420, E1.427 · outras delegações
- E1.428, E1.429, E1.433, E1.434, E1.435, E1.436, E1.437, E1.438, E1.439, E1.446, E1.447, E1.448, E1.449, E1.450, E1.452, E1.453, E1.454, E1.455, E1.456, E1.457, E1.459, E1.460, E1.461, E1.462, E1.463, E1.464, E1.465, E1.466, E1.467, E1.468, E1.469, E1.470, E1.471, E1.472, E1.473, E1.474, E1.475, E1.484, E1.486, E1.487 · outras delegações
- E1.488, E1.489, E1.490, E1.494, E1.495, E1.496, E1.497, E1.498, E1.499, E1.500, E1.502, E1.503, E1.504, E1.505, E1.506, E1.508, E1.509, E1.510, E1.511, E1.512, E1.513, E1.514, E1.515, E1.516, E1.517, E1.518, E1.519, E1.520, E1.522, E1.523, E1.525, E1.526, E1.527, E1.528, E1.531, E1.533, E1.534, E1.535, E1.536, E1.537 · outras delegações
- E1.538, E1.539, E1.540, E1.541, E1.542, E1.543, E1.544, E1.545, E1.546, E1.547, E1.548, E1.549, E1.550, E1.551, E1.552, E1.553, E1.554, E1.555, E1.556, E1.557, E1.558, E1.559, E1.560, E1.561, E1.562, E1.563, E1.564, E1.565, E1.566, E1.567, E1.568, E1.569, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8 · outras delegações
- E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49 · outras delegações
- E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69, E2.70, E2.71, E2.73, E2.74, E2.75, E2.76, E2.77, E2.78 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k577-l1/package.json · existe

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
