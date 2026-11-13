Agente destino: forge:react-frontend
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: feature/099-d3b-dia-528   Base: develop   Base-sha: 9bb72d1fe6aa26b34b37330d5f6953c2493a41ce
Etapa: codigo   Cobre: E3.127

## Objetivo
PR 371 (D3b, feature/099-d3b-dia-528, head 2edeac4a) vermelho só no e2e-parte 1/2 (run 43432525978, job 131909399637): e2e/tests/b3-sust-ei-vg.spec.ts:39 (SUS-05/14) espera P4 · alvo 5 dias úteis no S1, e a tela mostra, na restauração, P1 4 h, P2 8 h, P3 17,6 h, P4 5,5 dias e P5 11 dias úteis; no primeiro atendimento, P1 0,25 h, P2 0,5 h, P3 2 h, P4 0,5 dia e P5 1,1 dias úteis. Os prazos do PROC (Q-099-5a e Q-099-11) são P4 5 dias úteis e P5 10 dias úteis na restauração, P4 4 h e P5 1 dia útil no primeiro atendimento: a conversão para dias parece dividir por 8 h um prazo gravado com 8 h 48 (528 min), e o P3 de 2 dias úteis aparece como 17,6 h. Os portões não viram o e2e, que só roda no pull_request.

## Entregar
- "E3.127 (reac…" (E3.127)
- (E3.127) Na worktree /tmp/claude-1000/wt-d3b: git fetch origin e git merge --ff-only origin/feature/099-d3b-dia-528 (até 2edeac4a). Ache onde a unidade se perde (arquivo de alvos e sua unidade por célula, resposta do S1 com horasPorDiaUtil, formatação da web) e corrija na camada certa, para a tela mostrar cada prazo na unidade escrita no PROC (P3 2 dias úteis, P4 5, P5 10; primeiro atendimento P4 4 h e P5 1 dia útil), com teste de unidade que falhe antes e o e2e SUS-05/14 verde. Se a correção pedir mudar regra de negócio ou o contrato, pare e relate (vira pergunta ao dono). Vitest da web com --maxWorkers=2; rode o e2e afetado se o ambiente local permitir, senão diga que fica com o CI. Recursos: um lint ou uma suíte por vez; só scripts/lint-alterados.sh e scripts/typecheck-alterados.sh, nunca eslint ou typecheck inteiros; nunca pronto, vitest e eslint ao mesmo tempo. Se o push for recusado por não ser avanço: git fetch origin e git merge --ff-only origin/feature/099-d3b-dia-528, e envie de novo (nunca rebase, amend, reset nem force). Commit e push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-d3b-dia-528; sem push -u, checkout -b nem git config. O push precisa do host github.com; o git na worktree pode precisar rodar fora do sandbox. Commit e push em chamadas separadas.
- (E1) (E2) (E4) Nada aqui.
- arquivos: web/src/, e2e/, server/src/, packages/, docs/contratos/

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até c7689a9d8a67de0288e445680c00e244de1aec28f45edf2d7fff3da49bcc8d4a (37 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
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

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-d3b-dia-528` igual ao head local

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
