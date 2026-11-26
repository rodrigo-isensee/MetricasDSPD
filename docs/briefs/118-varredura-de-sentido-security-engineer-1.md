Agente destino: forge:security-engineer
Pedido: 118-varredura-de-sentido
Tipo: review
Etapa: review   Cobre: E4.6

## Objetivo
Segurança do K-621 e K-670.

## Entregar
- "E4.6 (security-engineer): parecer de segurança do K-621 e K-670 (view nova com GRANT ao dspd_api, migração 0051)." (E4.6)
- (E4.6) (E3) K-621 e K-670 em 00200ff9d na worktree /home/rodrigoisensee/MetricasDSPD-wt/k670 (branch fix/118-k670-limite-o1, base develop c41d51b99 (outro repositório)). Migração 0051 cria a view vw_pessoas_por_time (só equipe e contagem de pessoas distintas com horas nos últimos 28 dias; definer, como a apt_pessoa_time da 0033), SELECT só ao dspd_api pelo gerador; carregarBM preenche RefBM.pessoasPorTime; teste do O1 com limite 0 no BusinessMap e 3 pessoas dá limite 6, com e sem filtro. Regra do limite: decisões do dono 12a e 20a (pedido 113). O autor aponta o ponto fraco: a regra de time (dim_card.equipe ou a do card-pai) sem .pg com dado real. Os .pg (catalogo.pg alterado, apontamento-rota.pg, metricas.pg) rodam pelo assistente. Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g. Sem commit. Gatilhos: banco, GRANT e dado de pessoa. Confira: a view não expõe pessoa_ref nem permite chegar a uma pessoa (contagem de 1 por time pode identificar alguém? diga se precisa de piso, como não mostrar contagem abaixo de 2, e se isso é decisão do dono); view definer sem security_invoker e o que isso abre; nenhum GRANT novo a tabela com pessoa; o regulamento do CLAUDE.md (a API não lê coluna de pessoa). Parecer em docs/security/118-k621-k670.md na worktree.
- (E4.6) Nada além da segurança. (E1) (E2) (E4) (E5) nada aqui.

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E4.6` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 5cb489f94d68e04df4170d0616cf8e0d9b8f1e2d3ec2732459841e83aca76b71 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): forma em 5 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente (30 dias): base em 4 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 2 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E3.1, E4.1, E4.2, E4.3, E4.4, E4.5 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k670/package.json · existe

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
