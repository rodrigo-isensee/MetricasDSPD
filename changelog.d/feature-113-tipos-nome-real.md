### Alterado

- Com a chave BM_TIPOS_NOME_REAL ligada, acaba o "Trabalho de produto": Item de trabalho, História, Gestão, Acompanhamento Atividades, Projeto/Épico e os tipos novos do BusinessMap aparecem com o nome real em todas as métricas por tipo e no filtro Tipo (com a chave desligada, o padrão, tudo segue como na 0.6.0, inclusive o id `trabalho-produto` do filtro); Bug interno, Melhoria, Defeito em produção, Requisição, Dívida técnica e Habilitador seguem juntando tipos (pedido 113, E13.20).

### Mudanças de critério de cálculo

- 2026-11-24: cada tipo com nome real passa a ter a própria estatística (abaixo de 20 itens não publica), em vez de uma só linha "Trabalho de produto"; o T3 não muda de número (versão criterio-2026-11-24-tipos-nome-real; pedido 113, E13.20).

### Ações do dono na base real depois da release 113

- Só depois do front com o K-630 publicado: ligar a chave `BM_TIPOS_NOME_REAL=ligado` no `.env` do coletor e rodar `pnpm --filter @metricas-dspd/server run bm:ref-sync` e depois `pnpm --filter @metricas-dspd/server run bm:projetar` (reprojeção): `dim_card.tipo` troca "Trabalho de produto" pelo nome real do tipo (versão nova em `dim_card_versao`, nada sobrescrito). Com a chave desligada (padrão) a reprojeção não muda nada.
