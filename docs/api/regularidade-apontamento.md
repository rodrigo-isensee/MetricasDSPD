# API: regularidade do apontamento (`GET /api/apontamento/regularidade`)

Pedido 113, exceção 2, lote B3. Contrato zod em `packages/contratos/src/regularidade.ts` (versão 1; mudar a forma depois que o front começou é mudança de contrato, `docs/contratos/politica-de-mudanca.md`). Decisão de arquitetura: ADR 0020, revisão 10 (R10-1 a R10-9); plano `docs/architecture/113-regularidade-apontamento.md` (branch `docs/113-regularidade-apontamento`); especificação da tela `docs/ux/113-regularidade-apontamento.md` (mesma branch). Parecer de segurança: `docs/security/113-regularidade-apontamento.md` (M-R1 a M-R9, AB-R1 a AB-R12). Só BusinessMap; nunca Acelerato.

Mostra, por pessoa e por mês, se o apontamento está em dia: o dia útil contra a jornada de 8 h 48 min, em quatro classes. **Não é controle de ponto** e não serve a avaliação de desempenho, remuneração, promoção, desligamento nem processo disciplinar (texto da exceção). A rota não ordena por valor, não soma por pessoa, não traz média, meta, faixa, posição nem cor.

## Rota

`GET /api/apontamento/regularidade` (fora do prefixo `/api/v1`), irmã de `GET /api/apontamento` (`docs/api/apontamento.md`): mesmo módulo, mesmo papel de banco (`dspd_api_apontamento`, só `SELECT` por coluna), mesma lista fechada de `Host` e `Origin`, mesmo CORS fechado.

- **Interruptor `REGULARIDADE_APONTAMENTO`** (`0` ou `1`, padrão `0`, lido na partida, valor inválido recusa a partida). Desligado: **404 sem corpo**, sem ler o banco, antes de validar a consulta, sem dizer o motivo. `1` na máquina do dono e na homologação; `0` literal na produção até o dono decidir ligar (aviso às pessoas, base legal, RIPD e retenção, R10-8). Independe do `APONTAMENTO_NOMES`. O front trata o 404 como "item fora do menu".
- **Autenticação:** nenhuma (38c, mesma da aba; reabrir com o login pelo AD).
- **Cabeçalhos de toda resposta (inclusive 400, 404, 421 e 500):** `Cache-Control: no-store`. Nenhum `Access-Control-*`.
- **Sem cópia (R10-4):** cada requisição calcula de novo; nada guardado (sem tabela, view materializada, cache de servidor ou arquivo). O front também não guarda pessoa em `localStorage`, `sessionStorage` nem URL.
- **Log:** só `MÉTODO /caminho`; nunca corpo, rótulo, `pessoaRef`, consulta nem `Host` recebido.
- **Cálculo:** nenhum na rota. A soma por pessoa e dia é do banco; a classificação é `regularidadeMensal` (biblioteca T2.5, `@metricas-dspd/metricas/businessmap`, versão de critério `apontamento-regularidade`, T2.6).

## Consulta

**Nenhuma chave.** O schema é `{}` estrito: qualquer parâmetro (`de`, `ate`, `pessoa`, `subgrupo`, `ordem`, `pagina`, `limite`, `offset`, `cursor`, ou desconhecido, inclusive vazio ou repetido) é **400**, sem eco do valor nem da chave. A janela é do servidor: 12 meses fechados mais o mês em andamento (13 meses, pelo relógio de America/Sao_Paulo).

## Resposta 200

Resposta única com todas as pessoas (decisão 55b), sem paginação por chave. Ordem das pessoas: alfabética do rótulo (sem nomes, pelo número de `p<n>`), nunca por valor. Ordem dos meses: do mais antigo ao mais recente (a tela decide mostrar ao contrário).

```json
{
  "versaoContrato": 1,
  "dominio": "businessmap",
  "janela": { "de": "2025-11", "ate": "2026-11" },
  "frescor": { "selo": "atual", "ultimaColetaOk": "2026-11-25T06:10:00-03:00" },
  "nomesReais": false,
  "criterios": [
    { "id": "calendario-6", "data": "2026-01-01", "descricao": "…" },
    { "id": "regularidade-criterio-2026-11-25-apontamento-regularidade", "data": "2026-11-25", "descricao": "…" }
  ],
  "pessoas": [
    {
      "pessoaRef": "p1",
      "rotulo": "Pessoa 1",
      "meses": [
        {
          "mes": "2026-10", "estado": "fechado", "amostraPequena": false, "diasUteisNaConta": 21,
          "sem": 3, "abaixo": 3, "completo": 12, "acima": 3, "pctCompleto": 57,
          "diasForaDaConta": 1, "diasForaDosUteisComApontamento": 1
        }
      ]
    }
  ]
}
```

| Campo | Tipo | Regra |
|---|---|---|
| `versaoContrato` | `1` | literal |
| `dominio` | `"businessmap"` | literal; nunca Acelerato |
| `janela` | `{ de, ate }` `AAAA-MM` | primeiro e último mês da janela; o último é o mês em andamento |
| `frescor` | `{ selo, ultimaColetaOk }` | `selo`: `atual`, `atrasado`, `falha` ou `sem-coleta` (o da aba); `ultimaColetaOk`: instante da última coleta concluída do worklog, ou `null` |
| `nomesReais` | boolean | `true` só com `APONTAMENTO_NOMES` ligado e cliente da rede interna (R8-2); senão os rótulos são "Pessoa n" |
| `criterios` | lista `{ id, data, descricao }` | versões de critério (T2.6) que marcam esta tela: feriados do calendário (`calendario-<n>`) e a regularidade (`regularidade-…`). A marca de capacidade da aba não vem aqui |
| `pessoas[].pessoaRef` | `p<n>` | chave opaca; nunca `outra-area` nem o id do BusinessMap |
| `pessoas[].rotulo` | texto | "Pessoa n", ou o nome real só nas condições de `nomesReais` |
| `pessoas[].meses` | 13 itens | sempre 13, do mais antigo ao mais recente |
| `meses[].mes` | `AAAA-MM` | |
| `meses[].estado` | `fechado`, `em-andamento`, `sem-dado` | `sem-dado`: mês antes do início da carga do worklog ou sem cobertura; nunca "sem apontamento". `em-andamento`: conta só os dias úteis até a última coleta |
| `meses[].amostraPequena` | boolean | `true` com 1 a 19 dias úteis na conta (11a, ADR 0039): o número sai com o aviso |
| `meses[].diasUteisNaConta` | inteiro | dias úteis que entram nas classes |
| `meses[].sem` / `abaixo` / `completo` / `acima` | inteiros | contagem de dias por classe; somam `diasUteisNaConta` |
| `meses[].pctCompleto` | inteiro 0 a 100, ou `null` | `completo ÷ diasUteisNaConta`, arredondado pelo servidor (57b); `null` sem dia na conta. **A única porcentagem**: as outras classes só têm contagem (A8, minimização) |
| `meses[].diasForaDaConta` | inteiro | **um campo só** (A2): dia útil com ausência apontada somado ao dia útil fora do período ativo (ou antes da carga); não diz qual é qual |
| `meses[].diasForaDosUteisComApontamento` | inteiro | dias de fim de semana ou feriado com apontamento; não entram nas porcentagens (contagem à parte) |

As classes (R10-9, parâmetros da versão de critério, não constantes): `sem` = 0 s; `abaixo` = de 1 s a 31.619 s; `completo` = de 31.620 s a 31.740 s (8 h 48 min com 1 min de tolerância, porque o BusinessMap lança em minutos); `acima` = 31.741 s ou mais ("acima da jornada", nunca "hora extra").

Fora do contrato, por regra (R10-2, AB-R3): horas, segundos, card, projeto, subgrupo, comentário, motivo, qualquer campo com "ausencia" no nome, meta, média, mediana, faixa, posição, percentil entre pessoas, comparação e cor. Qualquer chave a mais quebra o parse estrito: a rota responde 500 `INTERNAL_ERROR` em vez de entregar o dado.

### Quem aparece (R10-5, 50a)

- Pessoa sem `pessoa_ref` (eliminada a pedido, R4-6) e apontamento excluído nunca entram.
- **CLT** (tem linha em `ref_pessoa_setor`): aparece só com vigência aberta, mesmo sem apontar. Vigência fechada: some.
- **Terceiro** (nenhuma linha em `ref_pessoa_setor`): aparece só com apontamento nos últimos 30 dias corridos, contados **até a última coleta concluída do worklog**, não até o relógio, e incluindo o dia dela (apontamento a 29 dias da coleta aparece; a 30 ou a 31, não). Sem coleta concluída, nenhum terceiro aparece.
- A resposta não separa CLT de terceiro.

### Ausência (49a, R10-7)

O dia útil com **qualquer** hora no subgrupo `ausencia` (gravado pelo coletor, lote B1) sai inteiro da conta e entra só em `diasForaDaConta`. As horas continuam na aba Apontamento. O subgrupo, o termo que casou e o motivo nunca saem nesta rota.

## Erros

| Status | Quando | Corpo |
|---|---|---|
| 400 | qualquer chave na consulta | `{ "error": { "code": "VALIDATION_ERROR", "message": "Parâmetros inválidos.", "details": [{ "path", "code" }] } }`, só caminho e código do problema, nunca o valor nem a chave recebida |
| 404 | `REGULARIDADE_APONTAMENTO` desligado (ou rota sem `PG_APONTAMENTO_URL`) | sem corpo |
| 421 | `Host` ou `Origin` fora da lista fechada | sem corpo; vale antes do 404 do interruptor |
| 500 | falha do banco ou resposta fora do contrato | `{ "error": { "code": "INTERNAL_ERROR", "message": "Erro interno." } }`; só a classe do erro e o SQLSTATE vão ao log |

## Desempenho (ADR 0003, A1: p95 de `GET` de painel abaixo de 300 ms)

Medido nos testes (`server/tests/apontamento-regularidade.test.ts`, banco falso, e `apontamento-regularidade.pg.test.ts`, SQL de verdade): 84 pessoas × 13 meses, cerca de 23 mil dias lidos, corpo de cerca de 220 KB. A soma por pessoa e dia é uma consulta só, no índice parcial `ix_fato_apontamento_pessoa`. Se o orçamento não couber, a saída é a resposta mais enxuta, nunca chave de consulta (`pagina`, `limite`, `offset`, `cursor`), cache por pessoa nem ordem por valor (R10-3, R10-4, R10-6).

## Para o front (F1b)

- Publicar o contrato na próxima versão de `@metricas-dspd/contratos` (o front fixa uma versão publicada; sem tarball avulso).
- O item de menu existe só se a rota responde; 404 = item fora do menu e página "Esta página não está disponível".
- Tabela única, ordem alfabética, sem ordenação nem total por pessoa; a porcentagem sai só de `pctCompleto`. Nada de pessoa em `localStorage`, `sessionStorage` ou URL. A tela fica fora do modelo de exportação.
- Se `frescor.selo` não for `atual`, mostrar o selo do cabeçalho; a tela não esconde dado velho.
