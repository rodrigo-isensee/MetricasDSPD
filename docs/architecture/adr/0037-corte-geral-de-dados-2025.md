# 0037 - Corte geral de dados em 01/01/2025 e carga do passado do BusinessMap

Estado: proposta. Data: 2026-11-22.
Propósito: fixar a data a partir da qual as métricas contam dado, onde essa data mora, como cada métrica a aplica e como a base passa a ter os cards de 2025 que faltam. Público: dono, tech-lead, node-backend, react-frontend, ux-designer, qa-engineer, security-engineer, devops-engineer. Revisão: 2027-01-22.

- Pedido: `docs/pedidos/112-prontos-e-recomendados.md`, etapa E1.404, cartão C3 de `docs/architecture/112-corte-2026.md` (inventário da E1.324).
- Decisões do dono (`## Decisões` do pedido, 2026-11-22): B (06:04), a troca para 01/01/2025 (06:15), carga do passado (06:16), 7a (06:10), 8a (06:12), 9A (06:14), 12a (06:31), 13a (06:34), 14a (06:35), 15a (06:36) e 17a (06:42). As decisões 7a, 8a e 9A foram escritas com 01/01/2026; a de 06:15 troca a data delas para 01/01/2025.
- Toca, sem editar: ADR 0011 (biblioteca única), ADR 0016 (SCD2), ADR 0019 (tendência por data de referência), ADR 0020 (proteção de pessoa no coletor), ADR 0022 (coleta incremental), ADR 0025 (worklog), ADR 0027 (calendário por domínio), ADR 0029 (bloqueio por comparação).

## Contexto

- O dono decidiu uma regra geral para todas as métricas e cartões: dado conta a partir de uma data (B, 06:04), e a data é 01/01/2025 (06:15).
- O inventário (`112-corte-2026.md`, seções 1 a 3) mostra:
  - Nenhuma janela padrão alcança 2025 hoje. A janela de 12 semanas que termina em 22/11/2026 começa em 30/08/2026, e o `12m` começa em cerca de 23/11/2025.
  - O corte alcança o T11 (24 meses fixos: 11/2024 e 12/2024), o período personalizado, a data de referência no passado e os itens criados antes de 2025.
  - O que pesa nos números é a base. Ela não tem os cards arquivados ou descartados entre 01/01/2025 e o início da carga inicial, por volta de 01/11/2025 (`MESES_CARGA = 12`, `server/src/modulos/businessmap/coleta.ts:24,135,284-288`). O worklog do Apontamento também começa por volta de 11/2025 (`apontamento/coleta.ts:27,302`).
- O K-569 (branch `feature/112-k569-reconciliacao-corte`, fora da `develop`) criou `INICIO_DOS_DADOS = '2025-01-01'` em `server/src/modulos/referencia/cortes.ts:9`. A reconciliação (`businessmap/varredura.ts:190-191`) converte essa data com `filtroDeData`, que dá meia-noite UTC (21:00 de 31/12/2024 em Brasília). A regra inviolável manda todo cálculo passar pela biblioteca (T2.5). Uma constante no servidor e outra na biblioteca seriam duas datas.

## Decisão

### 1. A constante única

1. **Uma data só: `INICIO_DOS_DADOS = '2025-01-01'`**, em `packages/metricas/src/core/criterios.ts`, no molde de `DATA_BLOQUEIO_COM_DADO_REAL` (linha 148). É exportada por `@metricas-dspd/metricas/core`.
   - É dia civil de Brasília (`America/Sao_Paulo`). O instante de início é 01/01/2025 00:00 em Brasília, ou seja, `2025-01-01T03:00:00Z`.
   - A mesma constante vale para o BusinessMap e para o Acelerato. Cada fonte aplica o corte nos próprios itens, em separado, e nenhum cálculo junta as duas.
2. **O instante vem de uma função da biblioteca**, derivada da constante (por exemplo, `instanteDoInicioDosDados()`), e não de um segundo literal. O nome fica a critério do `node-backend`. Oráculo, em três partes:
   - um teste da biblioteca afirma `2025-01-01T03:00:00.000Z`;
   - `rg -n '(const|let|var)\s+INICIO_DOS_DADOS\b' server/src packages/*/src web/src` devolve uma linha só, em `packages/metricas/src/core/criterios.ts`;
   - `rg -n --glob '!**/*.test.ts' --glob '!**/*.test.tsx' --glob '!packages/metricas/src/core/calendario.ts' '2025-01-01' server/src packages/*/src web/src` devolve só `criterios.ts`. A lista `FERIADOS_NACIONAIS` de `core/calendario.ts` fica fora do oráculo pelo nome do arquivo e não muda. Ali `2025-01-01` é o feriado da Confraternização, não o corte. Sem esse feriado, o tempo útil dos itens de 2025 sairia errado. Um comentário em outro arquivo cita a constante pelo nome, sem a data.
3. **O K-569 passa a usar a constante da biblioteca.**
   - `server/src/modulos/referencia/cortes.ts` perde `INICIO_DOS_DADOS`, e `referencia/index.ts` deixa de exportá-la.
   - `varredura.ts` importa a constante e o instante de `@metricas-dspd/metricas/core`. O corte da reconciliação é aplicado **no processo**, com o instante de 03:00 UTC que vem da função derivada, nos dois lados da contagem: o recorte da leitura da API (`dentroDoRecorte`) e a contagem na base.
   - **A varredura continua lendo a API sem filtro de data.** Ela não manda `archived_from` nem `discarded_from`: `lerQuadro` lê todos os cards dos três estados e corta no processo (`varredura.ts:116-117,127,147-148`). A presença depende da lista inteira, porque o conjunto `todos` decide quem foi excluído (`:220-222`). Se a API filtrasse em 03:00 UTC, os cards arquivados entre 00:00 e 03:00 UTC de 01/01/2025 que a carga (meia-noite UTC, seção 4) trouxe para a base deixariam de voltar da API e seriam marcados como excluídos: uma exclusão falsa.
   - O `recorte_desde` gravado em `ctl_coleta.parametros` continua sendo a data `2025-01-01`.
   - Quem entra primeiro na `develop` cria a constante em `packages/metricas`. A recomendação é que seja o próprio K-569, que já está em andamento e é pequeno. Quem entra depois só importa. A constante não fica no servidor nem por um merge.
   - Oráculo: o teste do K-569 (`varredura-businessmap.test.ts:389-390`) importa da biblioteca. Os casos de borda (hoje `2024-12-31T23:59:59Z` e `2025-01-01T00:00:00Z`, `:351-360`) passam a `2025-01-01T02:59:59Z`, fora da contagem dos dois lados, e `2025-01-01T03:00:00Z`, dentro. Um caso afirma que a leitura da API não leva parâmetro de data, e outro que um card arquivado às 01:00 UTC de 01/01/2025, presente na base e devolvido pela API, não é marcado como excluído.
   - A mudança altera o patch do K-569, que volta ao review e ao QA (R-REVIEW).
4. **O corte é filtro de leitura na biblioteca.** Não vai a SQL do servidor, a coluna, a filtro do front nem à coleta.
   - Staging, fatos e `dim_card_versao` não mudam e nada é apagado. As regras de nunca sobrescrever histórico e de manter arquivados e excluídos na base continuam valendo.
   - A coleta pode trazer dado de antes do corte, como as 3 horas da meia-noite UTC ou os cards ativos criados em 2024. Quem descarta é a biblioteca.
   - A exceção é o comando de coleta, que precisa de uma data para o filtro da API. Ele lê a constante da biblioteca (seção 4, item 6).

### 2. Como cada métrica aplica o corte (respostas P1 a P6)

5. **P1 (8a): vale a data do evento que a métrica conta.**
   - Entrega para tempo e vazão.
   - Criação para chegada.
   - Abertura para chamados do Acelerato. As métricas do Acelerato contadas pelo encerramento ou pela saída de uma etapa têm duas leituras possíveis da 8a e vão ao dono (pergunta P7, risco r5). A parte delas na C4 espera a resposta.
   - Estado de hoje para retratos. Os retratos são exceção nominal da propriedade 7 (`regras-metricas.md`, seção 3).
   - Item criado antes de 2025 entra quando o evento contado é de 2025 ou depois, com o tempo inteiro, contado em dias úteis pelo calendário do domínio (ADR 0027).
   - O Apontamento e a PV1 seguem a mesma regra (12a). No Apontamento, o evento é a data do registro de worklog. Na PV1, é a data da resposta.
6. **P2 (9A, com 01/01/2025): janela, contagem e período.**
   - Quando a janela de 12 semanas não cabe inteira a partir de 01/01/2025, a estatística não sai: percentil, taxa, mediana, Monte Carlo e comparação semestral do O3. Isso acontece com data de referência anterior a 25/03/2025. O estado é "insuficiente", com o motivo do corte. Nada é truncado.
   - Contagens e séries aparecem com a marca "dados desde 01/01/2025" quando o período cruza o corte. O molde é `historicoDesde`, `janelaIncompleta` e `contagemParcial` (`core/series.ts:116-126`).
   - Os períodos `12m` e personalizado e a data de referência começam no máximo em 01/01/2025. A validação passa a usar o maior entre o início do dado e o corte (`metricas/servico.ts:173,191,278,312-316`).
   - A 9A dizia "E1 sem comparação anual até 25/03/2027". Com a data nova, isso vira: sem comparação anual para data de referência anterior a 25/03/2026.
7. **Estatística enquanto a base não tem 2025 inteiro.** É a 9A aplicada à base, pela regra da 14a (cada dado vale a partir do próprio início, com o motivo): a janela não está coberta pelo dado.
   - Vale para **qualquer estatística cuja janela cruze o menor `inicio_carga` com sucesso** da fonte dela. A estatística sai "insuficiente", com o motivo "carga do passado pendente". Não é exceção do E1.
   - Hoje só a comparação anual do E1 cruza: a janela anterior (30/08 a 22/11/2025) começa antes do `inicio_carga` (cerca de 01/11/2025). Nenhuma outra janela padrão cruza (inventário, seção 2.2), mas período personalizado e data de referência no passado podem cruzar.
   - Depois da carga da seção 4, a estatística sai sozinha. A condição não cria limiar nem regra nova.
8. **P3 (13a): o T11 segue a regra geral.** 11/2024 e 12/2024 aparecem como "sem dado". O T11 fica com `historicoCurto` até 31/12/2026, e a janela fica cheia a partir de 01/01/2027.
9. **P4 (14a): cada dado mantém a própria data de início, com o motivo que já aparece.** A carga do passado não tenta reconstruí-los.

   | Dado                                                          | Começa em                                              | Métricas                                         |
   | ------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------ |
   | bloqueios (`DATA_BLOQUEIO_COM_DADO_REAL`)                     | 01/11/2026                                             | O1 (parte de bloqueio), O5, O19, BLOQUEADOS, T10 |
   | responsáveis por coleta (`O26_INICIO_HISTORICO_RESPONSAVEIS`) | 09/11/2026                                             | O26                                              |
   | campo 51 (`O12_INICIO_RESPONSABILIDADE`)                      | 16/11/2026                                             | O12 (parte de responsabilidade)                  |
   | toque                                                         | cerca de 12 semanas antes da primeira carga            | O22                                              |
   | versões do card                                               | primeira coleta de cada card; para os de 2025, a carga | E6 e o que lê versão                             |

   A data que vale é a maior entre o corte e o início próprio. A biblioteca ignora o dado anterior ao início próprio, mesmo que a carga o traga. É o caso do campo 51 lido hoje num card de 2025.

10. **P5 (12a): o worklog entra na carga do passado** (seção 4, item 5).
11. **P6 (15a): versão de critério e calibração só nas métricas cujo valor muda.**
    - Uma versão T2.6, datada do dia da implantação, e não de 01/01/2025. Versão anterior ao `MARCO_ZERO_CRITERIO` não marca (`criterios.ts:567,594`).
    - `afeta: ['E1', 'T11', 'TENDENCIA_FLUXO']`, mais o Apontamento. O Apontamento recebe a marcação pela lista `criterios` do próprio contrato (`contratos/src/apontamento.ts:438`), porque não é `MetricaId`. O mecanismo é do `node-backend` (C5).
    - Essas métricas entram nos 60 dias de calibração (`calibracao.ts:48-51`). As outras não entram: ganham só a marca "dados desde 01/01/2025" quando o período cruza o corte.
    - A C8 confere, por métrica fora do `afeta`, que o valor padrão é o mesmo antes e depois da carga. Se alguma mudar, ela entra no `afeta`, numa versão nova, no mesmo commit.
12. **Reconciliação (7a, com 01/01/2025): conta arquivados e descartados a partir do corte.**
    - Antes da carga do passado numa base, a divergência de 2025 nessa base é carga pendente, não falha.
    - A carga da seção 4 vem antes de tratar a divergência da reconciliação como alarme, na homologação e na base real.
    - Como o K-569 marca isso no resultado é com o `tech-lead`, no review dele.

### 3. Mudança de critério (T2.6)

13. O corte e a carga mudam valor publicado. A versão do item 11 registra a data no painel. A marca nos gráficos usa o mecanismo existente de versões (`VERSOES_DA_BIBLIOTECA`, `marcacoesNoPeriodo`). Mudar `INICIO_DOS_DADOS` depois exige uma versão nova no mesmo commit, como já vale para `LIMITE_PARADO_DIAS_UTEIS`.

### 4. Carga do passado do BusinessMap (decisões de 06:16, 12a e 17a)

1. **O que falta.** Os cards `archived` e `discarded` arquivados ou descartados entre 01/01/2025 e o início da carga inicial, com as transições deles, e o worklog do mesmo período. Os cards `active` já estão completos, com a história inteira.
2. **Mecanismo existente, sem código novo:** `bm:coleta carga-inicial --inicio=2025-01-01` (`coleta-comando.ts:27,38-42,116`).
   - O comando usa a data como `archived_from` e `discarded_from`, na meia-noite UTC. As 3 horas a mais são descartadas pela biblioteca.
   - Só GET em `GET /cards`, com a lista fechada de parâmetros do cliente (`plataforma/http.ts:40-58`).
   - Ritmo de até 25 chamadas por minuto.
   - A carga é retomável pela marca da página (`coleta.ts:278-282`).
   - Não há opção `--fim`. Ela só entra se a C0 projetar mais de 2 horas de execução.
3. **Rodar sem `--projetar`.** Com `--projetar`, a carga gravaria os responsáveis de hoje em cards de 2025, o que contraria a 4a e a 14a. A projeção dos cards novos acontece no incremental agendado seguinte, que roda com `--projetar` e só insere versões.
4. **Nunca sobrescrever histórico.**
   - A carga só insere: `gravarStgCard` devolve `inserido` ou `jaExistente` (`coleta.ts:231-236`), e a transição tem chave determinística (`uq_stg_revision`, ADR 0020).
   - A allow-list na fronteira é a mesma do coletor de hoje (ADR 0020). Não há coluna, tipo de dado nem dependência novos.
5. **Worklog (12a):** `bm:apontamento carga-inicial --inicio=2025-01-01`, depois da projeção dos cards, porque ele lê a lista de cards de `dim_card`. Entram dez meses a mais de dado pseudonimizado de pessoa (ADR 0020, revisão 4). Por isso o `security-engineer` lê o roteiro (C1) antes da execução.
6. **Recarga futura.** O padrão de `inicioDaCarga`, hoje "hoje − 12 meses", passa a ser o menor entre hoje − 12 meses e `INICIO_DOS_DADOS`, lido da biblioteca, para cards e para apontamento (C5). Só importa se a base for recriada.
7. **Onde e em que ordem (17a).** O dono ou o `devops-engineer` roda a carga na máquina da coleta, com o `.env` de lá, sem o incremental agendado rodando (a trava da fonte, `coleta.ts:171-178`, impede duas execuções). Nenhum agente de desenvolvimento roda a carga nem lê o `.env`.
   1. C0, a consulta só de leitura com o papel de leitura do ambiente (decisão de 07:05).
   2. C1, o roteiro, com a leitura do `security-engineer`.
   3. **Homologação:** cópia de segurança, carga de cards, incremental com `--projetar`, carga do worklog e contagens.
   4. **Base real**, só com a homologação conferida: cópia de segurança e a mesma sequência.
8. **Prova de sucesso em cada base (só números, sem id).**
   - `ctl_coleta` tem a carga com `status = 'sucesso'` e `inicio_carga = '2025-01-01'`, de cards e de apontamento.
   - As contagens de staging e fatos de antes da carga continuam presentes, sem nenhuma linha a menos.
   - Os cards arquivados por mês de 2025 deixam de ser 0 de janeiro a outubro.
   - Os cards de 2025 com `responsaveis` não nulo são 0.
   - As transições de 2025 em coluna sem referência ficam abaixo de 5%.
   - `lerHistoricoDesdeBM` devolve 2025-01-01.

## Alternativas

- **Corte em 01/01/2026 (decisão B original).** Trocado pelo dono às 06:15. Com 2026, o E1 ficaria sem comparação anual até 25/03/2027.
- **Constante no servidor (`referencia/cortes.ts`, como no K-569) e outra na biblioteca.** Recusada: são duas datas, e a regra T2.5 manda o cálculo passar pela biblioteca. O servidor já importa `@metricas-dspd/metricas/core` (ex.: `plataforma/db/seed.ts:3` e `apontamento/servico.ts:5`).
- **Corte em meia-noite UTC.** Recusada: erra 3 horas no dia civil de Brasília, e o card arquivado às 22:00 de 31/12/2024 entraria.
- **Corte aplicado na coleta ou em SQL (não ler ou apagar o anterior).** Recusada: perde histórico e contraria "nunca sobrescrever". O corte é leitura e pode mudar sem recarga.
- **Versão de critério para todas as métricas (P6 a).** Recusada pelo dono (15a): calibraria o painel inteiro por 60 dias sem mudança no dado.
- **T11 fora da regra (P3 b).** Recusada (13a): publicaria 11 e 12/2024 subcontados.
- **Reconstruir bloqueios, responsáveis e versões pelo histórico de revisões da API (P4 b).** Recusada (14a): dado novo da API com pessoa no histórico.
- **Carga do passado com opção `--fim` nova.** Adiada: exige código, teste e review. A releitura de 11/2025 em diante é inofensiva, porque só acrescenta. Entra só com projeção da C0 acima de 2 horas.
- **Carga direto na base real.** Recusada pelo dono (17a): primeiro na homologação.

## Consequências

- **Melhora:**
  - Uma data, num lugar só, nos dois domínios e na reconciliação.
  - O E1 volta a ter comparação anual, completa depois da carga.
  - O T11 e a tendência do fluxo passam a ter 2025 inteiro.
  - O Apontamento deixa de mostrar o zero falso em período de 2025.
- **Piora:**
  - O T11 fica com histórico curto até 31/12/2026.
  - As métricas do `afeta` passam 60 dias em calibração.
  - A carga é trabalho manual em duas bases, com cópia de segurança antes de cada uma.
  - A base recebe dez meses a mais de worklog pseudonimizado.
- **A manter:** as regras invioláveis do `CLAUDE.md`, a ADR 0020 inteira, o mínimo de 20 itens, a janela de 12 semanas com P50/P85/P95 e a separação BM × AC.
- **Riscos:**
  - (r1) Corte em UTC em algum caminho. O teste de fronteira em 03:00 UTC, por métrica e por fonte (C4), cobre.
  - (r2) E1 e T11 publicados antes da carga comparam com um ano subcontado. O item 7 trata o E1. No T11, a C6 revê o texto de `origem.ts:54` depois da carga.
  - (r3) Calendário real sem 2024 erra o tempo útil de item iniciado em 2024. A C0 confere.
  - (r4) Coluna ou quadro de 2025 que não existe mais. Card de quadro fora da lista fica fora do recorte (6a), e o Como ler explica isso.
  - (r5) Métrica do Acelerato cujo evento não é a abertura. No código de hoje o Acelerato não tem retrato, mas várias métricas contam pelo encerramento ou pela saída de uma etapa (lista na P7, `112-corte-2026.md`, seção 9). Para elas, a 8a admite duas leituras: "abertura para chamados" ou "entrega para tempo e vazão". A ADR não escolhe. A pergunta P7 vai ao dono antes da implementação. Não se resolve por inferência.
    - Impacto: só chamado aberto antes de 01/01/2025 e encerrado depois, e só em período que cruza o corte.
    - Bloqueia a C4 só na parte dessas métricas: a constante, a função, o BusinessMap e as métricas do Acelerato contadas pela abertura (S3, S5, S8) seguem. Se a C0 mostrar o menor `aberto_em` do Acelerato a partir de `2025-01-01T03:00:00Z`, as duas leituras dão o mesmo número; a pergunta continua com o dono, mas deixa de bloquear.
- **Segurança (R-SEGURANCA):**
  - Gatilho: carga de faixa maior de dado de pessoa pseudonimizado (worklog) pelo caminho existente.
  - Parecer curto do `security-engineer` na C1, em `docs/security/`, antes da execução.
  - Sem modelo de ameaças novo: nenhuma coluna, dependência ou tipo de dado novo.
- **Afrouxa regra:** não. Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai. O corte acrescenta uma condição de não publicar e uma marca.
- **Divisão (cartões do inventário, seção 8):**
  - C0 → C1 → C2 (carga, nesta ordem: homologação, depois base real).
  - Código: C4 (`packages/metricas`), depois C5 e C6 juntos, depois a implementação da C7, depois C8.
  - O K-569 cria ou importa a constante conforme o item 3.

## Por que o existente não basta

Esta decisão não cria hook, regra de processo, ferramenta nem agente. Ela traz:

- uma constante (`INICIO_DOS_DADOS`) e uma função derivada, no molde de `DATA_BLOQUEIO_COM_DADO_REAL`;
- a marca "dados desde 01/01/2025" nos resultados de período (C6), um campo de contrato.

O que já existe e por que não basta:

- **`historicoDesde`, `janelaIncompleta` e `contagemParcial`** (`core/series.ts:116-126`, `schemas.ts:1573-1575`) marcam o início do histórico só nas séries de tendência, a partir do `inicio_carga`. Não cobrem resultado de período nem um corte de regra independente da carga. A C6 estende o molde, sem criar um paralelo.
- **`INICIO_DOS_DADOS` do K-569** existe, mas no servidor. A biblioteca não pode importar do servidor, então a constante sobe para a biblioteca.
- **A carga** usa o comando existente (`bm:coleta carga-inicial --inicio`, `bm:apontamento carga-inicial --inicio`), sem mecanismo novo.

Evidência de execução: **não produzida nesta sessão** (sem shell). As citações de código são as do inventário, na base `f443f5f3`. A C0, a consulta só de leitura, é a evidência exigida antes da C2. A contagem da C2 na homologação é a evidência antes da base real.

## Critério de reversão

A regra volta ao dono, para a métrica afetada, quando acontecer qualquer um destes fatos:

- a carga do passado, na homologação ou na base real, mostra mais de 5% das transições de 2025 em coluna sem referência;
- uma métrica fica mais de 6 meses sem publicar só por causa do corte, conferido pelo estado "insuficiente" ou "histórico curto" com o motivo do corte.

## Leituras

| Data                        | Medida                                                                                                                                                                      | Veredito (manter, ajustar, reverter) |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------ |
| depois da C2 na homologação | contagens do item 8 da seção 4: `inicio_carga`, linhas antes × depois, arquivados por mês de 2025, `responsaveis` não nulo em 2025, percentual de transições sem referência | pendente                             |
| depois da C2 na base real   | as mesmas contagens                                                                                                                                                         | pendente                             |
| implantação + 60 dias       | fim da calibração de E1, T11, TENDENCIA_FLUXO e Apontamento; valor padrão das métricas fora do `afeta` igual antes e depois da carga (C8)                                   | pendente                             |
| 2027-01-02                  | T11 sem `historicoCurto` (janela de 24 meses cheia)                                                                                                                         | pendente                             |
| 2027-05-22                  | alguma métrica há mais de 6 meses "insuficiente" ou "histórico curto" só pelo corte                                                                                         | pendente                             |
