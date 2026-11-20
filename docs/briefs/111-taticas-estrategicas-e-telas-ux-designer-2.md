Agente destino: forge:ux-designer
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/110-k425-textos-alvo   Base: develop   Base-sha: d4ef511289a721a96ecfc649eb8cbce103d9a14c
Etapa: codigo   Cobre: E4.1

## Objetivo
Padrão para gráfico de barras com muitas categorias.

## Entregar
- "E4.1 (ux-designer): padrão para gráfico de barras com muitas categorias (S12 e os demais), com o que a pessoa lê no gráfico e na tabela." (E4.1)
- (E4.1, E4) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) O dono mostrou o S12 (Volume por sistema, painel de Sustentação) com dezenas de barras horizontais e os nomes do eixo sobrepostos, ilegível, e disse que há vários casos assim. Leia o código do front em /home/rodrigoisensee/MetricasDSPD-wt/front-f9c/web/src (que tem a develop do front; só leitura): o componente de barras usado pelo S12 e os outros gráficos de barras por categoria (sistema, time, motivo, área). Proponha o padrão para quando as categorias não cabem: por exemplo, as N maiores e uma barra Outros com a soma, altura que cresce até um teto, rótulo que não se sobrepõe, nome completo no title e na tabela completa em Ver como tabela. Respeite as regras do projeto (nenhuma visão de pessoa; Outros nunca esconde o total). Liste os gráficos afetados com arquivo e métrica. Grave a especificação com Write em /home/rodrigoisensee/MetricasDSPD-wt/front-f9c/docs/ux/111-graficos-muitas-categorias.md, com critérios de aceite numerados (CA-1, CA-2...). Só leitura no código, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E4.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até c81db0c3be3b8c6e880d95a8026bf1a70f73f037d7c5b06deb461af03af49b9c (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E4.1 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:19): Q-9 (E4): manter x evoluir vem das fatias do T3 das entregas filhas de cada projeto (Correção em produção e Saúde técnica = manter; Produto e Habilitador = evoluir), já na primeira publicação, sem passar pela fase só iniciadas x concluídas → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:02): Q-13 (E4, L5): projeto com entregas filhas das duas naturezas fica com a natureza da maioria das filhas entregues; empate = misto, contado à parte; sem filha = sem natureza, contado à parte; natureza de hoje, não a da data de início → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:03): Q-13 (E4, L5), substitui a resposta A das 12:02: o projeto aparece nas duas naturezas, proporcional às entregas filhas (Evoluir = Produto e Habilitador); natureza de hoje, não a da data de início → "Q-13 quero mudar para C a decisao" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:05): Q-13b (E4, L5): projeto sem nenhuma entrega concluída fica fora da conta de Evoluir e Manter, numa contagem à parte (sem entrega concluída), visível no painel → "A" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:31): Q-14b (E2, L10): evolução segue as fatias do T3, como na E4: Evoluir = Produto e Habilitador (sai a regra Melhoria, Iniciativa e Dívida técnica de e2.ts:13) → "B" · atributos: confere=seguro; forge=0.47.10

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E3.1, E3.2, E3.3, E3.4, E4.2 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-f9c/docs/ux/111-graficos-muitas-categorias.md` · a especificação existe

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
