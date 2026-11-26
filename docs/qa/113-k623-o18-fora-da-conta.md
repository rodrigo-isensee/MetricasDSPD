---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k623-o18-fora-b
commit: ae90d88e266457cc7a8049cb348140a801a6d3c3
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---
# QA do K-623 L-O18a (bugs fora da conta do O18)

Sem pipeline: CI não afirmado. Testes do QA em `packages/metricas/src/businessmap/qa.k623-o18.test.ts` (9 testes, 7 verdes, 2 vermelhos que provam o A1). Vitest com 1 worker.

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| 1 de cada tipo conta 1 | o18-fora-da-conta (autor) | n/a | ok |
| Totais antigos não mudam | qa.k623-o18.totais-antigos | n/a | ok |
| Descartado e anterior ao período não contam | autor + qa.k623-o18.origem-descartada | descartado, antes do período | ok |
| Depois do fim do período | qa.k623-o18.periodo | fim do período | ok |
| Janela de 30 dias | qa.k623-o18.janela | 30 dias exatos e +1 minuto | ok |
| Defeito em produção / origem inexistente | qa.k623-o18.defeito, origem-defeito | tipo, origem ausente | ok |
| Filtros equipe, sistema, setor do bug | qa.k623-o18.filtros | equipe/sistema/setor sem correspondência | ok |
| Dentro + fora = bugs ativos do período | qa.k623-o18.soma, soma-equipe | entrega antes do período; equipe diferente | reprovado |

Mutação (cópia por git archive, 7 mutantes nas guardas de foraDaConta): janela `>` para `>=`, `!origem.ativo`, origem Defeito em produção, `entrega === null`, filtro `dentro` do período, `!o` e `!ehDemanda`: 7 mortos, 0 sobreviventes. Setor testado só com setor inexistente (a fixture não tem quadro por setor).

## Revalidação (delta 68595ec3..ae90d88e)

Sem pipeline: CI não afirmado. A decisão do time criou o quarto total bugsEntregaForaDoRecorte (entrega concluída que o cartão não conta: antes do período, ou outra equipe, sistema ou setor sob filtro). O A1 está resolvido: as duas somas do teste do QA agora incluem a classe nova e batem com os bugs ativos do período, e o bug cai só nela (esperado [bugs, foraDoRecorte, fora] = [0, 1, 1] nos dois casos).

Teste do QA: 10 testes (um novo, qa.k623-o18.soma-uma-classe: entrega antes do período e bug criado mais de 30 dias depois dela cai só na classe nova, sem contar também em fora da janela). Rodado com o o18-fora-da-conta.test.ts, 1 worker: 17 testes, 17 verdes.

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Dentro + fora = bugs ativos do período | qa.k623-o18.soma, soma-equipe | entrega antes do período; equipe diferente | ok |
| Cada bug em uma só classe | qa.k623-o18.soma-uma-classe | fora do recorte e além de 30 dias | ok |

Mutação do delta (cópia por git archive em pasta mktemp, 6 mutantes em o18.ts): guarda trocada por if (false): morto; guarda invertida: morto; foraRecorte++ trocado por foraJanela++: morto; total zerado no retorno: morto; conjunto do recorte vazio: morto; remoção do continue após foraRecorte++: sobreviveu aos testes antigos (contagem dupla em fora da janela) e morreu com o teste novo soma-uma-classe. 6 mortos, 0 sobreviventes.
