Agente destino: forge:tech-lead
Pedido: 114-tabelas-modernas
Tipo: codigo
Etapa: codigo   Cobre: E2.1

## Objetivo
Plano técnico e lotes das tabelas modernas, a partir do protótipo aprovado.

## Entregar
- "E2.1 (tech-lead): plano técnico e lotes das tabelas modernas a partir do protótipo aprovado, com classe e portões." (E2.1)
- (E2.1) O dono aprovou o protótipo em 26/11 (3a, com o aviso Ordem escolhida por você; ela não mede desempenho) e a ordenação 1b com as condições do time, no bloco Decisões do pedido. Leia docs/ux/114-tabelas-modernas.md (CA-1 a CA-16) neste repositório e o código do front (worktree de leitura /home/rodrigoisensee/MetricasDSPD-wt/qa-115-front, develop do front 039a6ac2 (outro repositório); o componente comum TabelaDados e a RegiaoRolavel do K-625; a prop linhasVisiveis do K-651 ainda está fora da develop, na branch fix/113-k651-apontamento-dia-rolagem). Escreva docs/architecture/114-tabelas-modernas.md com: lotes do react-frontend, cada um com um comportamento, lista fechada de arquivos (teto de 10 por lote, contados pela regra do forge-check classe) e teto de linhas; ordem (o primeiro lote parte depois do K-651 na develop, porque mexe no mesmo componente); as 9 tabelas manuais (migrar ou não, e quando); testes e oráculo (axe e teclado); orçamento de tamanho do ADR 0003 sem biblioteca externa; classe e portões (review, QA e revisão de UX). Só documento, sem rodar pronto, sem commit.
- (E2.1) (E1) aqui, plano. (E2) aqui, plano. (E3) aqui, plano. (E4) aqui, componente comum.
- arquivos: docs/architecture/114-tabelas-modernas.md

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até 0bdff321f7f4e38ab8747c441ab36892fbd56c9a36f904e3a9a81a27946ffc03 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 13 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/ux/114-tabelas-modernas.md · existe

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
