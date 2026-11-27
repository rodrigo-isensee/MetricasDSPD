Agente destino: forge:react-frontend
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E2.19

## Objetivo
Volta do lote das tabelas L1.

## Entregar
- "E2.19 (react-frontend): volta do lote do front das tabelas L1 (dois testes do Apontamento vermelhos na junção com a develop do front)." (E2.19)
- (E2.19) (E2) O lote do assistente juntou a develop do front 0ac6217 (outro repositório) com feature/114-l1-linhas-visiveis em a508e08 (outro repositório) e o pronto do web caiu em dois testes do Apontamento: src/features/apontamento/dez-maiores.test.tsx (097 L9, CA-35: ver todos abre região com rolagem focável e troca o botão) e src/features/apontamento/sem-projeto-fixo.test.tsx (097 K-341: Ver todos lista os projetos e a linha sem projeto), com o erro Found multiple elements with the role status. Logs em /home/rodrigoisensee/pedidos-assistente/tab114-front-2159 (só leitura); o assistente cita também o passo size do pronto: confira se passou. Decisão do dono P-114-P1 = 1a: o seletor de linhas substitui o Expandir nas 7 tabelas. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1: junte a develop do front (git merge da ponta remota da develop, que o assistente já buscou), reproduza os dois testes e corrija na branch: se a tabela nova do AP-PROJETO trouxe uma segunda região role=status, ajuste o componente (uma região de anúncio só) ou o teste, sem perder o que o CA-35 e o K-341 exigem (região com rolagem focável, linha sem projeto fixa embaixo). A falha de e2e IF-C-sustentacao-13 e -14 é a mesma de carga já vista (passa sozinha); confirme rodando sozinho. Vitest só com load1 abaixo de 9, num laço, --maxWorkers=1; typecheck, eslint e prettier no diff. Commit local, sem push.
- (E2.19) L2 a L4a fora. (E1) (E3) (E4) nada aqui.
- arquivos: web/src/features/apontamento/, web/src/components/

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.19` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até acc99490447caa361c37f9929e188bc0e2299ace08259186ab3a340190876258 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18 · outras delegações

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
