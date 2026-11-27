Agente destino: forge:qa-engineer
Pedido: 114-tabelas-modernas
Tipo: qa
Etapa: qa   Cobre: E2.27

## Objetivo
QA do L4a2 e do L4b. Acordo da noite: antes de cada teste pesado (vitest, pronto, test-pg, playwright, tsc do projeto) rode test -f /tmp/lote-integrado-rodando; se o arquivo existir, não rode: escreva código, doc ou revisão e espere ele sumir.

## Entregar
- "E2.27 (qa-engineer): QA do L4a2 e do L4b das tabelas." (E2.27)
- (E2.27) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l4b (branch feature/114-l4b-tatico-estrategico, head 9856b11 (outro repositório), sobre a branch das tabelas em 76757bf (outro repositório)), dois commits: b431ade (outro repositório) L4a2, Bloqueados e O2 sem limite (o seletor no lugar do Expandir, decisão do dono P-114-P1 = 1a), com ordenar, barra e celula; 9856b11 (outro repositório) L4b, T5 e T7 sem limite, T4 ordena razão e backlog, T1, T10 e T13 com ordemFixa (julgamento do autor: confirme), T12, T14, E6, E7 e E9 com ordenar; doc tabela-dados atualizada. O autor NÃO rodou vitest, tsc nem size (lote rodando) e registrou teto excedido no L4b (196 contra 110, por quebra de linha do prettier). Sem node_modules: link temporário para o de /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico, removido no fim. QA: rode os testes que o autor não rodou (operacional e tatico, --maxWorkers=1), vermelho na base e verde no head, mutantes, size do web (F6 sem variação), e o e2e grade-sem-vazios a 1280 px (Bloqueados e O2 passam de 5 para 10 linhas). Parecer em docs/qa/114-l4b.md na worktree.
- (E2.27) L4c, L4d e L4e fora. (E1) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.27` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até acc99490447caa361c37f9929e188bc0e2299ace08259186ab3a340190876258 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.28 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l4b/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
