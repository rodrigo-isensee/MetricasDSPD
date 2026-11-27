### Adicionado

- Contrato da marcação de exibição (pedido 117, B1): `marcacaoExibicaoSchema` e `corpoMarcacaoExibicaoSchema` (escrita estrita), `lerMarcacaoExibicao` (leitura tolerante, devolve cópia do padrão), `MARCACAO_PADRAO` e `lugarEfetivo` (fonte única do lugar do cartão). Só posição de cartão; nenhum cálculo de métrica. Pacotes `contratos`, `metricas` e `mock` sobem para 0.8.0.
