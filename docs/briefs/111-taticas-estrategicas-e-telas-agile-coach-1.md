Agente destino: forge:agile-coach
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E3.5

## Objetivo
Retrospectiva parcial da noite de 20 para 21/11 (pedidos 110 a 112), com as lições para o processo.

## Entregar
- "E3.5 (agile-coach): retrospectiva parcial da noite de 20 para 21/11 (pedidos 110 a 112)." (E3.5)
- (E3.5, E3) (E1) nada aqui. (E2) nada aqui. (E4) nada aqui. (E3) No repositório do Jarvis (/home/rodrigoisensee/Metricas/MetricasDSPD, branch docs/jarvis-2026-10-23), escreva com Write a retrospectiva parcial em docs/retros/111-parcial-21-11-madrugada.md, no formato das parciais que já existem em docs/retros (110-parcial-*.md), a partir do Histórico dos pedidos docs/pedidos/111-taticas-estrategicas-e-telas.md e docs/pedidos/112-prontos-e-recomendados.md desde 2026-11-20 13:15. Use a skill kanban-metricas para as métricas de fluxo (itens que chegaram à homolog, voltas por item, tempo parado). Lições a examinar, com evidência no Histórico: ERRO-JARVIS (briefs com premissa errada: O14 contra a decisão de 19/11, K-467 com o arquivo errado, K-459 mandando corrigir a tela contra a regra F9a, K-274 com a 0045 dada como fora da develop); pareceres gravados no repositório errado; o sandbox que impede o agente de gravar o índice da worktree; squash que quebra as branches empilhadas (L4 a L7 e O14); e2e de agente disputando a fila do assistente; orçamento de tamanho que soma biblioteca e código próprio; datas de versão de critério que viram a meia-noite; testes antigos que ficaram para trás de decisões (P-110-41, F9a, Q-5). Para cada lição: o que aconteceu, o custo, e a proposta (no projeto ou ao Forge, pela regra de contribuição: o projeto só sugere). Não abra cartão nem mude o quadro (o Jarvis faz). Sem commit (o Jarvis commita).
- arquivos: docs/retros/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E3.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 2fb838b1fa597b0d088a5503ee99ab3c8d65cca27b640a2fe5206c3f3d04ea0f (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E3.5 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:17): Q-7 (E3): a ficha de resultado de cada iniciativa fica em campos novos no card de projeto do BusinessMap (não em arquivo no repositório nem em tela própria); criar os campos no quadro é do dono ou de quem administra o BusinessMap, e a coleta passa a lê-los depois → "B" · atributos: confere=seguro; forge=0.47.10
- DECISÃO DO DONO (2026-11-20 12:34): Q-15 (E3, L13): o universo do E3 é todos os projetos; a métrica mostra a fração com Ganho previsto preenchido (sai o filtro de tipo Iniciativa de e3.ts:14) → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): base em 3 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): implementacao em 3 · evita: rode a suíte inteira e cada prova antes do relatório (R-PROVA)
- Erro recorrente (30 dias): escopo em 3 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11 · outras delegações
- E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29, E4.30, E4.31, E4.32, E4.33 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/Metricas/MetricasDSPD/docs/retros/110-parcial-20-11-madrugada.md` · existe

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
