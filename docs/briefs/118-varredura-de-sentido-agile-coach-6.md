Agente destino: forge:agile-coach
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.75

## Objetivo
Pacotes da noite para a meta das 08:00. Acordo da noite: antes de cada teste pesado (vitest, pronto, test-pg, playwright, tsc do projeto) rode test -f /tmp/lote-integrado-rodando; se o arquivo existir, não rode: escreva código, doc ou revisão e espere ele sumir.

## Entregar
- "E6.75 (agile-coach): pacotes da noite para a meta do dono (metade do backlog na homolog até 08:00)." (E6.75)
- (E6.75) (E5) Meta do dono (Histórico deste pedido, 26/11 23:3x): metade do backlog com código na homolog até 08:00, cerca de 99 dos 197 cartões abertos listados em /home/rodrigoisensee/pedidos-assistente/meta-08h-base.txt (só leitura). Use o seu plano docs/agile/plano-backlog-total.md e o KANBAN.md atual e grave docs/agile/pacotes-noite.md com pacotes prontos para disparar agora, em ordem de rendimento: cada pacote é uma branch só, um autor (react-frontend ou node-backend), uma área de arquivo (corte por arquivo: cartões nos mesmos arquivos juntos, um commit por cartão), com 3 a 8 cartões pequenos e independentes (texto, rótulo, teste faltando, bug de um arquivo, recomendado de review), nenhum que dependa de decisão do dono em aberto, de outro cartão ainda fora da develop, ou de ambiente; para cada pacote: nome, autor, base (develop do back ou do front), lista de cartões com uma linha do que fazer cada (cite o arquivo e a linha quando o cartão ou o parecer de origem citar), arquivos, risco de conflito com o que está em lote agora (os lotes atuais estão nos arquivos ~/pedidos-assistente/*-ASSISTENTE-23*.txt) e estimativa. Liste à parte os cartões que já estão em andamento ou em lote (não recontar) e os que não cabem na noite e por quê. Regras invioláveis do CLAUDE.md valem. Você só lê e escreve esse arquivo, sem commit e sem mover cartões.
- (E6.75) Execução fica para os autores. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: docs/agile/pacotes-noite.md

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.75` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até b7e4ab602805407467b2441dd55be3f7a669ad2931bf116403b27c72336e4f2c (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0023, ADR 0029
- Erro recorrente (30 dias): base em 3 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45, E6.46, E6.47, E6.48, E6.49, E6.50, E6.51, E6.52 · outras delegações
- E6.53, E6.54, E6.55, E6.56, E6.57, E6.58, E6.59, E6.60, E6.61, E6.62, E6.63, E6.64, E6.65, E6.66, E6.67, E6.68, E6.69, E6.70, E6.71, E6.72, E6.73, E6.74 · outras delegações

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
