Agente destino: forge:qa-engineer
Pedido: 118-varredura-de-sentido
Tipo: qa
Etapa: qa   Cobre: E5.18

## Objetivo
QA do K-684.

## Entregar
- "E5.18 (qa-engineer): QA do K-684 no head 82bd8b6 (outro repositório)." (E5.18)
- (E5.18) (E5) K-684 em 82bd8b6 (outro repositório) na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k684 (branch fix/118-k684-histograma-o3, base develop do front b4c8465 (outro repositório)). Achado N6 da triagem S1 no arquivo de triagem 118 em docs/qa. O autor declara: hipótese de causa é o servidor achar a faixa pelo valor cru (11,6 em 9 a 11) e o rótulo mostrar o arredondado (12); HistogramaO3.tsx ganhou faixaDoValor, que só posiciona (sem recalcular percentil) e move a marca para a faixa do arredondado quando a do servidor contém o cru e não o arredondado; 4 casos novos em histograma-o3-qa.test.tsx, o de 11,6 falhava antes. Julgue se o conserto é do front ou do servidor (biblioteca compartilhada). Casos: valor cru e arredondado em faixas diferentes, valor exatamente no limite, faixa aberta da cauda, P50 e P85 na mesma faixa. Vitest com --maxWorkers=1 e só com 3 GB ou mais na coluna available. Parecer em docs/qa/118-k684.md na worktree. Sem commit.
- (E5.18) Nada além do QA. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.18` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.19 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k684/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
