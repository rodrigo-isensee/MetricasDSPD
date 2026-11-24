### Adicionado

- Centro de custo de cada setor no domínio do BusinessMap: lista setor_centro_custo gravada pelo bm:ref-sync, com o centro normalizado (sem zeros à esquerda) e versão de critério própria sem métrica marcada (pedido 113, K-600 L3).

### Ações do dono na base real depois da release 113

- Rodar `pnpm --filter @metricas-dspd/server run bm:ref-sync` depois da release: grava `setor_centro_custo`, de que o L4 depende para achar o setor pelo centro de custo.
