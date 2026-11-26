Agente destino: forge:security-engineer
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E4.10

## Objetivo
Revalida a segurança do K-621/K-670.

## Entregar
- "E4.10 (security-engineer): revalida a segurança do K-621/K-670 pela volta E4.7." (E4.10)
- (E4.10) (E3) Revalidação pelo delta: a volta E4.7 está em dfcc29f12 na worktree /home/rodrigoisensee/MetricasDSPD-wt/k670 (branch fix/118-k670-limite-o1). Rode lá forge-check parecer delta no seu parecer anterior e confira só o delta contra os seus pontos. O autor declara: A1 lista fechada view para coluna de pessoa no catalogo.pg, com teste de pessoa_ref só dentro de count(DISTINCT); migração renumerada para 0052 com 51 reservado em migracoes.estatico.test.ts até o K-274 B2 entrar; critério datado 118:limite-o1-por-pessoa (O1 e VISAO_GERAL) com script de carga na release; pessoas-por-time.pg.test.ts novo (escrito sem execução); janela em America/Sao_Paulo; piso da P-K621-1 pronto para ligar (PISO = 1, sem mudança de comportamento). Os .pg (catalogo e pessoas-por-time) estão rodando pelo assistente: o resultado entra como condição do seu veredito. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g. Atualize o parecer na worktree com veredito e head novos (corrija o formato da linha A2 de Achados, se for o seu parecer do QA). Sem commit.
- (E4.10) Nada além da revalidação. (E1) (E2) (E4) (E5) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E4.10` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente (30 dias): base em 4 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 2 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E3.3, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E5.1, E5.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k670/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
