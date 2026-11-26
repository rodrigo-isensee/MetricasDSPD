Agente destino: forge:react-frontend
Pedido: 114-tabelas-modernas
Tipo: codigo
Branch: feature/114-l1-linhas-visiveis   Base: develop   Base-sha: c41d51b99a0e2d76c700210be6b91851851d5e7b
Etapa: codigo   Cobre: E2.6

## Objetivo
L2 das tabelas: ordenar pelo título da coluna.

## Entregar
- "E2.6 (react-frontend): L2 das tabelas, ordenar pelo título da coluna, na mesma branch do L1." (E2.6)
- (E2.6) Siga a linha L2 da tabela de lotes de docs/architecture/114-tabelas-modernas.md (neste repositório MetricasDSPD) e a especificação de UX docs/ux/114-tabelas-modernas.md. Decisões do dono no bloco Decisões do pedido: P-114-1 = 1b, todas as colunas ordenáveis, com as condições do time (tabela com pessoa abre pela ordem do nome; ordenar por valor só por clique; sem barra, posição nem destaque nessas tabelas) e o aviso aprovado no protótipo (3a): Ordem escolhida por você; ela não mede desempenho. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, head 352f959 (outro repositório)), em cima do L1: o L1 e o L2 sobem juntos com o L4 (decisão do time). O L1 já está aprovado em review (E2.3), QA (E2.4) e UX (E2.5), no Histórico de 13:06 a 13:15; a ferramenta não vê esses pareceres porque estão na worktree do front, e o passo E2.3 que ela mostra já foi cumprido. A linha Depende de foi retirada do pedido. Os pareceres não rastreados do L1 (docs/qa/114-l1.md e docs/reviews/114-l1.md) ficam como estão. Inclua os recomendados baratos do L1 que tocam o mesmo arquivo (review A1 e A2: testes do aria-describedby e do Math.min; UX A2 anúncio aria-live e A3 aria-controls). Traga o número do size antes e depois (F6 e F7), medido. Rode só os arquivos tocados no vitest, com --maxWorkers=1, e só com 3 GB ou mais na coluna available do free -g; typecheck e prettier dos arquivos tocados; não rode a suíte inteira nem o pronto. Commit local na branch, sem push.
- (E2.6) L3, L4 e L5 ficam para depois. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/components/ui/, docs/tecnica/tabela-dados.md

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.6` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- cópia só sua (novo) (CLONE-NOME-UNICO): `/home/rodrigoisensee/Metricas/MetricasDSPD/.forge/wt/114-l1-linhas-visiveis-react-frontend`, criada com `forge-copia clone /home/rodrigoisensee/Metricas/MetricasDSPD/.forge/wt/114-l1-linhas-visiveis-react-frontend --branch feature/114-l1-linhas-visiveis --papel react-frontend` e o --origem do repositório (no Forge, worktree no lugar de clone); nunca a cópia de outro agente

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até 0bdff321f7f4e38ab8747c441ab36892fbd56c9a36f904e3a9a81a27946ffc03 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5 · outras delegações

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
