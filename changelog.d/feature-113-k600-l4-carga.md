### Adicionado

- Comando bm:pessoa-setor-sync (--arquivo, --vigente-de, --gravar): carga do setor da pessoa pela lista privada do RH; simula por padrão, grava só sem linha sem par ou ambígua, saída só com contagens (pedido 113, K-600 L4).

### Mudanças de critério de cálculo

- Setor do Apontamento passa a ser o da pessoa para o CLT da lista do RH (versão de critério 113:setor-da-pessoa-lista-rh, métrica apontamento-setor-pessoa), com vigência a partir da data da primeira lista (--vigente-de); o terceiro segue no setor do quadro do card (pedido 113, K-600 L4).

### Ações do dono na base real depois da release 113

- Carga real do setor da pessoa, feita pelo dono fora da CI: rodar antes o bm:ref-sync (mapa de centros de custo); depois simular com 'pnpm --filter @metricas-dspd/server run bm:pessoa-setor-sync --arquivo <caminho da lista privada, que só o dono conhece> --vigente-de AAAA-MM-DD' e, com sem par = 0 e ambíguas = 0, repetir com --gravar. Com sem par ou ambígua a carga aborta com saída 1 sem gravar: complete a coluna usuario_bm no arquivo privado e rode de novo.
