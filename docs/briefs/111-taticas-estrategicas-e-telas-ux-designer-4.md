Agente destino: forge:ux-designer
Pedido: 111-taticas-estrategicas-e-telas
Tipo: review
Branch: docs/110-k425-textos-alvo   Base: develop   Base-sha: d4ef511289a721a96ecfc649eb8cbce103d9a14c
Etapa: review   Cobre: E4.11
Revisar-sha: a952cda96d8858d1a66dbcc31b7298faca27b0fe

## Objetivo
Revisão de UX dos gráficos com muitas categorias.

## Entregar
- "E4.11 (ux-designer): revisão de UX dos gráficos com muitas categorias." (E4.11)
- (E4.11, E4) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-graficos (branch fix/111-graficos-muitas-categorias do front; o selo é só carimbo; o código em web/src), revise a implementação contra a sua especificação docs/ux/111-graficos-muitas-categorias.md: barra Outros, frase de leitura, valor no fim, tooltip, tabela com No gráfico e Total, altura automática e as pendências que o autor declarou (O14 e E2 fora; CA-19 e a rolagem do CA-9 não feitas). Diga quais pendências bloqueiam e quais viram cartão. Grave a revisão em docs/ux/111-graficos-muitas-categorias-revisao.md na worktree. Só leitura no código, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E4.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E4.11 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:19): Q-9 (E4): manter x evoluir vem das fatias do T3 das entregas filhas de cada projeto (Correção em produção e Saúde técnica = manter; Produto e Habilitador = evoluir), já na primeira publicação, sem passar pela fase só iniciadas x concluídas → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:02): Q-13 (E4, L5): projeto com entregas filhas das duas naturezas fica com a natureza da maioria das filhas entregues; empate = misto, contado à parte; sem filha = sem natureza, contado à parte; natureza de hoje, não a da data de início → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:03): Q-13 (E4, L5), substitui a resposta A das 12:02: o projeto aparece nas duas naturezas, proporcional às entregas filhas (Evoluir = Produto e Habilitador); natureza de hoje, não a da data de início → "Q-13 quero mudar para C a decisao" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:05): Q-13b (E4, L5): projeto sem nenhuma entrega concluída fica fora da conta de Evoluir e Manter, numa contagem à parte (sem entrega concluída), visível no painel → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 16:11): G-1 (E4, gráficos de barras com muitas categorias): até 12 categorias mostra todas; com 13 ou mais, as 10 maiores e uma barra Outros (N) com a soma, sempre por último; total preservado; lista completa em Ver como tabela → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 16:11): G-3 (E4): o padrão 10 maiores + Outros vale para todos os gráficos de barras afetados, inclusive apontamento e E7, num componente só; G-2 (teto de altura) fica na recomendação da UX (480 px), ajustável → "mas sao varios graficos com o mesmo problema" · atributos: confere=seguro; forge=0.47.10
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-graficos/docs/ux/111-graficos-muitas-categorias-revisao.md` · a revisão existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
