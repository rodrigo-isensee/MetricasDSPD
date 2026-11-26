Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E4.7

## Objetivo
Volta única do K-621 e K-670.

## Entregar
- "E4.7 (node-backend): volta única do K-621 e K-670 pelo review E4.4, QA E4.5 e segurança E4.6." (E4.7)
- (E4.7) (E3) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k670 (branch fix/118-k670-limite-o1, head 00200ff9d), leia os três pareceres na própria worktree: docs/reviews/118-k621-k670.md, docs/qa/118-k621-k670.md e docs/security/118-k621-k670.md. Volta única: A1 (os três) o catalogo.pg passa a ter uma lista fechada de view para coluna de pessoa permitida (apt_pessoa_time e a view nova, só dentro de contagem), em vez da exceção única; A2 do review, renumerar a migração para 0052 (a 0051 fica com o K-274 B2, decisão do time) e gerar de novo deploy/sql, checksums.json e tests/migracoes.ts pelos scripts; A3 do review, versão de critério datada do O1 (T2.6) para o limite de 2 por pessoa ligado no painel publicado, com afeta O1 e a Visão geral se ela usar o limite; A2 do QA, um .pg com dado real (time do card-pai, pessoa em dois times, lançamento excluído fora, janela de 28 dias, time sem pessoas), com o caso escrito no parecer do QA; recomendados baratos: A4 janela em data de referência sem depender do fuso da sessão, A5 título do teste. A pergunta ao dono P-K621-1 (time com menos de 2 pessoas) está aberta: não implemente piso agora, só deixe o ponto fácil de ligar. Vitest dos arquivos tocados com --maxWorkers=1, só com 3 GB ou mais na coluna available do free -g; typecheck; db:sql e checksums como na entrega anterior; os .pg rodam pelo assistente (diga quais). Commit local, sem push.
- (E4.7) O piso da P-K621-1 espera o dono. (E1) (E2) (E4) (E5) nada aqui.
- arquivos: server/migrations/, server/src/, deploy/sql/, server/tests/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E4.7` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E3.2, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k670/package.json · existe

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
