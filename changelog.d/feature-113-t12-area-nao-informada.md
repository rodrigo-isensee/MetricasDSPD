### Adicionado

- T12 com dado real e a linha "Área não informada", com a nota `t12-area-nao-informada-todas` (todas as demandas sem área) ou `t12-area-nao-informada-parte` (área em parte delas) (pedido 113, decisão 44b).

### Mudanças que quebram

- Resultado do T12 ganha o campo opcional `notas` em objeto fechado (ADR 0036): mudança incompatível aceita em `docs/contratos/snapshots/aceitas.json`. O front antigo recusaria o campo novo; o T12 leva os contratos (e os pacotes metricas e mock, na mesma versão) à 0.7.0, que nasce neste item; os itens seguintes que mexem em contrato entram na mesma 0.7.0 até a publicação (pedido 113).

### Alterado

- O servidor não emite a chave `notas` do T12 (modo real e mock) enquanto a constante `NOTA_T12_NA_RESPOSTA` for `false`; a nota aparece quando o front fixar os contratos 0.7.0 (critério de reversão: um PR pequeno muda a constante). A nota fica escondida pela guarda até o front fixar a 0.7.0 (pedido 113, E18.188).
