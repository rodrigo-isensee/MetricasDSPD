### Adicionado

- K-567 L3b: a varredura semanal do BusinessMap passa a marcar o card "fora do recorte" em vez de tratá-lo como excluído. O card que some da lista dos quadros é conferido por `card_ids` (só `card_id` e `board_id`): achado num quadro que não é acompanhado ganha versão nova com a marca e o quadro novo (6a); só o que não é achado em lugar nenhum vira excluído; achado num quadro da lista não é marcado (a coleta o relê). Com todos os quadros lidos por inteiro, o card cujo último quadro saiu da lista também ganha a marca (29a), sem a guarda de exclusão em massa, com a contagem `varredura_quadro_retirado` e uma por quadro de origem (`varredura_quadro_retirado_<id>`). Contagens novas: `varredura_fora_do_recorte` e `varredura_fora_visto` (card marcado visto num quadro da lista: carga inicial que faltou). Falha ou resposta fora do formato na conferência: nenhuma marca na execução, que fecha `parcial` (pedido 113, E18.262).
- Marca de critério `criterio-2026-11-28-bm-fora-do-recorte` (T2.6): o card fora do recorte sai das métricas do BusinessMap; vale para todas as métricas dessa fonte. Na homologação a marca não aparece na tela (decisão 42a); no código ela fica.

### Corrigido

- A coleta passa a gravar versão nova de `stg_card` quando só a marca (`excluido_detectado` ou `fora_do_recorte`) difere da última versão com o mesmo conteúdo: é a volta do card ao recorte (K-567, 5a). A comparação só pelo hash deixava o card marcado sem volta (pedido 113, E18.262).

### Ações do dono na base real depois da release 113

- Antes da primeira varredura depois desta release: contar na base de homologação, só `count(*)`, as últimas versões sem marca com `quadro_id` fora da lista (são os cards que o 29a marcará na primeira varredura); o número vai ao parecer. Incluir quadro na `BUSINESSMAP_QUADROS_IDS` pede reconhecer a lista e rodar a carga inicial (runbook §9).
