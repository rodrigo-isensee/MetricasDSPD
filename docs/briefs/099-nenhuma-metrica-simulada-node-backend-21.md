Agente destino: forge:node-backend
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: feature/099-c8a-criticidade   Base: develop   Base-sha: 3c34a63b8e05cfe5f293fea8c5184a63b39ff375
Etapa: codigo   Cobre: E3.62

## Objetivo
Lote C8a pelo desenho em /home/rodrigoisensee/Metricas/MetricasDSPD/docs/analises/099-d3b-c8a.md (parte 2). Worktree /tmp/claude-1000/wt-c8a. Fato conferido na OpenAPI v2: priority 1 Critical, 2 High, 3 Average, 4 Low. Q-099-33 (nulo) ainda com o dono: vale a recomendação A (Sem severidade).

## Entregar
- "E3.62 (node-backend): lote C8a, de-para versiona…" (E3.62)
- (E3.62) De-para versionado em arquivo de docs/architecture/fontes/ carregado pelo bm:ref-sync, projeção de priority em dim_card.severidade, nulo como Sem severidade (comentário citando a Q-099-33), versão de critério afeta O16 e VISAO_GERAL se a Visão geral ler o O16 (T2.6), com testes. Sem pôr o O16 no mapa real (é o C8). Web fora. Recursos: um lint ou uma suíte por vez; só scripts/lint-alterados.sh e scripts/typecheck-alterados.sh, nunca eslint ou typecheck inteiros; nunca pronto, vitest e eslint ao mesmo tempo. Commit e push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-c8a-criticidade; sem push -u, checkout -b nem git config.
- (E1) (E2) (E4) Nada aqui.
- arquivos: docs/architecture/, docs/api/, docs/contratos/, server/, packages/metricas/, packages/contratos/, packages/mock/

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até f25794c79de727853d514b867b6b37f6d9429eab5bfdb59858c68d094fab751b (32 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0026, ADR 0028, ADR 0027, ADR 0020

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (software-architect): varredura E1 e propos…" · outra delegação
- "E2.1 (react-frontend): L1, App.tsx sem o FonteCo…" · outra delegação
- "E2.2 (software-architect): L0, ADR 0030 que revo…" · outra delegação
- "E2.3 (tech-lead): review do L1." · outra delegação
- "E2.4 (qa-engineer): QA do L1." · outra delegação
- "E2.5 (tech-lead): PR do L1 para a develop; o mer…" · outra delegação
- "E2.6 (react-frontend): L2a, tirar a opção simula…" · outra delegação
- "E2.7 (tech-lead): review do L2a." · outra delegação
- "E2.8 (qa-engineer): QA do L2a." · outra delegação
- "E2.9 (tech-lead): PR do L2a; o merge é do dono." · outra delegação
- "E2.10 (react-frontend): L2b, apagar a fonte simu…" · outra delegação
- "E2.11 (node-backend): L3, tirar do contrato simu…" · outra delegação
- "E2.12 (tech-lead): review por lote do 099 (L2b e…" · outra delegação
- "E2.13 (qa-engineer): QA por lote do 099 (L2b em…" · outra delegação
- "E2.14 (tech-lead): PR e merge por lote do 099 na…" · outra delegação
- "E2.15 (react-frontend): L2b e L2c juntos, a web…" · outra delegação
- "E2.16 (ux-designer): L4, texto do catálogo (WB-1…" · outra delegação
- "E2.17 (ux-designer): revisão da interface implem…" · outra delegação
- "E2.18 (react-frontend): L4, aplicar na web os te…" · outra delegação
- "E2.19 (ux-designer): revisão da interface implem…" · outra delegação
- "E2.20 (react-frontend): L2d, o mock fora do buil…" · outra delegação
- "E2.21 (security-engineer): parecer de segurança…" · outra delegação
- "E2.22 (ux-designer): K-297, parte de UX: o texto…" · outra delegação
- "E2.23 (ux-designer): revisão da interface do K-2…" · outra delegação
- "E2.24 (ux-designer): revisão da interface do K-2…" · outra delegação
- "E3.1 (devops-engineer): comando único de consult…" · outra delegação
- "E3.2 (security-engineer): parecer de segurança d…" · outra delegação
- "E3.3 (tech-lead): review e PR do comando; o merg…" · outra delegação
- "E3.4 (qa-engineer): QA do comando (classe N pelo…" · outra delegação
- "E3.5 (devops-engineer): K-277, o comando de cons…" · outra delegação
- "E3.6 (security-engineer): revalidação de seguran…" · outra delegação
- "E3.7 (qa-engineer): QA do K-277." · outra delegação
- "E3.8 (tech-lead): review, PR e merge do K-277 na…" · outra delegação
- "E3.9 (devops-engineer): K-281, o comando de cons…" · outra delegação
- "E3.10 (qa-engineer): L5, as guardas G3 (e2e chro…" · outra delegação
- "E3.11 (qa-engineer): diagnóstico do e2e L3-08 do…" · outra delegação
- "E3.12 (react-frontend): K-292, espaçamento verti…" · outra delegação
- "E3.13 (react-frontend): K-290, ajustes depois do…" · outra delegação
- "E3.14 (react-frontend): K-285, estado sem dado r…" · outra delegação
- "E3.15 (node-backend): lote D3 do plano de dado r…" · outra delegação
- "E3.16 (software-architect): desenho de onde guar…" · outra delegação
- "E3.17 (software-architect): desenho da leitura d…" · outra delegação
- "E3.18 (react-frontend): K-297, parte do código:…" · outra delegação
- "E3.19 (node-backend): K-296, o estado mock de or…" · outra delegação
- "E3.20 (node-backend): O17 por sistema com dado r…" · outra delegação
- "E3.21 (software-architect): desenho do lote C2 d…" · outra delegação
- "E3.22 (qa-engineer): correção da develop vermelh…" · outra delegação
- "E3.23 (software-architect): leitura das saídas d…" · outra delegação
- "E3.24 (devops-engineer): causa e correção da fal…" · outra delegação
- "E3.25 (node-backend): lote C2a do O12, projeção…" · outra delegação
- "E3.26 (ux-designer): lote C2c do O12, textos do…" · outra delegação
- "E3.27 (tech-lead): PR para a develop da fix/099-…" · outra delegação
- "E3.28 (tech-lead): PR para a develop da fix/099-…" · outra delegação
- "E3.29 (tech-lead): review do C2a (feature/099-c2…" · outra delegação
- "E3.30 (qa-engineer): QA do C2a." · outra delegação
- "E3.31 (security-engineer): confirmação do §5 do…" · outra delegação
- "E3.32 (node-backend): cobertura do server de vol…" · outra delegação
- "E3.33 (node-backend): C2a, escopo da volta 1 dec…" · outra delegação
- "E3.34 (qa-engineer): revalidação por delta do QA…" · outra delegação
- "E3.35 (tech-lead): revalidação por delta do revi…" · outra delegação
- "E3.36 (security-engineer): revalidação por delta…" · outra delegação
- "E3.37 (tech-lead): revalidação por delta do revi…" · outra delegação
- "E3.38 (qa-engineer): revalidação por delta do QA…" · outra delegação
- "E3.39 (security-engineer): revalidação por delta…" · outra delegação
- "E3.40 (tech-lead): revalidação por delta do revi…" · outra delegação
- "E3.41 (qa-engineer): revalidação por delta do QA…" · outra delegação
- "E3.42 (tech-lead): PR para a develop do C2a (fea…" · outra delegação
- "E3.43 (node-backend): lote A3, portão do O25 Des…" · outra delegação
- "E3.44 (tech-lead): review do A3 (feature/099-a3-…" · outra delegação
- "E3.45 (qa-engineer): QA do A3." · outra delegação
- "E3.46 (react-frontend): hash da base do mock em…" · outra delegação
- "E3.47 (tech-lead): revalidação por delta do revi…" · outra delegação
- "E3.48 (qa-engineer): revalidação por delta do QA…" · outra delegação
- "E3.49 (tech-lead): PR para a develop do A3 (feat…" · outra delegação
- "E3.50 (node-backend): fix/099-d3-ci-vermelho, es…" · outra delegação
- "E3.51 (tech-lead): fix/099-d3-ci-vermelho, confi…" · outra delegação
- "E3.52 (node-backend): fix/099-d3-ci-vermelho, co…" · outra delegação
- "E3.53 (tech-lead): revalidação por delta do revi…" · outra delegação
- "E3.54 (qa-engineer): revalidação por delta do QA…" · outra delegação
- "E3.55 (tech-lead): corpo do PR 364 com a linha d…" · outra delegação
- "E3.56 (software-architect): D3b, desenho da troc…" · outra delegação
- "E3.57 (node-backend): lote D1a, nomes exatos dos…" · outra delegação
- "E3.58 (node-backend): lote D9, S12 no mapa real…" · outra delegação
- "E3.59 (react-frontend): lote D9, parte da web: l…" · outra delegação
- "E3.60 (node-backend): lote D9, parte da bibliote…" · outra delegação
- "E3.61 (node-backend): lote D3b, dia útil da Sust…" · outra delegação
- "E3.63 (tech-lead): review do D1a (feature/099-d1…" · outra delegação
- "E3.64 (qa-engineer): QA do D1a." · outra delegação
- "E3.65 (security-engineer): parecer de segurança…" · outra delegação
- "E3.66 (tech-lead): PR para a develop do D1a (fea…" · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-c8a-criticidade` igual ao head local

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
