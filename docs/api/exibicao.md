# Marcação de exibição (contrato HTTP)

> **Status:** leitura (lote B3a) e escrita (lote B3b-2) implementadas (pedidos 117 e 122; ADR 0040). A escrita não exige código nem senha (decisão do dono de 10:26: tudo fica exposto por enquanto). O OpenAPI gerado em [`openapi.json`](openapi.json) vale em caso de divergência. Schema único em `@metricas-dspd/contratos` (`marcacaoExibicaoSchema`).

## GET /api/v1/exibicao

- **Autenticação:** nenhuma (o painel não tem login). Só leitura. A única rota de escrita é o `PUT` abaixo; POST, PATCH e DELETE respondem 404.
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

- **Conteúdo inválido ou de versão desconhecida na linha vigente** (B3a, A1): vale o padrão vazio, mas `revisao` e `atualizadoEm` seguem as colunas da linha, para que a tela grave sobre ela (o `PUT` sobre essa revisão funciona, sem 409 permanente).
- **Sem linha na tabela:** `{ "versao": 2, "revisao": 0, "paineis": {}, "atualizadoEm": null }` (tudo habilitado, lugares do catálogo).
- **Leitura tolerante (A12):** id retirado do catálogo é mapeado; id desconhecido, de outro painel, da Percepção de valor ou repetido, e valor de lugar desconhecido, descartam só a entrada. Conteúdo que não é objeto ou de versão diferente de 1 e 2 vira o padrão. `revisao` e `atualizadoEm` nunca vêm do conteúdo gravado.
- **Erros:** `400` (parâmetro de consulta) e `500` (base indisponível; sem detalhe interno), no formato `{ "error": { "code", "message" } }`.
- **Efeito de `desabilitar` (decisão P2 do 122):** some só da tela; o cartão desabilitado continua na exportação, no Resumo e em Pede atenção. Alerta, meta, aviso e payload das métricas não mudam com a marcação.

## PUT /api/v1/exibicao

Grava a marcação para todos: os dois controles de cada cartão, **lugar** (`painel` ou `complementares`) e **habilitada** (`desabilitar`), numa só gravação. Cada gravação é uma versão nova (a tabela é só de inserção); desfazer é gravar a versão anterior de novo. Pedidos 117 e 122, ADR 0040.

- **Sempre ligada na API:** grava pela conexão que a API já usa (papel `dspd_api`, com INSERT só de `conteudo` e `revisao_base` em `pref_exibicao_versao`); nenhum papel de banco, variável de ambiente ou senha novos.
- **Autenticação:** nenhuma, como o GET (o painel não tem login). Não há cabeçalho de código de edição; se um cliente antigo enviar `x-codigo-edicao`, ele é ignorado. Quem grava não é identificado (R5); fica só `origem` (`tela`) e a data.
- **Corpo** (`content-type: application/json`, até 16 KiB):

```json
{ "revisao": 7, "paineis": { "<painel>": { "lugar": { "<cartaoId>": "painel" }, "desabilitar": ["<cartaoId>"] } } }
```

| Campo | Regra |
|---|---|
| `revisao` | inteiro maior ou igual a 0: a `revisao` da última leitura (0 = nada gravado) |
| `paineis.<painel>.lugar` | `painel` ou `complementares`; só cartão do próprio painel e fora da Percepção de valor |
| `paineis.<painel>.desabilitar` | ids do próprio painel, fora da Percepção de valor, sem repetição |
| qualquer outra chave | recusada (`origem`, `atualizadoEm`, `versao`...): o servidor monta `revisao` e `atualizadoEm` das colunas |

- **200:** a marcação nova (mesmo formato do GET, com a `revisao` nova), ou a vigente se o corpo for igual a ela (nenhuma versão nova, não conta no limite por hora). O conteúdo é gravado em forma canônica (painéis na ordem do catálogo, ids em ordem alfabética, bloco vazio fora). A ordem dos ids no corpo não importa.
- **Erros** (`{ "error": { "code", "message" } }`, nunca o valor recebido):

| Status | `code` | Quando |
|---|---|---|
| 400 | `VALIDATION_ERROR` | corpo fora do contrato, JSON quebrado, id de outro painel, da Percepção, repetido ou fora da lista |
| 409 | `REVISAO_DESATUALIZADA` | `revisao` diferente da vigente, ou outra gravação chegou antes (a tela recarrega e grava de novo) |
| 413 | `PAYLOAD_GRANDE` | corpo acima de 16 KiB |
| 415 | `REQUISICAO_INVALIDA` | `content-type` diferente de JSON |
| 421 | `ORIGEM_NAO_PERMITIDA` | `Host` ou `Origin` (quando presente) fora da lista fechada: loopback, `APONTAMENTO_REDE_LOCAL` e `APONTAMENTO_HOSTS`; nada é gravado e o valor recebido não é devolvido |
| 429 | `LIMITE_EXCEDIDO` | 60 gravações na última hora (limite global) |
| 500 | `INTERNAL_ERROR` | base indisponível; sem detalhe interno |

- **Origem permitida (contra DNS rebinding):** o PUT confere o `Host` e o `Origin` na mesma lista fechada da aba Apontamento (comparação exata, sem porta nem curinga): `localhost`, `127.0.0.1`, `::1`, o endereço de `APONTAMENTO_REDE_LOCAL` e os nomes de `APONTAMENTO_HOSTS`. Em ambiente com nome DNS próprio (homologação), `APONTAMENTO_HOSTS` precisa listar esse nome, senão toda gravação dá 421. `Origin` ausente passa; o GET não confere.
- **Sem CORS:** nenhuma resposta leva `Access-Control-Allow-*`; o front chama pela mesma origem.
- **Sem trava de conteúdo (P-122-S1 = a):** uma gravação que desabilita todo o núcleo de um painel é aceita; a faixa do topo mostra quantas estão desabilitadas e desde quando, e o log guarda o total.
- **Logs** (sem IP, sem conteúdo): `exibicao.gravada` (`versaoId`, `revisaoBase`, `lugaresMudados`, `habilitadasMudadas`, `desabilitadasTotal`, `desabilitadasPorPainel`) e `exibicao.recusada` (`motivo`: `limite`, `corpo`, `revisao` ou `origem`). Quem gravou fica na coluna `origem` (`tela`); a pessoa não é identificada (R5).

## Para o front

- Leitura: falha, prazo de 1,5 s ou marcação inválida valem como o padrão, como no desenho do 117.
- Escrita (F8b): envie `revisao` da leitura mais nova, sem código nem cabeçalho especial. Em 200, desenhe com a marcação devolvida. Em 409, recarregue (GET) e peça a gravação de novo. Em 413, 415 e 429, mostre a mensagem do estado. A gravação leva os dois controles juntos; não há `PATCH` por cartão.
