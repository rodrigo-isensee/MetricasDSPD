Agente destino: forge:qa-engineer
Pedido: 114-tabelas-modernas
Tipo: qa
Etapa: qa   Cobre: E2.8

## Objetivo
QA do L2 das tabelas.

## Entregar
- "E2.8 (qa-engineer): QA do L2 das tabelas no head c924748 (outro repositório)." (E2.8)
- (E2.8) O L2 (ordenar pelo título) está em c924748 (outro repositório) na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, em cima do L1 352f959 (outro repositório), já aprovado). Plano em docs/architecture/114-tabelas-modernas.md e UX em docs/ux/114-tabelas-modernas.md (neste repositório MetricasDSPD); decisões do dono P-114-1 = 1b com as condições do time e o aviso aprovado no protótipo. O autor declara: teto de 150 linhas excedido (cerca de 240 fora de testes e docs); F6 sem mudança (196,67 KB, folga 3,33 KB); chunk ui de 13,75 para 14,63 KB; bloqueio de barra e posição com comPessoa fica para o L3. Casos da UX para ordenação: ciclo crescente, decrescente e padrão; null e amostra pequena no fim nos dois sentidos; teclado e leitor de tela (aria-sort, anúncio, foco); tabela com pessoa abre pelo nome e mostra o aviso só com coluna numérica ativa; ordemFixa sem botão. Rode só os arquivos tocados no vitest com --maxWorkers=1 e só com 3 GB ou mais na coluna available. Parecer em docs/qa/114-l2.md na worktree. Sem commit.
- (E2.8) Nada além do QA. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.8` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até 0bdff321f7f4e38ab8747c441ab36892fbd56c9a36f904e3a9a81a27946ffc03 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.9, E2.10 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
