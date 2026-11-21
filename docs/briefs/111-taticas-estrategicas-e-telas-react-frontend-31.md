Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: fix/111-k469-e4-decimais   Base: develop   Base-sha: 604fe7f2a9a93cb14efdd35cb192f0f3535dd208
Etapa: codigo   Cobre: E4.48

## Objetivo
Front no contrato 0.5.0 com o K-469, volta única dos portões: o E1 acompanha o L3, notas sem texto falso e os ajustes de texto e de teste pedidos.

## Entregar
- "E4.48 (react-frontend): volta única do front no contrato 0.5.0 (E1 no L3, notas, textos e testes)." (E4.48)
- (E4.48, E4) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k469 (repositório do front, branch fix/111-k469-e4-decimais, head a00979a4 (outro repositório)), volta única com o que os portões pediram; leia os pareceres na worktree: UX E4.47 em docs/ux/111-front-0-5-0-k469-revisao.md, review E4.44 em docs/reviews/111-k469-e4-decimais.md e QA E4.45 em docs/qa/111-k469-front-0-5-0.md. Bloqueantes da UX: A1, o E1 (web/src/features/estrategico/components/CartaoE1.tsx e o teste estrategico.test.tsx) acompanha o L3 como o web do back (segmento único, sem seletor de tipo, sem a frase projetos de Todos os projetos; referência só leitura em /home/rodrigoisensee/MetricasDSPD-wt/k468-o14-recom/web/src/features/estrategico); A2, a nota do E1 em web/src/features/estrategico/notas.ts com os textos da E1.7 (Q-5, todos os tipos juntos); A3, a nota do E9 em web/src/features/complementares/notas.ts sem as frases que ficaram falsas com a referência única. Recomendados da UX que você faz aqui, no front: A4 (nota do FL3 sem aba), A5 (singular fica fora), A6 (zero projetos: Nenhum projeto ou ocultar), A7 (a unidade projetos no n do E4), A8 (nota do E4 explica o n fracionário, as duas naturezas e a contagem à parte), A9 (sem origem como N de M; se o significado de semCampo não estiver claro no contrato, escreva só o que ele diz e relate), A10 (nota do O14 por Origem) e A11 (largura dos rótulos do O14 para caber as origens); o A10 e o A11 do web do back ficam no K-488. Review A1: teste do texto projetos em CartaoEI.tsx:173. QA A1: teste que afirma as origens do O14 vindas do mock (se o mock traz 5 e não 6, afirme o que o contrato garante e relate); QA A2: os e2e COMP-E4-N (o número aceita zero) e ET-06 (contar as linhas de todos os projetos) mais estritos, sem rodar. Os pareceres na worktree não são seus: não os edite nem os commite. Rode tsc -b, o vitest de src/features/estrategico, complementares, espera-invisivel e src/lib com 2 workers, eslint e prettier; a cobertura do web com --maxWorkers=2 e --coverage.reportsDirectory num caminho seu (o lote exige 100%). Sem o pronto e sem e2e. Commit seu na branch, sem push. Sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/estrategico/, web/src/features/complementares/, web/src/features/espera-invisivel/, e2e/tests/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E4.48` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 2fb838b1fa597b0d088a5503ee99ab3c8d65cca27b640a2fe5206c3f3d04ea0f (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E4.48 (copiadas literalmente):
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
- E1.41, E1.42, E1.43, E1.44, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2 · outras delegações
- E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29, E4.30, E4.31, E4.32, E4.33, E4.34, E4.35, E4.36, E4.37, E4.38, E4.39, E4.40, E4.41, E4.42 · outras delegações
- E4.43, E4.44, E4.45, E4.46, E4.47 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k469/web/src/features/estrategico/notas.ts` · existe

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
