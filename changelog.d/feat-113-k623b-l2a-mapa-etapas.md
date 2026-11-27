### Adicionado

- Mapa coluna para etapa do bug no domínio do BusinessMap (pedido 113, K-623b L2a): seção `etapa_deteccao_coluna` do `businessmap-dominio.json` com 346 colunas (só a 2267, Reavaliar do quadro 24, fica sem etapa) e a lista `etapa_deteccao_coluna` no `ref_dominio` pelo `bm:ref-sync`. O esquema recusa coluna repetida, código que não seja só dígitos, etapa fora do enum e coluna cuja fase na tabela de fases não seja a da etapa. Só o domínio: a projeção e a leitura vêm no L2b.
