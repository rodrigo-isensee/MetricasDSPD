Agente destino: forge:tech-lead
Pedido: docs/pedidos/111-taticas-estrategicas-e-telas.md
Tipo: review
Branch: fix/111-k465-graficos-recomendados   Base: develop   Base-sha: fece0281e3306cdf4ab3e7afcc4c730fa3aeb604
Etapa: review   Cobre: E4.100
Revisar-sha: fece0281e3306cdf4ab3e7afcc4c730fa3aeb604

## Objetivo
K-465 volta (delta): review.

## Entregar
- "E4.100 (tech-lead): review do K-465 volta (delta)." (E4.100)
- (E4.100, E4) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k465b (branch fix/111-k465-graficos-recomendados, head bc3c0ff7 (outro repositório), base b893c947 (outro repositório), no origin): um commit só de testes depois do review aprovado: barras-ajustes.test.tsx cobre o lado Math.ceil de saltoRotulo (Barras.tsx:222) e filaDeGraficos.test.tsx cobre o vez ? children : null da região com rolagem (GraficoBase.tsx:51); o pronto da integração tinha reprovado por 1 ramo sem cobertura (6544/6545). Código de produção sem mudança. Escrito por outra instância do react-frontend. Review do delta (tech-lead), só o commit bc3c0ff7 (outro repositório) contra b893c947 (outro repositório): confira que só testes mudaram, que cada teste novo falha se o ramo coberto for removido (mutante numa cópia por git archive com --cache=false, apagada depois) e rode a cobertura só da pasta web/src/components/charts com 2 workers e reporter json-summary, confirmando 0 ramos descobertos em Barras.tsx, GraficoBase.tsx e agruparMaiores.ts. Não rode a suíte inteira nem e2e. Bloqueante só o que impede o merge. Sem o pronto e sem pg. Rode o forge-check docs dentro desta worktree. Grave o parecer na worktree, em docs/reviews/, sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E4.100` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 8d3c71d49564fa9c53f0bfd87391b561d824f2e410e4e2fe3d71c82f9be2da54 (34 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E4.100 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:19): Q-9 (E4): manter x evoluir vem das fatias do T3 das entregas filhas de cada projeto (Correção em produção e Saúde técnica = manter; Produto e Habilitador = evoluir), já na primeira publicação, sem passar pela fase só iniciadas x concluídas → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:02): Q-13 (E4, L5): projeto com entregas filhas das duas naturezas fica com a natureza da maioria das filhas entregues; empate = misto, contado à parte; sem filha = sem natureza, contado à parte; natureza de hoje, não a da data de início → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:03): Q-13 (E4, L5), substitui a resposta A das 12:02: o projeto aparece nas duas naturezas, proporcional às entregas filhas (Evoluir = Produto e Habilitador); natureza de hoje, não a da data de início → "Q-13 quero mudar para C a decisao" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:05): Q-13b (E4, L5): projeto sem nenhuma entrega concluída fica fora da conta de Evoluir e Manter, numa contagem à parte (sem entrega concluída), visível no painel → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 16:11): G-1 (E4, gráficos de barras com muitas categorias): até 12 categorias mostra todas; com 13 ou mais, as 10 maiores e uma barra Outros (N) com a soma, sempre por último; total preservado; lista completa em Ver como tabela → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 16:11): G-3 (E4): o padrão 10 maiores + Outros vale para todos os gráficos de barras afetados, inclusive apontamento e E7, num componente só; G-2 (teto de altura) fica na recomendação da UX (480 px), ajustável → "mas sao varios graficos com o mesmo problema" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 16 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.43, E1.44, E1.45, E1.46, E1.47, E1.48, E1.49, E1.50, E1.51, E1.62, E1.64, E1.65, E1.66, E1.67, E1.68, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23 · outras delegações
- E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29 · outras delegações
- E4.30, E4.31, E4.32, E4.33, E4.34, E4.35, E4.36, E4.37, E4.38, E4.39, E4.40, E4.41, E4.42, E4.43, E4.44, E4.45, E4.46, E4.47, E4.48, E4.49, E4.50, E4.51, E4.52, E4.53, E4.54, E4.55, E4.56, E4.57, E4.58, E4.59, E4.60, E4.61, E4.62, E4.63, E4.64, E4.65, E4.66, E4.67, E4.68, E4.69 · outras delegações
- E4.70, E4.71, E4.72, E4.73, E4.74, E4.75, E4.76, E4.77, E4.78, E4.79, E4.80, E4.81, E4.82, E4.83, E4.84, E4.85, E4.86, E4.87, E4.88, E4.89, E4.90, E4.91, E4.92, E4.93, E4.94, E4.95, E4.96, E4.97, E4.98, E4.99 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k465b/web/src/components/charts/filaDeGraficos.test.tsx` · existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
