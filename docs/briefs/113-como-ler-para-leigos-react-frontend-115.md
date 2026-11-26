Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Etapa: codigo   Cobre: E18.438

## Objetivo
Volta da tela do K-600: link de node_modules, corte da L5b3 e testes do QA.

## Entregar
- "E18.438 (react-frontend): volta da tela do K-600 pelo review E18.433: L5b1 sem o link de node_modules versionado; L5b3 cortada em L5b3a e L5b3b; recomendados do QA E18.434." (E18.438)
- (E18.438) Volta da tela do K-600 pelo review E18.433 e pelo QA E18.434 (pareceres na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-k600-l5a, docs/reviews/113-k600-l5*.md e docs/qa/113-k600-l5*.md). (1) L5b1, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-k600-l5b1 (branch feature/113-k600-l5b1-seletor, head 932979c (outro repositório)): o commit versiona web/node_modules (link simbólico); tire do índice (git rm --cached web/node_modules) e faça o .gitignore ignorar node_modules também como link; as partes seguintes (L5b2 18dda35 (outro repositório), L5b3 102ebb3 (outro repositório)) são refeitas em cima, sem o link. (2) L5b3, worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-k600-l5b3: corte em L5b3a (faixa do link antigo) e L5b3b (notas do modo e marca de critério), cada uma até 150 linhas, em branches novas em série (feature/113-k600-l5b3a-link e feature/113-k600-l5b3b-notas); acrescente os testes recomendados do QA (M13: nota e aviso não aparecem no modo Por projeto; M9: marca depois do período não aparece). (3) A L5a sai com o nome novo feature/113-k600-l5a-estado (sem force push). O A3 da L5a (contratos 0.6.0 recusa modo) espera a publicação dos pacotes 0.8.0: não mexa. Prepare node_modules próprio em cada worktree (pnpm install --offline --frozen-lockfile, fora do sandbox se preciso; sem links entre worktrees). Vitest dos arquivos do apontamento com --maxWorkers=1 e só com 3 GB ou mais na coluna available; typecheck, eslint e prettier. Commits locais, sem push. (E6) nada aqui. (E7) nada aqui.
- (E18.438) O A3 da L5a espera os pacotes 0.8.0.
- arquivos: web/src/features/apontamento/, .gitignore

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E18.438` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 89218ced4433dc69380d2077fb05145ac122c14ebee9babe3195ec4b5fb3debb (72 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0039, ADR 0020, ADR 0032, ADR 0003, ADR 0013, ADR 0023, ADR 0033, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E3.20, E3.21, E3.22, E3.23, E3.24, E3.25, E3.26, E3.27, E3.28, E3.29, E3.30, E3.31, E3.32, E3.33, E3.34, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8 · outras delegações
- E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E8.8, E9.1, E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E10.6, E10.7, E10.8, E10.9, E10.10, E10.11, E10.12, E10.13, E10.14, E10.15, E10.16, E10.17, E10.18, E10.19, E10.20, E10.21, E10.22, E10.23 · outras delegações
- E10.24, E10.25, E10.26, E10.27, E10.28, E10.29, E10.30, E10.31, E10.32, E10.33, E10.34, E10.35, E10.36, E10.37, E10.38, E10.39, E10.40, E10.41, E10.42, E10.43, E10.44, E10.45, E10.46, E10.47, E10.48, E10.49, E10.50, E10.51, E10.52, E10.53, E10.54, E10.55, E10.56, E10.57, E10.58, E10.59, E10.60, E10.61, E10.62, E10.63 · outras delegações
- E10.64, E10.65, E10.66, E10.67, E10.68, E10.69, E10.70, E11.1, E11.2, E11.3, E11.4, E11.5, E11.6, E11.7, E11.8, E11.9, E11.10, E11.11, E11.12, E11.13, E11.14, E11.15, E11.16, E11.17, E11.18, E11.19, E11.20, E11.21, E11.22, E11.23, E11.24, E11.25, E11.26, E11.27, E11.28, E11.29, E11.30, E11.31, E11.32, E11.33 · outras delegações
- E11.34, E11.35, E12.1, E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E12.9, E12.10, E12.11, E12.12, E12.13, E12.14, E12.15, E12.16, E12.17, E12.18, E12.19, E12.20, E12.21, E12.22, E12.23, E12.24, E12.25, E12.26, E12.27, E12.28, E12.29, E12.30, E12.31, E12.32, E12.33, E13.1, E13.2, E13.3, E13.4, E13.5 · outras delegações
- E13.6, E13.7, E13.8, E13.9, E13.10, E13.11, E13.12, E13.20, E13.21, E13.22, E13.23, E13.24, E13.25, E13.26, E13.27, E13.28, E13.29, E13.30, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E15.7, E15.8, E15.9, E15.10, E15.11, E15.12, E15.13, E15.14, E15.15, E15.16, E15.17, E15.18, E15.19 · outras delegações
- E15.20, E15.21, E15.22, E15.23, E15.24, E15.25, E15.26, E15.27, E16.1, E16.2, E16.3, E16.4, E16.5, E16.6, E16.7, E16.8, E16.9, E16.10, E16.11, E16.12, E16.13, E16.14, E16.15, E16.16, E16.17, E16.18, E16.19, E16.20, E16.21, E16.22, E16.23, E16.24, E16.25, E16.26, E16.27, E16.28, E16.29, E16.30, E16.31, E16.32 · outras delegações
- E16.33, E16.34, E17.1, E17.2, E17.3, E17.4, E17.5, E17.6, E17.7, E17.8, E17.9, E17.10, E17.11, E17.12, E18.1, E18.2, E18.3, E18.4, E18.5, E18.6, E18.7, E18.8, E18.10, E18.11, E18.12, E18.13, E18.14, E18.16, E18.17, E18.18, E18.19, E18.20, E18.21, E18.22, E18.23, E18.24, E18.25, E18.26, E18.27, E18.28 · outras delegações
- E18.29, E18.30, E18.31, E18.32, E18.33, E18.34, E18.35, E18.36, E18.37, E18.38, E18.39, E18.40, E18.41, E18.42, E18.43, E18.44, E18.45, E18.46, E18.47, E18.48, E18.49, E18.50, E18.51, E18.52, E18.53, E18.54, E18.55, E18.56, E18.57, E18.58, E18.59, E18.60, E18.61, E18.62, E18.63, E18.64, E18.65, E18.66, E18.67, E18.68 · outras delegações
- E18.69, E18.70, E18.71, E18.72, E18.73, E18.74, E18.75, E18.76, E18.77, E18.78, E18.79, E18.80, E18.81, E18.82, E18.83, E18.84, E18.85, E18.86, E18.87, E18.88, E18.89, E18.90, E18.91, E18.92, E18.93, E18.94, E18.95, E18.96, E18.97, E18.98, E18.99, E18.100, E18.101, E18.102, E18.103, E18.104, E18.105, E18.106, E18.107, E18.108 · outras delegações
- E18.109, E18.110, E18.111, E18.112, E18.113, E18.114, E18.115, E18.116, E18.117, E18.118, E18.119, E18.120, E18.121, E18.122, E18.123, E18.124, E18.125, E18.126, E18.127, E18.128, E18.129, E18.130, E18.131, E18.132, E18.133, E18.134, E18.135, E18.136, E18.137, E18.138, E18.139, E18.140, E18.141, E18.142, E18.143, E18.144, E18.145, E18.146, E18.147, E18.148 · outras delegações
- E18.149, E18.150, E18.151, E18.152, E18.153, E18.154, E18.155, E18.156, E18.157, E18.158, E18.159, E18.160, E18.161, E18.162, E18.163, E18.164, E18.165, E18.166, E18.167, E18.168, E18.169, E18.170, E18.171, E18.172, E18.173, E18.174, E18.175, E18.176, E18.177, E18.178, E18.179, E18.180, E18.181, E18.182, E18.183, E18.184, E18.185, E18.186, E18.187, E18.188 · outras delegações
- E18.189, E18.190, E18.191, E18.192, E18.193, E18.194, E18.195, E18.196, E18.197, E18.198, E18.199, E18.200, E18.201, E18.202, E18.203, E18.204, E18.205, E18.206, E18.207, E18.208, E18.209, E18.210, E18.211, E18.212, E18.213, E18.214, E18.215, E18.216, E18.217, E18.218, E18.219, E18.220, E18.221, E18.222, E18.223, E18.224, E18.225, E18.226, E18.227, E18.228 · outras delegações
- E18.229, E18.230, E18.231, E18.232, E18.233, E18.234, E18.235, E18.236, E18.237, E18.238, E18.239, E18.240, E18.241, E18.242, E18.243, E18.244, E18.245, E18.246, E18.247, E18.248, E18.249, E18.250, E18.251, E18.252, E18.253, E18.254, E18.255, E18.256, E18.257, E18.258, E18.259, E18.260, E18.261, E18.262, E18.263, E18.264, E18.265, E18.266, E18.267, E18.268 · outras delegações
- E18.269, E18.270, E18.271, E18.272, E18.273, E18.274, E18.275, E18.276, E18.277, E18.278, E18.279, E18.280, E18.281, E18.282, E18.283, E18.284, E18.285, E18.286, E18.287, E18.288, E18.289, E18.290, E18.291, E18.292, E18.293, E18.294, E18.295, E18.296, E18.297, E18.298, E18.299, E18.300, E18.301, E18.302, E18.303, E18.304, E18.305, E18.306, E18.307, E18.308 · outras delegações
- E18.309, E18.310, E18.311, E18.312, E18.313, E18.314, E18.315, E18.316, E18.317, E18.318, E18.319, E18.320, E18.321, E18.322, E18.323, E18.324, E18.325, E18.326, E18.327, E18.328, E18.329, E18.330, E18.331, E18.332, E18.333, E18.334, E18.335, E18.336, E18.337, E18.338, E18.339, E18.340, E18.341, E18.342, E18.343, E18.344, E18.345, E18.346, E18.347, E18.348 · outras delegações
- E18.349, E18.350, E18.351, E18.352, E18.353, E18.354, E18.355, E18.356, E18.357, E18.358, E18.359, E18.360, E18.361, E18.362, E18.363, E18.364, E18.365, E18.366, E18.367, E18.368, E18.369, E18.370, E18.371, E18.372, E18.373, E18.374, E18.375, E18.376, E18.377, E18.378, E18.379, E18.380, E18.381, E18.382, E18.383, E18.384, E18.385, E18.386, E18.387, E18.388 · outras delegações
- E18.389, E18.390, E18.391, E18.392, E18.393, E18.394, E18.395, E18.396, E18.397, E18.398, E18.399, E18.400, E18.401, E18.402, E18.403, E18.404, E18.405, E18.406, E18.407, E18.408, E18.409, E18.410, E18.411, E18.412, E18.413, E18.414, E18.415, E18.416, E18.417, E18.418, E18.419, E18.420, E18.421, E18.422, E18.423, E18.424, E18.425, E18.426, E18.427, E18.428 · outras delegações
- E18.429, E18.430, E18.431, E18.432, E18.433, E18.434, E18.435, E18.436, E18.437 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-k600-l5a/web/package.json · existe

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
