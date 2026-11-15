Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: feature/099-k359-o8-tamanho-por-tipo   Base: develop   Base-sha: 431a965a0bbe14ea6cf3903038a0e5b6a1951fe4
Etapa: codigo   Cobre: E5.2

## Objetivo
K-359 pronto para merge.

## Entregar
- "E5.2 (node-backend): K-359 (PR 450) traz a develop." (E5.2)
- (E5.2, E5) (E1) (E2) (E3) (E4) nada aqui. git fetch; git switch --no-track -C k359-dev origin/feature/099-k359-o8-tamanho-por-tipo; git merge --no-edit origin/develop; junte os dois lados sem mudar regra (CHANGELOG com as linhas dos dois lados). Testes do o8 e tsc do pacote metricas, --maxWorkers=2. Push sem -u nem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-k359-o8-tamanho-por-tipo. Sem PR.
- arquivos: CHANGELOG.md, packages/, docs/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 0c8784bc13087743ae517788f17209652cb229011ffdd593580621e8c33b4e10 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (n…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E2.1 (j…" · outra
- "E5.1 (r…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-k359-o8-tamanho-por-tipo` igual ao head local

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
