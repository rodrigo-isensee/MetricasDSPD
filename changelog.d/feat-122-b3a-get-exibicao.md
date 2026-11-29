### Adicionado

- Leitura da marcação de exibição para todos, `GET /api/v1/exibicao` (pedidos 117 e 122, lote B3a): devolve a marcação vigente no contrato de versão 2 (lugar de cada cartão e a lista `desabilitar`), ou o padrão (tudo habilitado, revisão 0) quando nada foi gravado; a versão 1 já gravada é lida como a 2. Só leitura, sem login; a escrita e o papel dela vêm nos lotes B3b-1 e B3b-2. Migração 0057 cria `pref_exibicao_versao` (só de inserção, `revisao_base` única, conteúdo de até 16 KiB, `dspd_api` só com `SELECT`). Nenhum painel muda de comportamento com esta entrega.
