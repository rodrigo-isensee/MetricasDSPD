# Marcação de exibição (contrato HTTP)

> **Status:** leitura implementada (pedidos 117 e 122, lote B3a; ADR 0040). A escrita (`PUT`) é do lote B3b-2 e ainda não existe. O OpenAPI gerado em [`openapi.json`](openapi.json) vale em caso de divergência. Schema único em `@metricas-dspd/contratos` (`marcacaoExibicaoSchema`).

## GET /api/v1/exibicao

- **Autenticação:** nenhuma (o painel não tem login). Só leitura; nenhuma rota de escrita existe neste lote (PUT, POST, PATCH e DELETE respondem 404).
- **Parâmetros:** nenhum. Qualquer parâmetro de consulta é recusado com 400.
- **Cache:** `cache-control: no-cache`.
- **200:** a marcação vigente (a versão gravada de maior `versao_id`), validada pelo schema do contrato:

```json
{
  "versao": 2,
  "revisao": 7,
  "atualizadoEm": "2026-11-27T10:00:00.123Z",
  "paineis": { "<painel>": { "lugar": { "<cartaoId>": "painel" }, "desabilitar": ["<cartaoId>"] } }
}
```

| Campo | Regra |
|---|---|
| `versao` | sempre 2. A versão 1 já gravada (sem `desabilitar`) é lida como a 2, com tudo habilitado |
| `revisao` | `versao_id` da linha vigente; 0 = nada gravado |
| `atualizadoEm` | `registrado_em` da linha vigente, ISO 8601 em UTC; `null` = nada gravado |
| `paineis.<painel>.lugar` | `painel` ou `complementares` por cartão; ausente = o lugar do catálogo |
| `paineis.<painel>.desabilitar` | cartões desabilitados para todos, sem repetição; ausente = todos habilitados |

- **Sem linha na tabela:** `{ "versao": 2, "revisao": 0, "paineis": {}, "atualizadoEm": null }` (tudo habilitado, lugares do catálogo).
- **Leitura tolerante (A12):** id retirado do catálogo é mapeado; id desconhecido, de outro painel, da Percepção de valor ou repetido, e valor de lugar desconhecido, descartam só a entrada. Conteúdo que não é objeto ou de versão diferente de 1 e 2 vira o padrão. `revisao` e `atualizadoEm` nunca vêm do conteúdo gravado.
- **Erros:** `400` (parâmetro de consulta) e `500` (base indisponível; sem detalhe interno), no formato `{ "error": { "code", "message" } }`.
- **Efeito de `desabilitar` (decisão P2 do 122):** some só da tela; o cartão desabilitado continua na exportação, no Resumo e em Pede atenção. Alerta, meta, aviso e payload das métricas não mudam com a marcação.

## Para o front

Nada muda no front por este lote: a rota existe para o F1 (porta `features/exibicao`) deixar de usar só o mock. Falha de leitura, prazo de 1,5 s ou marcação inválida valem como o padrão, como no desenho do 117.
