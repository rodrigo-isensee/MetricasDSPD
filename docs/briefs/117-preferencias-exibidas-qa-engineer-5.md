Agente destino: forge:qa-engineer
Pedido: 117-preferencias-exibidas
Tipo: qa
Etapa: qa   Cobre: E2.10

## Objetivo
QA do B2 do 117, com a leitura de C4 válida.

## Entregar
- "E2.10 (qa-engineer): QA do B2 do 117 no head e07f5a8ad, com a leitura de C4 refeita com a máquina ociosa." (E2.10)
- (E2.10) O B2 (C4 pela marcação) está em e07f5a8ad na worktree /home/rodrigoisensee/MetricasDSPD-wt/b2-117 (branch feature/117-b2-c4-marcacao, em cima do B1 aprovado 306c095ad). Desenho docs/architecture/117-preferencias-exibidas.md seção 8 e review do desenho docs/reviews/117-preferencias-exibidas.md (neste repositório MetricasDSPD). O autor declara: idsDoC4 ganhou o parâmetro lugar injetado por quem chama (evita ciclo de import); sem ele, resultado igual ao de hoje; complementar em painel entra nas duas cadências (decisão do autor, pior caso conservador; julgue); maior pior caso 259 ms com fator 1,29 e load 8,5 (leitura inválida, refazer com máquina ociosa). Refaça a leitura de C4 (orcamentoC4.test.ts) só quando o load da máquina estiver baixo e o fator abaixo de 1,2; se não conseguir, registre a leitura como pendente e a condição. Casos: marcação padrão igual byte a byte ao de hoje; pior caso com todas as complementares; núcleo movido sai da fechada; percepção fora. Vitest com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g. Parecer em docs/qa/117-preferencias-exibidas-b2.md na worktree. Sem commit.
- (E2.10) Nada além do QA. (E1) (E2) nada aqui.

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.10` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até 0e2a8fd55b476bdb3d7faeb86360072097e301a9f7380be930ab907b0bd72eb4 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0003, ADR 0008
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b2-117/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
