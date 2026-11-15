Agente destino: forge:react-frontend
Pedido: 037-pr-131-release-com-falhas
Tipo: codigo
Branch: fix/k126-worker-mock   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: codigo   Cobre: E2.20

## Objetivo
O modo de demonstração não trava a tela quando o Worker do mock falha.

## Entregar
- "E2.20 (react-frontend): PR 432 (K-126) DIRTY: trazer a develop e resolver o CHANGELOG mantendo as entradas." (E2.20)
- (E2.20, E2) Na worktree /home/rodrigoisensee/MetricasDSPD-056d (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --no-track -C k126-dev-e220 origin/fix/k126-worker-mock; confira com git branch --show-current; git merge origin/develop (sem rebase). O PR 432 está DIRTY no CHANGELOG.md: mantenha todas as entradas na seção certa; se houver conflito em código de outro autor, pare e relate. git diff origin/develop deve mostrar só o K-126. Rode o teste do mock e tsc -b em web/. Commit do merge. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k126-worker-mock; se recusado, git fetch e git merge --no-edit, sem rebase. Consulte o CI uma vez (gh run list --branch fix/k126-worker-mock --limit 1) e diga o estado; o Jarvis acompanha. Rode localmente só os arquivos que o merge tocou. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: CHANGELOG.md

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 7 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 5 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 2 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (dono…" · outra
- "E1.2 (forge:…" · outra
- "E1.3 (forge:…" · outra
- "E1.4 (forge:…" · outra
- "E1.5 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.2b (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.3b (forge:…" · outra
- "E2.3c (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E2.4a (forge:…" · outra
- "E2.4b (forge:…" · outra
- "E2.5 (dono…" · outra
- "E2.5b (forge:…" · outra
- "E2.5c (forge:…" · outra
- "E2.6 (forge:…" · outra
- "E2.6b (forge:…" · outra
- "E2.7 (forge:…" · outra
- "E2.8 (forge:…" · outra
- "E2.9 (forge:…" · outra
- "E2.10 (react-…" · outra
- "E2.11 (tech-l…" · outra
- "E2.12 (qa-eng…" · outra
- "E2.13 (react-…" · outra
- "E2.14 (tech-l…" · outra
- "E2.15 (qa-eng…" · outra
- "E2.16 (react-…" · outra
- "E2.17 (tech-l…" · outra
- "E2.18 (qa-eng…" · outra
- "E2.19 (tech-l…" · outra
- "E2.21 (tech-l…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k126-worker-mock` igual ao head local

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
