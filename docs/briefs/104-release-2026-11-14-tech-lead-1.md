Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: docs/104-release   Base: develop   Base-sha: b544000dd65bf6df1f1c840602c29743e69138e8
Etapa: codigo   Cobre: E1.1

## Objetivo
Release de 14/11 até a main, autorizada pelo dono (ordem gravada no pedido 104): os merges, inclusive na main, são do assistente do app, só com tudo verde e --match-head-commit, sem --admin. A develop (b544000d) traz desde a release 103 os PRs 383, 384, 386 a 401 e 403 a 409: L8a, L8b, L9, L10a, K-283, K-285, K-287, K-293, K-297, K-299, K-303/K-302/K-289, K-308, K-314 (plano e B1), O17 por sistema, K-317 a K-322, forge0442/K-256 e docs. O PR 402 (K-295) e o lote K-236/K-243 podem entrar durante o trabalho: se a develop andar, traga-a por merge (sem rebase) e cubra os novos no CHANGELOG e no review.

## Entregar
- "E1.1 (tech-l…" (E1.1)
- (E1.1, E2, E3) Cobre o CHANGELOG e o review (E2) e as ações do dono na base real em ordem (E3). Worktree /home/rodrigoisensee/MetricasDSPD-052c, branch docs/104-release já criada da develop b544000d (só local). CHANGELOG.md: seção da release 104 no formato da 103, com cada PR, as migrações novas desde a main (confira em server/ e cite os números) e as ações do dono na base real em ordem (db:migrate, ref:sync-calendario, ac:ref-sync no dia seguinte a outro sync, bm:ref-sync, coleta ac --reconhecer-mudanca, ac:reprojetar-etapas com a coleta parada, coletas). Review da release (git diff origin/main...origin/develop, só leitura por amostragem dos riscos: migrações, contratos, regras invioláveis do CLAUDE.md) em docs/reviews/104-release.md, com o estado do CI da develop no head (gh run list --branch develop). Commits de uma linha; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-release). Rode só docs:check e format:check (nada pesado: o QA da release roda o pronto). Não abra PR nem mescle: o Jarvis pede ao assistente do app. Um pesado por vez (pgrep -a node), nada em /tmp.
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
- "E1.2 (securi…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-release` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 104-release-2026-11-14 --branch docs/104-release --base develop --base-sha b544000dd65bf6df1f1c840602c29743e69138e8 --etapa codigo` · espera: rc=0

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
