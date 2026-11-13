Agente destino: forge:node-backend
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: fix/k315-k306-projetor-pg   Base: develop   Base-sha: d71599f918112dacaa60a146b9eec1aff0734492
Etapa: codigo   Cobre: E3.136

## Objetivo
Lote por arquivo (branch fix/k315-k306-projetor-pg da develop d71599f9). K-315: pnpm run pronto vermelho na develop no lint do server, server/tests/projetor-businessmap.pg.test.ts:369 (_removido sem uso, veio do PR 366), que a CI não pega: o lint do pronto e o da CI divergem (achado A1 do QA do pedido 102). K-306: falta teste .pg do projetor do BusinessMap com o caminho de priority no staging até dim_card.severidade (projetor.ts:72; A1 recomendado do QA do PR 369, C8a).

## Entregar
- "E3.136 (node…" (E3.136)
- (E3.136) Na worktree /tmp/claude-1000/wt-k315: um commit por cartão. K-315: corrija o lint e descubra por que a CI não o pegou (comando de lint da CI contra o do pronto); se a diferença for de configuração do projeto, alinhe e explique; se for do Forge, só relate. K-306: o teste .pg do caminho de priority até severidade, que falhe se o de-para não for aplicado. Os .pg rodam no check banco da CI; local, só se houver banco de teste pelo comando do projeto. A worktree é nova, sem node_modules: pnpm install --offline --frozen-lockfile --store-dir /home/rodrigoisensee/.local/share/pnpm/store, fora do sandbox. Antes do push, rode o format:check e o lint e o typecheck dos alterados (bash scripts/lint-alterados.sh, bash scripts/typecheck-alterados.sh) e os testes dos arquivos tocados, um por vez, e cite o resumo; o pronto inteiro fica com o QA e o CI (memória: outros três autores rodam ao mesmo tempo; vitest com --maxWorkers=2). Commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k315-k306-projetor-pg, sem -u nem force; o push precisa do host github.com; o git na worktree pode precisar rodar fora do sandbox.
- (E1) (E2) (E4) Nada aqui.
- arquivos: server/tests/, server/src/, eslint.config.mjs, package.json, .github/

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até dc6939ec8af562ba90e845bd719ac8a8fb701c96249824a8358b608ecdbdf2c4 (38 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0026, ADR 0028, ADR 0020

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (softwa…" · outra delegação
- "E2.1 (react-…" · outra delegação
- "E2.2 (softwa…" · outra delegação
- "E2.3 (tech-l…" · outra delegação
- "E2.4 (qa-eng…" · outra delegação
- "E2.5 (tech-l…" · outra delegação
- "E2.6 (react-…" · outra delegação
- "E2.7 (tech-l…" · outra delegação
- "E2.8 (qa-eng…" · outra delegação
- "E2.9 (tech-l…" · outra delegação
- "E2.10 (react…" · outra delegação
- "E2.11 (node-…" · outra delegação
- "E2.12 (tech-…" · outra delegação
- "E2.13 (qa-en…" · outra delegação
- "E2.14 (tech-…" · outra delegação
- "E2.15 (react…" · outra delegação
- "E2.16 (ux-de…" · outra delegação
- "E2.17 (ux-de…" · outra delegação
- "E2.18 (react…" · outra delegação
- "E2.19 (ux-de…" · outra delegação
- "E2.20 (react…" · outra delegação
- "E2.21 (secur…" · outra delegação
- "E2.22 (ux-de…" · outra delegação
- "E2.23 (ux-de…" · outra delegação
- "E2.24 (ux-de…" · outra delegação
- "E3.1 (devops…" · outra delegação
- "E3.2 (securi…" · outra delegação
- "E3.3 (tech-l…" · outra delegação
- "E3.4 (qa-eng…" · outra delegação
- "E3.5 (devops…" · outra delegação
- "E3.6 (securi…" · outra delegação
- "E3.7 (qa-eng…" · outra delegação
- "E3.8 (tech-l…" · outra delegação
- "E3.9 (devops…" · outra delegação
- "E3.10 (qa-en…" · outra delegação
- "E3.11 (qa-en…" · outra delegação
- "E3.12 (react…" · outra delegação
- "E3.13 (react…" · outra delegação
- "E3.14 (react…" · outra delegação
- "E3.15 (node-…" · outra delegação
- "E3.16 (softw…" · outra delegação
- "E3.17 (softw…" · outra delegação
- "E3.18 (react…" · outra delegação
- "E3.19 (node-…" · outra delegação
- "E3.20 (node-…" · outra delegação
- "E3.21 (softw…" · outra delegação
- "E3.22 (qa-en…" · outra delegação
- "E3.23 (softw…" · outra delegação
- "E3.24 (devop…" · outra delegação
- "E3.25 (node-…" · outra delegação
- "E3.26 (ux-de…" · outra delegação
- "E3.27 (tech-…" · outra delegação
- "E3.28 (tech-…" · outra delegação
- "E3.29 (tech-…" · outra delegação
- "E3.30 (qa-en…" · outra delegação
- "E3.31 (secur…" · outra delegação
- "E3.32 (node-…" · outra delegação
- "E3.33 (node-…" · outra delegação
- "E3.34 (qa-en…" · outra delegação
- "E3.35 (tech-…" · outra delegação
- "E3.36 (secur…" · outra delegação
- "E3.37 (tech-…" · outra delegação
- "E3.38 (qa-en…" · outra delegação
- "E3.39 (secur…" · outra delegação
- "E3.40 (tech-…" · outra delegação
- "E3.41 (qa-en…" · outra delegação
- "E3.42 (tech-…" · outra delegação
- "E3.43 (node-…" · outra delegação
- "E3.44 (tech-…" · outra delegação
- "E3.45 (qa-en…" · outra delegação
- "E3.46 (react…" · outra delegação
- "E3.47 (tech-…" · outra delegação
- "E3.48 (qa-en…" · outra delegação
- "E3.49 (tech-…" · outra delegação
- "E3.50 (node-…" · outra delegação
- "E3.51 (tech-…" · outra delegação
- "E3.52 (node-…" · outra delegação
- "E3.53 (tech-…" · outra delegação
- "E3.54 (qa-en…" · outra delegação
- "E3.55 (tech-…" · outra delegação
- "E3.56 (softw…" · outra delegação
- "E3.57 (node-…" · outra delegação
- "E3.58 (node-…" · outra delegação
- "E3.59 (react…" · outra delegação
- "E3.60 (node-…" · outra delegação
- "E3.61 (node-…" · outra delegação
- "E3.62 (node-…" · outra delegação
- "E3.63 (tech-…" · outra delegação
- "E3.64 (qa-en…" · outra delegação
- "E3.65 (secur…" · outra delegação
- "E3.66 (tech-…" · outra delegação
- "E3.67 (tech-…" · outra delegação
- "E3.68 (qa-en…" · outra delegação
- "E3.69 (node-…" · outra delegação
- "E3.70 (qa-en…" · outra delegação
- "E3.71 (react…" · outra delegação
- "E3.72 (node-…" · outra delegação
- "E3.73 (tech-…" · outra delegação
- "E3.74 (qa-en…" · outra delegação
- "E3.75 (ux-de…" · outra delegação
- "E3.76 (secur…" · outra delegação
- "E3.77 (ux-de…" · outra delegação
- "E3.78 (tech-…" · outra delegação
- "E3.79 (qa-en…" · outra delegação
- "E3.80 (tech-…" · outra delegação
- "E3.81 (qa-en…" · outra delegação
- "E3.82 (react…" · outra delegação
- "E3.83 (tech-…" · outra delegação
- "E3.84 (react…" · outra delegação
- "E3.85 (tech-…" · outra delegação
- "E3.86 (qa-en…" · outra delegação
- "E3.87 (ux-de…" · outra delegação
- "E3.88 (tech-…" · outra delegação
- "E3.89 (tech-…" · outra delegação
- "E3.90 (tech-…" · outra delegação
- "E3.91 (qa-en…" · outra delegação
- "E3.92 (tech-…" · outra delegação
- "E3.93 (node-…" · outra delegação
- "E3.94 (tech-…" · outra delegação
- "E3.95 (qa-en…" · outra delegação
- "E3.96 (tech-…" · outra delegação
- "E3.97 (qa-en…" · outra delegação
- "E3.98 (ux-de…" · outra delegação
- "E3.99 (node-…" · outra delegação
- "E3.100 (qa-e…" · outra delegação
- "E3.101 (tech…" · outra delegação
- "E3.102 (soft…" · outra delegação
- "E3.103 (reac…" · outra delegação
- "E3.104 (reac…" · outra delegação
- "E3.105 (tech…" · outra delegação
- "E3.106 (qa-e…" · outra delegação
- "E3.107 (tech…" · outra delegação
- "E3.108 (qa-e…" · outra delegação
- "E3.109 (assi…" · outra delegação
- "E3.110 (agil…" · outra delegação
- "E3.111 (node…" · outra delegação
- "E3.112 (node…" · outra delegação
- "E3.113 (reac…" · outra delegação
- "E3.114 (tech…" · outra delegação
- "E3.115 (qa-e…" · outra delegação
- "E3.116 (tech…" · outra delegação
- "E3.117 (qa-e…" · outra delegação
- "E3.118 (secu…" · outra delegação
- "E3.119 (tech…" · outra delegação
- "E3.120 (qa-e…" · outra delegação
- "E3.121 (secu…" · outra delegação
- "E3.122 (tech…" · outra delegação
- "E3.123 (tech…" · outra delegação
- "E3.124 (node…" · outra delegação
- "E3.125 (tech…" · outra delegação
- "E3.126 (qa-e…" · outra delegação
- "E3.127 (reac…" · outra delegação
- "E3.128 (tech…" · outra delegação
- "E3.129 (tech…" · outra delegação
- "E3.130 (qa-e…" · outra delegação
- "E3.131 (tech…" · outra delegação
- "E3.132 (qa-e…" · outra delegação
- "E3.133 (reac…" · outra delegação
- "E3.134 (tech…" · outra delegação
- "E3.135 (qa-e…" · outra delegação
- "E3.137 (node…" · outra delegação
- "E3.138 (node…" · outra delegação
- "E3.139 (reac…" · outra delegação
- "E3.140 (soft…" · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k315-k306-projetor-pg` igual ao head local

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
