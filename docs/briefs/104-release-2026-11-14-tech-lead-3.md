Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: docs/104-release   Base: develop   Base-sha: 61286dac966797ba93e6cb8b80a89e81ad3cbeaa
Etapa: codigo   Cobre: E1.1

## Objetivo
Release 104 até a main, autorizada pelo dono. O PR 411 (atualização de bibliotecas de produção) entrou na develop depois dos portões da release; falta o delta dele para a release levar só código conferido.

## Entregar
- "E1.1 (tech-lead): CHANGELOG da release e review da release (develop contra main) na branch docs/104-release (worktree /home/rodrigoisensee/MetricasDSPD-052c), com as ações do dono na base real em ordem." (E1.1)
- (E1.1, E2, E3) Segundo delta da release: o PR 411 do Dependabot (mariadb 3.5.5, driver do MySQL do Acelerato, e @tanstack/react-query 5.107.1) entrou na develop depois do seu delta; a release vai até a ponta atual da origin/develop. Worktree /home/rodrigoisensee/MetricasDSPD-052c, branch docs/104-release (head 7116cef9, com o parecer de QA; há o PR 413 dela para a develop, aberto e ainda não mesclado). git pull --no-rebase origin docs/104-release, depois traga a develop por merge, sem rebase. CHANGELOG.md: o #411 em Dependências e Forge (o que subiu e se pede ação do dono; leia as notas de versão do mariadb 3.5.x e do react-query para quebra de comportamento). Delta do review em docs/reviews/104-release.md: só o diff da develop anterior (o merge do 402) até a ponta atual, com o CI do PR 411 e da develop nesse head (gh pr checks 411; gh run list --branch develop). O 412, o K-236/K-243 e o K-325 NÃO entram. Commits de uma linha; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-release). A segurança e o QA gravam deltas na mesma branch em paralelo: antes do push, pull --no-rebase; se recusado, pull --no-rebase e envie de novo. Só docs:check e format:check (nada pesado). Não abra PR nem mescle. Nada em /tmp.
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
- PQ-2 (cmd): `git merge-base --is-ancestor origin/develop origin/docs/104-release` · espera: rc=0
- PQ-3 (cmd): `git grep -c 411 origin/docs/104-release -- CHANGELOG.md` · espera: contém '411'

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
