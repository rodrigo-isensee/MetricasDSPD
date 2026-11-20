Agente destino: forge:qa-engineer
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/110-bl9-ca52   Base: develop   Base-sha: 9e311de0efe61318ba1c5dbd9165046c604c8e9a
Etapa: codigo   Cobre: E3.3

## Objetivo
CA-20 segue a regra dos alvos de toque da F9b.

## Entregar
- "E3.3 (qa-engineer): CA-20 do sustentacao-no-operacional segue a regra dos alvos da F9b (44 px só com toque, 24 px sem toque)." (E3.3)
- (E3.3, E3) (E1) nada aqui. (E2) nada aqui. (E3) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-ca20 (branch fix/ca20-alvo-sem-toque do front, a partir da develop do front; o selo é só carimbo), o CA-20 de e2e/tests/sustentacao-no-operacional.spec.ts (perto da linha 451) exige 43,5 px de altura nos rótulos do seletor de visão a 375 px no projeto chromium, sem toque, e recebe 32. A F9b (já na develop) mudou a regra: 44 px só com toque (any-pointer coarse) e 24 px sem toque. Ajuste o teste à regra: sem toque, pelo menos 24; com toque, 44, nos casos @movel do projeto celular. Não mude código de web/. De dentro de e2e/, com 1 worker, rode sustentacao-no-operacional no chromium e no celular-chromium. Faça um commit na branch, sem push. Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: e2e/tests/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E3.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até c81db0c3be3b8c6e880d95a8026bf1a70f73f037d7c5b06deb461af03af49b9c (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E3.3 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:17): Q-7 (E3): a ficha de resultado de cada iniciativa fica em campos novos no card de projeto do BusinessMap (não em arquivo no repositório nem em tela própria); criar os campos no quadro é do dono ou de quem administra o BusinessMap, e a coleta passa a lê-los depois → "B" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:34): Q-15 (E3, L13): o universo do E3 é todos os projetos; a métrica mostra a fração com Ganho previsto preenchido (sai o filtro de tipo Iniciativa de e3.ts:14) → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E3.1, E3.2 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-ca20/e2e/tests/sustentacao-no-operacional.spec.ts` · o spec existe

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
