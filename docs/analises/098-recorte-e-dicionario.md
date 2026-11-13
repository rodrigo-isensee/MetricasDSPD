# 098: recorte "todos os times" do Acelerato e dicionário de times do BusinessMap, E1.2

- **Propósito:** etapa E1.2 do pedido 098 (`docs/pedidos/098-acelerato-todos-os-times.md`). Usa a saída das consultas só de leitura que o dono rodou em 2026-11-12 (arquivo fora do repositório, `consultas-098-099-2026-11-12.txt`; C-AC1 a C-AC4 e C-BM1 a C-BM5 voltaram, Q-RO-1 falhou e não é deste pedido) e o desenho de `docs/analises/098-discovery.md`.
- **Decisões que valem:** "tanto bm quanto acelerato sao todos os times" (2026-11-11 13:35); P-098-1 = (a): todos os times, mantendo o tipo "DSPD - SSSC" e as organizações do DSPD (2026-11-12 07:50); decisão b de 2026-11-01: só a organização 3 no recorte.
- **Estado:** proposta para o dono revisar. Nenhum arquivo de configuração, migração ou código foi gravado.
- **Nomes:** só nomes de domínio (tipo, equipe, workflow). Nome que pode ser de pessoa ou de cliente aparece como `[revisar]` e o id, sem o texto. As equipes do Acelerato fora do recorte (a) não são copiadas; as chaves 280, 281, 283 e 293 de C-AC4 parecem nome de cliente e ficam fora de qualquer lista.

## 0. Conferência com as regras invioláveis
| Regra | Como esta proposta cumpre |
|---|---|
| Sem avaliação individual nem comparação entre times | As contagens por equipe abaixo servem só para escolher o recorte e prever a regra de 20; nenhuma vira painel, série ou ranking. |
| BusinessMap e Acelerato nunca se misturam | §1 (Acelerato) e §2 (BusinessMap) são trilhos separados, com referência e versão de critério próprias. |
| Abaixo de 20 itens, não publicar | Sem mudança; §1.3 mostra quais equipes filtradas sozinhas não publicariam. |
| Histórico nunca sobrescrito | Acelerato: a releitura só acrescenta versões. BusinessMap: nome novo é vigência nova (`motivo = 'correcao'`). |
| Allow-list do Acelerato | Igual: nenhuma coluna nova. |
| Dúvida de regra vira pergunta | §3; as perguntas novas têm recomendação e não são decididas aqui. |

## 1. Acelerato: lista explícita do recorte "todos os times" (P-098-1 = a)

### 1.1 O que a saída mostra
- C-AC1: o tipo 23 "DSPD - SSSC" tem 6.957 chamados no total, 2.338 criados nos últimos 12 meses e 469 concluídos nas últimas 12 semanas.
- C-AC3 (tipo 23, todas as organizações "UNIFIQUE%"): **22 chaves de equipe**. A soma dá 6.955 de 6.957; os 2 restantes estão em organização fora do grupo e não entram no recorte.
- **Limite da saída:** C-AC3 agrupa por equipe sem separar a organização. Com o recorte só na organização 3 (decisão b), os números por equipe abaixo são **teto**, não o valor exato. A organização 3 tem 5.323 chamados (C-AC2a), menos que os 6.957 do tipo 23. Pode faltar uma parte grande (ver P-098-6).

### 1.2 Proposta para `docs/architecture/fontes/acelerato-dominio.json` (não gravada)
`tipo_recorte` e `organizacao_recorte` ficam como estão. Só `equipe` muda: de 3 para 22 chaves, todas as que aparecem com o tipo 23. Inclui também as que não têm chamado nos últimos 12 meses. Elas não mudam nenhum número, a lista fica literal ("todos") e não precisa de outra mudança de recorte se alguma voltar a ter chamado.

```json
"tipo_recorte": [
  { "codigo": "23", "rotulo": "DSPD - SSSC" }
],
"organizacao_recorte": [
  { "codigo": "3", "rotulo": "UNIFIQUE - DSPD SUSTENTAÇÃO E PEQUENAS MELHORIAS" }
],
"equipe": [
  { "codigo": "7",   "rotulo": "SSSC TOTVS" },
  { "codigo": "202", "rotulo": "SSSC INTERNO" },
  { "codigo": "9",   "rotulo": "SSSC SENIOR" },
  { "codigo": "8",   "rotulo": "UNIFIQUE MÓVEL - BTV" },
  { "codigo": "332", "rotulo": "SSSC FLUIG" },
  { "codigo": "145", "rotulo": "SEPR - PROJETOS" },
  { "codigo": "10",  "rotulo": "REMOVER EQUIPE" },
  { "codigo": "259", "rotulo": "SEPR - SSSC" },
  { "codigo": "165", "rotulo": "SSVO - MELHORIAS - INTEGRADOR PROTHEUS" },
  { "codigo": "194", "rotulo": "SSSC PROJETOS" },
  { "codigo": "103", "rotulo": "PROJETO NOVA ERA" },
  { "codigo": "6",   "rotulo": "TI INFRAESTRUTURA" },
  { "codigo": "318", "rotulo": "GOVERNANÇA DE TI" },
  { "codigo": "1",   "rotulo": "00. Geral" },
  { "codigo": "27",  "rotulo": "SEGURANÇA DA INFORMAÇÃO - GOVERNANÇA DE SI E PRIVACIDADE" },
  { "codigo": "129", "rotulo": "PROJETO NOVA ERA - FLUIG" },
  { "codigo": "196", "rotulo": "SSSC INFRA" },
  { "codigo": "205", "rotulo": "SSVO - UPDATES" },
  { "codigo": "229", "rotulo": "SSVO - SERVICEDESK - MINHA UNIFIQUE" },
  { "codigo": "261", "rotulo": "SEPR - SI" },
  { "codigo": "342", "rotulo": "SSSC PAYTRACK" },
  { "codigo": "343", "rotulo": "SSSC GUPY" }
]
```
Notas da lista:
- Na fonte, o rótulo da equipe 103 tem um espaço no fim. O rótulo vai sem esse espaço; a chave é o que filtra.
- Os rótulos 10 ("REMOVER EQUIPE") e 1 ("00. Geral") são marcadores do Acelerato, não times. Os dois não têm chamado nos últimos 12 meses. Entram pela literalidade de "todos"; o dono pode tirá-los sem nenhum efeito nos números.
- Nenhum dos 22 rótulos traz nome de pessoa. TOTVS, SENIOR, FLUIG, PAYTRACK, GUPY e PROTHEUS são nomes de produto ou fornecedor, não de cliente. O `security-engineer` confere a lista antes do `ac:ref-sync` (gatilho de dados pessoais, discovery §2.5).
- Trocar a lista muda o `recorte_sha256`. Até rodar `pnpm coleta ac --reconhecer-mudanca`, a coleta recusa com `parametros-mudaram` (discovery §2.1). É o comportamento esperado.

### 1.3 Volume e regra de 20 (teto, todas as organizações do grupo)
| Grupo | Chaves | Criados em 12 meses | Concluídos em 12 semanas |
|---|---|---|---|
| Recorte atual | 7, 9, 332 | 1.653 | 346 |
| Entram | 202 | 663 | 114 |
| Entram, poucos | 259, 145, 6, 318, 342, 343 | 20 | 9 |
| Entram, sem chamado em 12 meses | as outras 12 | 0 | 0 |
- O volume não preocupa: a releitura passa de cerca de 1,7 mil para cerca de 2,3 mil chamados em 12 meses. O risco R2 do discovery (memória da `varredura`) não se aplica neste recorte.
- O ganho real é a **SSSC INTERNO (202)**. Com filtro de uma equipe só, publicam estatística as equipes 7, 202, 9 e 332 (20 ou mais concluídos em 12 semanas). As demais caem abaixo de 20 e não publicam. A regra fica na biblioteca, sem mudança.
- **Ressalva:** é provável que a 202 esteja quase toda na organização 13 "UNIFIQUE - DSPD - INTERNO" (1.014 chamados em C-AC2a), fora do recorte de hoje. Se for isso, a lista acima com só a organização 3 traz pouco da 202, e "todos os times" fica quase igual a hoje. Por isso existe a P-098-6 e a consulta C-AC6.

### 1.4 Consultas que faltam (o dono roda; só leitura)
```sql
-- C-AC6. Tipo 23 por organização do grupo e equipe: separa o teto de C-AC3 por organização (P-098-6).
SELECT organizacao_key, equipe_key, equipe, COUNT(*) AS n,
       SUM(data_criacao >= DATE_SUB(CURRENT_DATE, INTERVAL 12 MONTH)) AS n_12m,
       SUM(data_pronto  >= DATE_SUB(CURRENT_DATE, INTERVAL 84 DAY))   AS n_fech_12s
  FROM ACELERATO_CHAMADOS
 WHERE tipo_ticket_key = 23 AND organizacao LIKE 'UNIFIQUE%'
 GROUP BY organizacao_key, equipe_key, equipe
 ORDER BY organizacao_key, n DESC;
```
Depois da P-098-6: C-AC5 (discovery §1.1) e as consultas 12a, 12b e §11 de `acelerato-listas.md`, com `tipo_ticket_key IN (23)`, `organizacao_key IN (<P-098-6>)` e `equipe_key IN (<as 22 chaves>)`. Elas trazem o vocabulário (etapas, status, prioridades, categorias e workflows) que entra no **mesmo** `ac:ref-sync` do recorte (risco R1 do discovery).

## 2. BusinessMap: dicionário de times e os 47 "Workflow <id>"

### 2.1 O que a saída mostra
- C-BM1 devolve exatamente **47 linhas**, os mesmos `time_id` 4 a 50 da migração 0019, na mesma ordem. `nome_longo = f` em todas, então todo nome cabe nos 80 caracteres de `ref_time.nome`. Todas são `nivel = story`.
- C-BM2 encontrou 3 nomes repetidos: "Relatórios e Indicadores - Dir. Financeira", "Falcon" e "5G BTV". Com esses nomes, dois times dariam o mesmo `slug` e o mesmo id de filtro (§2.3).
- C-BM3 encontrou 1 workflow de story sem time: quadro 79, workflow 333 "Pequenas Melhorias", vigente desde 2026-11-10. Os cards dele ficam fora de todo o fluxo (P-098-5).
- C-BM4: os 7 quadros (23, 24, 25, 27, 31, 35 e 79) têm cards. Não falta quadro, e a causa (4) do discovery está descartada.
- C-BM5: 13.007 stories têm time; 4.681 cards estão fora do fluxo. Esse número soma os workflows `fora` da 0019, os níveis acima de story e o workflow 333: a consulta não separa. Há 5 times sem nenhum card: os `time_id` 23, 24, 25, 27 e 43 (`cards_projetados = 0` em C-BM1).

### 2.2 Dicionário proposto (`time_id` → nome), para o dono revisar
Regras aplicadas: o nome é o do workflow vigente; o prefixo "[time] " sai (é marcação do quadro, não nome); os nomes que podem ser de pessoa ou cliente ficam `[revisar]`; os repetidos seguem a recomendação do §2.3. Os 3 times que já têm nome (1 Equipe de processos, 2 Arquitetura, 3 Auditoria PwC - ITGC) não mudam, e nenhum nome abaixo repete um deles.

| time_id | quadro | workflow | nome proposto | cards | nota |
|---|---|---|---|---|---|
| 4 | 23 | 267 | Desenvolvimento PM100 | 76 | |
| 5 | 23 | 255 | Sistemas Corporativos Adjacentes e Pequenas Melhorias | 459 | |
| 6 | 23 | 63 | Protheus | 526 | |
| 7 | 23 | 222 | Fluxo de Sustentação de Sistemas | 189 | |
| 8 | 23 | 264 | Squad Casos de IA | 66 | |
| 9 | 23 | 245 | Projeto IFRS16 - Parte II | 40 | |
| 10 | 23 | 221 | Relatórios e Indicadores - Dir. Financeira | 34 | repetido com o 25 (§2.3) |
| 11 | 23 | 269 | Projeto PMS | 33 | |
| 12 | 23 | 322 | Projeto WMS | 7 | |
| 13 | 24 | 249 | Projeto Faturamento Integrado | 12 | |
| 14 | 24 | 243 | Projeto Argus | 93 | |
| 15 | 24 | 251 | Projeto Telefonia/TV | 48 | |
| 16 | 24 | 271 | Projeto Hermes - AICC | 1 | |
| 17 | 24 | 177 | Falcon | 3877 | repetido com o 49 (§2.3) |
| 18 | 24 | 192 | Projeto Fluxo contratos - Fluig | 61 | |
| 19 | 24 | 232 | Projeto RGC | 32 | |
| 20 | 24 | 105 | 5G BTV | 72 | repetido com o 24 (§2.3) |
| 21 | 24 | 188 | IFRS16 | 14 | |
| 22 | 24 | 65 | [revisar] wf 65 | 10 | sigla curta; pode ser de cliente |
| 23 | 24 | 126 | [revisar] wf 126 | 0 | pode ser nome de empresa ou cliente |
| 24 | 24 | 127 | (§2.3) | 0 | repetido com o 20 |
| 25 | 24 | 220 | (§2.3) | 0 | repetido com o 10 |
| 26 | 25 | 191 | Time de Melhorias / Projetos | 1173 | |
| 27 | 25 | 266 | Devops | 0 | |
| 28 | 25 | 212 | Minha Unifique APP | 148 | |
| 29 | 25 | 231 | Novo Bilhetador | 27 | |
| 30 | 25 | 250 | Athena | 27 | nome de projeto, não de pessoa |
| 31 | 25 | 248 | Health Check | 37 | |
| 32 | 25 | 242 | Nova Central do Assinante | 51 | |
| 33 | 25 | 246 | Prometeu (Autenticador) | 25 | nome de projeto, não de pessoa |
| 34 | 25 | 223 | Novo Migrador | 48 | |
| 35 | 25 | 260 | API SIP | 8 | |
| 36 | 25 | 262 | Sustentação | 277 | nome genérico; o dono pode qualificar |
| 37 | 25 | 263 | IFS | 1 | |
| 38 | 27 | 208 | Unifique Móvel | 899 | sem "[time] " |
| 39 | 27 | 190 | Plataforma BOSS | 320 | sem "[time] " |
| 40 | 27 | 210 | MVNX | 848 | sem "[time] " |
| 41 | 27 | 233 | N3 | 13 | sem "[time] "; nome genérico |
| 42 | 31 | 76 | Analytics | 669 | |
| 43 | 31 | 199 | Melhorias | 0 | nome genérico |
| 44 | 31 | 202 | DataOps | 287 | |
| 45 | 31 | 206 | MLOps | 220 | |
| 46 | 31 | 324 | Projeto WebChat | 182 | |
| 47 | 31 | 326 | AI Agent Factory | 62 | |
| 48 | 31 | 205 | Chatbot | 90 | |
| 49 | 79 | 311 | (§2.3) | 1185 | repetido com o 17 |
| 50 | 79 | 328 | Falcon - IA | 117 | |

A tabela é o conteúdo do dicionário. O **veículo** continua o do discovery §4.1: uma migração `00NN_bm_nomes_times` com esta lista fechada (via A). Um dicionário de times sincronizado pelo `bm:ref-sync` (via C) seria mecanismo novo, e nada na saída mostra necessidade dele: os nomes mudam uma vez, por correção. A via C só volta pelo critério de reversão R5 do discovery. Se o dono preferir o `bm:ref-sync`, o conteúdo é o mesmo, mas a escolha pede ADR com "Por que o existente não basta".

### 2.3 Nomes repetidos (decisão do dono, P-098-7)
| Par | Cards | Recomendação |
|---|---|---|
| 10 (wf 221, q23) e 25 (wf 220, q24): "Relatórios e Indicadores - Dir. Financeira" | 34 e 0 | Unificar: o workflow 220 passa a apontar para o time 10 (nova vigência em `ref_time_workflow`, `motivo = 'correcao'`) e o time 25 fica `ativo = false`. O 25 não tem card, então nenhum número muda, e o filtro perde uma entrada vazia. |
| 20 (wf 105) e 24 (wf 127), os dois no q24: "5G BTV" | 72 e 0 | Igual: o workflow 127 aponta para o time 20 e o time 24 fica inativo. |
| 17 (wf 177, q24) e 49 (wf 311, q79): "Falcon" | 3.877 e 1.185 | Os dois têm cards, e unificar mudaria a população do filtro "Falcon". Isso é regra de negócio e não se infere. **Recomendação:** times separados, com um qualificador escolhido pelo dono; sugestão neutra "Falcon (quadro 24)" e "Falcon (quadro 79)". Unificar só se o dono disser que é o mesmo time; nesse caso, a mudança leva versão de critério com marca na visão filtrada. |

### 2.4 Validações que a migração do B1 faz antes de gravar (do discovery §4.2, com o que a saída confirmou)
- Os 47 `time_id` (4 a 50) existem, estão vigentes e têm o nome `Workflow <id>`.
- O nome não é vazio, tem até 80 caracteres (confirmado) e não contém `[revisar]` (a migração falha se sobrar algum).
- `slug(nome)` é único entre os times ativos (os repetidos do §2.3 resolvidos).
- Depois de gravar: `bm:projetar --reconstruir` (B2) e de novo C-BM1 e C-BM5. Os times com nome novo continuam com `cards_projetados` > 0, e `times_sem_card` cai de 5 para 3 se as duas unificações forem aceitas.

## 3. Perguntas P-098-2 a P-098-5 (e duas novas)
| Pergunta | A saída responde? | Situação e recomendação |
|---|---|---|
| P-098-2: série histórica da Sustentação recalculada inteira ou passado só SSSC | Não (é regra de negócio) | **Segue com o dono.** A decisão de 2026-11-12 07:50 ("1 e2") cobre a consulta e a P-098-1, não a P-098-2. Recomendação: recalcular a série inteira, com a marca `098:recorte-todos-os-times` na data da mudança. |
| P-098-3: natureza, prioridade P1 a P5 e etapas finais e de espera dos times novos | Em parte | B5-a mostra os workflows do Acelerato e as etapas deles, mas não diz quais workflows as equipes novas usam no recorte. **Segue com o dono**, depois de C-AC5, 12a e 12b no recorte decidido (§1.4). Recomendação: responder sobre essa saída; sem resposta, o time novo entra com esses campos nulos e contados, e o painel não se publica sem o dono ter visto a contagem. |
| P-098-4: em que tela o dono viu "só SSC" | **Sim** | C-BM4 descarta quadro faltando. C-BM3 mostra só 1 workflow sem time, criado em 2026-11-10, depois da queixa. Então o "só SSC" é o recorte do Acelerato (resolvido pelo §1) somado aos 47 nomes provisórios (resolvidos pelo §2). Recomendação: **fechar sem perguntar** ao dono. |
| P-098-5: workflows de story sem time (C-BM3) | A saída diz quais são | Só o workflow 333 "Pequenas Melhorias" (quadro 79). **Segue com o dono** (um item). Recomendação: time próprio, com o mesmo nome, pela regra já decidida H-21 = A ("um time cada" para workflow de time), que o dono confirma. O nome não colide com "Melhorias" (time 43). Entra no mesmo PR do B1. |
| **P-098-6 (nova):** "organizações do DSPD" é só a 3 (decisão b de 2026-11-01) ou inclui a 13 "UNIFIQUE - DSPD - INTERNO" e a 8 "UNIFIQUE - DSPD - ESCRITORIO DE PROJETO"? | Não | Recomendação: o dono decide com C-AC6 na mão. Se a SSSC INTERNO estiver na organização 13, manter só a 3 esvazia o "todos os times". Até lá, o recorte de organização fica como a decisão b. |
| **P-098-7 (nova):** nomes repetidos no BusinessMap (§2.3) | A saída diz quais são | Recomendação: unificar os dois pares sem card; manter o Falcon separado, com qualificador. |

Também falta a revisão dos `[revisar]` (time 22, wf 65; time 23, wf 126): o dono dá o nome ou um rótulo genérico.

## 4. Lotes seguintes (atualiza o discovery §5)
| Lote | Agente | Escopo | Pode começar quando | Gatilho de segurança |
|---|---|---|---|---|
| D2 | dono | Roda C-AC6; responde P-098-6 e P-098-7; nomeia ou rotula os 2 `[revisar]`; confirma o 333 (P-098-5) | já | não |
| D3 | dono | Roda C-AC5, 12a, 12b e §11 no recorte decidido; responde P-098-2 e P-098-3 | depois de D2 (P-098-6) | não |
| B1 | node-backend | Migração `00NN_bm_nomes_times`: 47 nomes do §2.2, unificações do §2.3, linha do workflow 333 em `ref_time_workflow`, versão de critério `098-E4:nomes-dos-times` sem métrica; testes de vigência, unicidade de slug, tamanho e ausência de `[revisar]` | depois de D2 (não espera o 097) | sim: banco e dados pessoais; o `security-engineer` revisa a lista no PR |
| B2 | dono + tech-lead | `bm:projetar --reconstruir`; conferir C-BM1 e C-BM5 | depois do B1 na base | não |
| A1 | software-architect | `acelerato-dominio.json` com o recorte do §1.2 (organizações pela P-098-6) e o vocabulário de D3; `acelerato-listas.md`; ADR que revê a D-8 e a população "DSPD-SSSC" do briefing | depois de D3 | sim: dados pessoais (nomes) |
| A2 a A4 | node-backend, react-frontend, dono + tech-lead | Como no discovery §5 | depois de A1 e dos lotes L7a e L7b do 097 na `develop` | como no discovery |

- **Paralelo:** o trilho B (B1, depois B2) só depende da revisão do dono (D2) e pode andar enquanto o trilho A espera D3 e o 097. O QA prepara os casos de B1 desde já: vigência, slug único, unificação sem mudança de número e reprojeção.
- **Afrouxa alguma regra?** Não. Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda, e a allow-list fica igual. A via A usa o mecanismo da 0019, e o recorte usa o `ac:ref-sync` existente.
