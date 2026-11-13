Agente destino: forge:security-engineer
Pedido: 103-release-2026-11-13
Tipo: review
Branch: docs/103-release   Base: develop   Base-sha: 6195b23f949e9ea18430fe88f4d991a79d17c09c
Etapa: seguranca   Cobre: E1.2
Revisar-sha: 4b41380c23371629a4e2d39850bc38a3c1a0a748

## Objetivo
Release de 13/11 até a main, autorizada pelo dono (pedido 103). A develop em 6195b23f traz desde a release 101 os PRs 360 a 376, 378 e 379; vários com gatilho de segurança, todos com parecer próprio (D1a e K-305 na allow-list do Acelerato, K-304 e K-311 nomes de env sem valores, D3 e D3b em ref_ e calendário, migração 0036, K-315 no manifesto). A branch docs/103-release (4b41380c) traz o CHANGELOG e o review da release. O parecer de segurança da junção do K-315, aprovado no head da junção, ficou fora da develop: está no commit local que o próprio papel de segurança gravou na worktree /tmp/claude-1000/wt-k315s (o topo dela, só docs/security/099-k315-k306-projetor-pg.md).

## Entregar
- "E1.2 (security-engineer): parecer de segurança da release, na branch docs/103-release." (E1.2)
- (E1.2) Na worktree /tmp/claude-1000/wt-rel (branch docs/103-release, com node_modules; git fora do sandbox): git fetch origin e git merge --ff-only origin/docs/103-release; traga por cherry-pick o commit do topo de /tmp/claude-1000/wt-k315s (git -C /tmp/claude-1000/wt-k315s rev-parse HEAD dá o sha; o objeto está no mesmo repositório); escreva o parecer de segurança da release (develop contra origin/homolog: o que muda na postura, gatilhos, migrações, dependências, lacunas de ferramentas) em docs/security/103-release-2026-11-13.md por Edit ou Write. Commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/103-release, sem force (se recusar por não ser avanço, fetch e merge normal; o QA também envia o parecer dele à mesma branch); push com o host github.com.
- (E2) (E3) Este brief cobre a segurança da release; CHANGELOG, review e QA em outras etapas.

## Ler
- comece por `forge-check proximo 103-release-2026-11-13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/103-release-2026-11-13.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 103-release-2026-11-13 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/103-release-2026-11-13.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-lead): CHANGELOG da release e review da release (develop contra homolog) na branch docs/103-release (worktree /tmp/claude-1000/wt-rel), com os pareceres das junções que ficaram fora da develop: o review da junção do K-315 entra por cherry-pick da branch remota fix/k315-k306-projetor-pg; a segurança da junção, pela E1.2." · etapa de outra delegação; continua no pedido
- "E1.3 (qa-engineer): QA da release na ponta da develop (pnpm run pronto), parecer na branch docs/103-release." · etapa de outra delegação; continua no pedido
- "E1.4 (assistente do app, a pedido do Jarvis): PR da docs/103-release para a develop e merge com os checks verdes e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.5 (assistente do app, a pedido do Jarvis): PR da develop para a homolog e merge com o portão verde e --match-head-commit (autorização do dono de 13/11)." · etapa de outra delegação; continua no pedido
- "E1.6 (assistente do app, a pedido do Jarvis): PR de release da homolog para a main e merge com tudo verde e --match-head-commit (autorização do dono de 13/11); ações do dono na base real no corpo." · etapa de outra delegação; continua no pedido
- "E1.7 (agile-coach): retrospectiva curta da release." · etapa de outra delegação; continua no pedido

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/docs/103-release` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
