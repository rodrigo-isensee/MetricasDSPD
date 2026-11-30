### Adicionado

- Aba Capacidade/Tático: a rota `GET /api/v1/tatico/capacidade` passa a preencher a linha de base e a série mensal da capacidade (a partir de `mes`, não de `de`), os grupos de categoria do mês e de cada ponto da série, o valor médio da hora (`custo`) e as linhas do Placar de retrabalho e de custo administrativo, tudo pela biblioteca de métricas (pedido 119, L9b-1, E1.282).
- Aba Capacidade/Tático: a linha Sustentação aparece sempre no Placar, sem horas do BusinessMap e com a frase de leitura da versão vigente do Placar (pedido 119, BK2b-m, E1.282).
- Aba Capacidade/Tático: a rota preenche os indicadores do Acelerato do Placar (sempre do departamento), a Leitura com os ids do Acelerato que entraram na frase e os sete cruzamentos de horas e resultado, pela biblioteca; leitura e cruzamentos são os dois únicos campos que citam as duas fontes (pedido 119, L9b-2, E1.282).
- A biblioteca de métricas exporta `calcularGrupos`, `calcularRetrabalho`, `calcularSerieCapacidade` e `calcularCruzamentos` pela entrada `businessmap` (pedido 119, L9b-1 e L9b-2, E1.282).

### Alterado

- A rota da aba Capacidade/Tático fecha a categoria devolvida pela biblioteca na lista única do contrato: id fora da lista dá erro do servidor, nunca resposta com id solto (pedido 119, BK2b-m, E1.282).
