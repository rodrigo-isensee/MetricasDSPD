# 0032 - Exceção de nível de workflow (workflow 333 como frente)

Estado: vigente como decisão desde 2026-11-25 (decisão 10 do dono, pedido 098, 2026-11-12; P-098-S1 = 52a, pedido 113, 2026-11-25 14:04). Código no lote B2 e operação no B3, ainda não feitos. Data: 2026-11-25.
Propósito: registrar como uma decisão do dono que contraria o nível vindo da API do BusinessMap (H-1) entra na referência sem ser desfeita pela carga seguinte e sem que o código escolha o motivo da mudança. Público: node-backend, qa-engineer, tech-lead, security-engineer, devops-engineer. Revisão: 2026-12-25.

- Plano: `docs/architecture/features/098-plano.md` §3.3 (desenho), §4 (lotes B2 e B3) e §5 (T-B2.1 a T-B2.6 e T-B3.1).
- Discovery: `docs/architecture/112-k274-todos-os-times.md` §4 e `docs/architecture/113-k274-todos-os-times.md` §2, §3 e §5.
- Review do B0: `docs/reviews/113-k274-b0.md` (A1 a A5) e `docs/security/113-k274-b0.md` (A1). A volta está no plano 098 §9.
- **Complementa:** a regra H-1 do plano 052 (nível pelo `type` do workflow, `nivelDoWorkflow` em `server/src/modulos/businessmap/referencia.ts:43`) e a regra U-1 (processo ou correção é decisão de quem opera, `referencia.ts:154` e `:303-306`). Nenhuma das duas muda para os outros workflows.

## Contexto
- O nível de cada workflow vem do `type` lido da API: `type = 1` é `feature`, `type = 0` é `story`, `type = 2` (linha do tempo) é `nenhum`, o quadro 35 é `projeto` (`referencia.ts:42-47`). O workflow 333 (Pequenas Melhorias, quadro 79) vem com `type = 0`, por isso é `story`. Como não tem linha em `ref_time_workflow`, os cards dele recebem a nota `workflow_sem_time` e ficam fora de todo o fluxo: o nível `story` exige equipe (`server/src/modulos/businessmap/normalizador.ts:343` e `:348`).
- **Decisão 10 do dono (pedido 098, 2026-11-12):** o 333 é de features. Ele entra com nível `feature`, sem linha de time, e nunca no histograma de story.
- **P-098-S1 = 52a (pedido 113, 2026-11-25 14:04):** a mudança é `correcao`. O 333 sempre foi de features, e o nível vale desde o início da vigência dele (2026-11-10, C-BM3 do pedido 098), sem marca T2.6.
- **Evidência do pedido 098:** a consulta C-BM3 do dono mostrou o 333 vigente desde 2026-11-10 como `story`, sem linha de time. A consulta H-3 do discovery 112 §5.1 lista o 333 como workflow de story sem time "esperado até o B3".
- **Hoje, `tipo_api` e `nivel` de `ref_workflow` são `auto`** (`referencia.ts:165`): qualquer mudança deles vira `processo` com marca em todas as `METRICAS_DO_FLUXO` (`referencia.ts:241-252`), sem pedir motivo. A sonda S2 do review do B0 (head `cd704631`) mostrou que, com o 333 em `feature`, a API passando a `type = 1` daria `processo` e 12 métricas marcadas com o nível inalterado: uma marca T2.6 falsa.

## Decisão
1. **Lista de exceções no arquivo revisto pelo dono.** `docs/architecture/fontes/businessmap-conferencia.json` ganha o campo `excecoes_nivel_workflow`, com uma única entrada: quadro `79`, workflow `333`, nível `feature` e a base "decisão 10 do dono, pedido 098, 2026-11-12; P-098-S1 = 52a, pedido 113, 2026-11-25". O schema fica em `server/src/modulos/businessmap/conferencia.ts`: padrão `[]`, par quadro e workflow único, nível do enum de `ref_workflow` e objeto `strict`. A mensagem de erro cita só o caminho do campo.
2. **A exceção só troca `story` (A4 do review).** `linhasWorkflow` (`referencia.ts:82`) recebe a conferência e, para o par listado, troca o nível **só quando `nivelDoWorkflow` devolve `story`**. Com `type = 1`, a API já dá `feature` e a exceção não tem efeito. Com `type = 2`, o nível fica `nenhum` (linha do tempo não é item) e a exceção não o força. No quadro 35, fica `projeto`. O `tipo_api` gravado continua o da API.
3. **Regra única do par sob exceção: falha fechada (A1 e A2 do review, A1 da segurança; decisão do time na volta do B0).**
   - **Par sob exceção** é o par listado em `excecoes_nivel_workflow` **ou** o par cuja linha vigente tem `nivel` diferente de `nivelDoWorkflow(quadro, tipo_api vigente)`. O segundo caso é a entrada retirada do arquivo: só a exceção grava um nível que não sai do `type`, então a divergência na vigente prova que ela passou por ali.
   - Num par sob exceção, `tipo_api` e `nivel` são campos `sem` (classe `semantica`). Em todo outro par, continuam `auto`, como hoje. Não há outra regra: qualquer mudança de `tipo_api` ou de `nivel` de um par sob exceção, venha da exceção, da sua retirada ou da API, pede motivo.
   - Sem motivo informado, a mudança entra em `pendentes`, a carga recusa citando `ref_workflow:79|333` e não grava nada (`referencia.ts:312-316`). O motivo chega pelo `--motivo-chave` que já existe (`server/src/modulos/businessmap/coleta-comando.ts:28`).
   - `ref_workflow` ganha a coluna `motivo` (`processo` ou `correcao`, nula), como a `ref_coluna` ganhou na 0018, e a ESP de `ref_workflow` passa a `comMotivo: true` (`referencia.ts:165`).
4. **Na operação (B3), o motivo é `correcao` (52a).** Comando: `bm:coleta incremental --motivo-chave='ref_workflow:79|333=correcao'`, depois `bm:projetar --reconstruir`. Com `correcao`, `vigenteEm` (`referencia.ts:363`) aplica o nível `feature` desde o início da versão corrigida. Nenhuma métrica é marcada.
5. **Projeção.** O nível `feature` vira `granularidade = 'frente'` (`NIVEL_PARA_GRANULARIDADE`, `normalizador.ts:189`). Os cards do 333 entram na população de frente com `equipe` nula, e `dentro` não exige equipe fora de story (`normalizador.ts:348`). A nota `workflow_sem_time` continua contada, como nos workflows de frente e projeto do quadro 35. O projetor passa a ler `motivo` de `ref_workflow` (`server/src/modulos/businessmap/projetor.ts:89`) para o `vigenteEm` distinguir correção de processo.
6. **O resto não muda.** Fora de par sob exceção, mudança de `tipo_api` ou de nível segue `processo` automático, com marca em `METRICAS_DO_FLUXO` (`referencia.ts:246-252`). Não há versão de critério nova do arquivo de conferência: `sincronizarReferencia` só registra a versão do arquivo na carga inicial (`referencia.ts:319`). A referência da exceção fica no campo `base` e nesta ADR.

## Alternativas
| Alternativa | Por que não |
|---|---|
| Vigência nova em `ref_workflow` com `nivel = 'feature'`, gravada por migração | `nivel` é coluna `auto` da carga (`referencia.ts:165`). Na coleta seguinte, `planejar` compara com o nível calculado do `type` (`story`), fecha a vigência e grava `story` de novo como `processo`, com marca em todas as `METRICAS_DO_FLUXO` (`referencia.ts:238-252`). A correção se desfaz sozinha. |
| `ref_time_workflow` com `situacao = 'fora'` | Tira os cards de todo cálculo (`normalizador.ts:344` e `:348`). A decisão 10 diz que eles entram, como frente. |
| Linha de time para o 333 | Contra a decisão 10, porque o 333 não é time. Os cards entrariam como story, no histograma de story. |
| Só o `--motivo-chave`, sem a exceção | Ele dá o motivo de uma mudança que a carga detecta, mas não muda o nível calculado. Sem a exceção, o nível desejado continua `story` e não há mudança para receber motivo. Ele é usado, mas só para o motivo (Decisão 3). |
| Constante no código (`nivelDoWorkflow` com o 333) | A exceção a uma regra H do dono fica no arquivo de conferência revisto por ele, junto com as exceções de papel de coluna, de compromisso e de entrega e com o mapa de tipos. Uma constante esconderia a decisão do PR de dado. |
| Código grava `correcao` sozinho para a exceção | Contra a U-1: processo ou correção é de quem opera. Foi o achado bloqueante A1 do review do plano 098. A 52a dá a resposta ao operador, e o código continua sem escolher. |
| Só o `nivel` da exceção como `sem`, com `tipo_api` em `auto` (versão anterior desta ADR) | A sonda S2 do review do B0: com o 333 em `feature`, a API mandando `type = 1` dá `processo`, nenhuma pendência e 12 métricas marcadas sem mudança de cálculo. A retirada da entrada com `type = 0` também volta a `story` como `processo`, sem o operador decidir (A1 da segurança). |
| Exceção que força o nível listado com qualquer `type` | Com `type = 2` (linha do tempo) o par viraria item de frente, o que nenhuma decisão do dono pede (A4 do review). |
| Mudar o `type` do workflow no próprio BusinessMap (configuração, WS1) | É configuração de pessoa, fora do código, e não foi o que o dono decidiu (decisão 10). Este documento não confirma se o BusinessMap permite trocar o tipo de um workflow que já tem cards. Se o dono fizer a troca, vale o critério de reversão. |

## Consequências
- **Melhora:** os cards do 333 entram no fluxo como frente desde 2026-11-10, sem marca, e nunca aparecem no histograma de story. Uma decisão de nível do dono passa a ter lugar fixo, revisto em PR, e não se desfaz na carga seguinte. Nenhuma mudança do 333 grava marca T2.6 sem o operador dizer `processo`.
- **Piora:** depois de publicar o B2 num ambiente, toda carga da referência sem `--motivo-chave` recusa a referência inteira até o B3 rodar naquele ambiente. Nenhuma outra mudança de referência é gravada nesse intervalo, mas os cards continuam sendo coletados. A falha fica em `ctl_coleta_falha` com a chave `ref_workflow:79|333` (K-614). Por isso o B3 roda logo depois da migração, no mesmo passo da release (plano 098, R7). A mesma recusa volta em cada evento da tabela abaixo, até o operador passar o motivo (plano 098, R8).
- **Eventos do par sob exceção (efeito registrado; o motivo é sempre do operador, U-1):**

| Evento | Sem `--motivo-chave` | Com `correcao` | Com `processo` | Teste |
|---|---|---|---|---|
| B3: entrada no arquivo, API `type = 0`, vigente `story` | recusa, nada gravado | `feature` desde o início da versão corrigida, sem marca (52a) | `feature` a partir da data da carga, marca em `METRICAS_DO_FLUXO` | T-B2.2 (2) a (5) |
| API passa a `type = 1` com a entrada no arquivo (critério de reversão) | recusa, nada gravado | `tipo_api = 1`, `nivel` continua `feature`, sem marca | mesmo nível, marca em `METRICAS_DO_FLUXO` sem mudança de cálculo | T-B2.4 (b) |
| Entrada retirada do arquivo com API `type = 0` (A1 da segurança) | recusa, nada gravado | `story` desde o início da versão corrigida: o 333 sai do fluxo no período todo | `story` a partir da data da carga, marca em `METRICAS_DO_FLUXO` | T-B2.4 (c) |
| API passa a `type = 2` com a entrada no arquivo | recusa, nada gravado | `nenhum` (a exceção não força, Decisão 2) desde o início da versão corrigida | `nenhum` a partir da data da carga, com marca | T-B2.4 (d) |
| Entrada retirada depois de `tipo_api = 1` gravado | nada muda: o nível da API já é `feature`, a vigente não diverge e não há mudança | — | — | T-B2.4 (e) |

  Qual motivo cabe em cada evento depois do B3 é pergunta ao dono no dia em que ele acontecer (`R-DECISAO`), nunca escolha do código nem do operador sozinho. A recomendação para `type = 1` é `correcao`, porque o nível não muda.
- **Efeito colateral da `comMotivo` em `ref_workflow`:** mudança só de rótulo (`nome`, `habilitado`) passa a gravar `motivo = 'correcao'`, como já acontece em `ref_coluna` (`referencia.ts:246`). O cálculo não muda: `vigenteEm` encadeia o início pela versão anterior, e nenhum desses campos entra na projeção do nível. As linhas antigas ficam com `motivo` nulo, que vale como hoje.
- **Efeito da detecção por divergência:** uma linha vigente de `ref_workflow` com `nivel` diferente do que sai do `type` vira par sob exceção, mesmo fora do arquivo. Hoje só a carga grava `ref_workflow`, e ela grava o nível do `type`, então o único par assim será o 333. Se aparecer outro (edição à mão), a carga recusa com a chave dele: falha fechada, que vai ao dono.
- **A manter:** cada nova entrada em `excecoes_nivel_workflow` exige decisão do dono registrada no campo `base` e passa por review. O motivo de cada uma é dado pelo operador na primeira carga.
- **Não muda:** BusinessMap e Acelerato continuam separados, nenhum GRANT é novo (a coluna fica em tabela que já tem permissão por tabela), nenhum dado de pessoa entra e o histórico só ganha vigência nova (o gatilho `proibir_alteracao_vigencia` continua ativo).
- **Lotes:** o B2 implementa as Decisões 1 a 3 e 5 e prova com T-B2.1 a T-B2.6. O B3 aplica a Decisão 4 e é conferido pelo T-B3.1 (plano 098 §5).
- **Afrouxa?** Não. Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai ou é trocado. O campo novo só aceita exceção escrita e revista no PR, e a regra do par sob exceção só aperta (`auto` vira `sem`).

## Por que o existente não basta
O que já existe para "nível de workflow decidido pelo dono" e o que a execução mostra:

| Existente | Evidência |
|---|---|
| Nível pela API (H-1, `nivelDoWorkflow`) | C-BM3 do pedido 098 (consulta do dono, execução real): o 333 está vigente como `story` desde 2026-11-10 e sem time, logo fora do fluxo. A H-3 do discovery 112 o lista entre os workflows de story sem time. |
| Correção manual por migração em `ref_workflow` | `nivel` está em `auto` na ESP (`referencia.ts:165`). O caminho de `planejar` para coluna `auto` grava `processo` e marca (`referencia.ts:241-252`). Execução: a sonda S1 do review do B0 (`docs/reviews/113-k274-b0.md`, chamada pura a `planejar` no head `cd704631`) deu, para uma vigente `feature` do 333 com API `type = 0`, mudança `processo`, linha nova `story` e 12 métricas marcadas. O QA repete esse caso (T-B2.2, caso 1) **no código anterior ao B2**, antes de aprovar o B2. Depois do B2, o mesmo cenário cai na regra do par sob exceção (T-B2.4, caso c). |
| `--motivo-chave` | Só age sobre chaves em `pendentes` (`referencia.ts:244-245`). Sem a exceção, a carga não gera pendência para o 333, e a opção não tem efeito. |
| `situacao = 'fora'` e linha de time | Contrários à decisão 10 (tabela de Alternativas). |

## Critério de reversão
A carga da referência grava `tipo_api = 1` para `ref_workflow` `79|333`, porque o tipo do workflow foi trocado no BusinessMap. Essa carga primeiro recusa com a chave `ref_workflow:79|333` (Decisão 3) e só grava com o motivo do operador. Com isso, o nível da API já dá `feature`, a exceção fica redundante e a entrada sai do arquivo por PR. Essa retirada não muda nada na carga seguinte (tabela de eventos, última linha). Se for a última entrada, o campo `excecoes_nivel_workflow` também sai. A coluna `motivo` fica, porque guarda histórico. Retirar a entrada **antes** de `tipo_api = 1` gravado não é reversão desta ADR: volta o 333 a `story` e só grava com motivo do operador, depois de pergunta ao dono.

## Leituras
| Data | Medida | Veredito (manter, ajustar, reverter) |
|---|---|---|
| (B3, homologação) | T-B3.1: cards do 333 com `granularidade = 'frente'` e nenhum no histograma de story; `ref_workflow` `79\|333` com `nivel = 'feature'`, `motivo = 'correcao'` e `tipo_api` lido | pendente |
| (B3, produção) | As mesmas medidas, depois da release | pendente |
