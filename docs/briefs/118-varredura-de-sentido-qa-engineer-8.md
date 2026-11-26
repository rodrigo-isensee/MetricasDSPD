Agente destino: forge:qa-engineer
Pedido: 118-varredura-de-sentido
Tipo: qa
Etapa: qa   Cobre: E5.9

## Objetivo
QA do K-680.

## Entregar
- "E5.9 (qa-engineer): QA do K-680 no head 641e622 (outro repositório), com vermelho antes do verde do teste de foco." (E5.9)
- (E5.9) (E5) K-680 em 641e622 (outro repositório) na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k680 (branch fix/118-k680-datas-acessiveis, base develop do front b4c8465 (outro repositório)). Achado N2 da triagem S1 no arquivo de triagem 118 em docs/qa. O autor declara: De e Até com id, htmlFor e aria-label iguais ao texto visível (FiltroPeriodo.tsx); ao remover chip, foco no seguinte, ou no anterior se for o último, ou no primeiro controle de filtro se não sobrar chip (ChipsFiltros.tsx); teste novo k680-acessibilidade.test.tsx com 3 casos, sem prova de que o teste de foco falha antes. Prove o vermelho antes do verde do teste de foco (numa cópia, sem a correção). Casos: teclado no filtro de período, leitor de tela nos dois campos, remover o primeiro, o do meio e o último chip, remover o único chip, mobile com o botão Filtros. Vitest com --maxWorkers=1 e só com 3 GB ou mais na coluna available. Parecer em docs/qa/118-k680.md na worktree. Sem commit.
- (E5.9) Nada além do QA. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.9` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.10 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k680/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
