Agente destino: forge:qa-engineer
Pedido: 118-varredura-de-sentido
Tipo: qa
Etapa: qa   Cobre: E5.29

## Objetivo
Revalida o QA do K-684.

## Entregar
- "E5.29 (qa-engineer): revalida o QA do K-684 pela volta E5.24 (a80de3b (outro repositório))." (E5.29)
- (E5.29) (E5) Revalidação pelo delta: a volta E5.24 está em a80de3b (outro repositório) na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k684 (branch fix/118-k684-histograma-o3). Rode lá forge-check parecer delta no seu parecer anterior e confira só o delta contra os seus pontos. O autor declara (A4 do review): rotuloDoValor sobe as casas de 0 a 4 até o número formatado caber na faixa do servidor, tratada como [min, max+1), sem mudar faixa nem percentil; testes de 11,96 e 11,995 em 9-11. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g. Atualize o parecer na worktree com veredito e head novos. Sem commit.
- (E5.29) Nada além da revalidação. (E1) (E2) (E3) (E4) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.29` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até fb8aa5735a0927bcae2628ccd3396097de0695bd09006cb988208ee2a172f1dd (16 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- aplicáveis a E5.29 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-26 16:48): P-118-D, dono 26/11 via assistente: o E5 mostra a previsão do portfólio (54 frentes restantes, quando terminam) e não publica data por projeto enquanto não houver como dividir a vazão; some o 1 semana por projeto (versão de critério datada) → "4a: o E5 mostra a previsão do portfólio e não publica data por projeto" · atributos: confere=seguro; forge=0.47.18
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k684/web/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
