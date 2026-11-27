/** Categoria agregada que a projeção grava na categoria `produto` com a chave BM_TIPOS_NOME_REAL desligada (a resposta de hoje, contrato 0.6.0; pedido 113, P-113-TIPOS = 2a). Módulo sem dependência, fora dos módulos (ADR 0013 §9): quebra o ciclo referencia, businessmap, coleta (K-791). */
export const ROTULO_PRODUTO_AGREGADO = 'Trabalho de produto';
/** Id da categoria agregada nas opções e na URL: o da 0.6.0 (`TIPO_ID` perdeu a entrada no contrato novo; o front 0.6.0 só aceita este id; review A13). */
export const ID_PRODUTO_AGREGADO = 'trabalho-produto';
