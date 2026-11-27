### Adicionado

- O coletor do BusinessMap passa a ler `block_times` na mesma listagem de `GET /cards` (ADR 0041, L1 do K-757, pedido 112, E1.586). A allow-list guarda só 5 chaves por item (`reason_id`, `start`, `end`, `column_id`, `lane_id`), com a forma e o teto de cada uma checados na fronteira; `comment` e `user_id` nunca entram. Chave fora da forma vira a falha de controle `tempo-bloqueio-forma-invalida`, só com o nome da chave.

### Alterado

- `VERSAO_COLETOR` passa de `bm-f3/1` para `bm-f3/2`. A carga inicial só é retomada se a anterior for da mesma versão; carga `bm-f3/1` não concluída recomeça do início. A execução em andamento de qualquer versão é fechada como falha na partida seguinte. Na primeira coleta depois da troca, todo card ganha versão nova no `stg_card` (a chave `block_times` muda o hash).
