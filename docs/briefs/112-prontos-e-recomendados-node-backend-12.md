Agente destino: forge:node-backend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k491-portao-hash   Base: develop   Base-sha: 33037c51219a86a8c1cea92128edfab6c0a5eb1b
Etapa: codigo   Cobre: E1.42

## Objetivo
K-491 (parte do portão): um teste que pega hash do mock fixado em web ou e2e diferente do que packages/mock fixa, e o comentário velho do e2e tático.

## Entregar
- "E1.42 (node-backend): K-491, teste que pega hash do mock velho em web e e2e, e o comentário do e2e tático." (E1.42)
- (E1.42, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k491-hash-portao (branch fix/112-k491-portao-hash, a partir de origin/develop com o K-482): o L6 mudou o hash das extensões fixado em packages/mock e o mesmo hash ficou velho em web/src/data/mock/nucleoMock.paridade.test.ts; a develop ficou vermelha até o K-482 (review E1.40 A2). Faça: (1) um teste estático rápido, sem rede e sem banco (no lugar onde o projeto já guarda testes estáticos, por exemplo junto de packages/mock ou de tools), que leia os hashes que packages/mock fixa nos testes dele (base, Acelerato, extensões e o que mais houver com nome) e confira que web/ e e2e/ não fixam, para o mesmo objeto, um valor diferente; a correspondência tem de ser explícita (uma tabela pequena objeto para arquivo e linha), não inferida por parecido; o teste falha com mensagem que diga o objeto, o valor do pacote e o arquivo divergente; prove que ele cai com um valor velho numa cópia temporária; (2) em e2e/tests-api/tatico-011-lote2.spec.ts perto da linha 11, atualize o comentário que cita o hash velho das extensões e confira se os projetos ocultos citados ali (P-0038, P-0012, P-0004) seguem os mesmos no mock atual (só leitura do mock; se mudaram, relate, não mude o teste). Não toque em web/src/data/mock/nucleoMock.paridade.test.ts (está no lote do K-468; o comentário dele fica para depois). Rode o teste novo e o vitest de packages/mock com 2 workers, typecheck, eslint e prettier; sem o pronto, sem pg e sem e2e. Não faça git add nem commit (o sandbox não deixa gravar o índice das worktrees do back); liste os arquivos. Sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: packages/mock/, tools/, e2e/tests-api/tatico-011-lote2.spec.ts

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.42` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k491-hash-portao/e2e/tests-api/tatico-011-lote2.spec.ts` · existe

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
