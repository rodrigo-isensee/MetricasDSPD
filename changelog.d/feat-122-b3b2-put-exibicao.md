### Adicionado

- Gravação da marcação de exibição para todos: `PUT /api/v1/exibicao` (pedidos 117 e 122, B3b-2, ADR 0040), sem código de edição, sem papel de banco novo e sem senha nova (decisão do dono de 10:26: tudo fica exposto por enquanto); grava pela conexão que a API já usa (`dspd_api`, INSERT só de `conteudo` e `revisao_base`). Grava lugar e habilitada numa versão nova (409 para revisão velha, 413 para corpo acima de 16 KiB, 415, 429 com 60 gravações por hora), corpo validado por schema estrito, tabela só de inserção com origem e data, log sem conteúdo e sem IP, sem trava de conteúdo (P-122-S1).

### Corrigido

- `GET /api/v1/exibicao` com conteúdo inválido ou de versão desconhecida na linha vigente devolve o padrão vazio com a `revisao` e o `atualizadoEm` da linha (antes, revisão 0), para a gravação sobre ela não dar 409 sempre (review do B3a, A1).
