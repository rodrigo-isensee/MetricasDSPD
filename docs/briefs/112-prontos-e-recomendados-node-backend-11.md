Agente destino: forge:node-backend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k482-natureza-projeto   Base: develop   Base-sha: 8de0e42b591a46cf7b3215c18bbfffd761028565
Etapa: codigo   Cobre: E1.39

## Objetivo
K-482 com a develop: o hash das extensões no teste de paridade do web do back acompanha a retirada de naturezaProjeto.

## Entregar
- "E1.39 (node-backend): K-482 com a develop, hash das extensões no teste de paridade do web." (E1.39)
- (E1.39, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k482-natureza (branch fix/112-k482-natureza-projeto, head 674c7301cba977a79f7b182b826d314a7969094e, já com o merge da develop que tem o L6): no lote, o pronto do web caiu em web/src/data/mock/nucleoMock.paridade.test.ts (os hashes da base, do Acelerato e das extensões seguem os de antes): o hash das extensões mudou porque o K-482 tirou naturezaProjeto; o brief E1.19 só citou os testes do mock (erro do Jarvis). Com as 4 condições do review E2.25: confirme que os hashes da base e do Acelerato desse teste seguem iguais e só o das extensões muda; atualize só o das extensões para o valor que o mock gera agora, com um comentário de uma linha (K-482, retirada de naturezaProjeto); se outro hash mudar, pare e relate. Rode o vitest desse arquivo e do web/src/data com 2 workers e o vitest de packages/mock; sem o pronto, sem pg e sem e2e. Não faça git add nem commit (o sandbox não deixa gravar o índice das worktrees do back): deixe o arquivo pronto e diga o hash velho e o novo; o assistente commita. Sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/data/mock/nucleoMock.paridade.test.ts

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.39` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E2.1, E2.2 · outras delegações
- E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k482-natureza/web/src/data/mock/nucleoMock.paridade.test.ts` · existe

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
