### Adicionado

- Leitura do Esforço do dia da entrega (pedido 119, K916-R1a, E1.330; P-K916-R1 = b): `dspd_api_capacidade` lê `dim_card_versao` só em `card_id`, `vigente_de` e `esforco_declarado` (`COLUNAS_API_CAPACIDADE`, `deploy/sql` regenerado), `lerVersoesDoEsforco` em `capacidade/repositorio.ts` (sem pessoa; guarda K-775 por teste estático) e a função pura `esforcoNaEntrega` na biblioteca (T0, versão do fim do dia da entrega, primeira leitura antes de T0, nulo = sem esforço). R12-2 e R12-10 da ADR 0020 revistas, pendentes de parecer do `security-engineer`.
