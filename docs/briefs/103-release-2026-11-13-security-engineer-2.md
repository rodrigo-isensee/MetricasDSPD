Agente destino: forge:security-engineer
Pedido: 103-release-2026-11-13
Tipo: review
Branch: docs/103-release   Base: develop   Base-sha: fa1e81fbc6873b2b925d5adcfbb553b6d0875dfe
Etapa: seguranca   Cobre: E1.9
Revisar-sha: 998609bbcb88a8b175d5e5bb4718eb139767f88c

## Objetivo
Release de 13/11 (pedido 103). O seu parecer de segurança da release (E1.2) foi dado sobre a develop sem os PRs 377 e 380. A docs/103-release agora traz a develop com os dois (E1.8, tech-lead: CHANGELOG e review atualizados, review pede revalidação de segurança, A3). O PR 377 (K-286) recorta o mapa diário do Apontamento pela Equipe, com gatilho LGPD: o parecer de segurança dele tinha o A1 (reidentificação de Pessoa n em equipe pequena) à espera do dono; o dono decidiu 1c (sem piso de pessoas, aceita o risco) em 12/11 e confirmou na Decisão 28a de 13/11 (pedido 097). O PR 380 (K-313 e K-307) é só web e não aciona gatilho.

## Entregar
- "E1.9 (security-engineer): delta da segurança da release com os PRs 377 (K-286, gatilho LGPD, risco 1c aceito pelo dono na Decisão 28a) e 380." (E1.9)
- (E1.9) Na worktree /tmp/claude-1000/wt-rel (branch docs/103-release, com node_modules; git fora do sandbox): git fetch origin e git merge --ff-only origin/docs/103-release; leia forge-check parecer delta docs/security/103-release-2026-11-13.md e revalide a release com os PRs 377 e 380, registrando o risco do A1 do K-286 como aceito pelo dono (decisão 1c, confirmada na Decisão 28a do pedido 097). Atualize o commit do parecer. Antes de enviar, confira com gh pr list e git ls-remote que a branch docs/103-release existe. Parecer por Edit ou Write; commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/103-release, sem force (se recusar, fetch e merge normal); push com o host github.com.
- (E2) (E3) Este brief cobre só o delta da segurança da release.

## Ler
- comece por `forge-check proximo 103-release-2026-11-13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/103-release-2026-11-13.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 103-release-2026-11-13 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/103-release-2026-11-13.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-lead): CHANGELOG da release e review da release (develop contra homolog) na branch docs/103-release (worktree /tmp/claude-1000/wt-rel), com os pareceres das junções que ficaram fora da develop: o review da junção do K-315 entra por cherry-pick da branch remota fix/k315-k306-projetor-pg; a segurança da junção, pela E1.2." · etapa de outra delegação; continua no pedido
- "E1.2 (security-engineer): parecer de segurança da release, na branch docs/103-release." · etapa de outra delegação; continua no pedido
- "E1.3 (qa-engineer): QA da release na ponta da develop (pnpm run pronto), parecer na branch docs/103-release." · etapa de outra delegação; continua no pedido
- "E1.4 (assistente do app, a pedido do Jarvis): PR da docs/103-release para a develop e merge com os checks verdes e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.5 (assistente do app, a pedido do Jarvis): PR da develop para a homolog e merge com o portão verde e --match-head-commit (autorização do dono de 13/11)." · etapa de outra delegação; continua no pedido
- "E1.6 (assistente do app, a pedido do Jarvis): PR de release da homolog para a main e merge com tudo verde e --match-head-commit (autorização do dono de 13/11); ações do dono na base real no corpo." · etapa de outra delegação; continua no pedido
- "E1.7 (agile-coach): retrospectiva curta da release." · etapa de outra delegação; continua no pedido
- "E1.8 (tech-lead): atualizar a docs/103-release com a ponta da develop (PRs 377 K-286 e 380 K-313+K-307) e acrescentar os dois ao CHANGELOG e ao review da release." · etapa de outra delegação; continua no pedido

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/docs/103-release` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
