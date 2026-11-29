# docs/api

- **Propósito:** localizar o contrato HTTP. A documentação dos contratos vive em [`docs/contratos/`](../contratos/README.md).
- **Público:** time (documentação só para o time; sem Swagger UI público).
- **Revisão:** 2026-10-11.

| Arquivo | O que é |
|---|---|
| [`openapi.json`](openapi.json) | contrato OpenAPI 3.1 **gerado** dos schemas Zod; não editar à mão. Gerar: `pnpm --filter @metricas-dspd/server run openapi:gerar`; conferir: `openapi:verificar` (CI) |
| [`metricas.md`](metricas.md) | detalhe das rotas de métrica, filtros, referência e cache |
| [`apontamento.md`](apontamento.md) | aba Apontamento (`GET /api/apontamento`) |
| [`regularidade-apontamento.md`](regularidade-apontamento.md) | tela Regularidade do apontamento (`GET /api/apontamento/regularidade`, pedido 113) |
| [`capacidade.md`](capacidade.md) | aba Capacidade do Tático, contrato `capacidade` v1 (pedido 119, L8; a rota é do L9) |
| [`exibicao.md`](exibicao.md) | marcação de exibição (`GET /api/v1/exibicao`, pedidos 117 e 122) |
| [`fontes.md`](fontes.md) | estado de coleta, histórico de coletas, critérios e webhook |

Visão geral, política de mudança, eventos, dados e fontes: [`docs/contratos/README.md`](../contratos/README.md).
