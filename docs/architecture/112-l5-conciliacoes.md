# Lote L5 de conciliações: K-127, K-207, K-087, K-074 e K-182

Pedido 112, etapa E1.158 (`software-architect`). Só documentação. Base: `origin/develop` em `3afd7243`, na worktree `l5-conciliacoes`.

Revisado na etapa E1.174 (K-528) com os recomendados A1 a A5 do parecer `docs/reviews/112-l5-conciliacoes.md`: a F7b entrou no front, as citações de arquivos vivos (pedido 112 e `KANBAN.md`) viraram sha, MR ou cartão, e a ressalva de load, a linha das listas fechadas e o modo de merge da F5 foram corrigidos.

**Como conferi.** Li os arquivos desta worktree. Para o front, li os históricos dos pedidos 110, 111 e 112 e o quadro, no repositório principal. Não li banco, MySQL nem `.env`. Não chamei nenhuma API.

**Limite da conferência.** Esta sessão não tinha terminal. Por isso não rodei `git show` nem `git log origin/develop` no repositório do front (`front-e2e-develop`), nem o `forge-check`. Toda afirmação sobre o front cita o número do MR e o sha que o histórico do pedido registra no momento do merge. A ponta da `develop` do front que li em `refs/remotes/gitlab-front/develop` é `3073f704`. Antes de fechar o K-074, o `tech-lead` confirma por `git log` as linhas marcadas "sem registro".

**Conferência com as regras invioláveis: conforme.** Nenhuma conciliação mistura BusinessMap e Acelerato. Nenhuma cria métrica individual. Nenhuma decide regra de negócio: onde falta fato, o texto faz uma pergunta. **Afrouxa regra? Não.** A única mudança fora deste arquivo é a linha `Estado:` e a tabela de leituras do ADR 0021, que a própria ADR prevê.

## K-127 (A3 e A4 do review 037)

**Estado real.**

- **A3, o F9 que somava os chunks do Worker e do fallback, já está no front.** O K-127 entrou na `develop` do front pelo MR !34, merge `2390e8a` (outro repositório), commit `16dd9ed`. A entrada está no histórico do pedido 110, linha de 2026-11-20 01:32 (`docs/pedidos/110-ship-to-production.md:1947`, repositório principal).
- **A4, o ADR 0021 ainda em `proposta`.** A condição para `vigente` está em `docs/architecture/adr/0021-calculo-do-mock-em-web-worker.md:9`: a sonda 1b dar mediana abaixo de 170 ms em `/` e em `/operacional?cadencia=diaria`.

**Prova de que a medida existe e cumpre a condição.**

- **Sonda 1b**, feita como S0 da proposta 037 em 2026-10-20, no `perf-api`, com `PERF_RODADAS_C6=3` e `PERF_REPETICOES_C6=5`. A mediana agregada foi 0 ms nas duas rotas, nas 3 execuções, e o máximo individual foi 113 ms (`docs/qa/bugs/C6-operacional-playwright-1-64.md:59-63`). O perfil do Chromium atribui a maior tarefa à geração e ao cálculo do mock, não ao render (mesmo arquivo, `:70-75`).
- **Medida do pronto do Worker** (`docs/qa/037-c6-operacional.md:31-41`). A mediana foi 0 ms nas 7 rotas, em duas execuções limpas, uma delas com load 0,80. A `develop` sem Worker, medida na mesma sessão, ficou entre 213 e 287 ms. O critério de reversão (mediana ≥ 170 ms com o Worker) não disparou.
- **Ressalva registrada.** Nenhuma das 3 execuções da S0 teve load abaixo de 2. A condição de `vigente` não exige load. Quem exige load abaixo de 2 é o critério de reversão, e nenhuma execução do pronto teve load abaixo de 2 durante a medição inteira (`docs/qa/037-c6-operacional.md:26`). A mais limpa foi a execução 3, com load de 1 min antes de 0,80.

**Feito nesta etapa.** O `Estado:` do ADR 0021 passou a `vigente desde 2026-11-21`, com a prova na mesma linha. A tabela de leituras ganhou três linhas: a sonda 1b, o pronto do Worker e a mudança de estado. O ADR 0030 (D5) continua valendo: o Worker serve só ao modo mock.

**Conclusão: fechar o K-127.**

## K-207 (colunas do Acelerato em `dim_chamado`)

O cartão pede para conferir seis grupos de colunas. A conferência foi só em `deploy/sql` (DDL gerada). Para mostrar o que de fato chega à coluna, acrescentei a leitura do projetor.

| Coluna pedida               | Existe em `deploy/sql`?                                                  | Prova (DDL)                                      | O projetor grava?                                                              | Prova (código)                                                             |
| --------------------------- | ------------------------------------------------------------------------ | ------------------------------------------------ | ------------------------------------------------------------------------------ | -------------------------------------------------------------------------- |
| Primeiro atendimento        | sim, `primeiro_atendimento_em timestamptz(3)`                            | `deploy/sql/0009_ac_projecoes_referencia.sql:19` | sim, vem de `data_primeiro_comentario`                                         | `server/src/modulos/acelerato/projetor.ts:26`; `normalizador.ts:202`       |
| Ajuste manual de prioridade | sim, `prioridade_ajustada_manualmente boolean`                           | `0009_ac_projecoes_referencia.sql:17`            | sim, vem de `campos.prioridade_ajustada` ("SIM")                               | `projetor.ts:27`; `normalizador.ts:213`                                    |
| Exceção de SLA              | sim, `excecao_sla_registro_posterior boolean NOT NULL DEFAULT false`     | `0009_ac_projecoes_referencia.sql:29`            | **não**: fica fora de `ATRIBUTOS` e fica sempre `false`                        | `projetor.ts:24-28`; nenhuma ocorrência em `server/src/modulos/acelerato/` |
| Motivos                     | sim: `motivo_escalacao`, `motivo_pendencia_atual`, `motivo_encerramento` | `0009_ac_projecoes_referencia.sql:24, 25, 27`    | sim, só código de domínio fechado                                              | `projetor.ts:27`; `normalizador.ts:214-217`; `listas-fechadas.ts:41-44`    |
| Impacto                     | sim, `impacto varchar(80)`                                               | `0009_ac_projecoes_referencia.sql:14`            | **não**: fica fora de `ATRIBUTOS`, sem chave na allow-list, e fica sempre nulo | `projetor.ts:24-28`; nenhuma ocorrência em `server/src/modulos/acelerato/` |
| Urgência                    | sim, `urgencia varchar(80)`                                              | `0009_ac_projecoes_referencia.sql:15`            | **não**, como o impacto                                                        | idem                                                                       |

Os três motivos são de lista fechada: `listas-fechadas.ts:41` (`motivo_escalacao`), `:42` (`motivo_encerramento`) e `:44` (`motivo_pendencia`, que o normalizador grava em `motivo_pendencia_atual`, `normalizador.ts:217`).

**Efeito hoje.** As três colunas sem projeção são lidas pela API (`server/src/modulos/metricas/mapa.ts:216, 225`).

- O S12 publica a exceção de SLA como nula, com nota (`packages/contratos/src/origem.ts:80`).
- O índice do S1 e do S2 trata todo chamado fechado como apurável, porque `excecao_sla_registro_posterior` é sempre `false` (`packages/metricas/src/acelerato/indice.ts:95`). O S2 publica a nota da exceção (`server/src/modulos/metricas/servico.ts:363`).
- Nenhum cálculo publicado usa impacto nem urgência. Na biblioteca, eles só aparecem no tipo e na matriz (`packages/metricas/src/acelerato/modelo.ts:38-39, 118-119`).

**Conclusão: fechar o K-207 e abrir um cartão novo.** A parte "projetar" está feita para primeiro atendimento, ajuste manual e motivos. A parte "conferir na tabela MySQL" não se aplica mais, porque a fonte é a API do Acelerato (`CLAUDE.md`).

Cartão novo proposto:

- **Título:** "[back] Acelerato: impacto, urgência e exceção de SLA por registro posterior". Dono: `node-backend`, com o `security-engineer`.
- **Passo 1, spike de forma.** Conferir se a API devolve esses três campos e com que tipo. Só GET, registrando só chave e tipo, nunca valor.
- **Passo 2, se existirem.** Chave na allow-list (é gatilho de segurança: fronteira de fonte externa), normalizador, `ATRIBUTOS` do projetor e reprojeção, sem sobrescrever o histórico.
- **Se não existirem.** O cartão fecha com o motivo, e as notas atuais do S2 e do S12 ficam.

**Pergunta ao dono (P-112-L5-1).** "O Acelerato registra, por chamado, que o atendimento foi registrado depois (a exceção de SLA do PROC)? Se registra, em qual campo?"

- Sem essa resposta, o spike só confirma se o campo existe. Não decide o que conta como exceção.

## K-087 (spike B-5: tipo do campo "Time responsável" e domínio fechado)

**O ADR 0020 (4d) e o `ref-sync-businessmap.ts` sozinhos não respondem.**

- O item 4d (`docs/architecture/adr/0020-protecao-de-pessoa-no-coletor.md:36`) só dá a regra: campo customizado de domínio fechado. Se for de tipo usuário ou texto livre, para e volta ao dono.
- O `server/src/entradas/ref-sync-businessmap.ts` só carrega o arquivo `docs/architecture/fontes/businessmap-dominio.json`. Esse arquivo lista os campos 48, 49 e 51 (`:5-6`, `:21`) e não tem "Time responsável".

**Onde a resposta está.** No plano 052, F1: "o campo não existe no quadro (diagnóstico E1.20), e o time sai da tabela de times (H-6, decisão de 16:44). O K-087 fecha como 'não se aplica' no 052; o R-2 deixa de valer" (`docs/architecture/features/052-integracao-businessmap.md:131`, com o R-2 encerrado em `:249`). O plano das táticas e estratégicas confirma: "O time do card é `dim_card.equipe` [...] pelo `ref_time_workflow`. Não existe campo 'Time responsável'" (`docs/architecture/110-plano-taticas-estrategicas.md:242`, L12).

**O que resta, e já tem dono.** O T14 ainda lê `equipeResponsavel`:

- `packages/metricas/src/businessmap/t14.ts:16`;
- `packages/metricas/src/businessmap/extensao.ts:133, 154`;
- o texto de pendência em `packages/metricas/src/core/regras.ts:718`.

Trocar isso por `c.card.equipe` é a L12 do plano 110 (`110-plano-taticas-estrategicas.md:238-249`). A L12 está no grupo 2 (L8 a L13), que espera a configuração do BusinessMap (DECISÃO DO DONO de 2026-11-20 21:32 no pedido 112). Não é cartão novo.

**Conclusão: fechar o K-087 como "não se aplica"**, com a prova `052-integracao-businessmap.md:131`. O resíduo no código fica na L12.

## K-074 (guarda-chuva de usabilidade)

**Fonte das fatias.** O plano fica em `docs/ux/110-k074-k075-fatias.md`, não em `docs/architecture/` como o brief diz.

**Divisão entre os cartões.** Pela coluna "Cobre" (`:54-70`):

- **K-074** fica com F0 a F8 e F14 (P1 a P12 e U1 a U5).
- **K-075** fica com F9 a F13 (MOB-CA).
- O K-444 é a parte de links da F9.

O K-444 e o K-075 são cartões próprios e ficam fora desta conclusão.

| Fatia (cartão)                                                                                                                       | Na `develop` do front?                  | Prova (sha e MR do front, cartão ou histórico)                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| F0 barra sem fixação (K-074)                                                                                                         | sim                                     | `docs/pedidos/110-ship-to-production.md:2105` ("F0 já na develop do front")                          |
| F1a marcador no lugar (K-074)                                                                                                        | sim, MR !40                             | `110-ship-to-production.md:2119` (develop `20efb8e`)                                                 |
| F1, o resto (ícone e rótulo no Ocultar, faixa do topo numa linha, aviso de critério dentro do marcador, link direto a cartão oculto) | **sem registro**                        | só recomendados, nos cartões K-458 e K-516                                                           |
| F2 Ocultar lembrado (K-074)                                                                                                          | sim, `c580e9e`, MR !52, merge `b11c587` | `docs/pedidos/111-taticas-estrategicas-e-telas.md:273`; `docs/kanban/112-triagem-meta-segunda.md:90` |
| F2b opção de marcadores, K-445 (K-074)                                                                                               | sim, MR !76                             | `111-taticas-estrategicas-e-telas.md:534`                                                            |
| F3 nomes antes de códigos (K-074)                                                                                                    | **sem registro**                        | nenhuma etapa nem merge nos pedidos 110 a 112                                                        |
| F4 "Por reunião" acima (K-074)                                                                                                       | **sem registro**                        | idem                                                                                                 |
| F5 sem sugestão por papel (K-074)                                                                                                    | sim, MR !71, por merge commit           | front `ab2c20c`, MR !71, merge `ab891ba` (outro repositório)                                         |
| F6a catálogo na Ajuda (K-074)                                                                                                        | sim, MR !46                             | `110-ship-to-production.md:2207`                                                                     |
| F6, o resto (busca por nome e pergunta; cartão de lista no celular)                                                                  | **sem registro**                        | idem                                                                                                 |
| F7a título e "Dados até" (K-074)                                                                                                     | sim, MR !41                             | `110-ship-to-production.md:2119`                                                                     |
| F7b avisos agrupados (K-074)                                                                                                         | sim, MR !62                             | front `00a5fa8`, MR !62, merge `8fa51d0` (outro repositório); recomendados no cartão K-450, MR !89   |
| F8 índice com resumo (K-074)                                                                                                         | sim, MR !64                             | front `14c65cf`, MR !64, merge `bdec22a` (outro repositório)                                         |
| F14 ajustes baixos P8 a P12 (K-074)                                                                                                  | **sem registro**                        | nenhuma etapa nem merge                                                                              |
| F9a, F9b, F9c (K-075)                                                                                                                | sim, MR !48, !49 e !54                  | `110-ship-to-production.md:2356`; `111-taticas-estrategicas-e-telas.md:284`                          |
| F9 links de 44 px (K-444)                                                                                                            | não                                     | cartão K-444                                                                                         |
| F10a shell no celular (K-075)                                                                                                        | sim, MR !68                             | front `7546a94`, MR !68 (outro repositório)                                                          |
| F11, F12 (K-075)                                                                                                                     | **sem registro**                        | —                                                                                                    |
| F13 Compartilhar (K-075)                                                                                                             | sim, MR !66                             | front `4272479`, MR !66 (outro repositório)                                                          |

**O que resta do K-074.**

- F1: o resto descrito na tabela.
- F3, F4 e F14.
- F6: a busca e o cartão de lista no celular.

Os recomendados já abertos (K-458, K-510, K-514, K-516, K-518) seguem como cartões próprios.

**Conclusão: fechar o guarda-chuva K-074 e trocá-lo por cartões de fatia**, depois de o `tech-lead` confirmar as linhas "sem registro" por `git log --oneline gitlab-front/develop -- <arquivos da fatia>` no repositório do front. A confirmação foi feita no parecer `docs/reviews/112-l5-conciliacoes.md`, seção (3). Cartões propostos, um por branch, na ordem de merge de `docs/ux/110-k074-k075-fatias.md:87` (F3 depois de F1, F2 e F5; F4 depois de F3; F14 depois de F1, F7 e F12):

1. **[front] F1b do K-074.** Ícone e rótulo no Ocultar com 8 px de folga no toque, faixa do topo numa linha, aviso de mudança de critério dentro do marcador, chegada por link a cartão oculto. Arquivos da F1 (`:57`).
2. **[front] F3 do K-074.** Nomes antes de códigos (P4, P7). Se o texto do alerta precisar do DTO, o pedido ao back passa pelo arquiteto.
3. **[front] F4 do K-074.** "Por reunião" logo abaixo de "Pede atenção" (U5).
4. **[front] F6b do K-074.** Busca por nome e pergunta no catálogo da Ajuda e cartão de lista no celular.
5. **[front] F14 do K-074.** P8, P9, P10 e P12, um commit por item.

Cada cartão leva a especificação com `CA-n` do `ux-designer` antes do código (`:141`).

## K-182 (guarda-chuva da integração BusinessMap real)

O escopo do K-182 é o do pedido 052 (`docs/pedidos/052-integracao-businessmap.md:9-14`): discovery, coleta T2.2, webhook T2.3 e painéis. A linha do quadro diz "FL1 a FL3". As fatias estão no plano `docs/architecture/features/052-integracao-businessmap.md:86-242`.

| Fatia do plano 052                                                                                 | Estado na develop (`3afd7243`)                                   | Prova                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| F0 fundações, F1 spike, F2 referência                                                              | feito                                                            | F0 no #178 (`a4823bb9`), F1 no #179 (`64644b10`); `deploy/sql/0018_bm_referencia_workflow_tipo_times.sql`, `0019_bm_carga_inicial_times.sql`                                                                                                                               |
| F3 coleta incremental e `dim_responsavel`                                                          | feito                                                            | `deploy/sql/0020_bm_dim_responsavel.sql`; lote 3 F3 na develop (`110-ship-to-production.md:1398`)                                                                                                                                                                          |
| Agenda das 06:00 (adiada pela H-20 = C)                                                            | feita por systemd                                                | `deploy/systemd/metricas-coleta-businessmap.timer:5`                                                                                                                                                                                                                       |
| F3b allow-lists e F4 projetor                                                                      | feito                                                            | `server/src/modulos/businessmap/allow-list.ts` (ADR 0020 4c); `METRICAS_ORIGEM_REAL` com as 11 do FL1 (`packages/contratos/src/origem.ts:13-25`)                                                                                                                           |
| F6 painel operacional real                                                                         | feito, e foi além da H-13: O8, O12, O14 a O18 já são reais       | `origem.ts:21, 42, 46, 67, 76, 85, 87`                                                                                                                                                                                                                                     |
| F6b complementares O19 a O26                                                                       | **em parte**: O19, O20, O21, O24 e O25 reais; **O22 e O26 fora** | `origem.ts:26-32, 44`; O22: revisão 6 do ADR 0020 com parecer aprovado e vigente, B7a e B7b na develop, falta o B8 (fora da develop); O26: dado real em 01/02/2027 por decisão do dono. Corrigido na E1.212: `112-k532-o22-o26.md`                                         |
| F5 varredura semanal dos cards e `ctl_reconciliacao` (critério T2.2: 7 execuções diárias seguidas) | **não feito**                                                    | nenhuma ocorrência de `ctl_reconciliacao` em `server/src`; a varredura de presença existe só para o apontamento (`server/src/modulos/businessmap/apontamento/coleta.ts:20, 233`)                                                                                           |
| F7 webhook ligado ao quadro (T2.3)                                                                 | **não feito**; o receptor grava, mas não há consumidor           | o evento só é publicado (`server/src/modulos/businessmap/webhook.ts:33`; `plataforma/eventos/catalogo.ts:10`); nenhum consumidor de `bm.webhook.recebido` nem `stg_webhook_processamento`                                                                                  |
| Táticas e estratégicas com dado real                                                               | **em parte**                                                     | reais: T1, T2, T3, T4, T6, T7, T8, T9, T10, T11, T15, EI_FL2, E1, E4 (K-494), E5, E9, EI_FL3 (`origem.ts:35-40, 52-60, 65, 102-111`); E4 também em `changelog.d/fix-111-k494-e4-mapa-real.md:3`. Fora: as de L8 a L13 do plano 110 (T5, T12, T13, T14, E2, E3, E6, E7, E8) |
| Tendência do fluxo                                                                                 | feito                                                            | `TENDENCIA_FLUXO` em `origem.ts:98` (K-211)                                                                                                                                                                                                                                |

**O que resta, com dono e liberação:**

1. **F5 da integração (T2.2).** Varredura semanal de presença dos cards (marca `excluido_detectado` sem apagar nada) e reconciliação de contagem em `ctl_reconciliacao`. O pronto são sete execuções diárias seguidas sem falha na máquina do dono, com evidência em linhas (`052-integracao-businessmap.md:180-184`). Agente: `node-backend`. Cartão novo.
2. **F7 webhook (T2.3).** Continua condicionado aos fatos de liberação do plano (`:235`): URL pública com TLS, payload real e F5 pronta. A topologia volta ao dono na liberação. Cartão novo em "Aguardando o dono", sem código antes da liberação.
3. **O22 e O26.**
   - Corrigido na E1.212 (K-532), com prova em `docs/architecture/112-k532-o22-o26.md`. O texto anterior dizia que o O22 esperava o parecer da revisão 6 e que o O26 esperava a P-T1; os dois estavam errados.
   - O22: o parecer da revisão 6 está aprovado (`docs/security/105-o22-adr.md:7`), e a revisão passou a vigente em 2026-11-22. B7a e B7b estão na develop, e o portão de carga passou na base real. Falta o B8 (serviço, biblioteca, versão de critério e O22 em `METRICAS_ORIGEM_REAL`), já aprovado na branch `feature/105-o22-b7c-b8`, mas fora da develop. Depois vêm o cartão do front e a carga do passado (B7c), depois da main.
   - O26: a P-T1 era pergunta do spike, não do dono. O dono decidiu o O26 em 2026-11-16 (opção A: dado real a partir de 01/02/2027). Faltam o tempo e o código da passagem real; o plano dele é do `software-architect`, com o `security-engineer`.
4. **FL2 e FL3 restantes.** São as L8 a L13 do plano 110, grupo 2, que espera a configuração do BusinessMap (DECISÃO DO DONO de 2026-11-20 21:32). Já têm cartões e não entram aqui.

**Conclusão: fechar o guarda-chuva K-182**, com a prova da tabela, e abrir os cartões 1 a 3. Fechar o K-182 não fecha a T2.2 nem a T2.3 do briefing: elas passam aos cartões 1 e 2.

**Pergunta ao dono (P-112-L5-2).** "O K-182 fecha como guarda-chuva e a T2.2 (sete coletas seguidas e reconciliação) e o webhook seguem em cartões próprios? Ou prefere manter o K-182 aberto até a T2.2 fechar?" Isso é organização do quadro, não regra de cálculo. Até a resposta, o cartão fica como está.

## Resumo

| Cartão | Conclusão                                                 | Cartão novo                                                                      |
| ------ | --------------------------------------------------------- | -------------------------------------------------------------------------------- |
| K-127  | fechar; ADR 0021 `vigente` (2026-11-21)                   | nenhum                                                                           |
| K-207  | fechar                                                    | impacto, urgência e exceção de SLA (spike de forma, depois projeção); P-112-L5-1 |
| K-087  | fechar, "não se aplica"                                   | nenhum (o resíduo está na L12)                                                   |
| K-074  | fechar o guarda-chuva depois da confirmação por `git log` | F1b, F3, F4, F6b, F14                                                            |
| K-182  | fechar o guarda-chuva (P-112-L5-2)                        | F5 (T2.2), F7 webhook (aguardando o dono), O22 (merge do B8) e O26 (plano)       |
