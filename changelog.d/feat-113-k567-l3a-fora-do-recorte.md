### Adicionado

- K-567 L3a: coluna `fora_do_recorte` (migração 0054) em `stg_card`, `dim_card` e `dim_card_versao`; o projetor a leva da staging para a dimensão e para a versão, e o corte de cards deixa de contar o card fora do recorte. A `down` recusa se já houver card marcado (pedido 113, E18.201).
