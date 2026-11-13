Agente destino: forge:tech-lead
Pedido: 103-release-2026-11-13
Tipo: codigo
Branch: docs/103-release   Base: develop   Base-sha: 6195b23f949e9ea18430fe88f4d991a79d17c09c
Etapa: codigo   Cobre: E1.8

## Objetivo
Release de 13/11 (pedido 103). Depois do CHANGELOG e do review da release (E1.1, base 6195b23f) e da segurança da release (E1.2, 1a98f6de), o dono mesclou na develop o PR 380 (K-313 e K-307, web) e o PR 377 (K-286, mapa diário do Apontamento recortado pela Equipe); a develop está com o CI success na ponta. Os dois entram nesta release.

## Entregar
- "E1.8 (tech-lead): atualizar a docs/103-release com a ponta da develop (PRs 377 K-286 e 380 K-313+K-307) e acrescentar os dois ao CHANGELOG e ao review da release." (E1.8)
- (E1.8) Na worktree /tmp/claude-1000/wt-rel (branch docs/103-release, com node_modules; git fora do sandbox): git fetch origin, git merge --ff-only origin/docs/103-release e git merge origin/develop (merge, sem rebase); acrescente os PRs 377 e 380 ao CHANGELOG da release e ao seu review da release (o que entra, riscos; nada de migração nova), e diga no review se a segurança da release precisa revalidar algo (o K-286 recorta o mapa por Equipe sem piso de pessoas, decisão 1c do dono). Rode o docs:check. Commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/103-release, sem force (se recusar, fetch e merge normal; o QA da release também envia à mesma branch); push com o host github.com.
- (E2) (E3) Este brief atualiza o CHANGELOG e o review; segurança e QA em outras etapas.
- arquivos: CHANGELOG.md, docs/reviews/

## Ler
- comece por `forge-check proximo 103-release-2026-11-13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/103-release-2026-11-13.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 103-release-2026-11-13 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/103-release-2026-11-13.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-lead): CHANGELOG da release e review da release (develop contra homolog) na branch docs/103-release (worktree /tmp/claude-1000/wt-rel), com os pareceres das junções que ficaram fora da develop: o review da junção do K-315 entra por cherry-pick da branch remota fix/k315-k306-projetor-pg; a segurança da junção, pela E1.2." · etapa de outra delegação; continua no pedido
- "E1.2 (security-engineer): parecer de segurança da release, na branch docs/103-release." · etapa de outra delegação; continua no pedido
- "E1.3 (qa-engineer): QA da release na ponta da develop (pnpm run pronto), parecer na branch docs/103-release." · etapa de outra delegação; continua no pedido
- "E1.4 (assistente do app, a pedido do Jarvis): PR da docs/103-release para a develop e merge com os checks verdes e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.5 (assistente do app, a pedido do Jarvis): PR da develop para a homolog e merge com o portão verde e --match-head-commit (autorização do dono de 13/11)." · etapa de outra delegação; continua no pedido
- "E1.6 (assistente do app, a pedido do Jarvis): PR de release da homolog para a main e merge com tudo verde e --match-head-commit (autorização do dono de 13/11); ações do dono na base real no corpo." · etapa de outra delegação; continua no pedido
- "E1.7 (agile-coach): retrospectiva curta da release." · etapa de outra delegação; continua no pedido

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/docs/103-release` igual ao head local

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
