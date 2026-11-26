Agente destino: forge:tech-lead
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.29

## Objetivo
Plano em lotes do K-658: o front na 0.7.0 e a regra 4a nos cartões que faltam.

## Entregar
- "E2.29 (tech-lead): plano em lotes do K-658 (regra 4a na tela com os pacotes 0.7.0 publicados): F0 subir o front para 0.7.0 e os cartões que faltam." (E2.29)
- (E2.29) Os pacotes contratos, metricas e mock 0.7.0 foram publicados às 13:07 (T12 e o K-592 L3, L4a, L5, L6, L9, L4b do back). O cartão K-658 (KANBAN.md) e os pareceres docs/qa/115-sustentacao.md (DEF-2, DEF-3), 115-tatico.md (D4) e 115-operacional.md (D3) pedem a regra 4a do dono (valor de 1 a 19 com o aviso amostra pequena, decisão 11a do pedido 113) nos cartões que ainda escondem o valor; o L11 do front (na develop do front a8f62b82 (outro repositório)) listou os que esperavam a 0.7.0: O1, O2, O4, O9, O10, O15, O18, O11 a O25, T2 a T5, T7, T10 a T14, E1, E2, E7, S1 a S7, S9, S12, EI e a exportação. Leia o front (worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1, develop do front a8f62b82 (outro repositório)) e o pacote 0.7.0 (no store local do pnpm). Escreva docs/architecture/115-k658-regra-4a-0-7-0.md (neste repositório) com: F0 subir o front para 0.7.0 (o que quebra), e lotes do react-frontend por painel ou grupo de cartões, um comportamento por lote, até 10 arquivos, teto de linhas, testes e oráculo; o que conflita com outros itens em curso no front (K-662 textos do O9, F1a do T4 e O7, K-661 mapa diário, textos do Tático e do Apontamento, L1 das tabelas) e a ordem. Classe e portões de cada lote. Só documento, sem commit.
- (E2.29) (E1) aqui, plano. (E2) aqui, plano. (E3) aqui, plano.
- arquivos: docs/architecture/115-k658-regra-4a-0-7-0.md

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.29` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 29f960277f89b930311c636a3476b8a7b3b9c2e83ec6316d28446d37b7dcb436 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0034
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/qa/115-sustentacao.md · existe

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
