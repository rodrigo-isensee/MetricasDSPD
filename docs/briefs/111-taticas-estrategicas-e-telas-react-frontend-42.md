Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: fix/111-k465-graficos-recomendados   Base: develop   Base-sha: fece0281e3306cdf4ab3e7afcc4c730fa3aeb604
Etapa: codigo   Cobre: E4.95

## Objetivo
K-465: os gráficos com muitas categorias ganham a rolagem acima de 720 px e as provas de navegador que faltavam.

## Entregar
- "E4.95 (react-frontend): K-465 no front, recomendados dos gráficos com muitas categorias, com A7 e A8 do review E4.91." (E4.95)
- (E4.95, E4) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) Na worktree do front /home/rodrigoisensee/MetricasDSPD-wt/front-k465b (branch fix/111-k465-graficos-recomendados, base 3073f704 (outro repositório), com os gráficos com muitas categorias e o K-496, install feito): os recomendados do QA E4.26 (A2 e A4) e dos reviews E4.25 (A4), E4.29 (A6) e E4.91 (A7 e A8) dos gráficos (pareceres em docs/reviews e docs/qa do front). (1) CA-9: acima de 720 px de altura o gráfico de barras ganha rolagem interna em web/src/components/charts/Barras.tsx, com teste. (2) CA-6 e CA-16 com prova em navegador: um e2e do S12 com muitos sistemas que confira 24 px por linha e o contraste 3:1 da barra Outros, com dados do mock ou semente local ao teste, sem mudar hash do mock (se precisar, pare e me diga). (3) O teste da categoria sem valor afirma também a ausência do 0. (4) A7: teste automático das guardas F8a e F8b do gate e2e/scripts/tamanho-bundle.mjs. (5) A8: a linha de leitura de 2026-11-21 (F8a 127,33 KB, F8b 8,45 KB) na tabela Leituras da emenda docs/adr/0003-emenda-111-f8-graficos.md. Para cada teste, o mutante que ele mata numa cópia (git archive do head numa pasta temporária, vitest --cache=false, canário), apagada no fim. Rode o vitest de web/src/components/charts com 2 workers, typecheck, eslint, prettier dos arquivos tocados, o build com o size, e o e2e novo uma vez com o playwright direto na porta 4396 com E2E_SEM_ALT=1. Commit na branch, sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/components/charts/, e2e/tests/, e2e/scripts/, docs/adr/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E4.95` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 8d3c71d49564fa9c53f0bfd87391b561d824f2e410e4e2fe3d71c82f9be2da54 (34 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E4.95 (copiadas literalmente):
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
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.43, E1.44, E1.45, E1.46, E1.47, E1.48, E1.49, E1.50, E1.51, E1.62, E1.64, E1.65, E1.66, E1.67, E1.68, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23 · outras delegações
- E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29 · outras delegações
- E4.30, E4.31, E4.32, E4.33, E4.34, E4.35, E4.36, E4.37, E4.38, E4.39, E4.40, E4.41, E4.42, E4.43, E4.44, E4.45, E4.46, E4.47, E4.48, E4.49, E4.50, E4.51, E4.52, E4.53, E4.54, E4.55, E4.56, E4.57, E4.58, E4.59, E4.60, E4.61, E4.62, E4.63, E4.64, E4.65, E4.66, E4.67, E4.68, E4.69 · outras delegações
- E4.70, E4.71, E4.72, E4.73, E4.74, E4.75, E4.76, E4.77, E4.78, E4.79, E4.80, E4.81, E4.82, E4.83, E4.84, E4.85, E4.86, E4.87, E4.88, E4.89, E4.90, E4.91, E4.92, E4.93, E4.94 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k465b/web/src/components/charts/Barras.tsx` · existe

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
