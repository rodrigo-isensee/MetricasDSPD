### Adicionado

- Rota `GET /api/apontamento/regularidade` (pedido 113, exceção 2, lote B3, ADR 0020 R10-2, R10-3, R10-5 e R10-8): regularidade do apontamento por pessoa e mês, no perímetro do papel `dspd_api_apontamento`. Consulta própria sem nenhuma chave, resposta única com todas as pessoas, `no-store`, sem log de pessoa; contrato `strict` em `@metricas-dspd/contratos` (`respostaRegularidadeSchema`), com a porcentagem de dias completos como única porcentagem. Classificação pela biblioteca (`regularidadeMensal`). Só aparece com `REGULARIDADE_APONTAMENTO=1` (padrão `0`: 404 sem corpo).

### Ações do dono na base real depois da release 113

- Manter `REGULARIDADE_APONTAMENTO=0` na produção até o aviso às pessoas, o registro de base legal, o RIPD e o prazo de retenção do worklog com o DPO (ADR 0020 R10-8); o DevOps põe o `'0'` literal no compose de produção.
