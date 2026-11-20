Agente destino: forge:node-backend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: fix/110-k447-tmp-testes   Base: develop   Base-sha: 08ec989dedf2b257bdc6c41e961158d43ae1807c
Etapa: codigo   Cobre: E3.1

## Objetivo
K-447: cobertura de tools/docs-contratos de volta a 100%.

## Entregar
- "E3.1 (node-backend): K-447, cobertura de tools/docs-contratos de volta a 100% (1 ramo, 1 linha e 1 statement descobertos na integração)." (E3.1)
- (E3.1, E3) (E1) nada aqui. (E2) nada aqui. (E3) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k447-tmp-testes (branch fix/110-k447-tmp-testes, head 6e6c4dd7), o pronto do lote integrado caiu só na cobertura de tools/docs-contratos: ramos 531/532, linhas 99,86%, statements 99,87%. De dentro de tools/docs-contratos, rode a cobertura do pacote, ache o trecho descoberto (provável em src/blocos.ts ou src/gerador.ts, que o K-447 mudou) e cubra-o com teste que afirme o comportamento; se o ramo for inalcançável, diga e proponha a troca sem mudar comportamento. A cobertura do pacote precisa dar 100%. Rode o typecheck do pacote. Sem commit (o assistente commita). Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: tools/docs-contratos/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E3.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até c81db0c3be3b8c6e880d95a8026bf1a70f73f037d7c5b06deb461af03af49b9c (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E3.1 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:17): Q-7 (E3): a ficha de resultado de cada iniciativa fica em campos novos no card de projeto do BusinessMap (não em arquivo no repositório nem em tela própria); criar os campos no quadro é do dono ou de quem administra o BusinessMap, e a coleta passa a lê-los depois → "B" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:34): Q-15 (E3, L13): o universo do E3 é todos os projetos; a métrica mostra a fração com Ganho previsto preenchido (sai o filtro de tipo Iniciativa de e3.ts:14) → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd tools/docs-contratos && pnpm run typecheck` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k447-tmp-testes/tools/docs-contratos/src/blocos.ts`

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
