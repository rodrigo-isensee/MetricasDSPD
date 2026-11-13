Agente destino: forge:node-backend
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: feature/099-k308-d7-528   Base: develop   Base-sha: d71599f918112dacaa60a146b9eec1aff0734492
Etapa: codigo   Cobre: E3.163

## Objetivo
K-308 (Decisão 25a do dono): as etapas sintéticas D-7 do Acelerato passam a ser montadas com o dia de 8 h 48 (CALENDARIO_SUSTENTACAO_PADRAO), com comando para reprojetar os chamados já projetados, versão nova do critério D-7 e marca T2.6 no S1, S4, S9, S10 e EI. O arquiteto (E3.140) já escreveu, sem commit, na worktree /tmp/claude-1000/wt-k308 a revisão da ADR 0027 (docs/architecture/adr/0027-calendario-por-dominio.md, item 7 com 8 subitens) e uma frase em docs/architecture/data-model.md: leia o item 7 (desenho, versão de critério, comando e oráculos do 7.8). Os arquivos previstos estão no item 7 da ADR. Gatilho de segurança: comando novo que escreve no banco com a credencial do migrador. Regras: nunca sobrescrever histórico; BusinessMap e Acelerato nunca se misturam; cálculo de tempo só na biblioteca (T2.5); mudança de critério registrada com data (T2.6).

## Entregar
- "E3.163 (node…" (E3.163)
- (E3.163) Na worktree /tmp/claude-1000/wt-k308 (sem node_modules: pnpm install --offline --frozen-lockfile --store-dir /home/rodrigoisensee/.local/share/pnpm/store, fora do sandbox; git fora do sandbox): primeiro git fetch origin e git merge origin/develop (os arquivos do arquiteto estão modificados e não commitados; commite-os antes, num commit do arquiteto com a mensagem docs(adr): ADR 0027 revista para a Decisão 25a (K-308), e então traga a develop). Implemente pelo item 7 da ADR, com os oráculos do item 7.8 como testes (os .pg rodam no check banco da CI; local só se houver banco de teste). Antes do push: pnpm run lint, pnpm run format:check, bash scripts/typecheck-alterados.sh e a cobertura do server (100%), um por vez, e cite o resumo. Commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-k308-d7-528, sem -u nem force; push com o host github.com.
- (E1) (E2) (E4) Nada aqui.
- arquivos: server/src/, server/tests/, server/package.json, docs/architecture/, docs/tecnica/

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até dc6939ec8af562ba90e845bd719ac8a8fb701c96249824a8358b608ecdbdf2c4 (38 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0026, ADR 0028, ADR 0020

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
- "E2.10 (react…" · outra
- "E2.11 (node-…" · outra
- "E2.12 (tech-…" · outra
- "E2.13 (qa-en…" · outra
- "E2.14 (tech-…" · outra
- "E2.15 (react…" · outra
- "E2.16 (ux-de…" · outra
- "E2.17 (ux-de…" · outra
- "E2.18 (react…" · outra
- "E2.19 (ux-de…" · outra
- "E2.20 (react…" · outra
- "E2.21 (secur…" · outra
- "E2.22 (ux-de…" · outra
- "E2.23 (ux-de…" · outra
- "E2.24 (ux-de…" · outra
- "E3.1 (devops…" · outra
- "E3.2 (securi…" · outra
- "E3.3 (tech-l…" · outra
- "E3.4 (qa-eng…" · outra
- "E3.5 (devops…" · outra
- "E3.6 (securi…" · outra
- "E3.7 (qa-eng…" · outra
- "E3.8 (tech-l…" · outra
- "E3.9 (devops…" · outra
- "E3.10 (qa-en…" · outra
- "E3.11 (qa-en…" · outra
- "E3.12 (react…" · outra
- "E3.13 (react…" · outra
- "E3.14 (react…" · outra
- "E3.15 (node-…" · outra
- "E3.16 (softw…" · outra
- "E3.17 (softw…" · outra
- "E3.18 (react…" · outra
- "E3.19 (node-…" · outra
- "E3.20 (node-…" · outra
- "E3.21 (softw…" · outra
- "E3.22 (qa-en…" · outra
- "E3.23 (softw…" · outra
- "E3.24 (devop…" · outra
- "E3.25 (node-…" · outra
- "E3.26 (ux-de…" · outra
- "E3.27 (tech-…" · outra
- "E3.28 (tech-…" · outra
- "E3.29 (tech-…" · outra
- "E3.30 (qa-en…" · outra
- "E3.31 (secur…" · outra
- "E3.32 (node-…" · outra
- "E3.33 (node-…" · outra
- "E3.34 (qa-en…" · outra
- "E3.35 (tech-…" · outra
- "E3.36 (secur…" · outra
- "E3.37 (tech-…" · outra
- "E3.38 (qa-en…" · outra
- "E3.39 (secur…" · outra
- "E3.40 (tech-…" · outra
- "E3.41 (qa-en…" · outra
- "E3.42 (tech-…" · outra
- "E3.43 (node-…" · outra
- "E3.44 (tech-…" · outra
- "E3.45 (qa-en…" · outra
- "E3.46 (react…" · outra
- "E3.47 (tech-…" · outra
- "E3.48 (qa-en…" · outra
- "E3.49 (tech-…" · outra
- "E3.50 (node-…" · outra
- "E3.51 (tech-…" · outra
- "E3.52 (node-…" · outra
- "E3.53 (tech-…" · outra
- "E3.54 (qa-en…" · outra
- "E3.55 (tech-…" · outra
- "E3.56 (softw…" · outra
- "E3.57 (node-…" · outra
- "E3.58 (node-…" · outra
- "E3.59 (react…" · outra
- "E3.60 (node-…" · outra
- "E3.61 (node-…" · outra
- "E3.62 (node-…" · outra
- "E3.63 (tech-…" · outra
- "E3.64 (qa-en…" · outra
- "E3.65 (secur…" · outra
- "E3.66 (tech-…" · outra
- "E3.67 (tech-…" · outra
- "E3.68 (qa-en…" · outra
- "E3.69 (node-…" · outra
- "E3.70 (qa-en…" · outra
- "E3.71 (react…" · outra
- "E3.72 (node-…" · outra
- "E3.73 (tech-…" · outra
- "E3.74 (qa-en…" · outra
- "E3.75 (ux-de…" · outra
- "E3.76 (secur…" · outra
- "E3.77 (ux-de…" · outra
- "E3.78 (tech-…" · outra
- "E3.79 (qa-en…" · outra
- "E3.80 (tech-…" · outra
- "E3.81 (qa-en…" · outra
- "E3.82 (react…" · outra
- "E3.83 (tech-…" · outra
- "E3.84 (react…" · outra
- "E3.85 (tech-…" · outra
- "E3.86 (qa-en…" · outra
- "E3.87 (ux-de…" · outra
- "E3.88 (tech-…" · outra
- "E3.89 (tech-…" · outra
- "E3.90 (tech-…" · outra
- "E3.91 (qa-en…" · outra
- "E3.92 (tech-…" · outra
- "E3.93 (node-…" · outra
- "E3.94 (tech-…" · outra
- "E3.95 (qa-en…" · outra
- "E3.96 (tech-…" · outra
- "E3.97 (qa-en…" · outra
- "E3.98 (ux-de…" · outra
- "E3.99 (node-…" · outra
- "E3.100 (qa-e…" · outra
- "E3.101 (tech…" · outra
- "E3.102 (soft…" · outra
- "E3.103 (reac…" · outra
- "E3.104 (reac…" · outra
- "E3.105 (tech…" · outra
- "E3.106 (qa-e…" · outra
- "E3.107 (tech…" · outra
- "E3.108 (qa-e…" · outra
- "E3.109 (assi…" · outra
- "E3.110 (agil…" · outra
- "E3.111 (node…" · outra
- "E3.112 (node…" · outra
- "E3.113 (reac…" · outra
- "E3.114 (tech…" · outra
- "E3.115 (qa-e…" · outra
- "E3.116 (tech…" · outra
- "E3.117 (qa-e…" · outra
- "E3.118 (secu…" · outra
- "E3.119 (tech…" · outra
- "E3.120 (qa-e…" · outra
- "E3.121 (secu…" · outra
- "E3.122 (tech…" · outra
- "E3.123 (tech…" · outra
- "E3.124 (node…" · outra
- "E3.125 (tech…" · outra
- "E3.126 (qa-e…" · outra
- "E3.127 (reac…" · outra
- "E3.128 (tech…" · outra
- "E3.129 (tech…" · outra
- "E3.130 (qa-e…" · outra
- "E3.131 (tech…" · outra
- "E3.132 (qa-e…" · outra
- "E3.133 (reac…" · outra
- "E3.134 (tech…" · outra
- "E3.135 (qa-e…" · outra
- "E3.136 (node…" · outra
- "E3.137 (node…" · outra
- "E3.138 (node…" · outra
- "E3.139 (reac…" · outra
- "E3.140 (soft…" · outra
- "E3.141 (tech…" · outra
- "E3.142 (secu…" · outra
- "E3.143 (qa-e…" · outra
- "E3.144 (tech…" · outra
- "E3.145 (secu…" · outra
- "E3.146 (qa-e…" · outra
- "E3.147 (tech…" · outra
- "E3.148 (secu…" · outra
- "E3.149 (qa-e…" · outra
- "E3.150 (tech…" · outra
- "E3.151 (qa-e…" · outra
- "E3.153 (reac…" · outra
- "E3.154 (tech…" · outra
- "E3.155 (tech…" · outra
- "E3.156 (tech…" · outra
- "E3.157 (node…" · outra
- "E3.158 (tech…" · outra
- "E3.159 (qa-e…" · outra
- "E3.160 (tech…" · outra
- "E3.161 (secu…" · outra
- "E3.162 (qa-e…" · outra

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-k308-d7-528` igual ao head local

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
