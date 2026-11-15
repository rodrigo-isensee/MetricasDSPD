Agente destino: forge:react-frontend
Pedido: 037-pr-131-release-com-falhas
Tipo: codigo
Branch: fix/k126-worker-mock   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: codigo   Cobre: E2.22

## Objetivo
O modo de demonstração não trava a tela quando o Worker do mock falha.

## Entregar
- "E2.22 (react-frontend): K-126 (PR 432) traz a develop depois do merge do 430; o PR ficou DIRTY." (E2.22)
- (E2.22) Na worktree /home/rodrigoisensee/MetricasDSPD-052f (limpa; reservada), branch fix/k126-worker-mock. Fora do sandbox: git fetch; git switch -C k126-dev-e222 origin/fix/k126-worker-mock (nome temporário único desta etapa); git merge --no-edit origin/develop. O PR 432 ficou DIRTY depois do merge do 430 (K-086) na develop. Resolva os conflitos mantendo as duas mudanças, sem mudar regra de nenhuma; se a resolução pedir decidir comportamento, pare e relate. Rode os testes dos arquivos em conflito com vitest --maxWorkers=2 da pasta do pacote, tsc e eslint; banco local proibido. Push sem -u nem force, git fora do sandbox, numa chamada própria: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k126-worker-mock. CI: uma consulta. Sem PR. Temporários só no scratchpad.
- arquivos: web/src/, CHANGELOG.md

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (d…" · outra
- "E1.2 (f…" · outra
- "E1.3 (f…" · outra
- "E1.4 (f…" · outra
- "E1.5 (f…" · outra
- "E2.1 (f…" · outra
- "E2.2 (f…" · outra
- "E2.2b (f…" · outra
- "E2.3 (f…" · outra
- "E2.3b (f…" · outra
- "E2.3c (f…" · outra
- "E2.4 (f…" · outra
- "E2.4a (f…" · outra
- "E2.4b (f…" · outra
- "E2.5 (d…" · outra
- "E2.5b (f…" · outra
- "E2.5c (f…" · outra
- "E2.6 (f…" · outra
- "E2.6b (f…" · outra
- "E2.7 (f…" · outra
- "E2.8 (f…" · outra
- "E2.9 (f…" · outra
- "E2.10 (r…" · outra
- "E2.11 (t…" · outra
- "E2.12 (q…" · outra
- "E2.13 (r…" · outra
- "E2.14 (t…" · outra
- "E2.15 (q…" · outra
- "E2.16 (r…" · outra
- "E2.17 (t…" · outra
- "E2.18 (q…" · outra
- "E2.19 (t…" · outra
- "E2.20 (r…" · outra
- "E2.21 (t…" · outra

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
