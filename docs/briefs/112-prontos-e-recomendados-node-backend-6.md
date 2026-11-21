Agente destino: forge:node-backend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: chore/112-k475-gitignore   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E2.7

## Objetivo
K-475: o cache do vitest não aparece mais como arquivo não rastreado.

## Entregar
- "E2.7 (node-backend): K-475, o cache .vitest fora do controle de versão." (E2.7)
- (E2.7, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k475-gitignore (repositório do back, branch chore/112-k475-gitignore, a partir da develop), a pasta .vitest que o vitest grava dentro dos pacotes (vista em tools/docs-contratos/.vitest depois de rodar os testes) não está no .gitignore. Descubra de onde ela vem (a configuração do vitest do projeto, por exemplo cacheDir) e resolva do jeito mais simples e certo: acrescentar o padrão .vitest/ ao .gitignore da raiz, ou apontar o cache para um lugar já ignorado; diga a escolha. Confira com git check-ignore que a pasta passa a ser ignorada em qualquer pacote. Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: .gitignore, vitest.workspace.ts, tools/, packages/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.7` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.8 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k475-gitignore/.gitignore` · existe

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
