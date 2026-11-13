# 099: leitura das saídas das consultas rodadas pelo dono em 2026-11-12, por métrica (E3.23)

- **Propósito:** ler B2-a a B6-c e Q-RO-2 a Q-RO-11 contra `099-revisao-campos.md`, `099-dado-real-operacional.md` e `099-o12-deadline.md` (com a Q-099-23 = AAA) e dizer, por métrica, o que destrava, o que bloqueia e o próximo lote com o agente. Regra de negócio em dúvida vira pergunta ao dono, com recomendação (§5).
- **Base lida:** a saída filtrada do comando `consultas:098-099` (fora do repositório, 30 de 31 consultas ok), só as seções B2-a a B6-c e Q-RO-1 a Q-RO-11; as três análises acima; as decisões do dono do pedido 099 (Q-099-4 a Q-099-11, Q-099-13 a Q-099-21, Q-099-23 e as de 10:09 a 10:33); e, só leitura, na `develop` (worktree 041): `server/src/modulos/acelerato/{listas-fechadas,normalizador}.ts`, `server/src/modulos/businessmap/{allow-list,staging,coleta,responsaveis}.ts`, `packages/metricas/src/businessmap/o14.ts`. As seções C-AC e C-BM são do pedido 098 e ficam fora. **Não li a base real nem `.env` e não rodei nada.** Nenhum nome de pessoa nem texto livre está neste arquivo; os nomes de workflow e de etapa são nomes de domínio.
- **Estado:** proposta. Nenhuma linha de código muda por esta leitura.
- **Afrouxa?** Não. Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai. Três decisões do dono (Q-099-18, Q-099-20 e a parte "Pendente" da Q-099-21) e uma do D3 (jornada) voltam a ele porque o dado real contradiz a premissa delas; nenhuma é trocada aqui.

## 0. Resumo para o dono

1. **Destravam já, só com código:** O12 (projeção do prazo, C2a), O16 (criticidade como severidade, C8a), O25 (portão, A3), S1 primeiro atendimento (projeção, D4) e a parte decidida da S9 (esperas pelas etapas, D5a).
2. **O Acelerato já tem o fluxo do PROC em produção** num workflow de incidentes novo (etapas Novo, Em triagem, Em Diagnóstico, Em Atendimento N1 a N3, Pendente, Aguardando Validação, Encerrado) e num workflow de Problemas. Os campos do briefing estão lá e são preenchidos em quase toda passagem: Motivo da Escalação, Motivo de Encerramento, Motivo de Pendência, Previsão de retorno, Prioridade ajustada manualmente, Avaliação de Problema. Isso muda a recomendação de S5, S6, S7, S9 e S11: o motivo deixa de ser "sem dado real" e passa a vir do campo nativo (§5, Q-099-26 a Q-099-30).
3. **Dois defeitos do código apareceram nas saídas:** (a) três campos do Acelerato têm dois-pontos no nome real ("Motivo da Escalação:", "Previsão de retorno:", "Se a prioridade foi ajustada, justifique:") e o código os procura sem os dois-pontos, por isso nunca são lidos; (b) a troca de responsável (O26) nunca é calculada pela coleta (Q-RO-4: 0 de 109867 revisões), ao contrário do que o plano supunha.
4. **S1: os prazos gravados nos chamados não batem com a matriz do PROC** fora da escala P1 a P5 (96% dos chamados), e a própria escala P mostra o dia útil do Acelerato com 9 h, não 8 h. A Q-099-5a manda essa divergência ao dono (Q-099-24).
5. **Ficam bloqueados:** O8, O20 e O21 (a Q-RO-1 falhou, E3.24); O14 (falta a B3-a, fora do comando); O24 (falta o diagnóstico de tags e a Q-099-22); O18 (falta escolher o tipo de vínculo, consulta Q-RO-5b); O15 e O22 (sem mudança: campo da WS1 e spike de comentários).

## 1. O que rodou e o que faltou

| Consulta | Situação | Efeito |
|---|---|---|
| Q-RO-1 (O20, O21, O8) | **falhou** (código 3) | A1, A2 e A4 esperam a nova rodada (E3.24, devops-engineer). O código dos lotes pode ser escrito em paralelo; o PR de portão só mescla com a saída |
| Q-RO-6c e Q-RO-6d (forma e mudança do `deadline`) | **não estão no comando** (desenhadas depois do E3.1) | Q-RO-6d fica coberta pela B4-a (18 stories com prazo mudado). A Q-RO-6c é substituída pela contagem `deadline_fora_da_forma` da primeira projeção do C2a (§2, O12) |
| B1, B3-a, B3-b | fora do comando (precisam de API ou de `bm:diagnostico`) | O24 e O14 seguem esperando |
| Q-RO-6 (campos T1.3) | 0 em todas as colunas | Esperado: nenhum campo da T1.3 existe, e o `deadline` e a `priority` ainda não são projetados |
| Q-RO-8 (listas carregadas) | só `ref_alvo_prioridade` = 0; nenhuma linha `cpe_*`, `etapa_fluxo` nem `campo_customizado` | Esperado: D3 não está na base real e o D1 não foi feito. Explica os zeros da Q-RO-7 (valor fora de domínio vazio vira nulo) |

## 2. Por métrica

### 2.1 BusinessMap

| Métrica | O que as saídas mostram | Destrava | Bloqueia | Próximo lote (agente) |
|---|---|---|---|---|
| **O12** Acordos e vencidos | B4-a: 1639 de 13007 stories (12,6%) têm prazo em alguma versão; só 18 tiveram o prazo mudado. Q-RO-6b: 2622 cards de qualquer nível com prazo | C2a, C2b e C2c (Q-099-23 = AAA respondida). A escolha (a) = prazo atual quase não muda o número (18 cards) | Q-RO-6c não rodou. **Proposta:** o C2a não espera por ela, porque o parse estrito do §2 de `099-o12-deadline.md` já põe nulo e conta `deadline_fora_da_forma` em toda forma que não seja data; o C3 é que para se essa contagem passar de 0 com data e hora. Risco de volume: com 12,6% das stories com prazo, o % de vencidos pode sair "insuficiente" (abaixo de 20) em vários meses; a Q-RO-6b revista, rodada depois do C2a, mede | **C2a** (node-backend; confirmação de uma linha do security-engineer, §5 do desenho) e **C2c** (ux-designer) em paralelo; depois **C2b** (node-backend e react-frontend); **C3** (node-backend, qa) após a Q-RO-6b revista |
| **O16** Estoque e idade de bugs | B2-a: a criticidade chega como código 1 a 4 (não como Critical, High, Average, Low). Bugs: Bug interno 805, 146, 936, 11 e 37 nulos; Defeito em produção 993, 70, 154, 12 e 10 nulos. B2-b: só 5 de 18654 cards mudaram a criticidade depois de criados | C8a. Valores espalhados nos bugs: a criticidade é usada (o caso "quase tudo no padrão" da Q-099-15 b não vale para os bugs em geral). Nulo (47) vai a "Sem severidade" | **Qual código é qual nível** não se infere: o node-backend confere na documentação da API v2 (campo `priority` do card) ou o dono abre um card de cada código na tela. Se um código for o padrão da ferramenta e passar de metade de um tipo, aplica-se a nota decidida na Q-099-15 b | **C8a** (node-backend): de-para versionado código → Crítica, Alta, Média, Baixa, pelo fato conferido; versão de critério `afeta = ['O16', 'VISAO_GERAL']` se a Visão geral ler o O16. Depois **C8** (node-backend, qa) |
| **O14** Origem da demanda | B3-c: 2104 de 13007 stories (16%) têm um projeto ancestral; 461 projetos | Nada ainda | B3-a (tipo e id dos campos Diretoria e Gerência, `pnpm run bm:diagnostico`, pelo dono) e B3-b. Com 84% das stories em "sem área" (decidido: nunca inferida), o cartão precisa declarar a base; vai ao UX no C7 | Dono roda a **B3-a**; depois **C1b** (node-backend, com o modelo de ameaças do security-engineer) e **C7** |
| **O24** Ordem de chegada | Q-RO-6: classe 0 (esperado) | Nada | T0 (Q-099-22, grafia das tags) e T1 (diagnóstico de `/tags`, nome do campo `tag_ids` ou `labels`) de `099-classe-por-tag.md` | Sem mudança: **T0** (dono) e **T1** (node-backend) |
| **O8**, **O20**, **O21** | Q-RO-1 falhou | Nada novo | E3.24 | **E3.24** (devops-engineer); **A1, A2, A4** (node-backend) podem ser escritos já e mesclam depois da saída |
| **O25** Descarte | Q-RO-2 (84 dias): 327 descartados nativos em 4000 encerrados ou arquivados; 0 excluídos. Por tipo: Trabalho de produto 241 de 2736, Bug interno 44 de 781, Defeito 22 de 440, Dívida técnica 14 de 32, Melhoria 6 de 11 | **A3** | Nenhum. Melhoria (11) fica "insuficiente" pela regra dos 20, sem mudança | **A3** (node-backend, qa) |
| **O26** Passagens de mão | Q-RO-4: 109867 revisões, **0** com o campo `troca_responsavel` | Nada | **Defeito de premissa:** a coleta grava só transições (`coleta.ts:242`, tipo `transicao`); `trocaResponsavel` nunca é passado a `gravarStgRevision` e não existe a função que o calcula (`staging.ts:48`). O B1 do plano ("a coleta já traz") não vale. A base tem outra fonte: os conjuntos de responsáveis por versão em `dim_card_versao.responsaveis` (`responsaveis.ts`), com a precisão da frequência da coleta | Pergunta **Q-099-25** (§5) e consulta **Q-RO-4b** (§4); depois B1 refeito |
| **O18** Entregas com e sem bug | Q-RO-5 (versões): child 22397, parent 15157, relative 14426, successor 936, predecessor 821. Nenhum tipo próprio de "bug" | Nada | Q-099-6 = A pede ao dono o tipo de vínculo; a contagem geral não mostra que tipo os bugs usam para apontar a entrega | Consulta **Q-RO-5b** (§4); depois **Q-099-31** (§5); depois **B3** e **B4** |
| **O15** Onde os bugs são encontrados | Q-RO-6: `fase_deteccao` 0 | Nada | Campo da WS1 (C0), sem mudança. Sugestão: no T0 da classe por tag, perguntar ao dono se a fase de detecção também vem por tag | sem lote |
| **O22** Primeiro toque | sem consulta neste lote | — | Spike B5, sem mudança | sem mudança |

### 2.2 Acelerato

| Métrica | O que as saídas mostram | Destrava | Bloqueia | Próximo lote (agente) |
|---|---|---|---|---|
| **S1** Primeiro atendimento e restauração | Q-RO-11 (5155 chamados no recorte): 4828 têm prazo gravado e **todos** têm `data_primeiro_comentario`. Escala P1 a P5: 170 chamados, prazos iguais aos da matriz com **dia útil de 9 h** (P3 1080 min = 2 × 9 h; P4 2700 = 5 × 9 h; P5 540 e 5400). Famílias da D-12 (SSSC e DSPD, INCIDENTE e REQUISIÇÃO): 4658 chamados, primeiro atendimento sempre 120 min e restauração de 480 a 5400 min, **diferente da matriz** depois do de-para da D-12 (ex.: URGENTE → P1: gravado 120 e 960; matriz 15 e 240). "SSSC - PADRAO": 132000 min. Q-RO-8: alvos 0 | **D4** (projeção de `primeiro_atendimento_em` pela Q-099-5b = A): cobertura de 100% onde há SLA; a coluna já está na lista lida (`listas-fechadas.ts:20`) | A Q-099-5a manda divergência ao dono: **Q-099-24** (a) alvo das famílias e (b) jornada de 8 h do D3 contra os 9 h do Acelerato. O D3 (8 h) não deve ir à base real antes da (b) | **D4** (node-backend) já; consulta **Q-RO-12** (§4) para a unidade; depois D3 ajustado ou mantido pela Q-099-24 |
| **S5** Motivos da escalação | B5-b: o campo existe como **"Motivo da Escalação:"** (com dois-pontos) na etapa Em Diagnóstico do workflow de incidentes do PROC, 81 preenchidos (78 chamados passaram pela etapa). B6-a: "Qual suporte foi acionado?" é **TEXT** (texto livre). Q-RO-7: `motivo_escalacao` 0; `nivel_resolucao` 102 de 331 (31%) | Nada sem a correção do nome | (1) Nome sem dois-pontos no código (`listas-fechadas.ts:41`); (2) domínio `cpe_motivo_escalacao` vazio; (3) a Q-099-18 = A foi decidida porque "o motivo não tem equivalente", e agora tem: **Q-099-26**. O destino da escalação não pode vir de "Qual suporte foi acionado?" (texto livre): só das etapas N2, N3 e Aguardando Suporte Terceiros | **D1a** (node-backend, security-engineer): nomes exatos com dois-pontos e "Qual suporte foi acionado?" fora da lista (ou só `preenchido`); **B6-d** (§4) para os valores; **D1**; **D2** |
| **S6** Motivos de encerramento | B6-a: "Motivo de Encerramento" é SELECT, 194 preenchidos (Encerrado do workflow do PROC 121, Em triagem 64, Problemas 9); "Categoria de solução" é SELECT, 4056 de 6183 preenchidos (encerramento dos workflows antigos) | Responde as condições da Q-099-17 | Q-099-17 (agora **Q-099-27** com as saídas) e o domínio (B6-d) | **B6-d**, **D1**, **D2** |
| **S7** Reclassificação | B6-c: só 3 de 5127 chamados mudaram de prioridade entre versões (a opção A da Q-099-19 quase não tem sinal). B5-b: "Prioridade ajustada manualmente?" na etapa Em triagem do PROC, 181 preenchidos (180 passagens); "Classifique o chamado no Tipo de Prioridade corretamente!", 189 e 23; "Se a prioridade foi ajustada, justifique:" (com dois-pontos), 180 | Responde a condição da Q-099-19 | Q-099-19 (agora **Q-099-28**), domínio (B6-d) e o nome da justificativa (D1a) | **D1a**, **B6-d**, **D1**, **D2** (interruptor `AJUSTE_PRIORIDADE_COM_FONTE` com versão de critério `afeta = ['S3', 'S7']`) |
| **S9** Tempo em pendência | Q-RO-9 (toda a base): Aguardando Solicitante 2482, Suporte Terceiros 563, **Equipe Interna 463**, Aguardando validação 105, Pendente 61, Aprovação 20, atribuição 10, Validação de Prioridade 7, Mudança 5, Fornecedor 3, Janela de Mudança 1. B5-b: "Motivo de Pendência" (SELECT) na etapa Pendente, 99 preenchidos (96 passagens); "Previsão de retorno:" (com dois-pontos), 98 | **D5a**: as esperas já decididas (Solicitante, Suporte Terceiros, Fornecedor, Janela de Mudança; Pendente como pendência), versão de critério `afeta = ['S1', 'S9']` | Q-099-8 (Equipe Interna, 463 chamados, o maior volume em aberto) e as três da Q-099-21 que ficaram com o dono (Aprovação 20, Mudança 5, Data Acordada). O motivo da etapa Pendente pode vir do campo nativo em vez de "não classificado": **Q-099-30**. A previsão hoje sai 0 pelo nome sem dois-pontos (D1a) | **D5a** (node-backend, qa) já; o motivo da Pendente depois do D1 |
| **S11** Avaliação de Problema | B6-b (84 dias): **nenhum chamado passou pela etapa Causa Raiz**; Revisão 106. B5-b: "Avaliação de Problema" (SELECT) na etapa Encerrado do PROC, 121 preenchidos (140 passagens) | Nada | A Q-099-20 = A (etapa Causa Raiz) deixaria a base vazia na janela atual: **Q-099-29**. Base pequena: P1 9 e P2 58 chamados na escala P em toda a base, então o S11 sai "insuficiente" em muitas janelas | **B6-d**, **D1**, **D6** depois da Q-099-29 |
| **S12** Volume por sistema | sem consulta neste lote | — | — | **D9** (já livre pela Q-099-4 = A) |
| **O17** Defeitos por sistema | Q-RO-10a: nenhum campo de causa nos campos personalizados. Q-RO-10b: "Causa raiz" só como campo de etapa do workflow de Problemas (15 ocorrências, 8 preenchidas) | Confirma a Q-099-7 = B' e o E3.20 entregue (por sistema; causa raiz sem dado real) | O Registro de Problemas existe (workflow de Problemas), mas o vínculo com o incidente não foi visto e 8 preenchidos ficam abaixo de 20. A B' não reabre | sem lote novo |

## 3. Achados transversais

1. **Fluxo do PROC em produção (critério de reversão 4 de `099-revisao-campos.md` §10, em parte).** O workflow de incidentes com chaves de etapa 3307 a 3316 e o de Problemas (3319 a 3328) seguem o PROC; na janela de 84 dias, os incidentes passam por ele (B6-b: Aguardando validação 100, Pendente 60, Aguardando atribuição 8). Os campos do briefing estão preenchidos em quase toda passagem (razão preenchidos ÷ passagens entre 0,86 e 1,04). Os workflows antigos (DSPD-SUSTENTAÇÃO, SSSC - INCIDENTE e SSSC - REQUISIÇÕES) seguem com as requisições e o histórico. Consequência: S5, S6, S7, S9 e S11 passam a ter fonte nativa a partir da vigência do workflow novo, com versão de critério marcada no gráfico; antes dela, vale o que o dono já decidiu ou "sem dado real". A data de início do workflow sai da consulta B5-c (§4).
2. **Nomes com dois-pontos.** "Motivo da Escalação:", "Previsão de retorno:" e "Se a prioridade foi ajustada, justifique:" estão assim na fonte; `CAMPOS_ETAPA_F3` (`listas-fechadas.ts:41`, `:48`, `:49`) usa os nomes sem dois-pontos, tirados de `acelerato-listas.md`. A B6-a deste arquiteto copiou o mesmo erro e não achou o campo de escalação. Correção no D1a; mudar a lista é mudança de critério (hash da coleta) e o dono roda `--reconhecer-mudanca`.
3. **"Qual suporte foi acionado?" é texto livre** (B6-a, TEXT) e está na lista como `lista` (`listas-fechadas.ts:42`). Com o domínio vazio sai nulo (seguro hoje), mas carregar um domínio com valores desse campo poria texto livre na base. O D1a o tira da lista ou o passa a `preenchido`, com o security-engineer.
4. **Campo presente não é etapa percorrida.** Os campos de uma etapa aparecem em muito mais chamados do que os que passaram por ela (ex.: chave 3240, 1842 ocorrências contra 212 passagens pela Causa Raiz). Toda métrica que depende de "passou pela etapa" lê `fato_etapa_chamado`, nunca a presença do campo; só o valor preenchido conta.
5. **Ordem das etapas (AP-099-1).** A B5-a mostra posições que variam dentro do mesmo workflow (ex.: Concluído da DSPD-SUSTENTAÇÃO entre 2 e 16): o array é o caminho de cada chamado, não o desenho, e **não** substitui a proposta do §4 da revisão. A B5-b mostra que, dentro de um mesmo workflow, só um campo aparece em duas etapas: "Motivo de Encerramento" (Em triagem 3308 e Encerrado 3316); o §4 já põe Encerrado depois, então vale o do encerramento. As etapas dos workflows pequenos que faltam no §4 (DSPD-DEV, GMUD, SSSC-DEV, com no máximo 9 chamados) não decidem nada (nenhum campo repetido) e entram no fim da fase delas, sem escolha.
6. **Defeito de premissa no O26** (§2.1): o plano supôs dado que a coleta nunca gravou. Lição para os próximos planos: "a coleta já traz" só depois de uma consulta mostrar o campo, como no molde de portão.

## 4. Consultas novas (só leitura; só contagens, salvo a B6-d)

O devops-engineer as acrescenta ao comando do E3.1, com o security-engineer nas marcadas com (S); o node-backend confere os nomes marcados com (\*). A Q-RO-6b revista e a Q-RO-6c de `099-o12-deadline.md` §6 entram também (a 6b é condição do C3).

```sql
-- Q-RO-4b (O26, Q-099-25) (*) (S: lê coluna de pessoa; sai só contagem): cards com mais de um conjunto de responsáveis entre versões
SELECT COUNT(*) AS cards_com_responsavel, COUNT(*) FILTER (WHERE n > 1) AS com_troca, SUM(n - 1) AS trocas_vistas
  FROM (SELECT card_id, COUNT(DISTINCT responsaveis) AS n
          FROM dspd_bm.dim_card_versao WHERE responsaveis IS NOT NULL GROUP BY card_id) x;

-- Q-RO-5b (O18, Q-099-31) (*): tipo de vínculo usado pelos bugs e o que fica do outro lado (última versão de cada card)
WITH ultima AS (SELECT DISTINCT ON (id_origem) id_origem, payload FROM dspd_bm.stg_card ORDER BY id_origem, stg_sk DESC)
SELECT d.tipo AS tipo_bug, l->>'link_type' AS tipo_vinculo, a.granularidade AS nivel_ligado, a.tipo AS tipo_ligado, COUNT(*) AS n
  FROM ultima u
  JOIN dspd_bm.dim_card d ON d.card_id = u.id_origem
  CROSS JOIN jsonb_array_elements(COALESCE(u.payload->'linked_cards', '[]'::jsonb)) l
  LEFT JOIN dspd_bm.dim_card a ON a.card_id::text = l->>'card_id'
 WHERE d.tipo IN ('Bug interno', 'Defeito em produção') AND d.granularidade = 'story' AND d.excluido_em IS NULL
 GROUP BY 1, 2, 3, 4 ORDER BY 5 DESC;
```

```sql
-- MySQL, conta só leitura (ADR 0023), recorte das consultas B5 e B6.
-- B5-c (*): chamados por workflow e mês de criação (data de início do workflow do PROC)
SELECT JSON_UNQUOTE(JSON_EXTRACT(c.estatisticas, '$.workflow.etapas[0].descricaoWorkflow')) AS workflow,
       DATE_FORMAT(c.data_criacao, '%Y-%m') AS mes, COUNT(*) AS n
  FROM ACELERATO_CHAMADOS c
 WHERE c.tipo_ticket = 'DSPD - SSSC' AND c.equipe IN ('SSSC TOTVS', 'SSSC SENIOR', 'SSSC FLUIG')
   AND c.organizacao LIKE 'UNIFIQUE - DSPD%' AND c.data_criacao >= NOW() - INTERVAL 18 MONTH
 GROUP BY 1, 2 ORDER BY 2, 1;

-- B6-a2: tipo dos campos que a B6-a não achou (nomes exatos, com dois-pontos)
--   mesma consulta da B6-a com f.nome IN ('Motivo da Escalação:', 'Previsão de retorno:', 'Se a prioridade foi ajustada, justifique:',
--   'Prioridade ajustada manualmente', 'Motivo de encerramento')

-- B6-d (S): valores das listas (SELECT) dos campos de etapa, com contagem; são opções da ferramenta, não texto livre.
-- O dono apaga da saída qualquer valor que traga nome de pessoa e avisa (fica fora do domínio).
SELECT f.nome, f.kanban_status_key, f.valor, COUNT(*) AS n
  FROM ACELERATO_CHAMADOS c,
       JSON_TABLE(c.campos_personalizados_etapa, '$[*]' COLUMNS (
         nome VARCHAR(255) PATH '$.nome', tipo VARCHAR(60) PATH '$.tipo',
         kanban_status_key BIGINT PATH '$.kanbanStatusKey' NULL ON ERROR,
         valor VARCHAR(255) PATH '$.valor' NULL ON ERROR)) f
 WHERE c.tipo_ticket = 'DSPD - SSSC' AND c.equipe IN ('SSSC TOTVS', 'SSSC SENIOR', 'SSSC FLUIG')
   AND c.organizacao LIKE 'UNIFIQUE - DSPD%' AND f.tipo = 'SELECT' AND f.valor IS NOT NULL AND f.valor <> ''
   AND f.nome IN ('Motivo da Escalação:', 'Motivo de Encerramento', 'Categoria de solução', 'Motivo de Pendência',
                  'Avaliação de Problema', 'Prioridade ajustada manualmente?',
                  'Classifique o chamado no Tipo de Prioridade corretamente!')
 GROUP BY f.nome, f.kanban_status_key, f.valor ORDER BY f.nome, n DESC;

-- Q-RO-12 (S1, Q-099-24 e reabertura da Q-099-11) (*): em que unidade o Acelerato mede o primeiro atendimento, por prioridade
SELECT prioridade, COUNT(*) AS n,
       SUM(ABS(sla_pa_tempo_min - TIMESTAMPDIFF(MINUTE, data_criacao, data_primeiro_comentario)) <= 1) AS bate_corrido,
       SUM(ABS(sla_pa_tempo_min - primeiro_comentario_min_uteis) <= 1) AS bate_util_da_ferramenta
  FROM ACELERATO_CHAMADOS
 WHERE tipo_ticket = 'DSPD - SSSC' AND equipe IN ('SSSC TOTVS', 'SSSC SENIOR', 'SSSC FLUIG') AND organizacao LIKE 'UNIFIQUE - DSPD%'
   AND sla_pa_tempo_min IS NOT NULL AND data_primeiro_comentario IS NOT NULL
 GROUP BY prioridade ORDER BY prioridade;
```

## 5. Perguntas ao dono (cada uma com recomendação)

- **Q-099-24. S1: alvos que não batem com o prazo gravado no chamado** (cláusula da Q-099-5a).
  (a) **Chamados das famílias SSSC e DSPD (96% da base).** O de-para da D-12 leva URGENTE a P1, ALTA a P2, MÉDIA a P3, NORMAL a P4, BAIXA a P5, mas os prazos gravados nesses chamados são outros (primeiro atendimento sempre 2 h; restauração de 8 h a 90 h). (A) Medir todos pela matriz do PROC, como decidido (as famílias pareceriam fora do prazo por um alvo que não valia quando foram atendidas). (B) Medir todos pelo prazo gravado em cada chamado. (C) Matriz do PROC para a escala P1 a P5 (os prazos gravados batem com ela) e prazo gravado para as famílias. **Recomendação: C**, com a parte "cumprimento" das famílias "sem dado real" até a Q-RO-12 dizer a unidade do prazo gravado; os percentis de tempo saem para todos já. **Reabre se:** a Q-RO-12 mostrar que o prazo gravado das famílias não segue unidade nenhuma de forma estável.
  (b) **Jornada do dia útil.** O Acelerato grava os prazos em dias úteis da escala P com 9 h por dia (2 dias = 18 h); o D3 converteu com 8 h (2 dias = 16 h), pela convenção do calendário. (A) 9 h, a jornada configurada na ferramenta. (B) 8 h, a do calendário do projeto. **Recomendação: A se a jornada do time de sustentação for de 9 h**, o que só o dono confirma; a correção é nova vigência no arquivo de alvos, nunca UPDATE.
- **Q-099-25. O26: de onde contar as passagens de mão.** A coleta nunca calculou a troca por revisão. (A) Contar as mudanças do conjunto de responsáveis entre versões do card que a base já guarda (precisão da frequência da coleta: duas trocas entre duas coletas contam como uma; só desde o início da coleta), com a nota de precisão no cartão. (B) Coletar o histórico de revisões da API e calcular a troca na fronteira (lote de fronteira e de dado de pessoa, com spike, segurança e releitura de 18 mil cards). **Recomendação: A**, com a Q-RO-4b antes; B só se a Q-RO-4b mostrar troca em menos de 5% dos cards entregues (sinal fraco demais).
- **Q-099-26. S5: motivo da escalação pelo campo nativo** (revê a Q-099-18 = A, decidida porque "o motivo não tem equivalente"). (A) Manter: S5 pelo destino, motivo "sem dado real". (B) Motivo pelo campo "Motivo da Escalação:" do workflow do PROC, a partir da vigência dele, e "sem dado real" antes. **Recomendação: B**, porque o campo existe e é preenchido em toda passagem pela etapa.
- **Q-099-27. S6: motivo de encerramento** (fecha a Q-099-17 com as saídas). (A) "Categoria de solução" para todos, por de-para aos 5 motivos do briefing. (B) "Motivo de Encerramento" nativo no workflow do PROC, a partir da vigência dele; antes, "sem dado real". (C) B, e "Categoria de solução" por de-para para os chamados dos workflows antigos. **Recomendação: B**, com a C decidida depois de ver os valores da "Categoria de solução" na B6-d (só se cada valor cair sem dúvida num dos 5 motivos).
- **Q-099-28. S7: prioridade ajustada** (fecha a Q-099-19). (A) Mudança da prioridade entre versões (3 em 5127: quase sem sinal). (D) O campo nativo "Prioridade ajustada manualmente?" e a justificativa (só se foi preenchida) no workflow do PROC, a partir da vigência dele. **Recomendação: D.** **Reabre se:** a automação da matriz de prioridade (T4.3) entrar em produção.
- **Q-099-29. S11: avaliação de problema** (revê a Q-099-20 = A). Na janela atual nenhum chamado passa pela etapa Causa Raiz; o workflow do PROC tem o campo "Avaliação de Problema" no encerramento. (A) Manter a etapa Causa Raiz (base vazia hoje). (B) Campo nativo a partir da vigência do workflow do PROC e etapa Causa Raiz antes dela, com versão de critério. **Recomendação: B.**
- **Q-099-30. S9: motivo da etapa Pendente.** A Q-099-21 deixou a Pendente como pendência "não classificada"; o campo "Motivo de Pendência" é preenchido nela. (A) Manter "não classificado". (B) Motivo pelo campo, pelo de-para dos valores (B6-d) para os motivos do briefing, aprovado pelo dono. **Recomendação: B.** Seguem em aberto, sem mudança, a Q-099-8 (Aguardando Equipe Interna, 463 chamados) e as três da Q-099-21 (Aguardando Aprovação, Aguardando Mudança, Data Acordada).
- **Q-099-31. O18: tipo de vínculo que significa "bug desta entrega"** (continuação da Q-099-6 = A). Opções: os tipos da Q-RO-5 (child, parent, relative, successor, predecessor). **Recomendação: decidir com a Q-RO-5b na mão**, escolhendo o tipo em que o bug aponta para uma story entregue; parent e child só se os bugs forem criados como filhos da story (senão misturariam a hierarquia story, frente e projeto).
- **AP-099-1 (ordem das etapas).** **Recomendação: aprovar o §4 da revisão como está**, mais as etapas dos workflows pequenos no fim da fase delas (§3, item 5). Efeito prático único: entre Em triagem e Encerrado, vale o "Motivo de Encerramento" do encerramento. É reversível; cabe ao Jarvis dizer se a ORDEM de 15:23 a cobre como suposição.

## 6. Próximos lotes, por agente e ordem

| Ordem | Lote | Agente | Depende de | Gatilho de segurança |
|---|---|---|---|---|
| já | C2a (O12, projeção) | node-backend | uma linha do security-engineer (§5 do desenho) | não (a confirmar) |
| já | C2c (O12, textos) | ux-designer | — | não é código |
| já | C8a (O16, de-para) | node-backend | código → nível conferido na documentação da API | não |
| já | A3 (O25, portão) | node-backend, qa | — | não |
| já | D4 (S1, primeiro atendimento) | node-backend | — | não (coluna já lida) |
| já | D5a (S9, esperas decididas) | node-backend, qa | — | não |
| já | D1a (nomes exatos com dois-pontos; "Qual suporte foi acionado?" fora da lista) | node-backend | — | **sim:** fronteira (ADR 0023 item 4) |
| já | E3.24 e as consultas do §4 no comando | devops-engineer | — | **sim** na B6-d e na Q-RO-4b (security-engineer) |
| já | D9 (S12) | node-backend, react-frontend, qa | — | não |
| depois | A1, A2, A4 (O21, O20, O8) | node-backend, qa | saída da Q-RO-1 para mesclar | não |
| depois | C2b, C3, C8 | node-backend, react-frontend, qa | C2a, C2c, C8a; Q-RO-6b revista | não |
| depois | D1 (domínios `cpe_*` e `etapa_fluxo`) | node-backend | B6-d, AP-099-1, Q-099-26 a Q-099-30 | **sim** (vocabulário, modelo do 069) |
| depois | D2 (S5, S6, S7), D6 (S11), motivo da Pendente na S9 | node-backend, qa | D1 e as perguntas | não |
| depois | D3 na base real | dono (`ac:ref-sync`) | Q-099-24 | — |
| depois | B1 e B2 refeitos (O26) | node-backend, qa | Q-099-25, Q-RO-4b | **sim** se for a opção B |
| depois | B3 e B4 (O18) | node-backend, qa | Q-RO-5b, Q-099-31 | sim se houver migração |
| depois | C1b e C7 (O14); T1 a T5 (O24) | node-backend, qa | B3-a; T0 | sim (fronteira) |

Um cartão em andamento por agente: o Jarvis distribui os lotes "já" do node-backend entre as instâncias; `origem.ts` continua serializado pelo tech-lead.

## 7. Critério de parada e de reversão

- bloqueia: texto livre ("Qual suporte foi acionado?", justificativas, comentários) ou valor de lista fora do domínio aprovado chegar à base; um motivo de S5, S6, S7, S9 ou S11 ser publicado para chamados fora da vigência do campo nativo como se tivesse dado; o S1 publicar cumprimento das famílias contra um alvo que a Q-099-24 não aprovou.
- D1a-nome-exato · campo com dois-pontos na fonte não lido, ou campo TEXT tratado como lista · oráculo: teste da allow-list do D1a com os nomes reais da B5-b na fixture (com dois-pontos e o campo TEXT), que espera o valor só dos campos de lista do domínio e só o booleano dos de `preenchido`
- D5a-espera-inferida · Equipe Interna, Aprovação, Mudança ou Data Acordada contadas como pendência · oráculo: teste do de-para do D5a que espera essas etapas fora da S9 e fora do desconto da S1
- gatilho · oráculo: os dois testes falham contra a `develop` de hoje (o primeiro com os nomes reais na fixture) e passam depois do lote.
- **Reversão desta leitura:** deixa de valer, em parte, se (1) a B5-c mostrar que o workflow do PROC não é o atual dos incidentes (Q-099-26 a Q-099-30 voltam às decisões anteriores); (2) a documentação da API mostrar que a criticidade não é uma escala de 4 níveis (C8a volta à Q-099-15); (3) a nova Q-RO-1 mostrar transições ausentes na janela (A1, A2 e A4 voltam ao plano).
