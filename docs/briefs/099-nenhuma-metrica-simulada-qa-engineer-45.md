Agente destino: forge:qa-engineer
Pedido: 099-nenhuma-metrica-simulada
Tipo: qa
Branch: feature/099-d9-s12-volume   Base: develop   Base-sha: 7b2702025bd020b28624c1d77434a089f9f85afa
Etapa: qa   Cobre: E3.95
Revisar-sha: d9abb3098b9a958e18c4438250baea8f93a5005e

## Objetivo
PR 370 (D9, feature/099-d9-s12-volume): o CI do head 74b159cf ficou vermelho (format:check em packages/metricas/src/acelerato/s12.ts; web/src/features/coleta/origem.test.tsx esperando o S12 sem dado real). A correção E3.93 (d9abb309) rodou prettier em s12.ts e passou o S12 à lista dos reais no teste, sem código de produção. O forge-check avisa que a versão 0.45.5 está atrás do repositório; a atualização é do dono, de manhã.

## Entregar
- "E3.95 (qa-engineer): revalidação por d…" (E3.95)
- (E3.95) Na worktree destacada /tmp/claude-1000/wt-d9-qa (node_modules reais): leia só forge-check parecer delta docs/qa/099-d9-s12-volume.md, rode os testes tocados e revalide o parecer. Se o push for recusado por não ser avanço: git fetch origin, git rebase origin/feature/099-d9-s12-volume e envie de novo (nunca amend, reset nem force). Recursos: um lint ou uma suíte por vez; só scripts/lint-alterados.sh e scripts/typecheck-alterados.sh, nunca eslint ou typecheck inteiros; nunca pronto, vitest e eslint ao mesmo tempo. Commit e push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-d9-s12-volume; sem push -u, checkout -b nem git config.
- (E1) (E2) (E4) Nada aqui.

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até f25794c79de727853d514b867b6b37f6d9429eab5bfdb59858c68d094fab751b (32 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0026, ADR 0028, ADR 0027, ADR 0020
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (software-architect): varredura E…" · outra delegação
- "E2.1 (react-frontend): L1, App.tsx sem…" · outra delegação
- "E2.2 (software-architect): L0, ADR 003…" · outra delegação
- "E2.3 (tech-lead): review do L1." · outra delegação
- "E2.4 (qa-engineer): QA do L1." · outra delegação
- "E2.5 (tech-lead): PR do L1 para a deve…" · outra delegação
- "E2.6 (react-frontend): L2a, tirar a op…" · outra delegação
- "E2.7 (tech-lead): review do L2a." · outra delegação
- "E2.8 (qa-engineer): QA do L2a." · outra delegação
- "E2.9 (tech-lead): PR do L2a; o merge é…" · outra delegação
- "E2.10 (react-frontend): L2b, apagar a…" · outra delegação
- "E2.11 (node-backend): L3, tirar do con…" · outra delegação
- "E2.12 (tech-lead): review por lote do…" · outra delegação
- "E2.13 (qa-engineer): QA por lote do 09…" · outra delegação
- "E2.14 (tech-lead): PR e merge por lote…" · outra delegação
- "E2.15 (react-frontend): L2b e L2c junt…" · outra delegação
- "E2.16 (ux-designer): L4, texto do catá…" · outra delegação
- "E2.17 (ux-designer): revisão da interf…" · outra delegação
- "E2.18 (react-frontend): L4, aplicar na…" · outra delegação
- "E2.19 (ux-designer): revisão da interf…" · outra delegação
- "E2.20 (react-frontend): L2d, o mock fo…" · outra delegação
- "E2.21 (security-engineer): parecer de…" · outra delegação
- "E2.22 (ux-designer): K-297, parte de U…" · outra delegação
- "E2.23 (ux-designer): revisão da interf…" · outra delegação
- "E2.24 (ux-designer): revisão da interf…" · outra delegação
- "E3.1 (devops-engineer): comando único…" · outra delegação
- "E3.2 (security-engineer): parecer de s…" · outra delegação
- "E3.3 (tech-lead): review e PR do coman…" · outra delegação
- "E3.4 (qa-engineer): QA do comando (cla…" · outra delegação
- "E3.5 (devops-engineer): K-277, o coman…" · outra delegação
- "E3.6 (security-engineer): revalidação…" · outra delegação
- "E3.7 (qa-engineer): QA do K-277." · outra delegação
- "E3.8 (tech-lead): review, PR e merge d…" · outra delegação
- "E3.9 (devops-engineer): K-281, o coman…" · outra delegação
- "E3.10 (qa-engineer): L5, as guardas G3…" · outra delegação
- "E3.11 (qa-engineer): diagnóstico do e2…" · outra delegação
- "E3.12 (react-frontend): K-292, espaçam…" · outra delegação
- "E3.13 (react-frontend): K-290, ajustes…" · outra delegação
- "E3.14 (react-frontend): K-285, estado…" · outra delegação
- "E3.15 (node-backend): lote D3 do plano…" · outra delegação
- "E3.16 (software-architect): desenho de…" · outra delegação
- "E3.17 (software-architect): desenho da…" · outra delegação
- "E3.18 (react-frontend): K-297, parte d…" · outra delegação
- "E3.19 (node-backend): K-296, o estado…" · outra delegação
- "E3.20 (node-backend): O17 por sistema…" · outra delegação
- "E3.21 (software-architect): desenho do…" · outra delegação
- "E3.22 (qa-engineer): correção da devel…" · outra delegação
- "E3.23 (software-architect): leitura da…" · outra delegação
- "E3.24 (devops-engineer): causa e corre…" · outra delegação
- "E3.25 (node-backend): lote C2a do O12…" · outra delegação
- "E3.26 (ux-designer): lote C2c do O12…" · outra delegação
- "E3.27 (tech-lead): PR para a develop d…" · outra delegação
- "E3.28 (tech-lead): PR para a develop d…" · outra delegação
- "E3.29 (tech-lead): review do C2a (feat…" · outra delegação
- "E3.30 (qa-engineer): QA do C2a." · outra delegação
- "E3.31 (security-engineer): confirmação…" · outra delegação
- "E3.32 (node-backend): cobertura do ser…" · outra delegação
- "E3.33 (node-backend): C2a, escopo da v…" · outra delegação
- "E3.34 (qa-engineer): revalidação por d…" · outra delegação
- "E3.35 (tech-lead): revalidação por del…" · outra delegação
- "E3.36 (security-engineer): revalidação…" · outra delegação
- "E3.37 (tech-lead): revalidação por del…" · outra delegação
- "E3.38 (qa-engineer): revalidação por d…" · outra delegação
- "E3.39 (security-engineer): revalidação…" · outra delegação
- "E3.40 (tech-lead): revalidação por del…" · outra delegação
- "E3.41 (qa-engineer): revalidação por d…" · outra delegação
- "E3.42 (tech-lead): PR para a develop d…" · outra delegação
- "E3.43 (node-backend): lote A3, portão…" · outra delegação
- "E3.44 (tech-lead): review do A3 (featu…" · outra delegação
- "E3.45 (qa-engineer): QA do A3." · outra delegação
- "E3.46 (react-frontend): hash da base d…" · outra delegação
- "E3.47 (tech-lead): revalidação por del…" · outra delegação
- "E3.48 (qa-engineer): revalidação por d…" · outra delegação
- "E3.49 (tech-lead): PR para a develop d…" · outra delegação
- "E3.50 (node-backend): fix/099-d3-ci-ve…" · outra delegação
- "E3.51 (tech-lead): fix/099-d3-ci-verme…" · outra delegação
- "E3.52 (node-backend): fix/099-d3-ci-ve…" · outra delegação
- "E3.53 (tech-lead): revalidação por del…" · outra delegação
- "E3.54 (qa-engineer): revalidação por d…" · outra delegação
- "E3.55 (tech-lead): corpo do PR 364 com…" · outra delegação
- "E3.56 (software-architect): D3b, desen…" · outra delegação
- "E3.57 (node-backend): lote D1a, nomes…" · outra delegação
- "E3.58 (node-backend): lote D9, S12 no…" · outra delegação
- "E3.59 (react-frontend): lote D9, parte…" · outra delegação
- "E3.60 (node-backend): lote D9, parte d…" · outra delegação
- "E3.61 (node-backend): lote D3b, dia út…" · outra delegação
- "E3.62 (node-backend): lote C8a, de-par…" · outra delegação
- "E3.63 (tech-lead): review do D1a (feat…" · outra delegação
- "E3.64 (qa-engineer): QA do D1a." · outra delegação
- "E3.65 (security-engineer): parecer de…" · outra delegação
- "E3.66 (tech-lead): PR para a develop d…" · outra delegação
- "E3.67 (tech-lead): review do C8a (feat…" · outra delegação
- "E3.68 (qa-engineer): QA do C8a." · outra delegação
- "E3.69 (node-backend): D9, aceite do co…" · outra delegação
- "E3.70 (qa-engineer): D9, e2e que ainda…" · outra delegação
- "E3.71 (react-frontend): D3b, parte da…" · outra delegação
- "E3.72 (node-backend): volta 1 do C8a p…" · outra delegação
- "E3.73 (tech-lead): review do D9 (featu…" · outra delegação
- "E3.74 (qa-engineer): QA do D9." · outra delegação
- "E3.75 (ux-designer): revisão da interf…" · outra delegação
- "E3.76 (security-engineer): parecer de…" · outra delegação
- "E3.77 (ux-designer): revisão da interf…" · outra delegação
- "E3.78 (tech-lead): review do D3b." · outra delegação
- "E3.79 (qa-engineer): QA do D3b." · outra delegação
- "E3.80 (tech-lead): revalidação por del…" · outra delegação
- "E3.81 (qa-engineer): revalidação por d…" · outra delegação
- "E3.82 (react-frontend): volta 1 da web…" · outra delegação
- "E3.83 (tech-lead): PR para a develop d…" · outra delegação
- "E3.84 (react-frontend): volta 1 da web…" · outra delegação
- "E3.85 (tech-lead): revalidação por del…" · outra delegação
- "E3.86 (qa-engineer): revalidação por d…" · outra delegação
- "E3.87 (ux-designer): revalidação da in…" · outra delegação
- "E3.88 (tech-lead): PR para a develop d…" · outra delegação
- "E3.89 (tech-lead): integração da devel…" · outra delegação
- "E3.90 (tech-lead): revalidação por del…" · outra delegação
- "E3.91 (qa-engineer): revalidação por d…" · outra delegação
- "E3.92 (tech-lead): integração da devel…" · outra delegação
- "E3.93 (node-backend): CI vermelho do P…" · outra delegação
- "E3.94 (tech-lead): revalidação por del…" · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-d9-s12-volume` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
