Agente destino: forge:node-backend
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k316-orcamento-apontamento   Base: develop   Base-sha: d71599f918112dacaa60a146b9eec1aff0734492
Etapa: codigo   Cobre: E1.7

## Objetivo
K-316 (branch fix/k316-orcamento-apontamento da develop d71599f9): packages/metricas/src/coletor/classificarApontamento.test.ts:795 tem um orçamento de 5 s de tempo de parede que estoura no pnpm run pronto paralelo (5417 ms e 5558 ms em três rodadas de dois QAs) e passa isolado em cerca de 1,6 s. Ele deixa o pronto vermelho sem defeito de código e trava a release de 13/11 (pedido 103), cujo QA roda o pronto.

## Entregar
- "E1.7 (node-backend): K-316, teste de orçamento de 5 s de c…" (E1.7)
- (E1.7) Na worktree /tmp/claude-1000/wt-k316 (nova, sem node_modules: pnpm install --offline --frozen-lockfile --store-dir /home/rodrigoisensee/.local/share/pnpm/store, fora do sandbox; git fora do sandbox): leia o teste e o motivo do orçamento (o que ele protege) e torne-o estável sob carga sem perder a proteção: medir o que importa (contagem de operações, complexidade, tempo de CPU) em vez de tempo de parede, ou isolar o caso; subir o limite só com justificativa no teste e no relatório. Prove que o teste ainda falha com uma regressão real de desempenho plantada (desfaça depois). Rode o teste isolado e o pnpm --filter do pacote metricas, e o format, lint e typecheck dos alterados, um por vez. Commit e push em chamadas separadas: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k316-orcamento-apontamento, sem -u nem force; push com o host github.com.
- arquivos: packages/metricas/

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

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k316-orcamento-apontamento` igual ao head local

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
