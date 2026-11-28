# Contrato da métrica EI_SUST

Propósito: descrever a rota, os filtros, as regras de cálculo, o schema do resultado e um exemplo da métrica EI_SUST. Público: time (back-end, front-end, QA). Revisão: 2026-11-28.

<!-- gerado:inicio -->
Gerado por `pnpm run docs:gerar` a partir do código e do OpenAPI; não edite entre as marcas.

## Rota

`GET /api/v1/metricas/EI_SUST` (contrato completo de erros, cabeçalhos e cache: [http.md](../http.md); OpenAPI: [openapi.json](../../api/openapi.json)).

| Parâmetro | Tipo | Obrigatório | Detalhe |
|---|---|---|---|
| `equipe` | string | não |  |
| `setor` | string | não |  |
| `prioridade` | string | não |  |
| `periodo` | string | não | valores: 4s, 12s, 6m, 12m, custom; padrão: 12s |
| `de` | string | não | formato: date |
| `ate` | string | não | formato: date |
| `dataReferencia` | string | não | formato: date |

## Filtros

- Atuam nesta métrica: equipe, setor, prioridade, periodo.
- Não atuam: nenhuma.

## Regras de cálculo

| Campo | Valor |
|---|---|
| Domínio | acelerato |
| Granularidade | chamado |
| Segmentação permitida | prioridade |
| Ordem | temporal |
| Inclui arquivados | nao-se-aplica |
| Mínimo de amostra | 20 itens por classe |
| Partes sob mínimo | mediana |
| Referência no briefing | T3.4; Q2 |
| Status | ok |

## Cartões que usam a métrica

- Painel `sustentacao`, seção `espera`: Espera invisível · Sustentação (`ei-sust`).

## Schema do resultado

JSON Schema gerado do Zod (`SCHEMAS_RESULTADO.EI_SUST`); a fotografia versionada usada no teste de compatibilidade está em [`../snapshots/resultados/EI_SUST.json`](../snapshots/resultados/EI_SUST.json).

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
    "n": 563,
    "unidade": "chamados",
    "janela": {"inicio":"2026-07-18","fim":"2026-10-09","unidade":"semanas","quantidade":12}
  },
  "criterios": {"serie":[],"janela":[]},
  "nivel": "SUST",
  "fonte": "Acelerato",
  "granularidade": "chamado",
  "unidade": "horas-uteis",
  "janelaPercentis": {"inicio":"2026-07-18","fim":"2026-10-09","unidade":"semanas","quantidade":12},
  "segmentoPor": "prioridade",
  "segmentos": [
    {
      "chave": "p1",
      "rotulo": "P1",
      "n": 4,
      "estatistica": {
        "status": "insuficiente",
        "n": 4,
        "minimo": 20,
        "valor": {
          "cliente": 13.9,
          "time": 2.32,
          "indicePct": 83.3,
          "acimaDe50": true,
          "filaInicial": 0.16,
          "espera": 11.43
        },
        "janela": {"inicio":"2026-07-18","fim":"2026-10-09","unidade":"semanas","quantidade":12}
      },
      "serie": [
        {
          "mes": "2026-07",
          "n": 13,
          "cliente": null,
          "time": null,
          "indicePct": null,
          "filaInicial": null,
          "espera": null,
          "medianasAmostraPequena": {
            "n": 13,
            "valor": {"cliente":12.73,"time":1.45,"indicePct":88.64,"filaInicial":0.12,"espera":11.21}
          }
        },
        {
          "mes": "2026-08",
          "n": 12,
          "cliente": null,
          "time": null,
          "indicePct": null,
          "filaInicial": null,
          "espera": null,
          "medianasAmostraPequena": {
            "n": 12,
            "valor": {"cliente":12.37,"time":1.56,"indicePct":87.38,"filaInicial":0.12,"espera":10.92}
          }
        }
      ]
    },
    {
      "chave": "p2",
      "rotulo": "P2",
      "n": 37,
      "estatistica": {
        "status": "ok",
        "n": 37,
        "valor": {
          "cliente": 14.73,
          "time": 3.41,
          "indicePct": 76.84,
          "acimaDe50": true,
          "filaInicial": 0.31,
          "espera": 10.12
        },
        "janela": {"inicio":"2026-07-18","fim":"2026-10-09","unidade":"semanas","quantidade":12}
      },
      "serie": [
        {
          "mes": "2026-07",
          "n": 60,
          "cliente": 14.51,
          "time": 3.8,
          "indicePct": 73.8,
          "filaInicial": 0.27,
          "espera": 7.32
        },
        {
          "mes": "2026-08",
          "n": 55,
          "cliente": 14.66,
          "time": 3.7,
          "indicePct": 74.75,
          "filaInicial": 0.28,
          "espera": 7.39
        }
      ]
    }
  ],
  "composicao": {
    "chamados": 563,
    "semEtapas": 0,
    "filaInicial": {"chamados":560,"horasUteis":1344.38},
    "time": {"chamados":563,"horasUteis":9178.15},
    "espera": {"chamados":563,"horasUteis":6813.9},
    "semTempoDoTime": 0,
    "finais": {"chamados":0,"horasUteis":0},
    "naoDecididas": {"chamados":0,"horasUteis":0,"etapas":[]}
  }
}
```
<!-- gerado:fim -->

## Três partes (K-705 L2, critério `118:EI_SUST-tres-partes`)

- Cada parte tem a sua mediana por chamado: `filaInicial`, `time` e `espera` (fora do time). Por chamado as três somam o `cliente`; as medianas não somam a mediana do `cliente`, e a tela não pode empilhá-las.
- `composicao.time`, `composicao.espera` e `composicao.semTempoDoTime` (chamados com tempo do time igual a 0) explicam o tempo do time perto de zero (achado N21).
- Campos opcionais em objeto aberto: mudança compatível na v1, sem `/api/v2`. `indicePct` e `acimaDe50` seguem emitidos (obrigatórios, divididos com EI_FL1 a EI_FL3); a tela deixa de exibi-los na SUST (L3).
- Versão de critério `118:EI_SUST-tres-partes`, vigente desde 2026-11-27 (T2.6); afeta EI_SUST e VISAO_GERAL. EI_FL1 a EI_FL3 não emitem os campos novos. Detalhe em [`docs/api/metricas.md`](../../api/metricas.md) e no desenho `docs/architecture/118-k705-ei-sust-tres-partes.md`.
