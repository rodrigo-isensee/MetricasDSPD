# Contrato da métrica EI_FL1

Propósito: descrever a rota, os filtros, as regras de cálculo, o schema do resultado e um exemplo da métrica EI_FL1. Público: time (back-end, front-end, QA). Revisão: 2026-11-27.

<!-- gerado:inicio -->
Gerado por `pnpm run docs:gerar` a partir do código e do OpenAPI; não edite entre as marcas.

## Rota

`GET /api/v1/metricas/EI_FL1` (contrato completo de erros, cabeçalhos e cache: [http.md](../http.md); OpenAPI: [openapi.json](../../api/openapi.json)).

| Parâmetro | Tipo | Obrigatório | Detalhe |
|---|---|---|---|
| `equipe` | string | não |  |
| `setor` | string | não |  |
| `tipo` | string | não |  |
| `sistema` | string | não |  |
| `periodo` | string | não | valores: 4s, 12s, 6m, 12m, custom; padrão: 12s |
| `de` | string | não | formato: date |
| `ate` | string | não | formato: date |
| `dataReferencia` | string | não | formato: date |
| `page` | integer | não |  |
| `pageSize` | integer | não |  |

## Filtros

- Atuam nesta métrica: equipe, sistema, periodo.
- Não atuam: tipo.

## Regras de cálculo

| Campo | Valor |
|---|---|
| Domínio | businessmap |
| Granularidade | story |
| Segmentação permitida | tipo |
| Ordem | temporal |
| Inclui arquivados | true |
| Mínimo de amostra | 20 itens por classe |
| Partes sob mínimo | mediana |
| Referência no briefing | T3.4; 06 EI; Q4 |
| Status | ok |

## Cartões que usam a métrica

- Painel `operacional`, seção `espera-invisivel`: Espera invisível · Operacional (`ei-fl1`).

## Schema do resultado

JSON Schema gerado do Zod (`SCHEMAS_RESULTADO.EI_FL1`); a fotografia versionada usada no teste de compatibilidade está em [`../snapshots/resultados/EI_FL1.json`](../snapshots/resultados/EI_FL1.json).

```json
{
  "type": "object",
  "properties": {
    "base": {
      "type": "object",
      "properties": {
        "n": {"type":"number"},
        "unidade": {"type":"string"},
        "janela": {
          "anyOf": [
            {
              "type": "object",
              "properties": {
                "inicio": {"type":"string"},
                "fim": {"type":"string"},
                "unidade": {"type":"string","enum":["semanas","meses"]},
                "quantidade": {"type":"number"}
              },
              "required": ["inicio","fim"],
              "additionalProperties": false
            },
            {"type":"null"}
          ]
        },
        "complemento": {
          "type": "object",
          "properties": {"n":{"type":"number"},"unidade":{"type":"string"}},
          "required": ["n","unidade"],
          "additionalProperties": false
        }
      },
      "required": ["n","unidade","janela"],
      "additionalProperties": false
    },
    "criterios": {
      "type": "object",
      "properties": {
        "serie": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {"id":{"type":"string"},"data":{"type":"string"},"descricao":{"type":"string"}},
            "required": ["id","data","descricao"],
            "additionalProperties": false
          }
        },
        "janela": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {"id":{"type":"string"},"data":{"type":"string"},"descricao":{"type":"string"}},
            "required": ["id","data","descricao"],
            "additionalProperties": false
          }
        }
      },
      "required": ["serie","janela"],
      "additionalProperties": false
    },
    "nivel": {"type":"string","enum":["FL1","FL2","FL3","SUST"]},
    "fonte": {"type":"string","enum":["BusinessMap","Acelerato"]},
    "granularidade": {"type":"string","enum":["demanda","frente","projeto","chamado"]},
    "unidade": {"type":"string","enum":["dias-uteis","horas-uteis"]},
    "janelaPercentis": {
      "type": "object",
      "properties": {
        "inicio": {"type":"string"},
        "fim": {"type":"string"},
        "unidade": {"type":"string","enum":["semanas","meses"]},
        "quantidade": {"type":"number"}
      },
      "required": ["inicio","fim","unidade","quantidade"],
      "additionalProperties": false
    },
    "segmentoPor": {"anyOf":[{"type":"string","enum":["tipo","prioridade","todos"]},{"type":"null"}]},
    "segmentos": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "chave": {"type":["string","null"]},
          "rotulo": {"type":["string","null"]},
          "n": {"type":"number"},
          "estatistica": {
            "oneOf": [
              {
                "type": "object",
                "properties": {
                  "status": {"type":"string","const":"ok"},
                  "n": {"type":"integer","minimum":20,"maximum":9007199254740991},
                  "valor": {
                    "type": "object",
                    "properties": {
                      "cliente": {"type":"number"},
                      "time": {"type":"number"},
                      "indicePct": {"type":"number"},
                      "acimaDe50": {"type":"boolean"},
                      "filaInicial": {"type":"number"},
                      "espera": {"type":"number"}
                    },
                    "required": ["cliente","time","indicePct","acimaDe50"],
                    "additionalProperties": false
                  },
                  "janela": {
                    "type": "object",
                    "properties": {
                      "inicio": {"type":"string"},
                      "fim": {"type":"string"},
                      "unidade": {"type":"string","enum":["semanas","meses"]},
                      "quantidade": {"type":"number"}
                    },
                    "required": ["inicio","fim"],
                    "additionalProperties": false
                  }
                },
                "required": ["status","n","valor","janela"],
                "additionalProperties": false
              },
              {
                "type": "object",
                "properties": {
                  "status": {"type":"string","const":"insuficiente"},
                  "n": {"type":"integer","minimum":-9007199254740991,"maximum":19},
                  "minimo": {"type":"number","const":20},
                  "valor": {
                    "type": "object",
                    "properties": {
                      "cliente": {"type":"number"},
                      "time": {"type":"number"},
                      "indicePct": {"type":"number"},
                      "acimaDe50": {"type":"boolean"},
                      "filaInicial": {"type":"number"},
                      "espera": {"type":"number"}
                    },
                    "required": ["cliente","time","indicePct","acimaDe50"],
                    "additionalProperties": false
                  },
                  "janela": {
                    "type": "object",
                    "properties": {
                      "inicio": {"type":"string"},
                      "fim": {"type":"string"},
                      "unidade": {"type":"string","enum":["semanas","meses"]},
                      "quantidade": {"type":"number"}
                    },
                    "required": ["inicio","fim"],
                    "additionalProperties": false
                  }
                },
                "required": ["status","n","minimo","janela"],
                "additionalProperties": false
              }
            ]
          },
          "serie": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "mes": {"type":"string"},
                "n": {"type":"number"},
                "cliente": {"type":["number","null"]},
                "time": {"type":["number","null"]},
                "indicePct": {"type":["number","null"]},
                "filaInicial": {"type":["number","null"]},
                "espera": {"type":["number","null"]},
                "medianasAmostraPequena": {
                  "type": "object",
                  "properties": {
                    "n": {"type":"integer","minimum":1,"maximum":19},
                    "valor": {
                      "type": "object",
                      "properties": {
                        "cliente": {"type":"number"},
                        "time": {"type":"number"},
                        "indicePct": {"type":"number"},
                        "filaInicial": {"type":"number"},
                        "espera": {"type":"number"}
                      },
                      "required": ["cliente","time","indicePct"],
                      "additionalProperties": false
                    }
                  },
                  "required": ["n","valor"],
                  "additionalProperties": false
                }
              },
              "required": ["mes","n","cliente","time","indicePct"],
              "additionalProperties": false
            }
          }
        },
        "required": ["chave","rotulo","n","estatistica","serie"],
        "additionalProperties": false
      }
    },
    "composicao": {
      "type": "object",
      "properties": {
        "chamados": {"type":"number"},
        "semEtapas": {"type":"number"},
        "filaInicial": {
          "type": "object",
          "properties": {"chamados":{"type":"number"},"horasUteis":{"type":"number"}},
          "required": ["chamados","horasUteis"],
          "additionalProperties": false
        },
        "time": {
          "type": "object",
          "properties": {"chamados":{"type":"number"},"horasUteis":{"type":"number"}},
          "required": ["chamados","horasUteis"],
          "additionalProperties": false
        },
        "espera": {
          "type": "object",
          "properties": {"chamados":{"type":"number"},"horasUteis":{"type":"number"}},
          "required": ["chamados","horasUteis"],
          "additionalProperties": false
        },
        "semTempoDoTime": {"type":"number"},
        "finais": {
          "type": "object",
          "properties": {"chamados":{"type":"number"},"horasUteis":{"type":"number"}},
          "required": ["chamados","horasUteis"],
          "additionalProperties": false
        },
        "naoDecididas": {
          "type": "object",
          "properties": {
            "chamados": {"type":"number"},
            "horasUteis": {"type":"number"},
            "etapas": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "etapa": {"type":"string"},
                  "chamados": {"type":"number"},
                  "horasUteis": {"type":"number"}
                },
                "required": ["etapa","chamados","horasUteis"],
                "additionalProperties": false
              }
            }
          },
          "required": ["chamados","horasUteis","etapas"],
          "additionalProperties": false
        }
      },
      "required": ["chamados","semEtapas","filaInicial","finais","naoDecididas"],
      "additionalProperties": false
    }
  },
  "required": [
    "base",
    "criterios",
    "nivel",
    "fonte",
    "granularidade",
    "unidade",
    "janelaPercentis",
    "segmentoPor",
    "segmentos"
  ],
  "additionalProperties": false
}
```

## Exemplo de resposta

Resultado da base fictícia determinística (semente padrão), validado pelo schema acima. Listas com mais de 2 itens aparecem truncadas.

```json
{
  "base": {
    "n": 565,
    "unidade": "demandas",
    "janela": {"inicio":"2026-07-18","fim":"2026-10-09","unidade":"semanas","quantidade":12}
  },
  "criterios": {"serie":[],"janela":[]},
  "nivel": "FL1",
  "fonte": "BusinessMap",
  "granularidade": "demanda",
  "unidade": "dias-uteis",
  "janelaPercentis": {"inicio":"2026-07-18","fim":"2026-10-09","unidade":"semanas","quantidade":12},
  "segmentoPor": "tipo",
  "segmentos": [
    {
      "chave": "incidente",
      "rotulo": "Incidente",
      "n": 70,
      "estatistica": {
        "status": "ok",
        "n": 70,
        "valor": {"cliente":2.29,"time":1.85,"indicePct":19.17,"acimaDe50":false},
        "janela": {"inicio":"2026-07-18","fim":"2026-10-09","unidade":"semanas","quantidade":12}
      },
      "serie": [
        {"mes":"2026-08","n":71,"cliente":2.42,"time":1.99,"indicePct":17.68},
        {"mes":"2026-09","n":68,"cliente":2.23,"time":1.83,"indicePct":17.76}
      ]
    },
    {
      "chave": "requisicao",
      "rotulo": "Requisição",
      "n": 67,
      "estatistica": {
        "status": "ok",
        "n": 67,
        "valor": {"cliente":8.32,"time":3.41,"indicePct":58.99,"acimaDe50":true},
        "janela": {"inicio":"2026-07-18","fim":"2026-10-09","unidade":"semanas","quantidade":12}
      },
      "serie": [
        {"mes":"2026-08","n":85,"cliente":7.76,"time":3.29,"indicePct":57.58},
        {"mes":"2026-09","n":76,"cliente":8.05,"time":3.37,"indicePct":58.13}
      ]
    }
  ]
}
```
<!-- gerado:fim -->
