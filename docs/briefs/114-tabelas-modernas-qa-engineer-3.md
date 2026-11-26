Agente destino: forge:qa-engineer
Pedido: 114-tabelas-modernas
Tipo: qa
Etapa: qa   Cobre: E2.13

## Objetivo
QA do L3 das tabelas.

## Entregar
- "E2.13 (qa-engineer): QA do L3 das tabelas no head b7c50a6 (outro repositório)." (E2.13)
- (E2.13) O L3 (visual moderno) está em b7c50a6 (outro repositório) na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, em cima do L2 c924748 (outro repositório), aprovado). Plano docs/architecture/114-tabelas-modernas.md (linha L3 e seção 11, regra de tamanho) e UX docs/ux/114-tabelas-modernas.md (neste repositório MetricasDSPD); decisões do dono P-114-1 = 1b com as condições do time (comPessoa sem barra, posição nem destaque). O autor declara: F6 sem variação, chunk ui 15,02 KB (teto 16,5 KB); corrigiu no L3 um erro TS1294 do L2 que quebrava o tsc -b; 268 adições. Casos: zebra e destaque legíveis com contraste; estado vazio com orientação; chip de menos de 20 itens; barra aria-hidden com valor sempre escrito; sem barra em linha sem valor, zero ou amostra insuficiente; comPessoa sem barra, posição nem destaque em qualquer ordem; 375 px. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available. Parecer em docs/qa/114-l3.md na worktree. Sem commit.
- (E2.13) Nada além do QA. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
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
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.14 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
