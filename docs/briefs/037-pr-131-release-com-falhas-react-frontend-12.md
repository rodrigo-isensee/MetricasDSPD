Agente destino: forge:react-frontend
Pedido: 037-pr-131-release-com-falhas
Tipo: codigo
Branch: fix/k126-worker-mock   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: codigo   Cobre: E2.24

## Objetivo
O modo de demonstração não trava a tela quando o Worker do mock falha.

## Entregar
- "E2.24 (react-frontend): K-126 (PR 432), CI vermelho em web/src/features/apontamento/vazio-e-mapa.test.tsx:217 (CA-11 do K-303): o mapa diário não renderizou nenhuma linha (sem rowheader) depois do merge da develop." (E2.24)
- (E2.24) Na worktree /home/rodrigoisensee/MetricasDSPD-052f (reservada; há stashes de outros trabalhos, nunca use git stash), branch fix/k126-worker-mock (ponta 3b8add93, depois do merge da develop). Git fora do sandbox: git fetch; git switch --no-track -C k126-volta-e224 origin/fix/k126-worker-mock. O job testes (cobertura da web) falhou num único teste: web/src/features/apontamento/vazio-e-mapa.test.tsx, "K-303: o vazio da aba vale só para os cartões do período > CA-11", linha 217, Unable to find role rowheader. A tela renderizou as seções da aba, mas nenhuma tabela: o mapa diário ficou sem linhas. Descubra a causa: (a) se é efeito correto do K-126 (o Worker do mock falha e a tela mostra estado vazio) e o teste precisa cobrir o caso novo, ou (b) regressão, com o mapa sumindo quando não devia, ou (c) interação com o que veio da develop (K-324, K-337 ou o K-086). Confira se o mesmo teste passa na origin/develop. Corrija no lugar certo, sem apagar nem afrouxar asserção; se a escolha entre (a) e (b) depender de regra de produto, pare e relate. Rode esse arquivo e os de data/mock com --maxWorkers=2 de dentro de web/; nada em segundo plano. Commit próprio. Push sem -u nem force, chamada própria: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k126-worker-mock. CI: uma consulta. Sem PR.
- arquivos: web/src/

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
- "E2.22 (r…" · outra
- "E2.23 (r…" · outra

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
