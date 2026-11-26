Agente destino: forge:software-architect
Pedido: 116-setor-no-acelerato
Tipo: codigo
Etapa: codigo   Cobre: E1.1

## Objetivo
Discovery do filtro Setor nas métricas do Acelerato, com as equipes amarradas ao setor.

## Entregar
- "E1.1 (software-architect): discovery do setor das equipes do Acelerato (origem do dado, ref_dominio, chamado sem equipe, contrato, back e front), com plano em lotes e as perguntas ao dono se houver." (E1.1)
- (E1.1) Ordem do dono de 26/11 no bloco Decisões do pedido. Leia o código de leitura (worktrees de leitura /home/rodrigoisensee/MetricasDSPD-wt/qa-115-back, develop do back e2216dd4 (outro repositório), e /home/rodrigoisensee/MetricasDSPD-wt/qa-115-front, develop do front 039a6ac2 (outro repositório)): como a Sustentação filtra por equipe hoje (contrato, rota, biblioteca, front), o recorte da sustentação no ref_dominio (organização, tipo, equipes; cartão K-215 no quadro e o histórico dele), e como o BusinessMap faz Setor e Equipe (setor_centro_custo, ADR 0020, recorte por card). Responda: de onde vem o setor de cada equipe do Acelerato (dado que já existe ou referência nova mantida pelo time ou pelo dono), o que fazer com chamado sem equipe ou equipe sem setor, se muda contrato (opcional e compatível?), e o plano em lotes (node-backend e react-frontend, um comportamento por lote, até 10 arquivos, teto de linhas, testes e oráculo). BusinessMap e Acelerato nunca se misturam. Dúvida de regra de negócio vira pergunta ao dono com opções e recomendação, nunca decisão no documento. Saída: docs/architecture/116-setor-no-acelerato.md neste repositório. Só documento, sem commit.
- (E1.1) (E1) aqui, desenho. (E2) aqui, origem do dado. (E3) aqui, comportamento.
- arquivos: docs/architecture/116-setor-no-acelerato.md

## Ler
- comece por `forge-check proximo 116-setor-no-acelerato --etapa E1.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/116-setor-no-acelerato.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 116-setor-no-acelerato até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/116-setor-no-acelerato.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- (o pedido não tem outra etapa)

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/pedidos/116-setor-no-acelerato.md · existe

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
