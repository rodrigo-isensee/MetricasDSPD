Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: docs/104-release   Base: develop   Base-sha: b544000dd65bf6df1f1c840602c29743e69138e8
Etapa: codigo   Cobre: E1.1

## Objetivo
Release 104 até a main, autorizada pelo dono (ordem gravada no pedido 104). O CHANGELOG, o review e a segurança foram feitos sobre a develop b544000d; o PR 402 (K-295) entrou depois e precisa de delta curto para a release levar só código conferido.

## Entregar
- "E1.1 (tech-lead): CHANGELOG da release e review da release (develop contra main) na branch docs/104-release (worktree /home/rodrigoisensee/MetricasDSPD-052c), com as ações do dono na base real em ordem." (E1.1)
- (E1.1, E2, E3) Delta da release: o PR 402 (K-295) entrou na develop (squash, ponta atual da origin/develop). Worktree /home/rodrigoisensee/MetricasDSPD-052c, branch docs/104-release (head 2e380f45, igual ao remoto). Traga a develop por merge, sem rebase (git merge origin/develop). Acrescente o PR 402 à seção da release 104 no CHANGELOG.md, no formato das outras linhas, e diga se ele muda contrato, migração ou ação do dono (o review do K-295 está no pedido 097). Delta do review em docs/reviews/104-release.md: só o diff de b544000d até a ponta da origin/develop, com o CI da develop nesse head (gh run list --branch develop); a release vai até essa ponta. Os PRs 412 (K-326) e o lote K-236/K-243 NÃO entram na 104: ficam para depois do merge develop para homolog; não os cite como incluídos. Commits de uma linha; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-release). Rode só docs:check e format:check (o QA da release roda o pronto em outra worktree; antes de qualquer comando node, pgrep -a node e espere se houver eslint, vitest, tsc ou playwright). Não abra PR nem mescle. Nada em /tmp. Termine rápido: a segurança espera seu push para o delta dela.
- arquivos: CHANGELOG.md, docs/reviews/104-release.md

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.2 (security-engineer): parecer de segurança da release, na branch docs/104-release." · etapa de outra delegação; continua no pedido
- "E1.3 (qa-engineer): QA da release na ponta da develop (pnpm run pronto), parecer na branch docs/104-release." · etapa de outra delegação; continua no pedido
- "E1.4 (assistente do app, a pedido do Jarvis): PR da docs/104-release para a develop e merge com os checks verdes e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.5 (assistente do app, a pedido do Jarvis): PR da develop para a homolog e merge com o portão verde e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.6 (assistente do app, a pedido do Jarvis): PR de release da homolog para a main e merge com tudo verde e --match-head-commit; ações do dono na base real no corpo." · etapa de outra delegação; continua no pedido
- "E1.7 (agile-coach): retrospectiva curta da release." · etapa de outra delegação; continua no pedido

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-release` igual ao head local
- PQ-2 (cmd): `git merge-base --is-ancestor origin/develop origin/docs/104-release` · espera: rc=0
- PQ-3 (cmd): `git grep -c 402 origin/docs/104-release -- CHANGELOG.md` · espera: contém '402'
- PQ-4 (cmd, do autor): `forge-check entrega 104-release-2026-11-14 --branch docs/104-release --base develop --base-sha b544000dd65bf6df1f1c840602c29743e69138e8 --etapa codigo` · espera: rc=0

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
