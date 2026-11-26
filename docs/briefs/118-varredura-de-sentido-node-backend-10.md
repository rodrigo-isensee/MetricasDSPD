Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E5.23

## Objetivo
K-679: data de entrega pela primeira entrada na entrega.

## Entregar
- "E5.23 (node-backend): K-679 lotes A e D: data de entrega é a primeira entrada na entrega (decisão do dono P-K679-1 = 1a), inclusive o caso H6, com versão de critério datada e teste de regressão." (E5.23)
- (E5.23) (E3) (E5) Decisão do dono P-K679-1 = 1a (bloco Decisões do pedido, 26/11): a data de entrega é a primeira entrada em coluna de entrega; só muda se o cartão voltou a trabalho e foi entregue de novo. Siga os lotes A e D da seção 5 e a seção 7 (H6) de docs/tecnica/118-k679-diagnostico.md (neste repositório MetricasDSPD). Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k679 (branch fix/118-k679-data-entrega, base develop (outro repositório)): em packages/metricas/src/businessmap/indice.ts, MarcosCard.entrega passa a ser o instante da primeira entrada em entrega desde a última vez que o cartão esteve em trabalho; mover entre colunas de entrega ou para coluna sem papel depois de entregue não re-data; voltar a trabalho e entregar de novo re-data. Versão de critério datada (T2.6) com afeta de todas as métricas que leem MarcosCard.entrega (O3, O4, O18, T3, T4, T7, E5, EI-FL2 e as que achar). Testes: card movido duas vezes entre colunas de entrega fica com a primeira data; card entregue e movido para coluna sem papel fica com a data da entrega; card que voltou a trabalho e foi entregue de novo fica com a segunda. Pacotes em 0.8.0 (suba os três se a develop estiver em 0.7.0) e rode a trava de versão depois do commit. Vitest dos pacotes tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; typecheck, docs:check, prettier dos tocados; não rode o pronto. Commit local, sem push.
- (E5.23) Lotes B e C ficam para depois. (E1) (E2) (E4) nada aqui.
- arquivos: packages/metricas/src/, packages/contratos/package.json, packages/mock/package.json, changelog.d/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E5.23` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 660c0f75651873bda5c174340b273353c87fd473daa8843efdc31268dae1d5c0 (12 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k679/package.json · existe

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
