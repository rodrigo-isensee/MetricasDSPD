### Alterado

- A coleta de cards do BusinessMap espera e repete até 3 vezes a leitura que esgotou os 429 (o `Retry-After` do último, ou 60 s, teto de 120 s), grava as leituras gastas em `ctl_coleta_falha.tentativas` e registra a repetição no log; 429 isolado não deixa mais a coleta parcial (pedido 113, K-644).

### Adicionado

- `bm:carga-toque --orcamento=<1 a 500>` (padrão 400 requisições por rodada): a carga do primeiro toque para limpa ao chegar nele, sem bater no limite por hora (pedido 113, K-644).
