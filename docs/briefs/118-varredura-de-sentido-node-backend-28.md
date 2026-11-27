Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.70

## Objetivo
K-471 e K-758: E6 com dado real e Q-18. Acordo da noite: antes de cada teste pesado (vitest, pronto, test-pg, playwright, tsc do projeto) rode test -f /tmp/lote-integrado-rodando; se o arquivo existir, não rode: escreva código, doc ou revisão e espere ele sumir.

## Entregar
- "E6.70 (node-backend): K-471 e K-758, E6 com dado real e replanejamento pela decisão Q-18." (E6.70)
- (E6.70) (E5) Worktree /home/rodrigoisensee/MetricasDSPD-wt/k471-e6 (branch fix/118-k471-e6-real, saída da develop do back 5a8ff6b2f). Dois cartões no mesmo arquivo, um commit cada. K-471: pôr o E6 em METRICAS_ORIGEM_REAL (o GRANT por coluna já está na develop, 2be27e48d); a consulta D-1 do dono confirmou 29 colunas Comprometido com papel compromisso em 7 quadros, e o arquiteto concluiu (docs/architecture/112-k471-coluna-comprometido.md) que a coluna 3098 do quadro 79 não muda cálculo (workflow 323 fora pela H-22); o front mostra semEntradaNoCompromisso depois (fora). K-758: em packages/metricas/src/businessmap/e6.ts:66 qualquer prazo diferente do anterior soma replanejamento, inclusive quando o prazo some e quando volta; a decisão do dono Q-18 do pedido 111 (docs/pedidos/111-taticas-estrategicas-e-telas.md, linha 257, resposta A) diz que prazo que some e volta não conta, só troca de uma data por outra, e entra como critério com data quando o E6 for ao mapa real: versão de critério datada (T2.6) afetando o E6. Testes: prazo some e volta não conta; data por data conta; vermelho antes do verde. Regras: todo cálculo pela biblioteca; nenhum dado de pessoa (responsaveis nunca); dspd_api só nas colunas do GRANT. Testes de dentro do pacote (pnpm --filter); --maxWorkers=1. Commits locais, sem push; diga quais .pg o lote roda.
- (E6.70) O aviso semEntradaNoCompromisso na tela fica para o front. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: packages/metricas/src/businessmap/, packages/metricas/src/core/criterios.ts, server/src/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.70` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até b7e4ab602805407467b2441dd55be3f7a669ad2931bf116403b27c72336e4f2c (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0023, ADR 0029
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45, E6.46, E6.47, E6.48, E6.49, E6.50, E6.51, E6.52 · outras delegações
- E6.53, E6.54, E6.55, E6.56, E6.57, E6.58, E6.59, E6.60, E6.61, E6.62, E6.63, E6.64, E6.65, E6.66, E6.67, E6.68, E6.69 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k471-e6/package.json · existe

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
