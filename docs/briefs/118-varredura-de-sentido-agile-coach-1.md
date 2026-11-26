Agente destino: forge:agile-coach
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E2.1

## Objetivo
Roteiro da simulação de uso dos painéis pelos públicos reais.

## Entregar
- "E2.1 (agile-coach): simulação de uso pelos públicos reais (gerente, coordenador de time, diretoria): perguntas típicas por painel e o roteiro de telas e números que o assistente captura na homolog." (E2.1)
- (E2.1) Ordem do dono no bloco Decisões (26/11 ~13:50): o agile-coach simula o uso dos painéis como o público real usaria e diz o que faz sentido ou não. Passo 1 (este): escreva docs/agile/118-simulacao-roteiro.md neste repositório com, para cada painel (Visão geral, Operacional, Tático, Estratégico, Sustentação, Apontamento, Espera invisível, Métricas complementares), os públicos (gerente de projetos, coordenador de time, diretoria; a proposta docs/proposta-metricas-ageis.md e o briefing docs/briefing-execucao-metricas.md dizem quem usa cada nível FL1, FL2, FL3), de 3 a 6 perguntas típicas de cada público (ex.: onde meu time gasta horas, estamos entregando no prazo, o que está travado), e para cada pergunta o cartão que deveria responder e o que o assistente deve capturar na homolog (tela, filtros, o número e o texto do cartão; só leitura, nunca nome de pessoa). Os agentes não alcançam a homolog: o assistente captura e grava as respostas; o passo 2 é você avaliar cartão a cartão (responde, faz sentido para o negócio, confunde, falta) e trazer as definições do dono como perguntas curtas com recomendação. Regras invioláveis: nenhuma métrica serve para avaliação individual. Só documento, sem commit.
- (E2.1) (E1) aqui, cartões. (E2) aqui, dado real. (E3) aqui, perguntas. (E4) aqui, só leitura.
- arquivos: docs/agile/118-simulacao-roteiro.md

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E2.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): base em 3 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e docs/pedidos/118-varredura-de-sentido.md · existe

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
