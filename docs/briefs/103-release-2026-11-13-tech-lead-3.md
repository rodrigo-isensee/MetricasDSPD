Agente destino: forge:tech-lead
Pedido: 103-release-2026-11-13
Tipo: codigo
Branch: docs/103-release   Base: develop   Base-sha: 6195b23f949e9ea18430fe88f4d991a79d17c09c
Etapa: codigo   Cobre: E1.1

## Objetivo
Release de 13/11 até a main, autorizada pelo dono (ordem gravada no pedido 103): os merges, inclusive na main, são do assistente do app, só com PR limpo, verificações verdes, pareceres aprovados e --match-head-commit. A develop (6195b23f) traz desde a release 101 os PRs 360 a 376, 378 e 379: D3, D3b, D9, C2a, C8a, D1a, A3, K-290, K-292, K-294, K-296, K-304, K-305, K-311, K-315+K-306, K-316, Forge 0.46.0 e outros. Ficam fora os PRs 377 (K-286) e 380 (K-313). Os PRs 378 e 379 foram mesclados antes de os pareceres das junções subirem: o review da junção do K-315 está só na branch remota fix/k315-k306-projetor-pg (recriada por engano depois do merge) e a segurança da junção só no repositório local.

## Entregar
- "E1.1 (tech-lead): CHANGELOG da release e review da release (develop contra homolog) na branch docs/103-release (worktree /tmp/claude-1000/wt-rel), com os pareceres das junções que ficaram fora da develop: o review da junção do K-315 entra por cherry-pick da branch remota fix/k315-k306-projetor-pg; a segurança da junção, pela E1.2." (E1.1)
- (E1.1) Na worktree /tmp/claude-1000/wt-rel (branch docs/103-release da develop 6195b23f, sem node_modules: pnpm install --offline --frozen-lockfile --store-dir /home/rodrigoisensee/.local/share/pnpm/store, fora do sandbox; git fora do sandbox): git fetch origin e cherry-pick do commit de parecer de review que está no topo da branch remota fix/k315-k306-projetor-pg (só o arquivo do review da junção do K-315; o parecer de segurança da junção sobe pela segurança, na E1.2); CHANGELOG da release (seção nova, em linguagem do usuário, com as ações do dono na base real depois da release: ref:sync-calendario, ac:ref-sync, bm:ref-sync e o reconhecimento da coleta do Acelerato) e o review da release (develop contra origin/homolog: o que entra, riscos, migrações) num parecer novo da release. Rode o docs:check do projeto. Commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/103-release, sem -u nem force; push com o host github.com. Não abra PR (o assistente do app abre depois do QA).
- (E2) (E3) Este brief cobre o CHANGELOG, as ações do dono no CHANGELOG e o review; segurança e QA da release em outras etapas.
- arquivos: CHANGELOG.md, docs/reviews/

## Ler
- comece por `forge-check proximo 103-release-2026-11-13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/103-release-2026-11-13.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 103-release-2026-11-13 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/103-release-2026-11-13.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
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
