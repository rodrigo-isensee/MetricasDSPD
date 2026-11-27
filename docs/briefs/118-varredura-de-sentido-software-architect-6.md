Agente destino: forge:software-architect
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.55

## Objetivo
K-626: colunas sem papel e efeito nas métricas.

## Entregar
- "E6.55 (software-architect): K-626, avaliar as colunas sem papel da consulta D-5, em especial as finais e de descarte, e o efeito em outras métricas além do O21." (E6.55)
- (E6.55) (E5) O dono rodou a consulta D-5 (só leitura; resultado e leitura do assistente em /home/rodrigoisensee/pedidos-assistente/k626-colunas-sem-papel.md): 155 colunas vigentes com papel nulo em 7 quadros (23=33, 24=39, 25=30, 27=16, 31=27, 35=2, 79=8). Para o O21 o dono decidiu K-626 = 1a (linha Coluna sem etapa definida). O assistente apontou: há colunas finais sem papel (Encerrado nos quadros 24 e 79, Concluído nos 25 e 31, Finalizado e Pronto no 31) e Descartado sem papel (24, 31, 79; duas com tipo execução no 24). Avalie, lendo o código na develop do back (use a worktree /home/rodrigoisensee/MetricasDSPD-wt/k738, aberta da develop recente; o checkout do Jarvis está atrás): (1) quais métricas deixam de contar entrega ou descarte por causa dessas colunas sem papel (vazão, lead time, ciclo, relógios, O4, O18, E1 e outras), com o tamanho do efeito marcado como estimado ou não medido; (2) se a correção é configuração (o papel das colunas em ref_coluna vem da configuração do time, WS1, feita por pessoas, ou de um arquivo do projeto) ou código; (3) a pergunta ao dono para cada ponto que for regra de negócio no formato do projeto (contexto de leigo, 1a e 1b com recomendada e custo, o que destrava), sem decidir por inferência; workflows fora do cálculo pela H-22 não contam. Grave em docs/architecture/118-k626-colunas-sem-papel.md. Só documento, sem commit.
- (E6.55) Código fica para depois. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: docs/architecture/118-k626-colunas-sem-papel.md

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.55` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até b7e4ab602805407467b2441dd55be3f7a669ad2931bf116403b27c72336e4f2c (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0023, ADR 0029

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45, E6.46, E6.47, E6.48, E6.49, E6.50, E6.51, E6.52 · outras delegações
- E6.53, E6.54 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/Metricas/MetricasDSPD/KANBAN.md · existe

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
