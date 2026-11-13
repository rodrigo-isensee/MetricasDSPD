Agente destino: forge:qa-engineer
Pedido: 099-nenhuma-metrica-simulada
Tipo: qa
Branch: feature/099-d3b-dia-528   Base: develop   Base-sha: 28bf8a141e82e6a9c35ae59beeafdf9af7907214
Etapa: qa   Cobre: E3.135
Revisar-sha: cd0606b61f1d8fc5801e4cc3d67fc783122c6241

## Objetivo
PR 371 (D3b, feature/099-d3b-dia-528, head cd0606b6): review (E3.134, 2196ad49) e QA (E3.135, 5955466d) reprovaram 4a9ac5f0 só pelo prettier em web/src/data/mock/nucleoMock.paridade.test.ts:37 (A5 do review, A7 do QA; check rapida vermelho); a correção do mock (133c444f, calendário da Sustentação no contexto do Acelerato) foi aprovada por mutação nos dois. A volta 4 (E3.133, react-frontend) rodou prettier --write só nesse arquivo (4fe9cb04), format:check do projeto limpo, vitest 8 de 8, e juntou o parecer do review por merge (cd0606b6). O e2e SUS-05/14 ainda não tem resultado: a parte 2 foi cancelada pelos pushes.

## Entregar
- "E3.135 (qa-e…" (E3.135)
- (E3.135) Na worktree /tmp/claude-1000/wt-d3b (com node_modules; avance com git fetch origin e git merge --ff-only origin/feature/099-d3b-dia-528): leia forge-check parecer delta docs/qa/099-d3b-dia-528.md e revalide. Só aprove com o CI do PR 371 todo verde no head, e2e-parte 1/2 e 2/2 inclusos (gh pr checks 371, espere com o laço da skill esperar-estado). Vitest com --maxWorkers=2. Recursos: um lint ou uma suíte por vez; só scripts/lint-alterados.sh e scripts/typecheck-alterados.sh, nunca eslint ou typecheck inteiros; nunca pronto, vitest e eslint ao mesmo tempo. Review e QA enviam pareceres para a mesma branch: se o push for recusado por não ser avanço, git fetch origin e git merge --ff-only origin/feature/099-d3b-dia-528 (a branch tem merge commit: nunca rebase), e envie de novo (nunca amend, reset nem force). Commit e push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-d3b-dia-528; o push precisa do host github.com e o git na worktree pode precisar rodar fora do sandbox. Parecer só por Edit ou Write; commit e push em chamadas separadas.
- (E1) (E2) (E4) Nada aqui.

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até c7689a9d8a67de0288e445680c00e244de1aec28f45edf2d7fff3da49bcc8d4a (37 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0026, ADR 0028, ADR 0020
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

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

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-d3b-dia-528` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
