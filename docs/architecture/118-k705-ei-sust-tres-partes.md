# K-705 · EI-SUST em três partes: fila inicial, tempo do time e espera fora do time

Pedido 118, etapa E5.35. Desenho curto: só documento; o código vem depois, em lotes.
Decisão do dono P-705-1 = 1a (pedido 118, bloco Decisões, 2026-11-26 16:45): o EI-SUST separa em três partes, fila inicial, tempo do time e espera do solicitante, sem índice único de fora da gestão; muda o cartão, com versão de critério datada (T2.6).
Base: diagnóstico `docs/tecnica/118-k705-diagnostico.md` e código lido na worktree `MetricasDSPD-wt/k695` (`packages/metricas/src/acelerato/{ei,totalizadores}.ts`, `packages/metricas/src/core/espera.ts`, `packages/contratos/src/schemas.ts:893-951`, `web/src/features/espera-invisivel/components/CartaoEI.tsx`, `packages/metricas/src/visaoGeral.ts:336-391`).
Só Acelerato. Nada do BusinessMap entra em nenhuma parte, mediana ou série. O EI_FL1/FL2/FL3 não muda (seção 4).

## 1. Etapas do Acelerato em cada parte

Hoje (`totalizadores.ts:135-142`) cada etapa cai numa classe e `time = cliente - espera - filaInicial` (`ei.ts:84`). O desenho não muda a classificação, só deixa de somar fila inicial e espera num "fora da gestão" único: cada classe vira uma parte própria.

| Parte | Etapas | Situação |
|---|---|---|
| **Fila inicial** | Novo, Novo Atendimento, Em triagem, Aguardando Atribuição, Nova GMUD, To-Do (`FILA_INICIAL_EI`) | Lista: suposição P-EI-3 (pedido 105) mais Nova GMUD e To-Do (Q1 = A do pedido 098, decidido). Ser parte própria, e não espera nem tempo do time: **decidido** (P-705-1 = 1a) |
| **Tempo do time** | Em Diagnóstico, Em Atendimento N1/N2/N3 e todo nome fora das outras listas; mais as não decididas (Aguardando Equipe Interna, Aprovação, Mudança, Atualização, RDM, Teste, Execução, Data Acordada) | Não decididas como tempo do time, contadas: **decidido** (pedido 098, Q2 = A). Nomes sem classe ("Backlog", "Retorno", "Em Análise", "Em Andamento", "Em Classificação", "Aguardando Validação de Prioridade" etc.) caem aqui por padrão: **suposição** do código (diagnóstico §2), não muda neste desenho |
| **Espera fora do time** (o dono disse "do solicitante") | Pendente (com ou sem motivo), Aguardando Solicitante, Aguardando Validação, Aguardando Suporte Terceiros, Aguardando Fornecedor, Aguardando Janela de Mudança (com ou sem "(Deploy Produção)") (`pausaOSla` + Aguardando Validação) | Lista: **decidida** (D5a do pedido 099, P-EI-1 B do pedido 105). Ponto aberto: a lista tem fornecedor, terceiros e janela de mudança, que não são o solicitante. Vai como **pergunta P-705-5** |
| Fora das três (contadas) | Concluído, Encerramento, Causa Raiz, Revisão, Encerrado, Arquivar, Projeto Concluído, Não Aprovado / Cancelado | **Decidido** (P-EI-2 A). Não muda |

`cliente` (vida do chamado sem as finais) continua igual. Por chamado, fila inicial + time + espera = cliente. A soma das três **medianas** não é a mediana do cliente. A tela não pode empilhar as três partes como se somassem (seção 3, L3).

O S1 continua tratando a fila inicial como tempo de restauração do time. Isso deixa de ser contradição: o EI-SUST não diz mais que a fila está "fora da gestão", só a mostra separada.

## 2. Contrato (molde aditivo, sem `/api/v2`)

`resultadoEI` e os objetos de dentro dele são abertos (`z.object`, sem `"x-fechado"` em `docs/contratos/snapshots/resultados/EI_SUST.json`). Pela política de mudança (`docs/contratos/politica-de-mudanca.md` §2, linha 1, e "Prefira o molde aditivo"), campo opcional novo em objeto aberto é **compatível**: PR normal e fotografia nova (`docs:fotografar`), sem aceite.

Campos novos, todos opcionais e emitidos só na SUST:

- `segmentos[].estatistica.valor` (objeto `medianas`): `filaInicial?: number` e `espera?: number`. São medianas por chamado, sobre os mesmos chamados de `cliente` e `time` e com a mesma regra de 20.
- `segmentos[].serie[]`: `filaInicial?: number | null` e `espera?: number | null` (nulos abaixo de 20, como `cliente` e `time`). Em `medianasAmostraPequena.valor`: `filaInicial?` e `espera?` (ADR 0039).
- `composicao`: `time?: { chamados, horasUteis }`, `espera?: { chamados, horasUteis }` e `semTempoDoTime?: number` (chamados com tempo do time igual a 0). Explica o 0,01 h do achado N21 sem estatística nova.

Sem mudança de tipo:

- `cliente` e `time` mantêm o valor de hoje: a regra de cada parte não muda (seção 1).
- `indicePct` e `acimaDe50` continuam emitidos na SUST. São obrigatórios em `medianas` e também servem a FL1, FL2 e FL3. Removê-los ou torná-los nulos seria incompatível (§2: remover obrigatório = nunca na v1; alargar para `null` = nunca). O "sem índice único" se cumpre em quem mostra: tela, Visão geral, exportação e Como ler deixam de exibir os dois na SUST (L3). Se o dono quiser o campo fora da resposta, isso vira `/api/v2` (pergunta P-705-7).
- O nome `espera` é neutro de propósito: não fixa "solicitante" no contrato antes da P-705-5.

Biblioteca (T2.5): `core/espera.ts` hoje calcula pares `{cliente, time}` e é usado pelos quatro níveis. Entra uma função irmã para trios por item (`ParVisoesSust`, com `filaInicial` e `espera` além de `cliente` e `time`), usando a mesma `mediana` e a mesma regra de publicação (`estatistica`, `publicavel`, `amostraPequena`). A função de pares do BusinessMap fica intocada. Nenhuma mediana é calculada em `ei.ts`.

## 3. Versão de critério (T2.6)

- `referencia`: `118:EI_SUST-tres-partes`, no registro do Acelerato (`server/src/modulos/referencia/criterios-acelerato.ts`, mesmo molde de `105:EI_SUST`).
- `descricao`: "EI_SUST em três partes: fila inicial, tempo do time e espera fora do time, cada uma com a sua mediana; o índice único de fora da gestão e o aviso acima de 50% deixam de ser exibidos. As listas de etapas não mudam."
- `motivo`: "Decisão do dono P-705-1 = 1a (pedido 118, 26/11, K-705): a fila inicial é do time e não pode somar com a espera do solicitante num fora da gestão único (achado N21)."
- `metricas` (afeta): `['EI_SUST', 'VISAO_GERAL']`. A Visão geral mostra o bloco de espera da SUST (`visaoGeral.ts:382-391`). Os níveis do BusinessMap (EI_FL1 a FL3) ficam fora.
- `vigenteDesde`: data em que o lote L2 entra na homolog (AAAA-MM-DD), escrita pelo `node-backend` no lote. A série mensal ganha a marca nessa data.
- Se a P-705-5 trocar a lista da terceira parte, entra outra versão (`118:EI_SUST-espera-solicitante`) com o seu próprio afeta. A versão deste desenho não muda.

## 4. Lotes

| Lote | Agente | O quê | Depende de |
|---|---|---|---|
| **K-717** | `react-frontend` | Tirar do cartão SUST a frase "x% do tempo do solicitante acontece fora da nossa gestão" e "Acima de 50% a discussão é de fila" (`CartaoEI.tsx:172`, só quando `nivel === 'SUST'`), a meta "acima de 50%" da SUST (`catalogo-metricas.ts:356`, `espera-invisivel/notas.ts` SUST) e os títulos "fora da nossa gestão" que apontam para a SUST (`OperacionalPage.tsx:102`). Números e composição ficam. FL1 a FL3 não mudam | nada (P-705-4 = A do diagnóstico). Pode ir já |
| **L1 biblioteca** | `node-backend` | Função irmã de trios em `core/espera.ts` (estatística, ponto mensal e amostra pequena), com teste da regra: vermelho antes do verde, 19 e 20 itens, medianas independentes que não somam. `ei.ts` passa `filaInicial` e `espera` por chamado | P-705-6 (estatística das partes); não depende da P-705-5 |
| **L2 contrato e critério** | `node-backend` | Campos opcionais da seção 2 em `schemas.ts`, `composicao.time/espera/semTempoDoTime`, fotografia (`docs:fotografar`), OpenAPI (`openapi:verificar`), página `docs/contratos/metricas/EI_SUST.md`, versão `118:EI_SUST-tres-partes`. Mock emite os campos novos. Teste: soma das partes por chamado = cliente; EI_FL1 a FL3 sem os campos novos | L1 |
| **L3 tela** | `react-frontend` + `ux-designer` | Cartão SUST com as três medianas lado a lado, sem barra empilhada, e uma frase no Como ler: "cada número é a mediana da parte; os três não somam o tempo do cliente". Composição com as linhas "Fila inicial (do time, antes do atendimento)", "Tempo do time", "Espera fora do time" e "Chamados sem tempo do time". Visão geral e exportação (`web/src/features/exportar/`) sem `indicePct` para SUST. Marca da versão no gráfico | L2 publicado na homolog (ADR 0034: back antes do front); K-717 |
| L4 QA | `qa-engineer` | Repetir a carta S3 de `docs/qa/118-exploratorio.md` na homolog: P2 e P3 com as três partes, sem a frase, marca de critério visível, abaixo de 20 sem número | L3 |

Em paralelo: K-717 e L1 já. L2 depois de L1. L3 depois de L2 no ambiente. Segurança: só campos numéricos agregados, sem dado de pessoa e sem coluna nova no banco, então não há gatilho de migração nem de GRANT. O `security-engineer` só confere a versão dos pacotes no fechamento, como no K-695.

## 5. Perguntas ao dono

**P-705-5. A terceira parte inclui as esperas de fornecedor, terceiros e janela de mudança?** Hoje elas estão na mesma lista que pausa o SLA do S1, junto com o solicitante.
- **5a (recomendada):** sim. A parte se chama "espera fora do time (solicitante, fornecedor, janela de mudança)", e o Como ler lista as etapas. Ficam as três partes decididas, igual ao S1 e ao S9, e nenhum número muda.
- 5b: não. A terceira parte fica só com o solicitante (Aguardando Solicitante, Aguardando Validação, Pendente com motivo solicitante), e fornecedor, terceiros e janela viram uma quarta parte. Muda a decisão de três partes e exige outra versão de critério.

**P-705-6. Que número cada parte mostra?**
- **6a (recomendada):** a mediana por chamado de cada parte, com a regra de 20, igual ao cartão de hoje. As três não somam, e o Como ler avisa.
- 6b: a fatia de cada parte no total de horas (soma da parte ÷ soma do cliente). Soma 100%, mas é uma razão de somas (média ponderada, sem percentil), perto do que a seção 7.1 proíbe para tempo. Ficaria só como composição, não como estatística.

**P-705-7. O índice de fora da gestão sai também da resposta da API, ou só da tela?**
- **7a (recomendada):** só da tela, da Visão geral e da exportação. A API v1 segue emitindo `indicePct` na SUST, porque o campo é obrigatório e é dividido com FL1 a FL3. Nenhum consumidor fora do monorepo.
- 7b: sai da API também. Isso exige `/api/v2` do EI_SUST com prazo de convivência que você define (política de mudança §2 e §5).

Continuam abertas do diagnóstico e **não bloqueiam** os lotes: P-705-2 (trabalho feito dentro de Novo) e P-705-3 (`tempoSla` é relógio de SLA ou permanência). Com as três partes, o tempo do time ainda pode sair perto de zero, mas o cartão mostra a fila ao lado e conta `semTempoDoTime`, sem dizer que o tempo está fora da gestão. Se a P-705-3 for "relógio de SLA", o cartão vai para "sem dado" por outra versão de critério.

## 6. Afrouxa?

**Não.** Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle é tirado. A regra dos 20, a janela de 12 semanas, a biblioteca única e a separação Acelerato × BusinessMap ficam como estão. Sai da tela uma frase e um selo que a decisão P-705-1 já retirou.

Critério de reversão do desenho: se as consultas da seção 4 do diagnóstico mostrarem que `filaInicial.chamados` é perto de zero na homolog (a fila não explica o N21), o lote L3 para e o K-705 volta ao diagnóstico, pela H2 ou pela H3.
