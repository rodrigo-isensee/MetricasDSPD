Agente destino: forge:qa-engineer
Pedido: 111-taticas-estrategicas-e-telas
Tipo: qa
Branch: fix/111-k468-o14-recom   Base: develop   Base-sha: 33037c51219a86a8c1cea92128edfab6c0a5eb1b
Etapa: qa   Cobre: E4.62
Revisar-sha: 1b05ef3ba4c7b51193752aa55800884701267da4

## Objetivo
K-468: Delta do QA do merge da develop.

## Entregar
- "E4.62 (qa-engineer): delta do QA do merge da develop no K-468." (E4.62)
- (E4.62, E4) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k468-o14-recom (branch fix/111-k468-o14-recom, head 1b05ef3ba4c7b51193752aa55800884701267da4, no origin): revalidação só do merge da develop atual (com o K-482) no K-468, aprovado antes em 5d4c1a91: o único conflito foi web/src/data/mock/nucleoMock.paridade.test.ts, resolvido só em comentário (hashes iguais aos da develop; a linha das extensões diz que mudaram com o L6 e seguem o mock depois do K-482; ficaram as linhas do K-298 e do O14 por Origem do K-468). Leia só git show --remerge-diff HEAD e o seu parecer na worktree. Rode o vitest de web/src/data e de packages/contratos com 2 workers; confirme os hashes iguais aos da develop. Acrescente ao seu parecer uma seção de revalidação com o head novo (e o commit do frontmatter), regravando com Write, sem reescrever o resto; sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env. Sem o pronto e sem e2e.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E4.62` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- revalidação (H3, R-REVIEW): leia só o parecer delta do seu parecer do K-468, rodando o forge-check parecer delta dentro da worktree k468-o14-recom; fora do domínio do parecer nada se relê
## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 2fb838b1fa597b0d088a5503ee99ab3c8d65cca27b640a2fe5206c3f3d04ea0f (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E4.62 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:19): Q-9 (E4): manter x evoluir vem das fatias do T3 das entregas filhas de cada projeto (Correção em produção e Saúde técnica = manter; Produto e Habilitador = evoluir), já na primeira publicação, sem passar pela fase só iniciadas x concluídas → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:02): Q-13 (E4, L5): projeto com entregas filhas das duas naturezas fica com a natureza da maioria das filhas entregues; empate = misto, contado à parte; sem filha = sem natureza, contado à parte; natureza de hoje, não a da data de início → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:03): Q-13 (E4, L5), substitui a resposta A das 12:02: o projeto aparece nas duas naturezas, proporcional às entregas filhas (Evoluir = Produto e Habilitador); natureza de hoje, não a da data de início → "Q-13 quero mudar para C a decisao" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:05): Q-13b (E4, L5): projeto sem nenhuma entrega concluída fica fora da conta de Evoluir e Manter, numa contagem à parte (sem entrega concluída), visível no painel → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 16:11): G-1 (E4, gráficos de barras com muitas categorias): até 12 categorias mostra todas; com 13 ou mais, as 10 maiores e uma barra Outros (N) com a soma, sempre por último; total preservado; lista completa em Ver como tabela → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 16:11): G-3 (E4): o padrão 10 maiores + Outros vale para todos os gráficos de barras afetados, inclusive apontamento e E7, num componente só; G-2 (teto de altura) fica na recomendação da UX (480 px), ajustável → "mas sao varios graficos com o mesmo problema" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.43, E1.44, E1.45, E1.46, E1.47, E1.48, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E3.1, E3.2, E3.3 · outras delegações
- E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29, E4.30, E4.31, E4.32, E4.33, E4.34, E4.35, E4.36, E4.37, E4.38 · outras delegações
- E4.39, E4.40, E4.41, E4.42, E4.43, E4.44, E4.45, E4.46, E4.47, E4.48, E4.49, E4.50, E4.51, E4.52, E4.53, E4.54, E4.55, E4.56, E4.57, E4.58, E4.59, E4.60, E4.61 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k468-o14-recom/web/src/data/mock/nucleoMock.paridade.test.ts` · existe
- sem PR para a branch: a suíte inteira fica para o CI do PR; o parecer cita o PQ do autor e não afirma CI verde
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
