### Adicionado

- Tabela ref_pessoa_grupo (migração 0063): guarda só o par de chaves opacas "estas contas do BusinessMap são a mesma pessoa", com vigência, para a aba Capacidade contar uma pessoa uma vez só. Só o papel da Capacidade lê, e só 4 colunas; o dspd_api e o papel do Apontamento não leem nada. Nenhum nome, cadastro, hash nem centro vai à tabela. A eliminação a pedido apaga o vínculo das duas pontas e informa apenas quantas outras contas o grupo tinha (contasEquivalentes). Nada muda nas telas ainda: a carga do grupo vem na próxima fatia (pedido 123, E1.322).
