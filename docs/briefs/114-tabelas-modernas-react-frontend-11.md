Agente destino: forge:react-frontend
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E2.21

## Objetivo
Volta da L1: seletor fora da AP-PROJETO.

## Entregar
- "E2.21 (react-frontend): volta da L1 pelo review E2.20: tirar o seletor de linhas da tabela AP-PROJETO (A5) e o teste do role=status do contador (A6)." (E2.21)
- (E2.21) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, head d49e678 (outro repositório), que já traz L2, L3 e L4a em linha e o parecer do review E2.20 em docs/reviews/114-l1.md). DECISÃO DO TIME (Histórico): a decisão do dono P-114-P1 = 1a troca o Expandir pelo seletor de linhas nas 7 tabelas que tinham Expandir; a tabela AP-PROJETO do Apontamento não tinha Expandir, tinha o corte Ver todos e 10 maiores do 097 (CA-35 e K-341), e o seletor ali duplica o anúncio (depois de Ver todos o cartão diz Mostrando todos os 13 projetos e também Mostrando 10 de 13 itens). Volta: review A5, tire o seletor de linhas da AP-PROJETO (CartaoDistribuicao.tsx:183), voltando ao comportamento do 097 com uma região de anúncio só; review A6, o teste do contador volta a exigir role=status (o mutante que tira o role tem de morrer), mantendo o data-testid. Rode o mutante do A6 e o vitest de apontamento e components com --maxWorkers=1 e load1 abaixo de 9; typecheck, eslint e prettier no diff; o size do web. Commit local, sem push.
- (E2.21) As outras 7 tabelas ficam como estão. (E1) (E3) (E4) nada aqui.
- arquivos: web/src/features/apontamento/

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.21` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até ddc3d9df437e6470e370e5370df9c18982809f78c4e8547e8ee5eb731ac53a04 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.22 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/web/package.json · existe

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
