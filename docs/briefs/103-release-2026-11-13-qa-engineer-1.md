Agente destino: forge:qa-engineer
Pedido: 103-release-2026-11-13
Tipo: qa
Branch: docs/103-release   Base: develop   Base-sha: 6195b23f949e9ea18430fe88f4d991a79d17c09c
Etapa: qa   Cobre: E1.3
Revisar-sha: 6195b23f949e9ea18430fe88f4d991a79d17c09c

## Objetivo
Release de 13/11 até a main, autorizada pelo dono (pedido 103). A develop em 6195b23f traz desde a release 101 os PRs 360 a 376, 378 e 379 (D3, D3b, D9, C2a, C8a, D1a, A3, K-290, K-292, K-294, K-296, K-304, K-305, K-311, K-315+K-306, K-316, Forge 0.46.0 e outros). O K-315 alinhou o lint da CI ao pronto e o K-316 tirou o teste de tempo instável: o pnpm run pronto deve fechar verde na ponta da develop.

## Entregar
- "E1.3 (qa-engineer): QA da release na ponta da develop (pnpm run pronto), parecer na branch docs/103-release." (E1.3)
- (E1.3) Na worktree /tmp/claude-1000/wt-rel-qa (destacada na develop 6195b23f, sem node_modules: pnpm install --offline --frozen-lockfile --store-dir /home/rodrigoisensee/.local/share/pnpm/store, fora do sandbox; git fora do sandbox): rode pnpm run pronto da raiz, sozinho como suíte pesada (dono na máquina até as 18h: pare se a memory.pressure de /sys/fs/cgroup/jarvis.slice passar de 30), e confira o CI da develop no mesmo sha. Faça uma passada de regressão guiada pelo que entrou (filtros, Sustentação com o dia de 8 h 48, S12, Apontamento, coleta com nomes de env), pelos testes e2e e de unidade. Parecer da release em docs/qa/103-release-2026-11-13.md por Edit ou Write. Para commitar: git fetch origin e git checkout --detach origin/docs/103-release (a branch do tech-lead), grave o parecer e envie: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/103-release, sem force (se recusar por não ser avanço, fetch e merge normal); commit e push em chamadas separadas; push com o host github.com.
- (E2) (E3) Este brief cobre o QA da release; CHANGELOG, review e segurança em outras etapas.

## Ler
- comece por `forge-check proximo 103-release-2026-11-13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/103-release-2026-11-13.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 103-release-2026-11-13 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/103-release-2026-11-13.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-lead): CHANGELOG da release e review da release (develop contra homolog) na branch docs/103-release (worktree /tmp/claude-1000/wt-rel), com os pareceres das junções que ficaram fora da develop: o review da junção do K-315 entra por cherry-pick da branch remota fix/k315-k306-projetor-pg; a segurança da junção, pela E1.2." · etapa de outra delegação; continua no pedido
- "E1.2 (security-engineer): parecer de segurança da release, na branch docs/103-release." · etapa de outra delegação; continua no pedido
- "E1.4 (assistente do app, a pedido do Jarvis): PR da docs/103-release para a develop e merge com os checks verdes e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.5 (assistente do app, a pedido do Jarvis): PR da develop para a homolog e merge com o portão verde e --match-head-commit (autorização do dono de 13/11)." · etapa de outra delegação; continua no pedido
- "E1.6 (assistente do app, a pedido do Jarvis): PR de release da homolog para a main e merge com tudo verde e --match-head-commit (autorização do dono de 13/11); ações do dono na base real no corpo." · etapa de outra delegação; continua no pedido
- "E1.7 (agile-coach): retrospectiva curta da release." · etapa de outra delegação; continua no pedido

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/docs/103-release` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
