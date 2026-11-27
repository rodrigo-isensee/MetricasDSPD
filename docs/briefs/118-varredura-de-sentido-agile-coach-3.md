Agente destino: forge:agile-coach
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.46

## Objetivo
Triagem do quadro inteiro e plano de ondas da ordem coloque tudo.

## Entregar
- "E6.46 (agile-coach): triagem do quadro inteiro e plano de ondas para a ordem do dono de 26/11 20:49 (coloque tudo)." (E6.46)
- (E6.46) (E6) Ordem do dono 26/11 20:45 e 20:49 (Histórico deste pedido, literal coloque tudo): pôr em desenvolvimento todos os cartões da Entrada (cerca de 191) e os de Pronto para fazer do KANBAN.md, por severidade e valor, dentro do WIP e da carga da estação (8 núcleos; os lotes ficam vermelhos por timeout quando muitos agentes testam ao mesmo tempo; teto do time 20 agentes e 12 branches; corte por arquivo: cartões nos mesmos arquivos vão ao mesmo agente, na mesma branch, um depois do outro). Faça a triagem de cada cartão da Entrada, do Pronto para fazer e do Bloqueado e grave docs/agile/plano-backlog-total.md com uma tabela por cartão: id, classe da triagem, autor, onda, arquivos ou área, severidade, previsão em dias. Classes: (a) já feito ou superado (cite a prova: commit na develop, MR, linha do Histórico ou cartão Pronto que o cobre), para fechar; (b) duplicado de outro cartão, para juntar; (c) pronto para fazer; (d) depende de outro cartão (diga qual); (e) depende de decisão do dono: escreva a pergunta no formato do projeto (contexto curto em linguagem simples, opções 1a e 1b com a recomendada e o custo, o que destrava), sem decidir regra de negócio por inferência; (f) depende de ambiente, DevOps ou de quem tem acesso ao banco ou às APIs com o .env: escreva o pedido pronto para o dono encaminhar (o que rodar, só leitura, só GET, sem dado de pessoa, e o que devolver). Em especial: K-213 (o K-330 da consulta D1 está na develop? qual o comando exato no servidor?) e K-215 (textoEquipes pode supor a marca pela primeira palavra do nome? traga exemplos fictícios de nomes, sem nome real de pessoa) viram perguntas claras; K-531, K-529, K-471 e K-237 viram pedidos ao DevOps. Liste também as decisões do dono escondidas na Entrada ou no Bloqueado. Ordem das ondas: severidade alta primeiro, depois valor; poucos itens com teste pesado ao mesmo tempo (no máximo 4 por onda). Regras invioláveis do CLAUDE.md valem: cartão que bate em métrica individual ou em BusinessMap com Acelerato misturados vira pergunta, não plano. Você só lê o repositório (git log, grep, docs) e escreve o arquivo do plano; não mova cartões no KANBAN.md (é do Jarvis) e não faça commit.
- (E6.46) Execução das ondas fica para os autores. (E1) (E2) (E3) (E4) (E5) nada aqui.
- arquivos: docs/agile/plano-backlog-total.md

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.46` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): base em 3 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45 · outras delegações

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
