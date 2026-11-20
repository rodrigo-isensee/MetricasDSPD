# Listas fechadas do coletor do Acelerato (tabela MySQL do time de ciência de dados)

- Data: 2026-10-30 · Autor: `software-architect` (pedido 056, E4.1) · Público: node-backend, security-engineer, qa-engineer.
- Decisão: ADR 0023. Plano: `docs/architecture/features/056-acelerato-mysql.md` (citado como "plano §n"). As fontes que o plano cita são citadas como no plano: "resp. n" = `docs/integracao/acelerato-respostas-ciencia-de-dados.md`, item n; "dash §n" = `docs/integracao/acelerato-dash-atual.md`, seção n.
- Regra: cada item tem a origem. Valor que os documentos não trazem fica **"a preencher na carga inicial com o dono"**, nunca inventado. Nenhuma linha de dado, nome de pessoa, endereço de servidor nem organização cliente aparece aqui.
- Destino: as listas dos §3 a §10 e do §12 vão para `ref_dominio` do `dspd_ac` (arquivo versionado, `ac:ref-sync`), com o campo indicado em cada seção; as dos §1 e §2 são constantes do código (`allow-list.ts` e o SQL versionado). Mudar qualquer lista é mudança de critério (T2.6): novo hash em `ctl_coleta.parametros` e entrada em `ref_versao_criterio`.
- **Recusa e reconhecimento depois do `ac:ref-sync` (CA-8, K-224):** os valores vigentes das listas de recorte (`tipo_recorte`, `organizacao_recorte`, `equipe`) e de vocabulário (`etapa`, `prioridade`, `categoria`, `descricao_workflow` e os domínios `cpe_*`) entram em `ctl_coleta.parametros` como `recorte_sha256` e `vocabulario_sha256` (SHA-256 de `campo|codigo|rotulo`, ordenado por campo e código; a ordem de exibição não entra). Depois de um `ac:ref-sync` que mude uma dessas listas, a coleta seguinte é recusada com `parametros-mudaram` (só o nome da chave) até uma pessoa rodar `pnpm coleta ac --reconhecer-mudanca`. Se o `recorte_sha256` mudou, o reconhecimento faz a releitura completa do recorte (tarefa `varredura`, só leitura no Acelerato, só acrescenta versões; decisão do dono P-E3-2); mudança só de vocabulário não relê. `natureza_prefixo` não é chave: o `ac:ref-sync` registra a versão de critério e a coleta segue sem reconhecimento (decisão P-E3-1). A primeira coleta depois do deploy das duas chaves também pede o reconhecimento (a linha anterior não as tem) e, sem chave anterior de recorte, não relê. **Recusa do reconhecimento (E10, K-235; decisão P-E10-1, opção C):** `pnpm coleta ac --reconhecer-mudanca` só vale se a lista mudada voltou pelo `ac:ref-sync`, e a conferência exige a versão de critério do `ac:ref-sync` na data da vigência do grupo. Sem essa versão a coleta recusa com `reconhecimento-sem-versao`; com a lista sobrescrita no lugar (rótulo alterado ou linha inserida com vigência antiga, sem vigência nova), recusa com `lista-sobrescrita`. **Limite aceito:** a conferência é por grupo de lista e por data, não por linha. Ela cobre a edição direta no banco sem o `ac:ref-sync` e a sobrescrita sem vigência nova. Ela não cobre uma edição direta feita em outra data, depois de um `ac:ref-sync` legítimo e antes do reconhecimento, nem a versão de critério de outro grupo na mesma data. Só o dono do banco e o `dspd_ref` alcançam essa brecha; a recusa é guarda contra acidente, não contra quem tem o papel do dono.
- Valor fora da lista: nas colunas de vocabulário (§7 a §9: status, prioridade e etapa), o valor vira nulo com contagem por coluna em `ctl_coleta_contagem`, sem o valor, para a lista ser corrigida com o dono; chamado fora do recorte (§4 a §6: tipo, organização ou equipe) faz a coleta **falhar fechado** com `fora-do-recorte`; **lista de vocabulário vazia em `ref_dominio` (etapa, prioridade, categoria ou descrição do workflow) também faz a coleta falhar fechado** com `listas-vazias` (E4.42; sem isso todo valor cairia fora do domínio em silêncio, como na carga de 2026-11-01), e a projeção falha com `listas-vazias` se o `natureza_prefixo` não tiver nenhum prefixo; nos campos personalizados (§3), o valor vira nulo com contagem em `ctl_coleta_contagem`, sem o valor (M4 d).

## 1. Colunas (constante do código; plano §2)

| Uso | Colunas (número da linha no plano §2) |
|---|---|
| lida (27) | `ticket_key` (1), `tipo_ticket_key` (2), `tipo_ticket` (3), `status_key` (5), `status` (6), `encerrado` (7), `categoria_key` (8), `categoria` (9), `organizacao_key` (10), `organizacao` (11), `equipe_key` (12), `equipe` (13), `prioridade` (19), `data_criacao` (21), `data_atualizacao` (22), `data_pronto` (23), `lixeira` (24), `arquivado` (25), `suspenso` (26), `impedido` (27), `sla_pa_violado` (34), `sla_pa_status` (35), `sla_r_violado` (39), `sla_r_status` (40), `data_primeiro_comentario` (41), `sincronizado_em` (49), `estatisticas_em` (50) |
| reconciliação (8) | `tempo_vida_dias` (28), `tempo_ciclico_dias` (29), `sla_pa_tempo_min` (31), `sla_pa_saldo_min` (32), `sla_pa_prazo_min` (33), `sla_r_saldo_min` (37), `sla_r_prazo_min` (38), `primeiro_comentario_min_uteis` (42) |
| derivada no SQL (1) | `com_agente` = `agente_key IS NOT NULL` (14); o id não sai do MySQL (D-9; ADR 0023 item 4) |
| `json` só por caminho ou nome (3) | `campos_personalizados` (45), `campos_personalizados_etapa` (46), `estatisticas` (47): §2 abaixo |
| barrada (11) | `titulo` (4), `agente` (15), `agente_email` (16), `solicitante` (17), `solicitante_email` (18), `origem` (20), `url` (30), `sla_r_tempo_min` (36), `tempo_workflow_total` (43), `solicitantes` (44), `raw` (48) |

Total: 50 (plano §2, "Resumo"). A allow-list do zod aceita exatamente as 35 lidas mais `com_agente`; qualquer outra chave falha fechado.

## 2. Caminhos `json` (constante do código)

| Coluna | Caminho | Chaves lidas | Origem |
|---|---|---|---|
| `estatisticas` | `$.workflow.etapas[*]` | `etapaKey`, `descricao`, `descricaoWorkflow`, `tempoSla` (segundos), `quantidadeDeVezes` | plano §2 linha 47; resp. 3. Nunca `tempoSlaHoras` (redundante), nunca `impedimentos` (pessoa, resp. 13) |
| `campos_personalizados` | `$[*]` | `nomeCampo`, `valor` | dash §4 (lista de `{nomeCampo, valor}`); plano §2 linha 45 |
| `campos_personalizados_etapa` | `$[*]` | `nome`, `tipo`, `valor` (só de campo de lista; do texto livre, só o booleano "preenchido") | resp. 3 (lista de `{nome, tipo, valor, obrigatorio, kanbanStatusKey}`); plano §2 linha 46. Só na F3 (ADR 0023 item 4) |

## 3. Nomes de campo personalizado (plano §2.1; `ref_dominio` campo `campo_personalizado`)

Igualdade exata de nome, inclusive os dois-pontos finais onde a fonte os tem ("Motivo da Escalação:", "Se a prioridade foi ajustada, justifique:", "Previsão de retorno:"); sem eles o nome não casa e a coleta falha fechado. "Fatia" = quando a consulta passa a pedir o nome (ADR 0023 item 4).

| Nome exato | Coluna | Métrica | Tratamento (plano §2.1) | Domínio do valor | Fatia |
|---|---|---|---|---|---|
| Este problema já ocorreu nos últimos 90 dias? | 45 | S8 | sim, não, sem resposta | `SIM` → sim; `NÃO` e `NAO` → não (dash §4); vazio ou ausente → sem resposta (D-10). Outra grafia: a conferir na carga inicial com o dono (contagem de fora do domínio) | F1 |
| Motivo da Escalação: | 46 | S5 | domínio fechado, se o `tipo` for lista | a preencher na carga inicial com o dono (P-DS-19) | F3 |
| Qual suporte foi acionado? | 46 | S5 (apoio) | fora da lista fechada: o campo é TEXT (texto livre) na fonte e o valor nunca sai do MySQL (D1a) | não se aplica | fora |
| Motivo de Encerramento | 46 | S6, S7, S11 | domínio fechado | a preencher na carga inicial com o dono (P-DS-19) | F3 |
| Categoria de solução | 46 | S6 (alternativa) | só se o dono preferir à Motivo de Encerramento | a preencher na carga inicial com o dono (P-DS-19) | F3 |
| Prioridade ajustada manualmente? | 46 | S7 | booleano | valores que significam sim e não: a preencher na carga inicial com o dono (P-DS-19) | F3 |
| Se a prioridade foi ajustada, justifique: | 46 | S7 | só `justificativa_informada` (booleano); o texto nunca sai do MySQL | não se aplica | F3 |
| Classifique o chamado no Tipo de Prioridade corretamente! | 46 | S7 (tipo) | domínio fechado, se lista | a preencher na carga inicial com o dono (P-DS-19) | F3 |
| Motivo de Pendência | 46 | S9 | domínio fechado, se lista | a preencher na carga inicial com o dono (P-DS-19) | F3 |
| Previsão de retorno: | 46 | S9 | só se tem previsão (booleano) | não se aplica | F3 |
| Avaliação de Problema | 46 | S11 | domínio fechado, se lista | a preencher na carga inicial com o dono (P-DS-19) | F3 |
| Número do ticket anterior | 45 | S11 (conversão) | só booleano `tem_ticket_anterior`, se o dono aceitar como vínculo (D-15) | não se aplica | F3, depois de D-15 |

Grafia dos nomes: como no plano §2.1 e na resp. 2 e 3. A resp. 3 também cita "Nº do Ticket Terceiros?", que não está na §2.1: fica fora.

**Nunca na lista (marcadores do teste de fronteira; plano §2.1 e resp. 13):** "Acelerato - Atendente", "Acelerato - Solicitante", "Cargo", "Bairro", "Complemento do Problema", todo nome terminado em `_LOGIN`, todo `valor` de campo de etapa do tipo texto. A fixture do teste traz ainda uma coluna desconhecida e uma chave `json` desconhecida (plano §2, "Regras da fronteira").

## 4. Tipo (`ref_dominio` campo `tipo_recorte`)

| Código (`tipo_ticket_key`) | Rótulo (`tipo_ticket`) | Origem |
|---|---|---|
| 23 | DSPD - SSSC | D-8 (plano §0); dash §1 (população base); consulta só leitura de 2026-11-01 (E4.32), 6907 chamados; mantido no recorte de todos os times (P-098-1 = (a), ADR 0031) |

## 5. Organizações (`ref_dominio` campo `organizacao_recorte`)

Recorte de todos os times (ADR 0031, que revê a D-8): organizações 3 e 13 (decisão 6 do dono, 2026-11-12). Só as do próprio DSPD aparecem aqui; nenhuma organização cliente. O rótulo é o texto exato da origem.

| Código (`organizacao_key`) | Rótulo (`organizacao`) | Origem |
|---|---|---|
| 3 | UNIFIQUE - DSPD SUSTENTAÇÃO E PEQUENAS MELHORIAS | dash §1; resp. 9; consulta só leitura de 2026-11-01 (E4.32), 5278 chamados no tipo 23 |
| 13 | UNIFIQUE - DSPD - INTERNO | decisão 6 (6a) do dono, 2026-11-12 15:32; pedido 098, A2 |

Histórico: a D-8 falava em "as duas organizações do DSPD (nova e antiga)". A consulta de 2026-11-01 (E4.32) não achou a fila antiga ("UNIFIQUE - DSPD SUSTENTACAO (DPTO SISTEMA PD)") e o dono decidiu, na E4.32, só a organização 3. A organização 3 tem ainda chamados em outros tipos (chaves 26, 36 e 40), que ficam fora porque só o tipo 23 entra. ESCRITÓRIO DE PROJETO (chave 8) continua fora (decisão 6).

A organização 3 é também a dos incidentes: pela regra do dono de 2026-11-19 17:23, incidente é só o chamado da organização 3 com a categoria do time e a subcategoria INCIDENTE (§10).

A contagem `fora_organizacoes_recorte` (ADR 0023 item 5) mostra, sem nome, quantos chamados do tipo 23 e das equipes do §6 ficam fora das organizações 3 e 13. Na coleta 10 da homologação (2026-11-19) foram 628; pela decisão P-098-3 = A (2026-11-19 16:22), eles seguem fora e o painel é publicado. Um número diferente numa coleta futura volta ao dono antes de publicar.

## 6. Equipes (`ref_dominio` campo `equipe`)

Nunca para comparação entre times (briefing 7.1); equipe é só filtro. Recorte de todos os times (ADR 0031): as 20 equipes do tipo 23, sem REMOVER EQUIPE e 00. Geral (decisões P-098-1 = (a) e P-110-40). Rótulo = texto exato da origem, com o espaço do fim quando existe (equipe 103; E1.24 e decisão do dono de 2026-11-19 14:52). Nomes de empresa ou marca no rótulo (PAYTRACK, GUPY) são nome de time ou de sistema, não de cliente (decisão do dono de 2026-11-12 15:27). Ordem: a do arquivo.

| Código (`equipe_key`) | Rótulo (`equipe`) | Origem |
|---|---|---|
| 7 | SSSC TOTVS | dash §1; D-8; consulta de 2026-11-01 (E4.32), 4114 chamados |
| 202 | SSSC INTERNO | pedido 098, A2 |
| 9 | SSSC SENIOR | dash §1; D-8; consulta de 2026-11-01 (E4.32), 1052 chamados |
| 8 | UNIFIQUE MÓVEL - BTV | pedido 098, A2 |
| 332 | SSSC FLUIG | dash §1; D-8; consulta de 2026-11-01 (E4.32), 94 chamados |
| 145 | SEPR - PROJETOS | pedido 098, A2 |
| 259 | SEPR - SSSC | pedido 098, A2 |
| 165 | SSVO - MELHORIAS - INTEGRADOR PROTHEUS | pedido 098, A2 |
| 194 | SSSC PROJETOS | pedido 098, A2 |
| 103 | `PROJETO NOVA ERA ` (com espaço no fim) | pedido 098, A2; rótulo corrigido na E1.24 |
| 6 | TI INFRAESTRUTURA | pedido 098, A2 |
| 318 | GOVERNANÇA DE TI | pedido 098, A2 |
| 27 | SEGURANÇA DA INFORMAÇÃO - GOVERNANÇA DE SI E PRIVACIDADE | pedido 098, A2 |
| 129 | PROJETO NOVA ERA - FLUIG | pedido 098, A2 |
| 196 | SSSC INFRA | pedido 098, A2 |
| 205 | SSVO - UPDATES | pedido 098, A2 |
| 229 | SSVO - SERVICEDESK - MINHA UNIFIQUE | pedido 098, A2 |
| 261 | SEPR - SI | pedido 098, A2 |
| 342 | SSSC PAYTRACK | pedido 098, A2 |
| 343 | SSSC GUPY | pedido 098, A2 |

"Pedido 098, A2" = a lista do recorte de todos os times (`docs/analises/098-recorte-e-dicionario.md` §1.2, saída das consultas rodadas pelo dono em 2026-11-12), conferida pela coleta 10 da homologação (0 chamado fora do recorte).

## 7. Etapas (`ref_dominio` campo `etapa`; vale para `status` e para `estatisticas.workflow.etapas[].descricao`)

Status = etapa atual (plano §1.1, P-DS-6). Nomes observados na doc do dash, fluxo novo e antigo juntos; o dash fala em 20 etapas na `STAGE_ORDER` (dash §5.1), mas a lista abaixo reúne todos os nomes que a doc cita, e a doc não traz a lista completa nem as chaves. **Lista completa, `etapaKey` e `status_key`: a preencher na carga inicial com o dono** (a contagem de nomes fora do domínio da primeira carga mostra o que falta).

| Grupo na origem | Nomes | Origem |
|---|---|---|
| finais (tempo residual pós-resolução) | Concluído, Encerramento, Causa Raiz, Revisão, Encerrado | dash §5.1 (`FINAL_STAGES`) |
| demais nomes citados | Novo Atendimento, Backlog, Em Análise, Novo, Em triagem, Pendente, Em Diagnóstico, Em Classificação, Em Investigação, Em Atendimento N1, Em Atendimento N2, Em Atendimento N3, Em Andamento, Aguardando Solicitante, Aguardando Suporte Terceiros, Aguardando Equipe Interna, Data Acordada, Aguardando Aprovação, Aguardando Janela de Mudança (Deploy Produção), Pronto para Desenvolver, Solicitar RDM, Nova Demanda, Novo Mudança, Retorno, Testes Integrados (Usuários), Aguardando Validação, Aguardando Validação de Prioridade, Aguardando Atribuição, Aguardando Fornecedor, Em Planejamento, Planejamento, Em Validação, Em Aprovação, Encaminhar para Desenvolvimento, Encaminhar para Projeto | dash §3 (`ABERTOS_ANDAMENTO_STAGES`), §5.1 (`WAITING_STAGES`), §5.2 (buckets) |

"Em Atendimento N1/N2/N3" aparece abreviado no dash; a grafia separada acima é a leitura da abreviação e é conferida na carga inicial. A classificação de cada etapa (nível N1 a N3 e fornecedor da S4, Pendente da S9, Aguardando atribuição da S10, totalizadores) não é desta lista: segue o briefing §3.4 e a T5.3, e o que o dash classifica de forma diferente não é unificado sem o dono (dash §6, plano §3.3).

**Preenchido na E4.42 (K-190, 2026-11-01), com os nomes exatos da consulta só leitura E4.40:** 44 nomes distintos de etapa (79 pares de chave e nome; o nome se repete por workflow), com `codigo` e `rotulo` iguais ao nome, na ordem da frequência. Os nomes de `status` da carga (38 chaves) são todos nomes dessa lista, e o mesmo vocabulário vale para `status` e para a etapa. Nenhuma normalização de acento ou caixa: a comparação é por igualdade exata (a causa da carga de 2026-11-01 não era grafia, e sim a lista vazia). A lista está em `docs/architecture/fontes/acelerato-dominio.json`, campo `etapa`.

**Times novos (pedido 098, E1.30 e E1.31, 2026-11-19; ADR 0031 §2):** a lista passa a **69 nomes**: os 44 acima, 4 grafias de nomes já aceitos e 21 nomes novos dos times de desenvolvimento e mudança. A classe de cada nome é da biblioteca (`packages/metricas/src/acelerato/totalizadores.ts`), não desta lista; nome que entra aqui sem classe vira tempo do time. As classes abaixo são decisões do dono:

| Classe | Nomes | Decisão | Marca (T2.6) |
|---|---|---|---|
| tempo do time (trabalho) | Em Desenvolvimento, Em Preparação, Code Review, Em Testes, Projeto em Execução, Validação DSPD SSVO, Enviar Comunicação, Anexar Evidências de Testes, Preparar RDM, Em Elaboração, Em Preparação HML, Em Preparação Produção, Em Testes HML | Q1 (P-098-V3a) = A, 2026-11-19 17:02; etapas parecidas = A, 17:22 | `098:vocabulario-etapas-times-novos` |
| fila inicial (como Novo) | Nova GMUD, To-Do | Q1 = A | idem |
| final (para o relógio, como Concluído) | Projeto Concluído, Não Aprovado / Cancelado | Q1 = A | idem |
| espera não decidida (não pausa o prazo; separada na espera invisível, como Aguardando Mudança e Aguardando Aprovação) | Aguardando Atualização, Aguardando RDM, Aguardando Teste, Aguardando Execução | Q2 (P-098-V3b) = A, 17:04 | idem |
| grafia de nome já aceito (mesma classe do nome, a biblioteca compara sem caixa) | BackLog (Backlog), Aguardando aprovação (Aguardando Aprovação), Em validação (Em Validação), Em Analise (Em Análise) | regra já decidida (`098-d3-vocabulario.md` §3.2) | `098:vocabulario-times-novos` |

Nomes de etapa que aparecem só no histórico (`estatisticas.workflow.etapas[]`) e ainda não estão aqui ficam nulos e contados (`fora_dominio_etapa`); se caírem numa das famílias acima, entram pela mesma decisão, sem pergunta nova (`098-de-para-categorias-etapas.md` §2.2).

## 8. Prioridades (`ref_dominio` campo `prioridade`)

Valor bruto em domínio fechado, os três vocabulários juntos (plano §2 linha 19; resp. 4). Vazio é nulo (29 chamados, resp. 4). O mapeamento entre vocabulários é a D-12, pendente: nenhum agrupamento aqui.

| Vocabulário | Valores | Origem |
|---|---|---|
| fila nova | SSSC - REQUISICAO - NORMAL, SSSC - REQUISICAO - BAIXA, SSSC - REQUISICAO - MEDIA, SSSC - REQUISICAO - ALTA, SSSC - REQUISICAO - URGENTE, SSSC - INCIDENTE - NORMAL, SSSC - INCIDENTE - BAIXA, SSSC - INCIDENTE - MEDIA, SSSC - INCIDENTE - ALTA, SSSC - INCIDENTE - URGENTE, SSSC - PADRAO | resp. 4 |
| fila antiga | DSPD - INCIDENTE - NORMAL, DSPD - INCIDENTE - BAIXA, DSPD - INCIDENTE - MEDIA, DSPD - INCIDENTE - ALTA, DSPD - INCIDENTE - URGENTE, DSPD - REQUISICAO - NORMAL, DSPD - REQUISICAO - BAIXA, DSPD - REQUISICAO - MEDIA, DSPD - REQUISICAO - ALTA, DSPD - REQUISICAO - URGENTE | resp. 4 |
| escala P | P1 - CRÍTICO, P2 - ALTO, P3 - MÉDIO, P4 - BAIXO, P5 - PLANEJADO/MUITO BAIXO | resp. 4 |
| outras áreas | DHO - ALTA, CONTABILIDADE - PADRAO, PROJETO NOVA ERA - PADRAO | resp. 4 |

A resp. 4 escreve as duas primeiras linhas de forma abreviada (`SSSC - REQUISICAO|INCIDENTE - NORMAL/BAIXA/MEDIA/ALTA/URGENTE`); a forma expandida acima é a leitura dessa notação e é conferida na carga inicial com o dono (contagem de fora do domínio, sem o valor).

**Preenchido na E4.42 (K-190, 2026-11-01), com os nomes exatos da consulta só leitura E4.40 e a D-12 do dono:** 23 nomes (a escala P com 5 e as quatro famílias com os níveis que existem na carga; 29 chamados sem prioridade ficam nulos). A grafia real tem acento (`REQUISIÇÃO`, `MÉDIA`); as formas sem acento das linhas acima não ocorrem na carga e não entram. `codigo` e `rotulo` iguais ao nome. O mapa para a escala P é do normalizador (`prioridadeDaEscala`), por nome exato e sem normalizar: URGENTE = P1, ALTA = P2, MÉDIA = P3, NORMAL = P4, BAIXA = P5, para SSSC - INCIDENTE, SSSC - REQUISIÇÃO, DSPD - INCIDENTE e DSPD - REQUISIÇÃO (**decisão D-12 do dono, 2026-11-01**); a escala `P<n> - ...` vale como está; vazio e outras áreas (DHO, CONTABILIDADE, PROJETO NOVA ERA) ficam sem prioridade (contagem `prioridade_fora_da_escala_p`). Mudar o mapa é mudança de critério (T2.6).

**Times novos (pedido 098, E1.30, 2026-11-19; ADR 0031 §2):** a lista passa a **26 nomes** (`acelerato-dominio.json`, campo `prioridade`). Decisão do dono P-098-V1 = A (2026-11-19 17:00): **SSSC - PADRAO, PROJETO NOVA ERA - PADRÃO e CONTABILIDADE - PADRÃO valem P4**, como NORMAL, com o prazo da matriz do DSPD (`ref_alvo_prioridade`). O mapa é do normalizador, por nome exato (`PADRAO_PARA_P4`, `normalizador.ts:51`); marca `098:vocabulario-times-novos` (S1, S2, S3, S4, S10 e espera invisível). Isso substitui, para CONTABILIDADE e PROJETO NOVA ERA, o "sem prioridade" do parágrafo acima. Continuam sem prioridade, nulos e contados: vazio, DHO e qualquer valor fora da lista.

## 9. Status de SLA (`CHECK` de `status_sla_pa` e `status_sla_r` no staging; plano §5.2)

| Valores | Origem |
|---|---|
| REALIZADO_NO_PRAZO, REALIZADO_APOS_VENCIMENTO, DENTRO_DO_PRAZO, VENCIDO | dash §2.1 e §3; plano §1.1 (P-DS-13, "quatro valores de `*_status`") |

O veredito normalizado (plano §3.1) é função pura no normalizador; nulo fica sem veredito.

## 10. Natureza pelo prefixo da categoria (`ref_dominio` campo `natureza_prefixo`)

| Prefixo de `categoria` | Natureza | Origem |
|---|---|---|
| SSSC-R | requisição | dash §5.1 |
| SSSC-I | incidente | dash §5.1 |
| prefixos da fila antiga | a preencher na carga inicial com o dono | o dash classifica o resto como "outro" (dash §5.1); a natureza da fila antiga não está nos documentos |

**Preenchido na E4.42 (K-190, 2026-11-01), pela decisão (c) do dono:** quatro prefixos, como vieram da consulta E4.40 (a categoria usa hífen ou espaço depois da letra): `SSSC-I-` e `SSSC-I ` = incidente; `SSSC-R-` e `SSSC-R ` = requisição. `codigo` = o prefixo, `rotulo` = `incidente` ou `requisicao`. Ficam sem natureza (fora das duas): SSSC-P, PEQUENA, TESTADE e Outros. A linha "prefixos da fila antiga" acima fica sem valor: a fila antiga não existe no tipo 23 e as organizações fora da 3 não entram (decisão b). Sem nenhum prefixo no `ref_dominio`, a projeção não começa (`listas-vazias`).

**Regra de incidente do dono (2026-11-19 17:23; ADR 0031 §3):** incidente é só o chamado da organização DSPD Sustentação (organização 3, §5) com a categoria do time e a subcategoria INCIDENTE; fora isso não é incidente. Hoje são as categorias `SSSC-I-` e `SSSC-I `, as únicas lidas pelos painéis de incidente (S8 e O17).
- **Sem natureza (nem incidente, nem requisição):** SSSC-P, PEQUENAS MELHORIAS, Outros e as famílias de desenvolvimento (`SSSC-DEV-`, inclusive SSSC-DEV-INCIDENTE-PROTHEUS, Q3 = A de 2026-11-19 17:22, e SSSC-DEV-BUG-*), configuração (`SSSC-CFG-`), mudança (`SSSC-GMUD-`, RDM), atualização (`SSSC-ATU-`), administração (`SSSC-ADM-`) e `SSSC-M-`; e os prefixos R de outras áreas (`SEPR-R `, `SSVO-R-`, `SSVO-R `), que ficam sem natureza porque "requisição" não muda painel nenhum hoje (`098-de-para-categorias-etapas.md` §2.1). Ficam nulas e contadas em `natureza_sem_prefixo`. TESTADEV444 nem entra na lista `categoria` (§12).
- **Times novos:** os incidentes dos demais times virão na organização 3, com a categoria do time e a subcategoria INCIDENTE. O prefixo de incidente desse time entra nesta lista, pela grafia exata da origem, quando aparecer, pela mesma regra e sem pergunta nova; entra pelo `ac:ref-sync` como versão de critério (decisão P-E3-1).
- **Lacuna conhecida:** a natureza é calculada só pelo prefixo (`naturezaDaCategoria`, `normalizador.ts:36`), sem a organização. Um chamado da organização 13 com categoria `SSSC-I-` contaria como incidente, contra a regra do dono. A correção é código (fora desta lista), depois de uma consulta só de leitura mostrar se o caso existe.

## 11. Como o dono preenche as chaves (consulta só de domínio)

Na carga inicial (E4.8), o dono roda no terminal dele, com a mesma conta, uma consulta que devolve só chaves e nomes de domínio, filtrada pelos nomes acima (nenhuma organização cliente sai):

```sql
SELECT 'tipo' AS lista, tipo_ticket_key AS chave, tipo_ticket AS nome, COUNT(*) AS n
  FROM ACELERATO_CHAMADOS WHERE tipo_ticket = 'DSPD - SSSC' GROUP BY tipo_ticket_key, tipo_ticket
UNION ALL
SELECT 'equipe', equipe_key, equipe, COUNT(*)
  FROM ACELERATO_CHAMADOS WHERE tipo_ticket = 'DSPD - SSSC' AND equipe IN ('SSSC TOTVS', 'SSSC SENIOR', 'SSSC FLUIG') GROUP BY equipe_key, equipe
UNION ALL
SELECT 'organizacao', organizacao_key, organizacao, COUNT(*)
  FROM ACELERATO_CHAMADOS WHERE tipo_ticket = 'DSPD - SSSC' AND organizacao LIKE 'UNIFIQUE - DSPD%' GROUP BY organizacao_key, organizacao
```

A saída (chaves, nomes do DSPD e contagens) preenche os §4 a §6 por um commit revisado; a escolha da organização antiga (§5) continua sendo do dono. A lista de etapas (§7) sai da primeira coleta, pela contagem de nomes fora do domínio, e é completada com o dono.

## 12. Categoria e descrição do workflow (`ref_dominio` campos `categoria` e `descricao_workflow`; Segurança A5)

Origem: A5 do parecer `docs/security/056-coletor-f1-f2.md` (texto livre só entra por domínio fechado), feito na volta 1 da F2 (E4.12, 3b2f98f). Valores: consulta de valores distintos abaixo, rodada só leitura na máquina do dono em 2026-10-31 (pedido 056, E4.22; saída fora do repositório, sem linha de chamado), e **decisão do dono de 2026-10-31 19:01**: entram todas as 136 categorias devolvidas, inclusive inativas e variantes de grafia, **menos TESTADEV444**, e todas as 19 descrições do workflow. Totais: **135 categorias** e **19 descrições do workflow**, no arquivo versionado `docs/architecture/fontes/acelerato-dominio.json` (campos `categoria` e `descricao_workflow`, na ordem da saída da consulta; a lista não é copiada aqui). Variantes de grafia (por exemplo, hífen e travessão, com e sem acento) e nomes iguais com chaves diferentes ficam como linhas distintas, porque a conferência é por igualdade exata.

**Times novos (pedido 098, E1.30, 2026-11-19; ADR 0031 §2):** pela mesma regra de 2026-10-31, entram 29 categorias novas do recorte de todos os times (`098-de-para-categorias-etapas.md` §1.1); TESTADEV444 continua fora. Totais: **169 categorias** e **19 descrições do workflow** (sem mudança). As 5 chaves novas de nomes que já estão na lista (de-para §1.2) entraram na volta E1.36 (135 + 29 + 5 = 169). Os nomes de workflow dos times novos ficam fora até a P-098-V4 (o `fluxo` nulo tira o chamado do S11, com contagem). Natureza das categorias novas: §10.

| Campo no `ref_dominio` | Valor conferido (origem) | Contagem fora do domínio (`ctl_coleta_contagem`) | Lista vazia ou valor fora dela | Uso |
|---|---|---|---|---|
| `categoria` | coluna `categoria` (plano §2 linha 9) | `fora_dominio_categoria` | o valor vira nulo, com a contagem e sem o valor; lista vazia = a coleta não começa (`listas-vazias`, E4.42; antes toda categoria ficava nula e a natureza sem valor). `categoria_key` continua lida | natureza (§10) e `categoria_sistema` da projeção |
| `descricao_workflow` | `estatisticas.workflow.etapas[].descricaoWorkflow` (§2) | `fora_dominio_workflow` | o valor vira nulo, com a contagem e sem o valor; lista vazia = a coleta não começa (`listas-vazias`, E4.42) | só staging das etapas; nenhuma métrica da F2 o lê |

Formato da linha: `codigo` e `rotulo` são conferidos os dois contra o valor (`referencia.ts`); na `categoria`, `codigo` = `categoria_key` em texto decimal e `rotulo` = o nome exato; na `descricao_workflow`, o próprio texto nos dois. `ordem` = a posição no arquivo. Lista vazia impede a coleta (E4.42; antes só as do recorte, §4 a §6, impediam, e a lista vazia anulava o valor em silêncio); por isso o painel não se publica com `fora_dominio_categoria` maior que zero sem o dono ter visto a contagem.

Consulta de valores distintos, na mesma conta e no terminal do dono: só valores distintos com a contagem, nenhuma linha de dado, no mesmo recorte do §11 (nenhuma organização cliente entra no filtro). A versão com `UNION ALL` das duas metades **falha no servidor com o erro 1271** (mistura ilegal de intercalações no `UNION`: as duas metades devolvem texto com intercalações diferentes, a coluna `categoria` da tabela e a coluna gerada pelo `JSON_TABLE`; observado na E4.22); por isso o texto fica em **duas consultas**, cada uma com o mesmo SQL da metade correspondente, rodadas em separado:

Consulta 12a (categoria):

```sql
SELECT 'categoria' AS lista, categoria_key AS chave, categoria AS nome, COUNT(*) AS n
  FROM ACELERATO_CHAMADOS
 WHERE tipo_ticket = 'DSPD - SSSC' AND equipe IN ('SSSC TOTVS', 'SSSC SENIOR', 'SSSC FLUIG') AND organizacao LIKE 'UNIFIQUE - DSPD%'
 GROUP BY categoria_key, categoria
```

Consulta 12b (descrição do workflow):

```sql
SELECT 'descricao_workflow' AS lista, NULL AS chave, e.descricao_workflow AS nome, COUNT(*) AS n
  FROM ACELERATO_CHAMADOS c,
       JSON_TABLE(c.estatisticas, '$.workflow.etapas[*]' COLUMNS (descricao_workflow VARCHAR(255) PATH '$.descricaoWorkflow')) e
 WHERE c.tipo_ticket = 'DSPD - SSSC' AND c.equipe IN ('SSSC TOTVS', 'SSSC SENIOR', 'SSSC FLUIG') AND c.organizacao LIKE 'UNIFIQUE - DSPD%'
 GROUP BY e.descricao_workflow
```

O caminho `json` é o mesmo da Q2 (`sql.ts`). Na 12b, `n` conta etapas do workflow (uma linha por etapa do `JSON_TABLE`), não chamados. O dono confere a saída antes do commit: valor que traga nome de pessoa ou de organização cliente fica fora da lista (vira nulo com contagem), não entra no `ref_dominio`. A saída de 2026-10-31 preencheu o arquivo versionado acima (E4.25), que entra por um commit revisado; mudar a lista depois é mudança de critério (T2.6), como as demais. Alternativa equivalente a duas consultas: manter o `UNION ALL` com `COLLATE` explícito na coluna de texto das duas metades; não foi rodada, por isso não é o texto vigente.

**Limites das consultas 12a e 12b no recorte de todos os times (ADR 0031):** (1) o filtro é o do recorte antigo (nomes das 3 equipes SSSC e `LIKE` de organização); no recorte novo, o filtro é por chave, com as listas do arquivo: `c.tipo_ticket_key IN (<tipo_recorte>) AND c.organizacao_key IN (<organizacao_recorte>) AND c.equipe_key IN (<equipe>)`, como a Q1 (`sql.ts`); (2) o `GROUP BY` sobre a intercalação do servidor junta grafias que a coleta trata como valores diferentes (caixa, acento, espaço no fim; `098-d3-vocabulario.md` §2.2, item 1). Para conferir a grafia exata, o nome é agrupado por byte: `CAST(CONVERT(categoria USING utf8mb4) AS BINARY)` no lugar de `categoria` (e o mesmo para `e.descricao_workflow`). Essa forma não foi rodada; por isso a 12a e a 12b continuam como o texto vigente do recorte antigo, e o que entra no arquivo a partir do 098 vem das saídas só de domínio conferidas no `098-de-para-categorias-etapas.md`.

## 13. Ordem das etapas no desenho do fluxo (`ref_dominio` campo `etapa_fluxo`; L9-c do pedido 069)

Origem: decisão do dono "B" de 2026-11-05 (a lista `campos_personalizados_etapa` não vem na ordem das etapas percorridas; no campo repetido em várias etapas vale o valor preenchido da etapa que vem **por último no desenho do fluxo de atendimento**; um vazio nunca apaga um valor preenchido), P-L9C-1 "A" (a ordem vem de uma lista escrita pelas pessoas que configuram o Acelerato, WS4, e pelo dono, versionada na referência) e P-L9C-2 "A" (etapa fora da lista, ou empate de posição com valores diferentes: o campo fica nulo com contagem, sem escolher valor por palpite). Desenho: `docs/analises/069-l9c-ordem.md`.

| Campo no `ref_dominio` | `codigo` | `rotulo` | `ordem` | Lista vazia | Contagem (`ctl_coleta_contagem`) |
|---|---|---|---|---|---|
| `etapa_fluxo` | `kanbanStatusKey` da etapa, em texto decimal (como `categoria_key`) | nome exato da etapa | **posição da etapa no desenho do fluxo** (maior = vem depois): o índice do item no arquivo `acelerato-dominio.json`, lista escrita na ordem do desenho | **não impede a coleta.** Todo campo com dois ou mais valores preenchidos diferentes sai nulo, com contagem, até a lista ser carregada | `etapa_fora_do_fluxo_<chave>` (algum valor em etapa sem posição) e `empate_fluxo_<chave>` (mesma posição, valores diferentes) |

- **Diferença das demais listas:** aqui `ordem` carrega significado (a posição no desenho), não é a ordem neutra de exibição. Por isso o `ac:ref-sync` trata a mudança só de posição como mudança da lista (fecha a vigência e abre a nova), ao contrário dos outros campos.
- **Conteúdo:** trabalho das pessoas (WS4) e do dono; o time não preenche a lista nem infere posição. O arquivo versionado segue sem o campo `etapa_fluxo` até elas o entregarem. O código aceita o campo, falha fechado em `codigo` que não seja número e usa só a posição, nunca o nome.
- **Regra (`camposEtapa`):** só os valores preenchidos competem (vazio nunca apaga). Valores iguais, ou um só, valem sem consultar a posição. Com valores diferentes vale a etapa de maior posição; linha sem posição (chave nula, de texto ou fora da lista) deixa o campo nulo; empate na maior posição com valores diferentes deixa o campo nulo. Depois vale o domínio do campo (§3).
- **Leitura:** a Q6 devolve só o inteiro `kanban_status_key` a mais (`BIGINT`, `NULL ON ERROR`: texto vira nulo no MySQL) e ordena por `c.ticket_key, f.nome, f.kanban_status_key` para a saída ser repetível; a regra não depende da ordem das linhas. A chave da etapa só decide o valor: não é gravada no staging nem na dimensão.
- **Critério (T2.6):** a Q6 nova muda o hash do SQL e a lista entra no parâmetro `fluxo_sha256` de `ctl_coleta.parametros` (SHA-256 de `codigo|ordem`, ordenado por `codigo`), então trocar a lista recusa a coleta sem reconhecimento (`parametros-mudaram`). Versão de critério `069:L9-c-ordem-fluxo`, com `afeta` S5, S6, S7, S9 e S11; cada carga nova da lista gera entrada nova pelo `ac:ref-sync`.
- **Consultas de apoio (só contagens, só leitura):** `pnpm --filter @metricas-dspd/server ac:apoio-l9c` roda as consultas A (a chave `kanbanStatusKey` é a mesma de `etapaKey`?) e B (quantos chamados a ordem decide, por campo) do desenho §8 e imprime só números. Quem roda é o dono, antes de carregar a lista.
