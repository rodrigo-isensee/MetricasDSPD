---
contrato: 0
---
# 098 E1.29: de-para de categorias (V2) e de status e etapas (V3) do Acelerato com os valores reais

Desenho do `software-architect` para o pedido 098, em 2026-11-19. Público: Jarvis, dono, `node-backend`, `security-engineer`, `tech-lead` e `qa-engineer`.

- **Dado de entrada:** as saídas só de domínio da fila689 (categorias: chave, nome, equipe e contagem; status: nome, contagem e quantidade de equipes) e da fila688 (prioridades), do recorte vigente (tipo 23, organizações 3 e 13). Nenhum nome de pessoa, cliente ou texto de chamado aparece nelas.
- **Base de comparação:** `docs/architecture/fontes/acelerato-dominio.json` e `acelerato-listas.md` §7, §8, §10 e §12 da branch `fix/098-a2-rotulos-origem` (worktree `~/MetricasDSPD-wt/098-rotulos`); a regra de natureza (`naturezaDaCategoria`, `normalizador.ts:36-41`), as classes de etapa (`packages/metricas/src/acelerato/totalizadores.ts`) e `ETAPAS_DA_BIBLIOTECA` (`normalizador.ts:73`); o desenho `098-d3-vocabulario.md` (P-098-V2, P-098-V3 e a regra de 31/10).
- **Como a coleta confere:** a categoria entra pelo **nome exato** (`referencia.ts:31-36` põe código e rótulo no mesmo conjunto, e a allow-list compara o nome, `allow-list.ts:130`). Status e etapa usam a mesma lista `etapa` (`allow-list.ts:128` e `:151`).
- **Conferência das contagens:** as categorias que faltam somam **717** chamados; a coleta 10 contou `fora_dominio_categoria` = **716**. Os status que faltam somam **201**; a coleta contou `fora_dominio_status` = **195**. Os totais das saídas (status: 6371) passam os 6343 da coleta 10, porque a consulta é posterior. A diferença pequena é compatível com chamados novos e com o aviso abaixo.
- **Aviso de grafia (vale para o status):** a saída da fila689 não agrupa por byte. Ela traz só "BackLog", "Aguardando aprovação" e "Em validação", mas o arquivo já tem "Backlog", "Aguardando Aprovação" e "Em Validação", e o `etapa_fluxo` do mesmo arquivo prova que as duas grafias existem na origem (`acelerato-dominio.json:330-336`, `:369-370`, `:409-410`). A intercalação juntou as grafias numa linha (o item 1 do `098-d3-vocabulario.md` §2.2). Por isso, nomes que só diferem em caixa ou acento de um nome do arquivo podem estar escondidos nesta saída. As categorias agrupam também pela chave e fecham com a coleta (717 contra 716), então o risco ali é menor.
- **Afrouxa?** Não. Nenhuma regra de `docs/regras/`, item de `tests/config.json` ou controle sai. O de-para só acrescenta valores de domínio ao arquivo, pela regra já decidida, e leva ao dono o que é regra nova.
- **Só GET:** nada aqui escreve no Acelerato. O arquivo muda por commit revisado e entra pelo `ac:ref-sync`, como versão de critério (sem marca). A classe nova de etapa é mudança de critério com marca (T2.6).

## 1. O que já está coberto e entra sem pergunta

### 1.1 Categorias: 29 nomes novos (715 chamados) pela regra do dono de 31/10

Regra (decisão do dono de 2026-10-31 19:01, `acelerato-listas.md:146`): entram todas as categorias devolvidas, inclusive inativas e variantes de grafia, menos teste, pessoa ou cliente. Nenhum dos 29 nomes é de pessoa ou de cliente: são sistema (PROTHEUS, SENIOR, FLUIG, BI), processo (GMUD, RDM, ATU, ADM, DEV) ou produto já aceito como nome de equipe ("MINHA UNIFIQUE", equipe 229). O único fora é TESTADEV444 (§4).

Linhas para o fim da lista `categoria` do arquivo, na ordem da contagem (o `security-engineer` confere os nomes no review, CP-pessoa):

```json
{ "codigo": "2118", "rotulo": "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-PROTHEUS" },
{ "codigo": "2108", "rotulo": "SSSC-GMUD-PADRAO-PROTHEUS" },
{ "codigo": "3394", "rotulo": "SSSC-DEV-INCIDENTE-PROTHEUS" },
{ "codigo": "2119", "rotulo": "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-SENIOR" },
{ "codigo": "2109", "rotulo": "SSSC-GMUD-PADRAO-SENIOR" },
{ "codigo": "2217", "rotulo": "SSSC-ATU-ACUMULADOS-PROTHEUS" },
{ "codigo": "3396", "rotulo": "SSSC-DEV-MELHORIA-SENIOR" },
{ "codigo": "1161", "rotulo": "SSSC-R - Carga de Dados" },
{ "codigo": "2231", "rotulo": "SSSC-ADM-TERCEIROS-PROTHEUS" },
{ "codigo": "2120", "rotulo": "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-FLUIG" },
{ "codigo": "343", "rotulo": "SSSC-R - Análise de Processos" },
{ "codigo": "1584", "rotulo": "SEPR-R P 3) Projeto médio (até 300h)" },
{ "codigo": "2221", "rotulo": "SSSC-ATU-RELEASE-PROTHEUS" },
{ "codigo": "2122", "rotulo": "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-OUTROS" },
{ "codigo": "2219", "rotulo": "SSSC-ATU-ACUMULADOS-FLUIG" },
{ "codigo": "2218", "rotulo": "SSSC-ATU-ACUMULADOS-SENIOR" },
{ "codigo": "2227", "rotulo": "SSSC-ADM-EQUIPE INTERNA-PROTHEUS" },
{ "codigo": "3365", "rotulo": "SSSC-M-PROTHEUS - AGENDAMENTOS E INTEGRACOES" },
{ "codigo": "2112", "rotulo": "SSSC-GMUD-PADRAO-OUTROS" },
{ "codigo": "2373", "rotulo": "SSVO-R-APLICATIVO MINHA UNIFIQUE-Análise de Impacto" },
{ "codigo": "1583", "rotulo": "SEPR-R P 2) Projeto pequeno (até 80h)" },
{ "codigo": "1582", "rotulo": "SEPR-R P 1) Melhoria (16h)" },
{ "codigo": "1687", "rotulo": "SSVO-R - Integrações - Outros" },
{ "codigo": "2121", "rotulo": "SSSC-GMUD-RDM - REQUISIÇÃO DE MUDANÇA-BI" },
{ "codigo": "2222", "rotulo": "SSSC-ATU-RELEASE-SENIOR" },
{ "codigo": "2209", "rotulo": "SSSC-DEV-FEATURE-SENIOR" },
{ "codigo": "2234", "rotulo": "SSSC-ADM-TERCEIROS-OUTROS" },
{ "codigo": "3367", "rotulo": "SSSC-M-FLUIG - SERVICOS" },
{ "codigo": "2114", "rotulo": "SSSC-GMUD-EMERGENCIAL-SENIOR" }
```

Contagem por linha (chamados, todas as equipes): 405, 107, 80, 26, 25, 14, 14, 4, 4, 4, 3, 3, 3, 3, 2, 2, 2, 2, 2 e dez linhas de 1. Soma: 715.

### 1.2 Categorias: 5 chaves novas de nomes que já estão no arquivo (24 chamados, já passam hoje)

O nome já está na lista com outra chave, então o chamado já passa na coleta. A linha entra para a regra do arquivo continuar valendo (`codigo` = `categoria_key`; "nomes iguais com chaves diferentes ficam como linhas distintas", `acelerato-listas.md:146`). Nenhuma contagem muda.

```json
{ "codigo": "344", "rotulo": "SSSC-R - Atualização" },
{ "codigo": "348", "rotulo": "SSSC-R - Solicitação de Dados" },
{ "codigo": "323", "rotulo": "SSSC-R - Dúvida" },
{ "codigo": "4210", "rotulo": "SSSC-I-FLUIG-GCT-APROVAÇÃO DA REVISÃO DO CONTRATO" },
{ "codigo": "4208", "rotulo": "SSSC-I-FLUIG-FIN-CONTAS A PAGAR" }
```

### 1.3 Natureza já coberta pela regra existente

Os prefixos do arquivo (`SSSC-I-`, `SSSC-I `, `SSSC-R-`, `SSSC-R `; decisão (c) do dono, `acelerato-listas.md:125`) já cobrem 2 das categorias novas, sem linha nova em `natureza_prefixo`: "SSSC-R - Carga de Dados" (4) e "SSSC-R - Análise de Processos" (3) viram requisição. As 5 chaves do §1.2 seguem a natureza do prefixo como hoje.

### 1.4 Status e etapa: 4 grafias de nomes já aceitos (35 chamados no status)

Regra já decidida (`098-d3-vocabulario.md` §3.2): etapa que só muda caixa ou acento de um nome que já está na lista entra como linha própria ("cada grafia é uma entrada"). A biblioteca compara sem caixa (`totalizadores.ts:55` e `:127-134`; `normalizador.ts:77-79`), então o comportamento é o mesmo do nome aceito. A grafia exata está provada pelo `etapa_fluxo` do próprio arquivo, que vem com a chave da etapa.

| Grafia nova | Nome já na lista | Prova da grafia | Chamados no status | Classe hoje (igual à do nome aceito) |
|---|---|---|---|---|
| `BackLog` | `Backlog` | `etapa_fluxo` 1809, 1851, 2812, 1861 | 31 (3 equipes; pode incluir "Backlog", aviso de grafia) | tempo do time |
| `Aguardando aprovação` | `Aguardando Aprovação` | `etapa_fluxo` 1836 | 2 | não decidida (tempo do time, contado) |
| `Em validação` | `Em Validação` | `etapa_fluxo` 1835 | 2 | tempo do time |
| `Em Analise` | `Em Análise` | `etapa_fluxo` 1810 | 0 visível (a saída junta acento) | tempo do time |

Linhas para o fim da lista `etapa`:

```json
{ "codigo": "BackLog", "rotulo": "BackLog" },
{ "codigo": "Aguardando aprovação", "rotulo": "Aguardando aprovação" },
{ "codigo": "Em validação", "rotulo": "Em validação" },
{ "codigo": "Em Analise", "rotulo": "Em Analise" }
```

### 1.5 Efeito esperado na próxima coleta com releitura

- `fora_dominio_categoria`: de 716 para cerca de 2 (só TESTADEV444), 0,03% dos chamados. O critério de reversão do R1 (até 5%) fica cumprido para a categoria.
- `fora_dominio_status`: de 195 para cerca de 166 enquanto as perguntas do §3 estiverem abertas.
- A prioridade continua em 16,3% até a resposta já pendente sobre "SSSC - PADRAO" (fila688: 1027 chamados, 1003 deles na equipe 202).

## 2. O que falta, em famílias

### 2.1 Categorias: natureza dos prefixos sem regra (717 chamados ao todo; 715 entram no §1.1)

Hoje só a natureza **incidente** é lida por métrica: S8 (`s8.ts:23`) e O17 (`o17.ts:22`). "Requisição" e "sem natureza" têm o mesmo efeito nos painéis. Por isso só importa a pergunta "isto é incidente?".

| Família | Categorias (chave) | Chamados | Natureza hoje | Recomendação |
|---|---|---|---|---|
| C1. Mudança (GMUD e RDM) | 2118, 2108, 2119, 2109, 2120, 2122, 2112, 2121, 2114 | 574 | nula (prefixo `SSSC-GMUD-` sem natureza, como 2113 e 2110 já no arquivo) | Fica sem natureza, pelo precedente. Sem pergunta (§4). |
| C2. Desenvolvimento com "INCIDENTE" no nome | 3394 | 80 | nula (`SSSC-DEV-`, como 2203 BUG, 3397 MELHORIA, 2208 FEATURE) | **Pergunta Q3.** Recomendo manter sem natureza. |
| C3. Desenvolvimento, demais | 3396, 2209 | 15 | nula | Fica sem natureza, pelo precedente. Sem pergunta. |
| C4. Atualização, administração e "M" | 2217, 2219, 2218, 2221, 2222 (ATU); 2231, 2227, 2234 (ADM); 3365, 3367 (M) | 32 | nula | Fica sem natureza. Sem pergunta (§4). |
| C5. Prefixo R de outras áreas | 1584, 1583, 1582 (`SEPR-R `); 2373 (`SSVO-R-`), 1687 (`SSVO-R `) | 7 | nula | Fica sem natureza: "requisição" não muda painel nenhum hoje. Sem pergunta (§4). |
| C6. Prefixo R já coberto | 1161, 343 | 7 | requisição | Coberto (§1.3). |
| C7. Teste | 1664 TESTADEV444 | 2 | nula | Fora pela regra de 31/10 (§4). |

Soma: 574 + 80 + 15 + 32 + 7 + 7 + 2 = 717.

### 2.2 Status e etapa: 17 nomes novos sem regra (166 chamados no status), mais 1 só no histórico

Sem classe, o nome que entra na lista vira "tempo do time" na espera invisível e não pausa o SLA (`totalizadores.ts:127-134`). Fora da lista, o nome fica nulo, e o tempo daquela etapa some de `fato_etapa_chamado`. As duas saídas distorcem; por isso o nome só entra com a classe (`098-d3-vocabulario.md`, P-098-V3).

Peso real hoje: a espera invisível e o S1 só leem chamados com prioridade na escala P (`ei.ts:46`, `s1.ts:47`). Pelos nomes (GMUD, RDM, Code Review), estes status parecem ser da equipe 202 (SSSC INTERNO), cuja prioridade é quase toda "SSSC - PADRAO", ainda sem mapa. A saída traz só a quantidade de equipes por status, então isso não está confirmado. **Se o dono mapear "SSSC - PADRAO" para a escala P, estas classes passam a mexer no S1 e na espera invisível.** Antes disso, mexem no S9 e no tempo por etapa.

| Família | Nomes (chamados no status) | Total | Na lista `etapa_fluxo`? | Classe recomendada |
|---|---|---|---|---|
| E1. Trabalho de desenvolvimento e mudança | Em Desenvolvimento (46), Em Preparação (26), Code Review (8), Enviar Comunicação (2), Em Testes (1), Anexar Evidências de Testes (1), Preparar RDM (1), Em Elaboração (0; só no histórico) | 85 | sim, menos Em Preparação | tempo do time (é o padrão; sem código) |
| E2. Entrada | Nova GMUD (17), To-Do (1) | 18 | sim | fila inicial, como Novo e Novo Atendimento |
| E3. Espera | Aguardando Atualização (37), Aguardando RDM (10), Aguardando Teste (2), Aguardando Execução (1) | 50 | sim, menos Aguardando Atualização | não decidida, como Aguardando Mudança e Aguardando Aprovação (tempo do time, contado à parte, sem pausar o SLA) |
| E4. Fim e projeto | Projeto Concluído (8), Não Aprovado / Cancelado (2), Projeto em Execução (2), Validação DSPD SSVO (1) | 13 | não | Projeto Concluído e Não Aprovado / Cancelado = final; Projeto em Execução e Validação DSPD SSVO = tempo do time |

Soma no status: 85 + 18 + 50 + 13 = 166 (mais 35 do §1.4 = 201).

**Grafia a confirmar:** os 6 nomes fora do `etapa_fluxo` (Em Preparação, Aguardando Atualização, Projeto Concluído, Não Aprovado / Cancelado, Projeto em Execução, Validação DSPD SSVO) só têm a grafia desta saída, que não é por byte. Eles entram no arquivo depois da conferência por byte (V1 do `ac:apoio-vocabulario` ou a mesma consulta com `HEX()` ao lado do nome).

**O que esta saída não cobre:** a coleta 10 contou 3614 linhas de etapa fora do domínio (`fora_dominio_etapa`). A fila689 lista só a etapa **atual** (status). Nomes de etapa que aparecem no histórico (`estatisticas.workflow.etapas[]`) e não são o status de nenhum chamado hoje não estão aqui. É preciso rodar a consulta V3 do `098-d3-vocabulario.md` §2.3 (etapa com workflow e equipe, agrupada por byte) antes de fechar a lista `etapa`. As respostas Q1 e Q2 valem por família, então um nome novo do histórico que caia numa família já respondida não gera pergunta nova.

## 3. Perguntas ao dono (3)

Linguagem de gestor. Cada resposta vale para a família inteira e muda as listas da biblioteca, então é mudança de critério com data e marca nos gráficos (T2.6).

**Q1 (P-098-V3a, etapas de trabalho, entrada e fim: 116 chamados abertos hoje, mais o histórico).** Os times de desenvolvimento e mudança usam etapas que o painel ainda não conhece: Em Desenvolvimento, Em Preparação, Code Review, Em Testes e parecidas (trabalho); Nova GMUD e To-Do (entrada); Projeto Concluído e Não Aprovado / Cancelado (fim). Como contar o tempo nessas etapas?
- (A) Trabalho conta como tempo do time; entrada conta como fila de espera inicial, igual a "Novo"; fim para o relógio, igual a "Concluído". Projeto em Execução e Validação DSPD SSVO contam como trabalho.
- (B) Tudo conta como tempo do time, inclusive entrada e fim, até uma revisão do fluxo desses times.
- (C) Nenhuma entra agora: o tempo dessas etapas continua fora do painel, contado como "etapa desconhecida".
- **Recomendação: A.** É o mesmo tratamento que as etapas equivalentes já recebem no fluxo atual. Na B, o tempo depois de "Projeto Concluído" incharia o tempo do time.

**Q2 (P-098-V3b, esperas: 50 chamados abertos hoje).** Aguardando Atualização, Aguardando RDM, Aguardando Teste e Aguardando Execução são esperas. Elas devem pausar o relógio de prazo?
- (A) Não pausam e ficam como "espera não decidida", separadas na espera invisível, igual a Aguardando Mudança e Aguardando Aprovação hoje.
- (B) Pausam, como espera de janela de mudança (RDM, Execução e Atualização) e de solicitante (Teste).
- (C) Contam como tempo do time, sem separação.
- **Recomendação: A.** Segue o que o senhor já decidiu para as esperas parecidas: nada pausa o prazo sem decisão explícita, e o tempo fica visível e separado. A B reduz o tempo de prazo dos times novos e deve vir junto com a decisão sobre Aguardando Mudança.

**Q3 (P-098-V2, categoria "SSSC-DEV-INCIDENTE-PROTHEUS": 80 chamados).** Essa categoria é de desenvolvimento, mas tem "INCIDENTE" no nome. Ela deve contar como incidente nos painéis de incidentes abertos (S8) e de incidentes por sistema (O17)?
- (A) Não. Fica como as outras categorias de desenvolvimento (BUG, MELHORIA, FEATURE), fora dos painéis de incidente.
- (B) Sim, só ela.
- (C) Sim, ela e "SSSC-DEV-BUG-PROTHEUS" (77 chamados, já no vocabulário).
- **Recomendação: A.** Mantém a decisão de 01/11, que deixou o desenvolvimento fora da natureza. Se o chamado de desenvolvimento nasce de um incidente já aberto numa categoria `SSSC-I-`, contar os dois mostraria o mesmo problema duas vezes. Se o senhor souber que esses chamados não têm o incidente de origem aberto, a B é a escolha.

## 4. O que fica nulo e contado sem pergunta

| O quê | Chamados | Fica como | Regra |
|---|---|---|---|
| Categoria TESTADEV444 (1664) | 2 | categoria nula, contada em `fora_dominio_categoria` | teste fica fora (decisão de 31/10) |
| Natureza das famílias C1, C3, C4 e C5 (GMUD, DEV sem "INCIDENTE", ATU, ADM, M, `SEPR-R `, `SSVO-R`) | 628 | natureza nula, contada em `natureza_sem_prefixo` | precedente da decisão (c) de 01/11 (só `SSSC-I` e `SSSC-R` têm natureza); "requisição" não muda painel hoje. O dono pode pedir `SEPR-R `/`SSVO-R` como requisição depois, sem efeito em métrica |
| Os 17 nomes de etapa do §2.2, até a resposta de Q1 e Q2 | 166 no status | nulos, contados em `fora_dominio_status` e `fora_dominio_etapa` | P-098-V3: nome sem classe fica fora |
| Nomes de etapa só do histórico, até a consulta V3 | parte das 3614 linhas | nulos e contados | idem |
| Workflows novos | 1166 linhas | nulos e contados; o chamado sai do S11 com contagem | P-098-V4 (`098-d3-vocabulario.md` §3.1), fora deste de-para |

## 5. Ordem

1. Jarvis: leva Q1 a Q3 ao dono. Em paralelo, pede a consulta V3 (etapa do histórico, por byte) e a conferência por byte dos 6 nomes do §2.2.
2. `software-architect`: grava no arquivo o §1.1, o §1.2 e o §1.4 (não dependem do dono) e, com as respostas, os nomes do §2.2. Atualiza `acelerato-listas.md` §7, §10 e §12.
3. `node-backend`: só se Q1 ou Q2 criarem classe nova (fila inicial, final, não decidida): listas de `totalizadores.ts` e entrada de critério com a data (lote A2b do `098-d3-vocabulario.md` §4, passo 9). Se Q3 for B ou C: linha nova em `natureza_prefixo` (`SSSC-DEV-INCIDENTE-`, e `SSSC-DEV-BUG-` na C), sem código.
4. `tech-lead`, `qa-engineer` e `security-engineer` (CP-pessoa): review dos nomes e das listas; depois o A4 com `--releitura`, como no `098-d3-vocabulario.md` §4, passo 11.

## Achados
- A1 (recomendado) docs/architecture/fontes/acelerato-dominio.json:42 · A lista `etapa` não tem 16 nomes que o `etapa_fluxo` do mesmo arquivo já traz com chave (BackLog, Aguardando aprovação, Em validação, Em Analise, Nova GMUD, To-Do, Em Desenvolvimento, Code Review e outros): o nome é conhecido e mesmo assim fica nulo na coleta. Corrigir no passo 2 do §5.
- A2 (recomendado) docs/architecture/fontes/acelerato-listas.md:125 · O §10 lista como sem natureza só SSSC-P, PEQUENA, TESTADE e Outros, mas o arquivo já tem categorias SSSC-DEV-, SSSC-CFG-, SSSC-GMUD- e SSSC-ADM- sem natureza. O texto deve citar todas as famílias sem natureza, com as novas do §2.1.
