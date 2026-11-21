Agente destino: forge:qa-engineer
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: docs/112-k487-frontmatter-front   Base: develop   Base-sha: d4339d3879967616f57ad3b22652ae4868c4fe20
Etapa: codigo   Cobre: E2.37

## Objetivo
K-487 no front: o parecer de QA 110-e2e-develop-vermelho ganha o frontmatter do ADR-0004, para o forge-check docs do front voltar a rc 0.

## Entregar
- "E2.37 (qa-engineer): K-487 no front, frontmatter do parecer 110-e2e-develop-vermelho." (E2.37)
- (E2.37, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k487 (repositório do front, branch docs/112-k487-frontmatter-front, a partir da develop do front db2e29ba (outro repositório)): o parecer docs/qa/110-e2e-develop-vermelho.md (do seu papel, pedido 110-ship-to-production, branch fix/110-e2e-develop-vermelho, E2.540) está sem frontmatter no topo e faz o forge-check docs do front dar rc 1. Acrescente o frontmatter no mesmo formato dos outros pareceres de QA da pasta (tipo, contrato, pedido, branch, commit, parecer, escopo, contagem de bugs), com os valores tirados do próprio texto e do git log da branch dele (se o commit não for achável, diga no relatório o que usou); não mude o corpo. Rode o forge-check docs dentro dessa worktree e relate a saída (o erro de pedido que só existe no back pode aparecer; diga se aparece). Commit seu na branch, só desse arquivo, sem push. Sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/qa/110-e2e-develop-vermelho.md

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.37` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6 · outras delegações
- E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k487/docs/qa/110-e2e-develop-vermelho.md` · existe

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
