Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k317-k309-prepush   Base: develop   Base-sha: 0c9cf759fb162792e96baca06611cebc90d4f9c3
Etapa: codigo   Cobre: E1.10

## Objetivo
Lote do pre-push (branch fix/k317-k309-prepush da develop). K-317 (A1 do review do K-315): scripts/lint-alterados.sh, chamado pelo .githooks/pre-push, usa o eslint da raiz com --no-warn-ignored; como o eslint.config.js da raiz ignora server/**, os arquivos do server alterados passam em silêncio, e erro de lint do server só aparecia no pronto (foi o que deixou o K-315 acontecer). Precisa rodar o eslint do pacote server nos arquivos de server/ alterados. Também: lint-alterados.sh e typecheck-alterados.sh sem bit de execução, e os dois comparam só com origin/develop e dão verde em branco antes do commit (relatos dos agentes de 13/11). K-309 (A1 do review do pedido 102): o .githooks/pre-push do projeto difere do modelo do Forge 0.46.0 e não tem a política de refs (PREPUSH-REFS) nem a recusa de envio não fast-forward; a main continua bloqueada.

## Entregar
- "E1.10 (devops-engineer): lote do pre-push K-317 (scripts/l…" (E1.10)
- (E1.10) Na worktree /tmp/claude-1000/wt-k317 (sem node_modules: pnpm install --offline --frozen-lockfile --store-dir /home/rodrigoisensee/.local/share/pnpm/store, fora do sandbox; git fora do sandbox): um commit por cartão, cada um com o teste próprio dos scripts (o projeto já tem testes deles; ache com grep) que falhe antes da correção: um erro de lint plantado num arquivo do server alterado faz o pre-push recusar; envio não fast-forward recusado; push para a main segue recusado. Compare com o modelo de pre-push do Forge 0.46.0 (diretório templates do plugin em /home/rodrigoisensee/.claude/plugins/cache/forge/forge/0.46.0, só leitura) sem copiar nada que não se aplique ao fluxo feature, develop, homolog, main do projeto. Parecer de devops em docs/devops/ sobre a própria mudança. Antes do push: os testes dos scripts, pnpm run lint e pnpm run format:check. Commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k317-k309-prepush, sem -u nem force; push com o host github.com.
- arquivos: scripts/, .githooks/, tests/, server/tests/, docs/devops/

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assistente do app, a pedido do Jarvis): enviar a bra…" · outra delegação
- "E1.2 (tech-lead): review." · outra delegação
- "E1.3 (qa-engineer): QA (`pnpm run pronto`), depois que o Q…" · outra delegação
- "E1.4 (tech-lead): PR para a develop e merge depois de revi…" · outra delegação
- "E1.5 (agile-coach): retrospectiva curta." · outra delegação
- "E1.6 (tech-lead): trazer a develop (com os PRs 370, 371 e…" · outra delegação
- "E1.7 (node-backend): K-316, teste de orçamento de 5 s de c…" · outra delegação
- "E1.8 (tech-lead): review do K-316." · outra delegação
- "E1.9 (tech-lead): delta do review do K-316 na junção com a…" · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k317-k309-prepush` igual ao head local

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
