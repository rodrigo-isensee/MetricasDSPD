Agente destino: forge:node-backend
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: feature/099-d4-s1-primeiro-atendimento   Base: develop   Base-sha: 55308e88480204cdeb5cefbf67338980aed8a0bb
Etapa: codigo   Cobre: E3.217

## Objetivo
O S1 da Sustentação mostra o primeiro atendimento e a restauração com dado real.

## Entregar
- "E3.217 (node-backend): S1 Primeiro atendimento e restauração, lote D4: projetar primeiro_atendimento_em em dspd_ac.dim_chamado a partir de data_primeiro_comentario, pela Q-099-5b = A (a coluna já está na lista lida, listas-fechadas.ts perto da linha 20), e o S1 no mapa real; a unidade de cada prazo e o dia de 8 h 48 já estão na develop. Na feature/099-d4-s1-primeiro-atendimento." (E3.217)
- (E3.217, E3) (E4) nada aqui. O lote está na linha acima. Worktree /home/rodrigoisensee/MetricasDSPD-052g (reservada). Fonte: o lote no plano docs/analises/099-dado-real-operacional.md (origin/develop) e /home/rodrigoisensee/pedidos-assistente/ordem-da-noite-099.md §2. Fora do sandbox: git fetch; git switch --no-track -c feature/099-d4-s1-primeiro-atendimento origin/develop; confira a branch antes de cada commit. METRICAS_ORIGEM_REAL (ADR 0026 P3) num commit separado, por último. Regras invioláveis do CLAUDE.md; vitest --maxWorkers=2 só nos arquivos tocados; banco local proibido; CHANGELOG. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-d4-s1-primeiro-atendimento. CI: uma consulta. Sem PR.
- arquivos: packages/, server/, web/src/, docs/api/, CHANGELOG.md

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até 4e5c53ceea3fb4895905acc0283d006e4359d0dacb39b0e4fabf17c778787978 (39 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0013, ADR 0026, ADR 0028, ADR 0020, ADR 0003

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (softwa…" · outra
- "E2.1 (react-…" · outra
- "E2.2 (softwa…" · outra
- "E2.3 (tech-l…" · outra
- "E2.4 (qa-eng…" · outra
- "E2.5 (tech-l…" · outra
- "E2.6 (react-…" · outra
- "E2.7 (tech-l…" · outra
- "E2.8 (qa-eng…" · outra
- "E2.9 (tech-l…" · outra
- "E2.10 (react-…" · outra
- "E2.11 (node-b…" · outra
- "E2.12 (tech-l…" · outra
- "E2.13 (qa-eng…" · outra
- "E2.14 (tech-l…" · outra
- "E2.15 (react-…" · outra
- "E2.16 (ux-des…" · outra
- "E2.17 (ux-des…" · outra
- "E2.18 (react-…" · outra
- "E2.19 (ux-des…" · outra
- "E2.20 (react-…" · outra
- "E2.21 (securi…" · outra
- "E2.22 (ux-des…" · outra
- "E2.23 (ux-des…" · outra
- "E2.24 (ux-des…" · outra
- "E3.1 (devops…" · outra
- "E3.2 (securi…" · outra
- "E3.3 (tech-l…" · outra
- "E3.4 (qa-eng…" · outra
- "E3.5 (devops…" · outra
- "E3.6 (securi…" · outra
- "E3.7 (qa-eng…" · outra
- "E3.8 (tech-l…" · outra
- "E3.9 (devops…" · outra
- "E3.10 (qa-eng…" · outra
- "E3.11 (qa-eng…" · outra
- "E3.12 (react-…" · outra
- "E3.13 (react-…" · outra
- "E3.14 (react-…" · outra
- "E3.15 (node-b…" · outra
- "E3.16 (softwa…" · outra
- "E3.17 (softwa…" · outra
- "E3.18 (react-…" · outra
- "E3.19 (node-b…" · outra
- "E3.20 (node-b…" · outra
- "E3.21 (softwa…" · outra
- "E3.22 (qa-eng…" · outra
- "E3.23 (softwa…" · outra
- "E3.24 (devops…" · outra
- "E3.25 (node-b…" · outra
- "E3.26 (ux-des…" · outra
- "E3.27 (tech-l…" · outra
- "E3.28 (tech-l…" · outra
- "E3.29 (tech-l…" · outra
- "E3.30 (qa-eng…" · outra
- "E3.31 (securi…" · outra
- "E3.32 (node-b…" · outra
- "E3.33 (node-b…" · outra
- "E3.34 (qa-eng…" · outra
- "E3.35 (tech-l…" · outra
- "E3.36 (securi…" · outra
- "E3.37 (tech-l…" · outra
- "E3.38 (qa-eng…" · outra
- "E3.39 (securi…" · outra
- "E3.40 (tech-l…" · outra
- "E3.41 (qa-eng…" · outra
- "E3.42 (tech-l…" · outra
- "E3.43 (node-b…" · outra
- "E3.44 (tech-l…" · outra
- "E3.45 (qa-eng…" · outra
- "E3.46 (react-…" · outra
- "E3.47 (tech-l…" · outra
- "E3.48 (qa-eng…" · outra
- "E3.49 (tech-l…" · outra
- "E3.50 (node-b…" · outra
- "E3.51 (tech-l…" · outra
- "E3.52 (node-b…" · outra
- "E3.53 (tech-l…" · outra
- "E3.54 (qa-eng…" · outra
- "E3.55 (tech-l…" · outra
- "E3.56 (softwa…" · outra
- "E3.57 (node-b…" · outra
- "E3.58 (node-b…" · outra
- "E3.59 (react-…" · outra
- "E3.60 (node-b…" · outra
- "E3.61 (node-b…" · outra
- "E3.62 (node-b…" · outra
- "E3.63 (tech-l…" · outra
- "E3.64 (qa-eng…" · outra
- "E3.65 (securi…" · outra
- "E3.66 (tech-l…" · outra
- "E3.67 (tech-l…" · outra
- "E3.68 (qa-eng…" · outra
- "E3.69 (node-b…" · outra
- "E3.70 (qa-eng…" · outra
- "E3.71 (react-…" · outra
- "E3.72 (node-b…" · outra
- "E3.73 (tech-l…" · outra
- "E3.74 (qa-eng…" · outra
- "E3.75 (ux-des…" · outra
- "E3.76 (securi…" · outra
- "E3.77 (ux-des…" · outra
- "E3.78 (tech-l…" · outra
- "E3.79 (qa-eng…" · outra
- "E3.80 (tech-l…" · outra
- "E3.81 (qa-eng…" · outra
- "E3.82 (react-…" · outra
- "E3.83 (tech-l…" · outra
- "E3.84 (react-…" · outra
- "E3.85 (tech-l…" · outra
- "E3.86 (qa-eng…" · outra
- "E3.87 (ux-des…" · outra
- "E3.88 (tech-l…" · outra
- "E3.89 (tech-l…" · outra
- "E3.90 (tech-l…" · outra
- "E3.91 (qa-eng…" · outra
- "E3.92 (tech-l…" · outra
- "E3.93 (node-b…" · outra
- "E3.94 (tech-l…" · outra
- "E3.95 (qa-eng…" · outra
- "E3.96 (tech-l…" · outra
- "E3.97 (qa-eng…" · outra
- "E3.98 (ux-des…" · outra
- "E3.99 (node-b…" · outra
- "E3.100 (qa-eng…" · outra
- "E3.101 (tech-l…" · outra
- "E3.102 (softwa…" · outra
- "E3.103 (react-…" · outra
- "E3.104 (react-…" · outra
- "E3.105 (tech-l…" · outra
- "E3.106 (qa-eng…" · outra
- "E3.107 (tech-l…" · outra
- "E3.108 (qa-eng…" · outra
- "E3.109 (assist…" · etapa de outra delegação; continua no pedido
- "E3.110 (agile-…" · outra
- "E3.111 (node-b…" · outra
- "E3.112 (node-b…" · outra
- "E3.113 (react-…" · outra
- "E3.114 (tech-l…" · outra
- "E3.115 (qa-eng…" · outra
- "E3.116 (tech-l…" · outra
- "E3.117 (qa-eng…" · outra
- "E3.118 (securi…" · outra
- "E3.119 (tech-l…" · outra
- "E3.120 (qa-eng…" · outra
- "E3.121 (securi…" · outra
- "E3.122 (tech-l…" · outra
- "E3.123 (tech-l…" · outra
- "E3.124 (node-b…" · outra
- "E3.125 (tech-l…" · outra
- "E3.126 (qa-eng…" · outra
- "E3.127 (react-…" · outra
- "E3.128 (tech-l…" · outra
- "E3.129 (tech-l…" · outra
- "E3.130 (qa-eng…" · outra
- "E3.131 (tech-l…" · outra
- "E3.132 (qa-eng…" · outra
- "E3.133 (react-…" · outra
- "E3.134 (tech-l…" · outra
- "E3.135 (qa-eng…" · outra
- "E3.136 (node-b…" · outra
- "E3.137 (node-b…" · outra
- "E3.138 (node-b…" · outra
- "E3.139 (react-…" · outra
- "E3.140 (softwa…" · outra
- "E3.141 (tech-l…" · outra
- "E3.142 (securi…" · outra
- "E3.143 (qa-eng…" · outra
- "E3.144 (tech-l…" · outra
- "E3.145 (securi…" · outra
- "E3.146 (qa-eng…" · outra
- "E3.147 (tech-l…" · outra
- "E3.148 (securi…" · outra
- "E3.149 (qa-eng…" · outra
- "E3.150 (tech-l…" · outra
- "E3.151 (qa-eng…" · outra
- "E3.153 (react-…" · outra
- "E3.154 (tech-l…" · outra
- "E3.155 (tech-l…" · outra
- "E3.156 (tech-l…" · outra
- "E3.157 (node-b…" · outra
- "E3.158 (tech-l…" · outra
- "E3.159 (qa-eng…" · outra
- "E3.160 (tech-l…" · outra
- "E3.161 (securi…" · outra
- "E3.162 (qa-eng…" · outra
- "E3.163 (node-b…" · outra
- "E3.164 (tech-l…" · outra
- "E3.165 (securi…" · outra
- "E3.166 (qa-eng…" · outra
- "E3.167 (tech-l…" · outra
- "E3.168 (node-b…" · outra
- "E3.169 (tech-l…" · outra
- "E3.170 (qa-eng…" · outra
- "E3.171 (ux-des…" · outra
- "E3.172 (tech-l…" · outra
- "E3.173 (tech-l…" · outra
- "E3.174 (tech-l…" · outra
- "E3.175 (qa-eng…" · outra
- "E3.176 (tech-l…" · outra
- "E3.177 (softwa…" · outra
- "E3.178 (tech-l…" · outra
- "E3.179 (node-b…" · outra
- "E3.180 (node-b…" · outra
- "E3.181 (tech-l…" · outra
- "E3.182 (qa-eng…" · outra
- "E3.183 (node-b…" · outra
- "E3.184 (tech-l…" · outra
- "E3.185 (qa-eng…" · outra
- "E3.186 (node-b…" · outra
- "E3.187 (tech-l…" · outra
- "E3.188 (ux-des…" · outra
- "E3.189 (qa-eng…" · outra
- "E3.190 (softwa…" · outra
- "E3.191 (node-b…" · outra
- "E3.192 (tech-l…" · outra
- "E3.193 (tech-l…" · outra
- "E3.194 (securi…" · outra
- "E3.195 (qa-eng…" · outra
- "E3.196 (node-b…" · outra
- "E3.197 (securi…" · outra
- "E3.198 (react-…" · outra
- "E3.199 (tech-l…" · outra
- "E3.200 (tech-l…" · outra
- "E3.201 (node-b…" · outra
- "E3.202 (tech-l…" · outra
- "E3.203 (qa-eng…" · outra
- "E3.204 (node-b…" · outra
- "E3.205 (qa-eng…" · outra
- "E3.206 (tech-l…" · outra
- "E3.207 (react-…" · outra
- "E3.208 (tech-l…" · outra
- "E3.209 (qa-eng…" · outra
- "E3.210 (node-b…" · outra
- "E3.211 (tech-l…" · outra
- "E3.212 (qa-eng…" · outra
- "E3.213 (tech-l…" · outra
- "E3.214 (tech-l…" · outra
- "E3.215 (tech-l…" · outra
- "E3.216 (devops…" · outra
- "E3.218 (node-b…" · outra
- "E3.219 (node-b…" · outra
- "E3.220 (react-…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-d4-s1-primeiro-atendimento` igual ao head local

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
