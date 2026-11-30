### Adicionado

- Coleta do campo Esforço (id 45, número) do BusinessMap: constante própria `CAMPOS_NUMERICOS_CARD` na allow-list, forma validada (0 a 9999, até 2 casas), inválidos descartados e contados como `esforco_invalido`, `esforco` no registro do card e da revisão; o hash `dominio_sha256` inclui a constante e a releitura L4 relê os cards antigos só com GET; ADR 0020 item 4j (pedido 119, K916-C1, E1.141).
