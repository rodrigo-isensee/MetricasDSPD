Agente destino: forge:react-frontend
Pedido: 037-pr-131-release-com-falhas
Tipo: codigo
Branch: fix/k126-worker-mock   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: codigo   Cobre: E2.23

## Objetivo
O modo de demonstração não trava a tela quando o Worker do mock falha.

## Entregar
- "E2.23 (react-frontend): K-126 (PR 432) traz a develop de novo depois do merge do 433 (K-347); PR DIRTY." (E2.23)
- (E2.23) Na worktree /home/rodrigoisensee/MetricasDSPD-052f (reservada; há stashes de outros trabalhos: nunca use git stash), branch fix/k126-worker-mock. Todo git fora do sandbox: git fetch; git switch --no-track -C k126-dev-e223 origin/fix/k126-worker-mock; git merge --no-edit origin/develop. O PR 432 ficou DIRTY depois do merge do 433 (K-347); o conflito provável é só no CHANGELOG.md: mantenha as linhas dos dois lados. Se aparecer conflito em outro arquivo, pare e relate sem resolver. Rode só os testes dos arquivos em conflito, se houver, com --maxWorkers=2 de dentro de web/; nada em segundo plano. Push sem -u nem force, numa chamada própria: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k126-worker-mock. CI: uma consulta. Sem PR.
- arquivos: CHANGELOG.md, web/src/

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021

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
- "E2.20 (react-…" · outra
- "E2.21 (tech-l…" · outra
- "E2.22 (react-…" · outra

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
