Agente destino: forge:qa-engineer
Pedido: 099-nenhuma-metrica-simulada
Tipo: qa
Branch: feature/099-d3b-dia-528   Base: develop   Base-sha: 4c4a7a33eabcd9559a844bd12c4b517fb50655d9
Etapa: qa   Cobre: E3.108
Revisar-sha: 3084d59bd6884cf9bc6acec6f3a784d53cc82b84

## Objetivo
D3b (feature/099-d3b-dia-528, head 3084d59b): o QA (E3.100) reprovou bef6c665 pelo A6 (calibracao.test.tsx:163 com o número do mock antigo). A volta 2 (E3.104, react-frontend) mudou só a expectativa para 89,6% · 146 de 163, o número com o dia de 528 min, igual ao de sustentacao.test.tsx:128; sem outra expectativa velha em web/src; vitest da web com --maxWorkers=2: 98 arquivos, 1543 testes verdes.

## Entregar
- "E3.108 (qa-engineer): delta…" (E3.108)
- (E3.108) Em /tmp/claude-1000/wt-d3b-qa: git fetch origin e git merge --ff-only origin/feature/099-d3b-dia-528 (chega a 3084d59b ou ao head com o parecer do review). Leia só forge-check parecer delta docs/qa/099-d3b-dia-528.md e revalide; confira o check testes do CI do head (gh run list da branch) antes de aprovar: o check testes vermelho é o bloqueio que motivou a volta. Se o push for recusado por não ser avanço: git fetch origin, git rebase origin/feature/099-d3b-dia-528 e envie de novo (nunca amend, reset nem force). Recursos: um lint ou uma suíte por vez; só scripts/lint-alterados.sh e scripts/typecheck-alterados.sh, nunca eslint ou typecheck inteiros; nunca pronto, vitest e eslint ao mesmo tempo. Commit e push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-d3b-dia-528; sem push -u, checkout -b nem git config. O push precisa do host github.com liberado.
- (E1) (E2) (E4) Nada aqui.

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até 62a613ebec385178f40a65c76b1d9d446bca549874f79b6711df890188c90edb (36 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0027, ADR 0026, ADR 0028, ADR 0020
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (software-architect): v…" · outra delegação
- "E2.1 (react-frontend): L1, A…" · outra delegação
- "E2.2 (software-architect): L…" · outra delegação
- "E2.3 (tech-lead): review do L1." · outra delegação
- "E2.4 (qa-engineer): QA do L1." · outra delegação
- "E2.5 (tech-lead): PR do L1 p…" · outra delegação
- "E2.6 (react-frontend): L2a…" · outra delegação
- "E2.7 (tech-lead): review do L2a." · outra delegação
- "E2.8 (qa-engineer): QA do L2a." · outra delegação
- "E2.9 (tech-lead): PR do L2a…" · outra delegação
- "E2.10 (react-frontend): L2b…" · outra delegação
- "E2.11 (node-backend): L3, ti…" · outra delegação
- "E2.12 (tech-lead): review po…" · outra delegação
- "E2.13 (qa-engineer): QA por…" · outra delegação
- "E2.14 (tech-lead): PR e merg…" · outra delegação
- "E2.15 (react-frontend): L2b…" · outra delegação
- "E2.16 (ux-designer): L4, tex…" · outra delegação
- "E2.17 (ux-designer): revisão…" · outra delegação
- "E2.18 (react-frontend): L4…" · outra delegação
- "E2.19 (ux-designer): revisão…" · outra delegação
- "E2.20 (react-frontend): L2d…" · outra delegação
- "E2.21 (security-engineer): p…" · outra delegação
- "E2.22 (ux-designer): K-297…" · outra delegação
- "E2.23 (ux-designer): revisão…" · outra delegação
- "E2.24 (ux-designer): revisão…" · outra delegação
- "E3.1 (devops-engineer): coma…" · outra delegação
- "E3.2 (security-engineer): pa…" · outra delegação
- "E3.3 (tech-lead): review e P…" · outra delegação
- "E3.4 (qa-engineer): QA do co…" · outra delegação
- "E3.5 (devops-engineer): K-27…" · outra delegação
- "E3.6 (security-engineer): re…" · outra delegação
- "E3.7 (qa-engineer): QA do K-277." · outra delegação
- "E3.8 (tech-lead): review, PR…" · outra delegação
- "E3.9 (devops-engineer): K-28…" · outra delegação
- "E3.10 (qa-engineer): L5, as…" · outra delegação
- "E3.11 (qa-engineer): diagnós…" · outra delegação
- "E3.12 (react-frontend): K-29…" · outra delegação
- "E3.13 (react-frontend): K-29…" · outra delegação
- "E3.14 (react-frontend): K-28…" · outra delegação
- "E3.15 (node-backend): lote D…" · outra delegação
- "E3.16 (software-architect):…" · outra delegação
- "E3.17 (software-architect):…" · outra delegação
- "E3.18 (react-frontend): K-29…" · outra delegação
- "E3.19 (node-backend): K-296…" · outra delegação
- "E3.20 (node-backend): O17 po…" · outra delegação
- "E3.21 (software-architect):…" · outra delegação
- "E3.22 (qa-engineer): correçã…" · outra delegação
- "E3.23 (software-architect):…" · outra delegação
- "E3.24 (devops-engineer): cau…" · outra delegação
- "E3.25 (node-backend): lote C…" · outra delegação
- "E3.26 (ux-designer): lote C2…" · outra delegação
- "E3.27 (tech-lead): PR para a…" · outra delegação
- "E3.28 (tech-lead): PR para a…" · outra delegação
- "E3.29 (tech-lead): review do…" · outra delegação
- "E3.30 (qa-engineer): QA do C2a." · outra delegação
- "E3.31 (security-engineer): c…" · outra delegação
- "E3.32 (node-backend): cobert…" · outra delegação
- "E3.33 (node-backend): C2a, e…" · outra delegação
- "E3.34 (qa-engineer): revalid…" · outra delegação
- "E3.35 (tech-lead): revalidaç…" · outra delegação
- "E3.36 (security-engineer): r…" · outra delegação
- "E3.37 (tech-lead): revalidaç…" · outra delegação
- "E3.38 (qa-engineer): revalid…" · outra delegação
- "E3.39 (security-engineer): r…" · outra delegação
- "E3.40 (tech-lead): revalidaç…" · outra delegação
- "E3.41 (qa-engineer): revalid…" · outra delegação
- "E3.42 (tech-lead): PR para a…" · outra delegação
- "E3.43 (node-backend): lote A…" · outra delegação
- "E3.44 (tech-lead): review do…" · outra delegação
- "E3.45 (qa-engineer): QA do A3." · outra delegação
- "E3.46 (react-frontend): hash…" · outra delegação
- "E3.47 (tech-lead): revalidaç…" · outra delegação
- "E3.48 (qa-engineer): revalid…" · outra delegação
- "E3.49 (tech-lead): PR para a…" · outra delegação
- "E3.50 (node-backend): fix/09…" · outra delegação
- "E3.51 (tech-lead): fix/099-d…" · outra delegação
- "E3.52 (node-backend): fix/09…" · outra delegação
- "E3.53 (tech-lead): revalidaç…" · outra delegação
- "E3.54 (qa-engineer): revalid…" · outra delegação
- "E3.55 (tech-lead): corpo do…" · outra delegação
- "E3.56 (software-architect):…" · outra delegação
- "E3.57 (node-backend): lote D…" · outra delegação
- "E3.58 (node-backend): lote D…" · outra delegação
- "E3.59 (react-frontend): lote…" · outra delegação
- "E3.60 (node-backend): lote D…" · outra delegação
- "E3.61 (node-backend): lote D…" · outra delegação
- "E3.62 (node-backend): lote C…" · outra delegação
- "E3.63 (tech-lead): review do…" · outra delegação
- "E3.64 (qa-engineer): QA do D1a." · outra delegação
- "E3.65 (security-engineer): p…" · outra delegação
- "E3.66 (tech-lead): PR para a…" · outra delegação
- "E3.67 (tech-lead): review do…" · outra delegação
- "E3.68 (qa-engineer): QA do C8a." · outra delegação
- "E3.69 (node-backend): D9, ac…" · outra delegação
- "E3.70 (qa-engineer): D9, e2e…" · outra delegação
- "E3.71 (react-frontend): D3b…" · outra delegação
- "E3.72 (node-backend): volta…" · outra delegação
- "E3.73 (tech-lead): review do…" · outra delegação
- "E3.74 (qa-engineer): QA do D9." · outra delegação
- "E3.75 (ux-designer): revisão…" · outra delegação
- "E3.76 (security-engineer): p…" · outra delegação
- "E3.77 (ux-designer): revisão…" · outra delegação
- "E3.78 (tech-lead): review do D3b." · outra delegação
- "E3.79 (qa-engineer): QA do D3b." · outra delegação
- "E3.80 (tech-lead): revalidaç…" · outra delegação
- "E3.81 (qa-engineer): revalid…" · outra delegação
- "E3.82 (react-frontend): volt…" · outra delegação
- "E3.83 (tech-lead): PR para a…" · outra delegação
- "E3.84 (react-frontend): volt…" · outra delegação
- "E3.85 (tech-lead): revalidaç…" · outra delegação
- "E3.86 (qa-engineer): revalid…" · outra delegação
- "E3.87 (ux-designer): revalid…" · outra delegação
- "E3.88 (tech-lead): PR para a…" · outra delegação
- "E3.89 (tech-lead): integraçã…" · outra delegação
- "E3.90 (tech-lead): revalidaç…" · outra delegação
- "E3.91 (qa-engineer): revalid…" · outra delegação
- "E3.92 (tech-lead): integraçã…" · outra delegação
- "E3.93 (node-backend): CI ver…" · outra delegação
- "E3.94 (tech-lead): revalidaç…" · outra delegação
- "E3.95 (qa-engineer): revalid…" · outra delegação
- "E3.96 (tech-lead): code revi…" · outra delegação
- "E3.97 (qa-engineer): QA do D…" · outra delegação
- "E3.98 (ux-designer): revalid…" · outra delegação
- "E3.99 (node-backend): volta…" · outra delegação
- "E3.100 (qa-engineer): delta…" · outra delegação
- "E3.101 (tech-lead): delta do…" · outra delegação
- "E3.102 (software-architect):…" · outra delegação
- "E3.103 (react-frontend): CI…" · outra delegação
- "E3.104 (react-frontend): vol…" · outra delegação
- "E3.105 (tech-lead): delta do…" · outra delegação
- "E3.106 (qa-engineer): delta…" · outra delegação
- "E3.107 (tech-lead): delta do…" · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-d3b-dia-528` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
