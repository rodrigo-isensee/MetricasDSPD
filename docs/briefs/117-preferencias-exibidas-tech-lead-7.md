Agente destino: forge:tech-lead
Pedido: 117-preferencias-exibidas
Tipo: review
Etapa: review   Cobre: E2.9

## Objetivo
Code review do B2 do 117 e PR de documentação da Emenda C4 (A17).

## Entregar
- "E2.9 (tech-lead): code review do B2 do 117 no head e07f5a8ad, e o PR de documentação da Emenda C4 na ADR 0003 (A17) antes do merge do B2." (E2.9)
- (E2.9) O B2 (C4 pela marcação) está em e07f5a8ad na worktree /home/rodrigoisensee/MetricasDSPD-wt/b2-117 (branch feature/117-b2-c4-marcacao, em cima do B1 aprovado 306c095ad). Desenho docs/architecture/117-preferencias-exibidas.md seção 8 e review do desenho docs/reviews/117-preferencias-exibidas.md (neste repositório MetricasDSPD). O autor declara: idsDoC4 ganhou o parâmetro lugar injetado por quem chama (evita ciclo de import); sem ele, resultado igual ao de hoje; complementar em painel entra nas duas cadências (decisão do autor, pior caso conservador; julgue); maior pior caso 259 ms com fator 1,29 e load 8,5 (leitura inválida, refazer com máquina ociosa). Julgue a decisão do autor sobre a complementar em painel. Prepare também o texto da Emenda C4 na ADR 0003 (A17) em docs/architecture/adr/0003 na worktree, para o PR de documentação antes do merge do B2. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g. Parecer em docs/reviews/117-preferencias-exibidas-b2.md na worktree. Sem commit.
- (E2.9) Nada além do review e da emenda. (E1) (E2) nada aqui.

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.9` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até 0e2a8fd55b476bdb3d7faeb86360072097e301a9f7380be930ab907b0bd72eb4 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0003, ADR 0008
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.10 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b2-117/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
