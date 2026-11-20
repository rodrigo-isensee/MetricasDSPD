Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/110-k443-isencao-link   Base: develop   Base-sha: 09e19a5b07e2a9ad8c13051fb4414c3e7c653210
Etapa: codigo   Cobre: E4.5

## Objetivo
Gráficos de barras com muitas categorias: o padrão num componente só, em todos os gráficos afetados.

## Entregar
- "E4.5 (react-frontend): padrão 10 maiores + Outros num componente só, em todos os gráficos afetados, e a volta da frase do S12." (E4.5)
- (E4.5, E4) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-graficos (branch fix/111-graficos-muitas-categorias do front, com a correção da frase do S12 já commitada; o selo é só carimbo), implemente a especificação /home/rodrigoisensee/MetricasDSPD-wt/front-f9c/docs/ux/111-graficos-muitas-categorias.md (CA-1 a CA-19; copie-a para docs/ux/ desta worktree no mesmo commit), com as decisões do dono: até 12 categorias mostra todas; com 13 ou mais, as 10 maiores e uma barra Outros (N) com a soma, sempre por último, total preservado; teto de altura 480 px; o padrão vale para todos os gráficos de barras afetados, inclusive apontamento e E7, num componente só (web/src/components/charts/Barras.tsx), substituindo as soluções locais (dezMaiores, MAX_SISTEMAS_E7, altura do T7). Na mesma volta, o review da frase do S12 pediu: teste que afirme o rótulo Sem sistema informado (sustentacao.tsx:388), o comentário de SLA no lugar certo (:357) e a tabela de reincidência sem célula vazia para o grupo sem sistema (:407). Testes do componente (12, 13 e muitas categorias; medidas que não somam; domínio fechado) e de cada gráfico migrado. Rode de dentro de web/ o typecheck, o eslint e o prettier nos arquivos mudados e o vitest de src/components/charts e das features tocadas com 2 workers; de dentro de e2e/, com 1 worker no chromium, complementares, sustentacao-no-operacional e os specs do apontamento. Commit na branch, sem push. Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/components/charts/, web/src/features/, e2e/tests/, docs/ux/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E4.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E4.5 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:19): Q-9 (E4): manter x evoluir vem das fatias do T3 das entregas filhas de cada projeto (Correção em produção e Saúde técnica = manter; Produto e Habilitador = evoluir), já na primeira publicação, sem passar pela fase só iniciadas x concluídas → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:02): Q-13 (E4, L5): projeto com entregas filhas das duas naturezas fica com a natureza da maioria das filhas entregues; empate = misto, contado à parte; sem filha = sem natureza, contado à parte; natureza de hoje, não a da data de início → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:03): Q-13 (E4, L5), substitui a resposta A das 12:02: o projeto aparece nas duas naturezas, proporcional às entregas filhas (Evoluir = Produto e Habilitador); natureza de hoje, não a da data de início → "Q-13 quero mudar para C a decisao" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:05): Q-13b (E4, L5): projeto sem nenhuma entrega concluída fica fora da conta de Evoluir e Manter, numa contagem à parte (sem entrega concluída), visível no painel → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 16:11): G-1 (E4, gráficos de barras com muitas categorias): até 12 categorias mostra todas; com 13 ou mais, as 10 maiores e uma barra Outros (N) com a soma, sempre por último; total preservado; lista completa em Ver como tabela → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 16:11): G-3 (E4): o padrão 10 maiores + Outros vale para todos os gráficos de barras afetados, inclusive apontamento e E7, num componente só; G-2 (teto de altura) fica na recomendação da UX (480 px), ajustável → "mas sao varios graficos com o mesmo problema" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm run typecheck` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-graficos/web/src/components/charts/Barras.tsx` · existe

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
