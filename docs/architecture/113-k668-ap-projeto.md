# Pedido 113, K-668: diagnóstico e conserto do AP-PROJETO (Horas por projeto)

Pedido 113, etapa E18.413 (`software-architect`). Só desenho, sem código. Código lido na worktree do back `/home/rodrigoisensee/MetricasDSPD-wt/qa-115-back` (develop `e2216dd4`, outro repositório) e do front `/home/rodrigoisensee/MetricasDSPD-wt/front-115-k661`; caminhos `server/...` e `packages/...` são relativos à do back, `web/...` à do front. Origem: ordem do dono de 2026-11-26 13:38 (print na homolog: 2.129 projetos, Outros com 79% das horas, cards que não são projeto). Regra já decidida pelo dono em 2026-11-26 13:39 (bloco Decisões do pedido, "K-668 AP-PROJETO"); este documento não a pergunta de novo.

Afrouxa regra: não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda. O padrão "10 maiores + Outros" do 111 (G-1) deixa de valer só no AP-PROJETO, por decisão do dono. Mecanismo novo: nenhum (usa `dim_card_raiz`, `fato_apontamento.iniciativa_card_id`, `ref_tipo_card`, `QUADRO_PROJETOS`, `CRITERIOS_APONTAMENTO` e `TabelaDados`/`Barras`, que já existem). Sem migração de esquema. BusinessMap só (a aba nunca lê o Acelerato); nenhuma visão por pessoa entra ou sai.

## Resposta curta

1. O projeto de cada apontamento é a **raiz da cadeia de pais** do card (ou do pai, quando o apontamento é numa subtarefa), calculada na coleta e gravada em `fato_apontamento.iniciativa_card_id`. A raiz é o primeiro card, subindo, de **granularidade `projeto`** (qualquer card de qualquer tipo num workflow do quadro 35); se não houver, é **o card mais alto alcançado**, seja ele o que for.
2. Por isso dá 2.129 grupos: todo card sem pai (sustentação, demanda não planejada, tarefas administrativas, drops, ciclos) vira "projeto" de si mesmo. O bit 8 (`sem-iniciativa`) marca esses casos, mas o agrupamento não o usa. A linha "Sem projeto" quase nunca aparece (só quando o card nem está em `dim_card`; medido na E1.5 do 064: 0 apontamentos sem iniciativa).
3. Briefing: não fala de Apontamento; só define que o projeto é o card criado no quadro do gerente depois da comissão (seção de hierarquia). Decisões: H-1 (pedido 052, 2026-10-30) "card do quadro 35 é projeto", sem tipo; K-668 (2026-11-26 13:39) acrescenta o tipo para o Apontamento.
4. Conserto: o predicado de "é projeto" passa a ser **tipo Projeto e quadro do Gerente (35)**; quem não tem raiz-projeto fica sem projeto (`NULL`); o AP-PROJETO mostra só projetos, todos, sem barra Outros e sem linha Sem projeto, com total e percentual sobre as horas de projeto. Três lotes (B1 coleta, B2 biblioteca e contrato, F1 front), com mudança de critério registrada (T2.6).

## 1. De onde o AP-PROJETO tira o projeto (a cadeia inteira)

| Passo | Onde | O que faz |
|---|---|---|
| Nível do card | `server/src/modulos/businessmap/referencia.ts:42-46` (`nivelDoWorkflow`) e `normalizador.ts:364-372, 421` | Workflow do quadro 35 (`QUADRO_PROJETOS = '35'`, `referencia.ts:12`) = nível `projeto`; `dim_card.granularidade = 'projeto'` para **todo card item desse quadro**, qualquer tipo (H-1). O tipo do BusinessMap não entra. |
| Tipo guardado | `normalizador.ts:418` e `docs/architecture/fontes/businessmap-conferencia.json` (`mapa_tipos`) | `dim_card.tipo` guarda só a **categoria** do contrato (ADR 0024). "Projeto" não está no mapa e cai no padrão `produto`: o nome do tipo **não chega** a `dim_card`. O nome está em `ref_tipo_card.nome`, pelo `type_id` da staging. |
| Raiz | `server/src/modulos/businessmap/apontamento/hierarquia.ts:14-34` (`calcularRaizes`) | Sobe por `card_pai` até o primeiro card com `iniciativa = true`; sem ele, para no card mais alto (`raiz_eh_iniciativa = false`) ou no último conhecido (`raiz_fora_do_escopo = true`). |
| Predicado de iniciativa | `gravacao.ts:180` | `iniciativa: c.granularidade === 'projeto'`. |
| Gravação no fato | `gravacao.ts:193-200` (`atualizarHierarquia`, roda no fim de cada coleta do apontamento, `coleta.ts:367`) | `iniciativa_card_id = raiz` **sempre**, inclusive quando a raiz não é iniciativa; só o bit 8 registra a diferença. |
| Leitura da rota | `server/src/modulos/apontamento/repositorio.ts:36, 42` | `projeto_id = f.iniciativa_card_id`, rótulo = `dim_card.titulo` da raiz. |
| Linha da biblioteca | `server/src/modulos/apontamento/servico.ts:133` | `projeto.id = projetoId ?? 'sem-projeto'`. `semIniciativa` (linha 136) é calculado, mas o agrupamento usa só o id. |
| Distribuição | `packages/metricas/src/businessmap/apontamento/distribuicao.ts:14-43` | Agrupa por `projeto.id`; `participacao` sobre o total de horas de **todas** as linhas, piso de 20 sobre todos os apontamentos. |
| Tela | `web/src/features/apontamento/components/CartaoDistribuicao.tsx:63-157` | Tira `sem-projeto` das vagas, aplica `maioresEDemais` (até 12 mostra todos; 13 ou mais, 10 maiores + Outros, 111 G-1), linha "não conta como projeto" no fim. Texto em `textos.ts:169-172` ("agrupadas pela iniciativa raiz do card"). |

Não é épico, não é card pai direto, não é o quadro do card do apontamento: é a raiz da hierarquia, com o quadro 35 como único critério de "projeto".

## 2. Por que vira 2.129 grupos e Outros com 79%

- Os quadros dos times têm sustentação e demanda não planejada **sem pai** (briefing, hierarquia no BusinessMap: "sustentação e demanda não planejada convivem nos quadros dos times, sem pai"). Para cada um, `calcularRaizes` devolve o próprio card como raiz (`hierarquia.ts:25`), e `gravacao.ts:194` grava esse id como `iniciativa_card_id`. Cada card sem pai com hora no período vira um grupo: daí os milhares.
- Cards como "Atividades Sustentação" e "GERAL: Tarefas administrativas" podem ser de dois casos, e a base é que diz qual (consulta Q-2 abaixo): (a) cards sem pai num quadro de time, que caem no item anterior; (b) cards de outro tipo morando num workflow do quadro 35, que hoje contam como iniciativa verdadeira pelo H-1. A regra do K-668 fecha os dois.
- Com 2.129 grupos, os 10 maiores levam pouco e o resto vai para a barra Outros (79%). O percentual é sobre todas as horas, então nem o maior projeto real aparece com o peso certo.

## 3. O que o briefing e as decisões dizem

- **Briefing** (`docs/briefing-execucao-metricas.md`, seção dos níveis e da hierarquia, linhas 44-55): o projeto nasce no TAP, aprovado na comissão vira card de projeto **no quadro do gerente**; filhos são feature e pacote (coordenadores) e story e tarefa (times). Não há seção de Apontamento; nada sobre horas por projeto.
- **H-1** (pedido 052, 2026-10-30, "A"): "card do quadro 35 é projeto". Sem tipo. Origem do `nivelDoWorkflow` e da `granularidade`.
- **097, decisão 1a e 3a (K-324, K-341)**: sem projeto não é projeto; a linha fica fixa embaixo e fora da contagem.
- **113, K-668 (2026-11-26 13:39)**: conta como projeto só o card **do tipo Projeto que está no quadro do Gerente**, onde o Apontamento agrupa por projeto; o AP-PROJETO mostra só projetos, **sem barra Outros nem Sem projeto**; total e percentual **sobre as horas de projeto**; o texto do cartão diz que só conta projeto.
- O quadro do Gerente é o 35: H-1 e a P-097-10 do pedido 097 ("O quadro 35 (o seu quadro de gerente, com os projetos pai)"), e `QUADRO_PROJETOS = '35'` no código.

## 4. A regra traduzida para o código

**É projeto** o card de `dim_card` com, ao mesmo tempo:
1. `quadro_id = QUADRO_PROJETOS` ('35'), o quadro atual do card ("está no quadro do Gerente"); e
2. tipo do BusinessMap de nome **Projeto**: `type_id` da última versão na staging (o mesmo `LATERAL` de `sqlEscopoDoWorklog`, `gravacao.ts:23-29`) igual ao `tipo_id` de `ref_tipo_card` vigente com `nome = 'Projeto'`; e
3. `granularidade = 'projeto'` (mantém o que o H-1 e o H-7 já tiram: workflows fora de todo cálculo e tipos que não são item).

O id do tipo é lido de `ref_tipo_card` pelo nome em tempo de coleta, nunca escrito como número no código. O nome fica numa constante única (`NOME_TIPO_PROJETO = 'Projeto'`) ao lado de `QUADRO_PROJETOS`.

**Pré-condição de dado (não é pergunta de regra):** antes do B1 o `node-backend` roda na homolog, só leitura:
- **Q-1**: `SELECT tipo_id, nome FROM bm.ref_tipo_card WHERE vigente_ate IS NULL AND nome ILIKE '%projeto%'`. Esperado: exatamente uma linha com `nome = 'Projeto'`. Se vier zero, ou mais de um tipo que pareça projeto ("Projeto Estratégico", "Projeto TAP"), o lote **para** e volta ao Jarvis com a lista (qual nome é "o tipo Projeto" é dado do dono, não se escolhe por inferência).
- **Q-2**: contagem dos cards do quadro 35 por nome de tipo e granularidade, e dos grupos atuais do AP-PROJETO no período padrão por `raiz_eh_iniciativa` (verdadeiro ou falso) e quadro da raiz. Serve de linha de base para o QA (quantos projetos devem sobrar) e confirma a seção 2.

**Quem não tem raiz-projeto** passa a ter `iniciativa_card_id = NULL` e bit 8 ligado. As horas continuam na aba (KPIs, tipo, subgrupo, qualidade, capacidade, matriz e modo Por setor e equipe somam igual); só deixam de ter projeto.

## 5. Conserto em lotes

Teto: cada lote até 10 arquivos pela conta do `forge-check classe` (testes e `changelog.d/` fora). Nenhum lote muda esquema nem GRANT: `dim_card_raiz` e `fato_apontamento.iniciativa_card_id` já estão no papel `dspd_api_apontamento` (`server/src/plataforma/db/grants.ts:15`); o nome do tipo é lido só na coleta, que já lê a staging.

### B1 (`node-backend`, coleta): predicado de projeto e `NULL` sem raiz-projeto
- `server/src/modulos/businessmap/referencia.ts`: constante `NOME_TIPO_PROJETO`.
- `server/src/modulos/businessmap/apontamento/gravacao.ts`: em `atualizarHierarquia`, a consulta dos cards traz `quadro_id` e o `type_id` da staging (mesmo `LATERAL` da `sqlEscopoDoWorklog`, sem duplicar a regra: extrair o trecho para uma constante) e o `tipo_id` do Projeto de `ref_tipo_card`; `iniciativa = granularidade === 'projeto' && quadro_id === QUADRO_PROJETOS && type_id === tipoProjeto`. No UPDATE do fato, `iniciativa_card_id = CASE WHEN raiz_eh_iniciativa THEN raiz ELSE NULL END`. Sem tipo Projeto na referência (Q-1 vazia): nenhum card é projeto e a coleta registra aviso estruturado, nunca cai no predicado antigo.
- `hierarquia.ts`: sem mudança de algoritmo (o predicado chega pronto em `NoCard.iniciativa`); só o comentário do topo.
- `server/src/modulos/referencia/criterios-apontamento.ts`: nova entrada `113:projeto-tipo-projeto-quadro-gerente` (descrição da regra, motivo "Decisão do dono, pedido 113, 2026-11-26, K-668"), métricas `apontamento-achados` e a nova `apontamento-projeto` (marca no AP-PROJETO). Vigência = implantação na homolog (a entrada recebe a data, como as do 089 e do 097), nunca a da decisão.
- Efeito no dado: a próxima coleta do apontamento refaz `dim_card_raiz` e o fato (UPDATE do que mudou, sem DELETE, como hoje). Nenhum apontamento é apagado; nada de histórico de fato é sobrescrito além da dimensão derivada que já é recalculada a cada coleta.
- Testes: `hierarquia` (card do quadro 35 de outro tipo não é raiz-projeto e a cadeia segue para o pai; Projeto no 35 é; Projeto fora do 35 não é), `apontamento.pg` (fato com `NULL` e bit 8 para raiz não-projeto; idempotência em duas coletas), `criterios-apontamento.test.ts` (nova referência, duas métricas).

### B2 (`node-backend`, biblioteca e contrato): AP-PROJETO só com projetos
- `packages/metricas/src/businessmap/apontamento/distribuicao.ts`: `porProjeto` agrupa só as linhas com `projeto.id !== ID_SEM_PROJETO`; `participacao` sobre a soma das horas **de projeto** e piso de 20 sobre os apontamentos **de projeto**. `porTipo`, `porSubgrupo` e `base` não mudam. Cálculo fica na biblioteca (T2.5).
- `packages/contratos/src/apontamento.ts`: o comentário de `porProjeto` passa a dizer "só projetos (tipo Projeto no quadro do Gerente); sem a linha `sem-projeto`; parte sobre as horas de projeto"; forma igual, versão do contrato sobe (mudança de significado, avisada no changelog para o front). O front tira o total de projeto somando `porProjeto` e o n somando `apontamentos`: sem campo novo.
- `packages/metricas/src/businessmap/apontamento/achados.ts:67-68`: hoje lê `semProjeto` de `porProjeto`; depois do B2 ele não existe ali. Ver ponto aberto A-1.
- `server/src/modulos/apontamento/servico.ts:231` (opções do filtro Projeto): ver ponto aberto A-2. `servico.ts:219` (`projetoIds` do registro incompleto) segue igual: incompleto sem projeto não ganha selo no cartão porque a linha não existe.
- Rótulo "Sem iniciativa" (`servico.ts:133, 216`) fica para a lista de incompletos e para o filtro, se A-2 mantiver a opção.
- Testes: `apontamento.test.ts` da biblioteca (percentual sobre horas de projeto com linhas sem projeto no recorte; piso de 20 contado só em projeto; nenhuma linha `sem-projeto` em `porProjeto`), `apontamento-rota.test.ts` e `apontamento-rota.pg.test.ts` (resposta sem a linha), teste do contrato.

### F1 (`react-frontend`): cartão só com projetos, todos, sem Outros
- `web/src/features/apontamento/components/CartaoDistribuicao.tsx`: no bloco `projeto`, sem `maioresEDemais`, sem `agrupar`, sem botão "ver todos" e sem `linha-sem-projeto`; o gráfico mostra todos os projetos em ordem de horas, com `alturaCompleta(n)` dentro da região rolável que já existe (`max-h-[360px]`, `role="region"`, foco por teclado). A tabela de dados mostra todos os projetos, sem linha sem projeto. Frase de leitura: percentual "do total das horas de projeto". Resumo recolhido: "N projetos, X h de projeto". Marca de critério da família `apontamento-projeto` no cartão (o mesmo `criterios` que o AP-SUBGRUPO já usa).
- `web/src/features/apontamento/textos.ts`: `CARTOES.projeto.comoLer` diz que só conta projeto: "Só entram os cards do tipo Projeto do quadro do Gerente. Horas em outros cards (sustentação, tarefas administrativas, demandas sem projeto) não aparecem aqui; estão nos outros cartões da aba. A parte de cada projeto é sobre as horas de projeto." Saem `MAIORES` (no AP-PROJETO), `MAIORES.semProjeto`, o trecho de "Fora dos quadros coletados" do texto e o caso `temSemProjeto` de `RESUMO_PROJETO`. Texto final é do `ux-designer`.
- `web/src/features/apontamento/dezMaiores.ts`: `separarSemProjeto` fica só se o B2 ainda puder mandar a linha (não manda); senão sai, com seus usos.
- Testes: `dez-maiores.test.tsx` e `sem-projeto-fixo.test.tsx` mudam de expectativa (todos os projetos, nenhuma barra Outros, nenhuma linha sem projeto), `recolher.test.tsx` (resumo novo, CA-32 continua: nenhum nome de projeto nem de pessoa no resumo), `aviso-incompleto.test.tsx`, `apontamento.test.tsx:747`, `fixture.ts:553`.

### Ordem e paralelismo
- B1 e B2 em paralelo (não dependem entre si: B2 só deixa de mandar a linha sem projeto, B1 decide quem tem projeto). Q-1 antes do B1.
- F1 depois do contrato do B2 publicado; o `qa-engineer` prepara os testes de F1 com a fixture nova em paralelo.
- QA na homolog só depois de **uma coleta do apontamento** com o B1 (é ela que refaz a raiz). Oráculo: número de barras do AP-PROJETO = número de cards do tipo Projeto do quadro 35 com hora no período (Q-2); soma das partes = 100%; nenhuma barra Outros nem Sem projeto; total do AP-KPIS inalterado.

## 6. Riscos

| Risco | Efeito | Mitigação |
|---|---|---|
| Nome do tipo diferente de "Projeto" ou mais de um tipo de projeto | Nenhum projeto, ou projeto faltando | Q-1 antes do B1; parada e volta ao Jarvis |
| Card de projeto movido para fora do quadro 35 | Deixa de contar desde a próxima coleta, inclusive para horas antigas | É a regra ("está no quadro do Gerente"); a marca de critério data a mudança. Se o dono quiser "esteve", é nova decisão |
| Projeto cuja raiz está fora dos quadros coletados | Sai do cartão (não dá para conferir tipo e quadro) | Coerente com a regra; o `comoLer` deixa de citar "Fora dos quadros coletados" |
| Divergência com o FL3 | O Apontamento passa a exigir o tipo; E1, E9, EI_FL3 e outras métricas de projeto seguem o H-1 (qualquer card do 35, `metricas/repositorio.ts:120`) | Fora deste cartão; registrado para o Jarvis levar ao dono (relatório, "Melhoria vista") |
| Muitos projetos no período | Gráfico longo | Região rolável que já existe; sem agrupar, por decisão |

## 7. Pontos abertos (não reabrem a regra do K-668)

- **A-1, achado de concentração** (`achados.ts:67-68`, critério `097:concentracao-sem-linha-sem-projeto`): hoje diz "o projeto X concentra N% das horas apontadas" e traz à parte as horas sem projeto. Recomendação: seguir a regra do K-668 ("vale onde o Apontamento agrupa por projeto"), com o percentual sobre as horas de projeto e sem a frase "à parte"; a entrada nova de critério do B1 já inclui `apontamento-achados`. Se o Jarvis entender que o achado não está coberto pela decisão, vira pergunta ao dono com essa recomendação.
- **A-2, filtro Projeto e modo Por projeto** (`servico.ts:231`): a lista de opções passa a ter só projetos verdadeiros (sai a lista de 2.129). Recomendação: a opção "Sem iniciativa" sai da lista, como no cartão; sem filtro, o modo Por projeto continua com todas as horas (`docs/ux/113-k600-modos.md`, passo 1). Mesma condição do A-1: se não estiver coberto, pergunta ao dono.

## Segurança, observabilidade, testabilidade
- Sem dado de pessoa novo; o nome do tipo é lido na coleta (que já lê a staging) e não vai à API. Sem gatilho de segurança: não mexe em autenticação, GRANT, webhook, CI nem dependência.
- A coleta registra em log estruturado quantos cards ficaram como projeto e se o tipo Projeto foi achado na referência (aviso quando não).
- O predicado fica numa função pura testável (`NoCard.iniciativa` chega calculado); a biblioteca mantém o cálculo do percentual.
