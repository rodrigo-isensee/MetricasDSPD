Agente destino: forge:software-architect
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.1

## Objetivo
Desenho dos consertos de cálculo K-656 e K-657, com versão de critério.

## Entregar
- "E2.1 (software-architect): desenho dos consertos de cálculo da bateria: K-656 (séries mensais perdem o mês parcial inicial) e K-657 (T4: fila cresce e mínimo de 20), com versão de critério (T2.6)." (E2.1)
- (E2.1) Pareceres docs/qa/115-sustentacao.md (DEF-1, DEF-3), docs/qa/115-operacional.md (D2, D4) e docs/qa/115-tatico.md (D1, D2, D6, D9), neste repositório. (a) K-656: séries mensais de S3, S5, S6, S7, O7, O12, O15 e O18 só contam mês cujo dia 1 cai no período e perdem o mês parcial inicial (s3.ts:27 e :59 no back, develop e2216dd4 (outro repositório), worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/qa-115-back): desenhe um conserto único na biblioteca compartilhada (T2.5), com o mês parcial marcado como parcial, e diga se é mudança de critério (registro com data e marca nos gráficos, T2.6) e se muda contrato. (b) K-657: T4 diz A fila cresce com razão 1,00 (t4.ts:66) e o mínimo de 20 soma chegadas e saídas (t4.ts:58): proponha a regra do texto e a contagem certa do mínimo (cards distintos?); se for regra de negócio sem resposta no briefing, escreva a pergunta ao dono com opções e recomendação, sem decidir. Inclua os médios do T4 (D6 backlog com pedido em andamento, D9 meta diz trimestre). Saída: docs/architecture/115-consertos-calculo.md com lotes (node-backend, react-frontend), teto de linhas, testes e oráculo de cada um. Só documento, sem testes nem instalação, sem commit.
- (E2.1) (E1) aqui, cálculo. (E2) nada aqui. (E3) aqui, desenho dos consertos.
- arquivos: docs/architecture/115-consertos-calculo.md

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/qa/115-tatico.md · existe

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
