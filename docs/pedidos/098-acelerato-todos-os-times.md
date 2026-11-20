# Pedido 098: Acelerato com todos os times

- **Modo:** discovery (o recorte exato é do dono)
- **Objetivo:** decisão do dono (literal, 2026-11-11 13:35, pedido 097): "2-A", resposta à pergunta "Você quer que o Acelerato passe a coletar todos os times, e não só o SSSC". Hoje a coleta aceita só o tipo "DSPD - SSSC", as organizações do DSPD e as equipes SSSC TOTVS, SSSC SENIOR e SSSC FLUIG (decisão D-8; server/src/modulos/acelerato/coletor.ts:155; docs/architecture/fontes/acelerato-dominio.json).
- **Clareza:** 1 confirmado; 0 técnico; 0 suposição; 1 pergunta
- **Origem:** dono, 2026-11-11.

## Escopo
- E1. Ampliar o recorte de times do Acelerato · `confirmado`
- E2. Consulta só de leitura (o dono roda) que lista tipos de chamado, organizações e times com a contagem de chamados, para o dono escolher o recorte novo · `técnico`
- E3. BusinessMap: descobrir por que o dono vê só o time SSC, se a coleta deve trazer todos os times (código, dicionário de times do bm:ref-sync e consulta só de leitura que o dono roda) · `técnico`
- E4. BusinessMap: os 47 times gravados como "Workflow <id>" na migração 0019 recebem o nome real do workflow, por vigência de correção (T2.6), com a lista revista pelo dono antes · `técnico`

## Etapas
- E1.1 (software-architect): discovery de E2 a E4, com as consultas só de leitura para o dono.
- E1.2 (software-architect): da saída das consultas rodadas pelo dono em 2026-11-12 (/home/rodrigoisensee/consultas-098-099-2026-11-12.txt, fora do repositório), a lista explícita de chaves de equipe do Acelerato no recorte "todos os times" (P-098-1 = a), o dicionário de times do BusinessMap para o bm:ref-sync e a lista dos 47 times "Workflow <id>" com o nome real, para o dono revisar antes de gravar; nenhum nome de pessoa; as perguntas P-098-2 a P-098-5 que a saída responde ou deixa abertas.

- E1.3 (software-architect): plano técnico de implementação de E1, E3 e E4 com as decisões 6 a 11 do dono, em lotes por arquivo, para o tech-lead dar a classe.
- E1.4 (tech-lead): review do plano docs/architecture/features/098-plano.md e a classe de cada lote (forge-check classe), com o corte em branches por arquivo.
- E1.5 (software-architect): corrigir o plano com os bloqueantes A1 a A3 e os 7 recomendados do docs/reviews/098-plano.md.
- E1.6 (node-backend): lote B1 (migração com os nomes reais dos times) na worktree /home/rodrigoisensee/MetricasDSPD-052h, em paralelo à E1.5.
- E1.7 (tech-lead): delta do review do plano 098 depois da correção (seção 8).
- E1.8 (node-backend): volta 1 do B1 com as 3 falhas da medida (fila306-ASSISTENTE): texto do RAISE com slug, colisão de vigência no T-B1.5 e contagem de grants em referencia-times.pg.test.ts:172.
- E1.9 (tech-lead): review do B1 (classe N) no head 856804d2.
- E1.10 (qa-engineer): QA do B1 no mesmo head.
- E1.11 (security-engineer): segurança do B1 (gatilho migração) no mesmo head.
- E1.12 (node-backend): volta 2 do B1 com os achados dos três portões numa volta única: QA A1 a A6, review A2 a A4, segurança A1 e A2.
- E1.13 (node-backend): volta 3 do B1: o arranjo do T-B1.2 em nomes-times.pg.test.ts:187 viola ref_time_workflow_motivo_fora_check (fila323-ASSISTENTE).
- E1.14 (qa-engineer): delta do QA do B1 no head 34793256.
- E1.15 (tech-lead): delta do review do B1 no mesmo head.
- E1.16 (security-engineer): delta da segurança do B1 no mesmo head.
- E1.17 (node-backend): resolver o conflito do merge da develop (T8) em server/tests/migracoes.ts, 0042 antes da 0043; o checksums.json o assistente regenera.
- E1.18 (node-backend): lote A2, recorte do Acelerato com as organizações 3 e 13 (decisão 6), retomado no GitDev em 19/11.
- E1.19 (node-backend): volta do A2 pela P-110-40, sem REMOVER EQUIPE e 00. Geral no recorte.
- E1.20 (tech-lead): review do A2.
- E1.21 (qa-engineer): QA do A2.
- E1.22 (security-engineer): segurança do A2.
- E1.23 (node-backend): diagnóstico do fora-do-recorte na coleta da homologação depois do A2.
- E1.24 (node-backend): rótulos do recorte iguais ao texto da origem e erro fora-do-recorte com o campo.
- E1.25 (tech-lead): review dos rótulos da origem.
- E1.26 (qa-engineer): QA dos rótulos da origem.
- E1.27 (software-architect): vocabulário dos times novos (A1 e D3) a partir da coleta 10.
- E1.28 (ux-designer): A3, texto do recorte da Sustentação para todos os times.
- E1.29 (software-architect): de-para de categorias e de status e etapas com os valores reais.
- E1.30 (node-backend): vocabulário parte 1: categorias, grafias de status e PADRÃO = P4.
- E1.31 (node-backend): vocabulário parte 2: etapas com Q1 e Q2 do dono.
- E1.32 (tech-lead): review do vocabulário dos times novos.
- E1.33 (security-engineer): segurança do vocabulário dos times novos.
- E1.34 (qa-engineer): QA do vocabulário dos times novos.
- E1.35 (software-architect): A1 documentos: ADR 0031, support-team, linguagem ubíqua e acelerato-listas.
- E1.36 (node-backend): volta do review do vocabulário (A2, A4, A5; A1 resolvido pelo dono).
- E1.37 (node-backend): volta do QA do vocabulário (contagem de 169 categorias).
- E1.38 (qa-engineer): delta do QA do vocabulário.
- E1.39 (node-backend): vocabulário, prettier e contagem do teste pg no lote 2.
- E1.40 (node-backend): B1 com a develop nova: conflito em checksums.json e migracoes.ts e a migração dos nomes dos times renumerada para 0045.
- E1.41 (tech-lead): delta do review do B1 depois da develop nova e da migração 0045.
- E1.42 (qa-engineer): QA do B1 (o A7 da 0042 do T8 já resolvido pela develop).
- E1.43 (tech-lead): delta do review do B1 sobre o SQL de implantação da 0045.
- E1.44 (node-backend): K-439, teste estático que exige o SQL de implantação de cada migração.
- E1.45 (tech-lead): review do K-439.
- E1.46 (qa-engineer): QA do K-439.

## Fora do escopo
- Misturar Acelerato e BusinessMap em qualquer cálculo · `confirmado`
- Ler campos de pessoa ou texto livre além da allow-list atual · `confirmado`
- Comparar times entre si · `confirmado`

## Suposições

## Perguntas na fila
- PERGUNTA P-098-1: o recorte novo é (a) todos os times, mantendo o tipo "DSPD - SSSC" e as organizações do DSPD; (b) todos os tipos e times das organizações do DSPD; ou (c) todo o Acelerato? Recomendação: decidir depois de ver a contagem da consulta só de leitura (E2).

## Decisões do usuário (registro literal)
ORDEM DO DONO (2026-11-12 15:26): Pelo assistente do app. Chegou depois de a E1.2 (software-architect-2) já ter sido delegada com o caminho do arquivo: o Jarvis não tem como parar o agente em voo; a saída dele (docs/analises/098-recorte-e-dicionario.md) fica sem commit, fora de qualquer brief e não é repassada até o dono liberar. E3.23 do 099 não será delegada até a liberação. → "AGUARDE sobre o arquivo /home/rodrigoisensee/consultas-098-099-2026-11-12.txt. O dono esta revisando os nomes de dominio dele. Ate o dono confirmar: nao copie o conteudo para docs, briefs, commits, PRs, mensagens nem para o KANBAN; nao o passe a outros agentes." · atributos: confere=seguro
DECISÃO DO DONO (2026-11-12 15:27): Pelo assistente do app, a pedido do dono. Libera a saída da E1.2 em voo e a E3.23 do 099. → "LIBERADO. O dono revisou os nomes do arquivo /home/rodrigoisensee/consultas-098-099-2026-11-12.txt e liberou o uso. Pode ler e usar. Regras que continuam: nao cole o arquivo inteiro em docs, briefs, commits ou PRs; use so o necessario. Nomes de empresas ou marcas (KYLY, GRATT, B4, GUPY, PAYTRACK, FENIX, FALCON e similares) tratam-se como nomes de time/sistema, nao como cliente." · atributos: confere=seguro
DECISÃO DO DONO (2026-11-12 15:32): Decisão 6 (P-098-6): 6a, incluir também a organização 13 UNIFIQUE - DSPD - INTERNO no recorte do Acelerato, além da 3; a 8 (ESCRITÓRIO DE PROJETO) fica fora. A C-AC6 não é necessária para decidir. → "A" · atributos: confere=seguro
DECISÃO DO DONO (2026-11-12 15:44): Decisão 7 (P-098-7): 7a. Unificar os pares sem card (Relatórios e Indicadores - Dir. Financeira: wf 220 para o time 10, time 25 inativo; 5G BTV: wf 127 para o time 20, time 24 inativo); Falcon fica em dois times, com o qualificador sendo o NOME do quadro (24 e 79), não o número: Falcon (<nome do quadro 24>) e Falcon (<nome do quadro 79>). → "A.So traga o nome do quadro e nao o numero." · atributos: confere=seguro
DECISÃO DO DONO (2026-11-12 15:47): Decisão 8 (nome dos quadros do Falcon): quadro 24 = Escritório de Projetos, então o time 17 vira Falcon (Escritório de Projetos). O segundo trecho cita o board 29, mas a pergunta era sobre o 79; leitura em dúvida (29 ou 79), voltou ao dono. Pelos dados, o quadro 79 tem 1.185 cards do Falcon e o workflow 333 vigente desde 2026-11-10, então parece ativo. → "24 e o escritorio de Projetos o board 29 acho que esta desativado" · atributos: confere=seguro
DECISÃO DO DONO (2026-11-12 15:50): Decisão 8 fechada: quadro 24 = Escritório de Projetos e quadro 79 = Marketing e Vendas. Times do Falcon: Falcon (Escritório de Projetos) (time 17, wf 177) e Falcon (Marketing e Vendas) (time 49, wf 311). Os dois nomes valem também para o dicionário de setores da P-097-9 (quadros 24 e 79); faltam os quadros 23, 25, 27, 31 e 35. → "79 e Marketing e Vendas" · atributos: confere=seguro
DECISÃO DO DONO (2026-11-12 15:51): Decisão 9: 9a, os times 22 (wf 65) e 23 (wf 126) ficam com os nomes do BusinessMap, ATO e EXA Books (nomes de time ou sistema, pela regra do dono). O dicionário dos 47 fica sem [revisar]. → "A" · atributos: confere=seguro
DECISÃO DO DONO (2026-11-12 15:51): Decisão 10 (P-098-5, workflow 333 Pequenas Melhorias do quadro 79): não vira time. Volta ao dono a consequência: hoje card de story em workflow sem linha na tabela de times fica fora de todo o fluxo (discovery 098 §3), não só do filtro de equipe. → "este nao e time" · atributos: confere=seguro
DECISÃO DO DONO (2026-11-12 15:52): Decisão 10 fechada: o workflow 333 Pequenas Melhorias (quadro 79) é de features, não de stories; não é time; uma feature pode ter mais de um time. A C-BM3 o classificou como workflow de story: o arquiteto corrige no plano do B1 (nível feature, sem linha de time, feature nunca no mesmo histograma que story) e só volta ao dono se aparecer regra nova. → "esse cards sao de features, features podem ter mais de um time" · atributos: confere=seguro
DECISÃO DO DONO (2026-11-12 15:53): Decisão 11 (P-098-2): 11a, recalcular a série histórica inteira da Sustentação com todos os times do recorte, com a marca 098:recorte-todos-os-times na data da mudança (T2.6). → "A" · atributos: confere=seguro
PERGUNTA AO DONO (2026-11-18 03:02): review do plano 098; não trava código, só o B3 → "P-098-S1: o workflow 333 (Pequenas Melhorias, quadro 79) sempre foi de features (correção: vale desde 2026-11-10, sem marca nos gráficos) ou passou a ser de features numa data (processo: marca nas métricas do fluxo nessa data)? Recomendação: correção, pela sua frase 'esses cards são de features'."
DECISÃO DO DONO (2026-11-19 14:52): Coleta do Acelerato na homologação: exceção para a vigência aberta hoje (19/11), para o ref-sync com o rótulo corrigido da equipe 103 passar ainda hoje, em vez de esperar 20/11. → "B" · atributos: confere=seguro; forge=0.47.9
DECISÃO DO DONO (2026-11-19 16:22): P-098-3: com a contagem da coleta 10 (6343 chamados, 1197 novos, 0 fora do recorte, 628 SSSC fora das organizações 3 e 13), liberar o painel do Acelerato com os times novos; os 628 seguem fora. → "A" · atributos: confere=seguro; forge=0.47.9
DECISÃO DO DONO (2026-11-19 17:00): P-098-V1: as prioridades PADRÃO do Acelerato (SSSC - PADRAO, 1028 chamados em 9 times; PROJETO NOVA ERA - PADRÃO; CONTABILIDADE - PADRÃO) valem P4, como NORMAL, com o prazo da matriz do DSPD. → "A" · atributos: confere=seguro; forge=0.47.9
DECISÃO DO DONO (2026-11-19 17:02): Q1 (P-098-V3a): etapas novas dos times de desenvolvimento e mudança: trabalho (Em Desenvolvimento, Em Preparação, Code Review, Em Testes e parecidas, Projeto em Execução, Validação DSPD SSVO) conta como tempo do time; entrada (Nova GMUD, To-Do) como fila inicial, igual a Novo; fim (Projeto Concluído, Não Aprovado / Cancelado) para o relógio, igual a Concluído. → "A" · atributos: confere=seguro; forge=0.47.9
DECISÃO DO DONO (2026-11-19 17:04): Q2 (P-098-V3b): Aguardando Atualização, Aguardando RDM, Aguardando Teste e Aguardando Execução não pausam o prazo; ficam como espera não decidida, separadas na espera invisível, igual a Aguardando Mudança e Aguardando Aprovação. → "A" · atributos: confere=seguro; forge=0.47.9
DECISÃO DO DONO (2026-11-19 17:22): Resposta única à mensagem com duas perguntas, ambas com A recomendado: (1) Q3 (P-098-V2): SSSC-DEV-INCIDENTE-PROTHEUS fica fora dos painéis de incidente (S8, O17), como as outras de desenvolvimento; o único fluxo de incidente do SSSC é a categoria DSPD - SSSC com subcategoria INCIDENTE (print do dono); (2) etapas parecidas da Q1 (Em Preparação HML, Em Preparação Produção, Em Testes HML, Enviar Comunicação, Anexar Evidências de Testes, Preparar RDM, Em Elaboração) ficam como trabalho. Aplicado às duas; o Jarvis avisou o dono. → "A" · atributos: confere=seguro; forge=0.47.9
ORDEM DO DONO (2026-11-19 17:23): Depois do print do formulário do Acelerato (Organização UNIFIQUE - DSPD SUSTENTAÇÃO E PEQUENAS MELHORIAS, Categoria DSPD - SSSC - SUSTENTAÇÃO SISTEMAS CORPORATIVOS, Subcategoria INCIDENTE). → "todos os incidentes dos demais times vao ser dentro desta organizacao, ai a categoria muda para cada time e a sub e incidente."
DECISÃO DO DONO (2026-11-19 17:23): Regra de incidente do Acelerato, do dono (17:23): incidente é só o chamado da organização DSPD Sustentação com a categoria do time e a subcategoria INCIDENTE (hoje as categorias SSSC-I-*); todo o resto (DEV-INCIDENTE, BUG, GMUD, requisições) não é incidente. Os incidentes dos demais times virão nessa organização, com a categoria do time e a subcategoria INCIDENTE, e entram pela mesma regra. → "Fora isso nao e incidente" · atributos: confere=seguro; forge=0.47.9
DECISÃO DO DONO (2026-11-19 17:46): Esclarece a P-098-V1 (A1 do review E1.32): as prioridades PADRÃO ficam exatamente como NORMAL: P4 e fora do S1 (escala_p falso), como todas as famílias SSSC e DSPD hoje; não presumir escala. O que o cadastro E1.30 já faz. → "A" · atributos: confere=seguro; forge=0.47.9

## Histórico
- 2026-11-11 13:35: pedido aberto pelo Jarvis a partir do 097.
- 2026-11-11 13:35: DECISÃO DO DONO (literal): "tanto bm quanto acelerato sao todos os times". Vale para as duas fontes, cada uma no seu cálculo. No BusinessMap, o dono viu só SSC: E3 (técnico), investigar no código e no dicionário de times do bm:ref-sync por que só um time aparece, sem ler a base real.
- 2026-11-11 13:40: PERGUNTA do dono (literal): "outra coisa porque os filtros da equipes trouxe  workflow com um numero e nao o nome correto?". Causa vista no código: a migração 0019 (carga inicial de times, pedido 057 E3) gravou só 3 times com nome (Equipe de processos, Arquitetura, Auditoria PwC - ITGC) e os 47 demais com o nome provisório "Workflow <id>", para corrigir depois pelo nome do workflow lido do BusinessMap, por `correcao` e nunca com nome de pessoa; essa correção não foi feita. ESCOPO+ (técnico): E4, gravar o nome real dos 47 times a partir de ref_workflow, como nova vigência de correção (T2.6), com a lista de nomes revista pelo dono antes (o nome do workflow pode trazer nome de pessoa).
- 2026-11-11 15:17: brief selado docs/briefs/098-acelerato-todos-os-times-software-architect-1.md 52acde42a05546b8a6b0504d1aae9e2024f3ea0197d4995ccf43e1afe1da94bb
- 2026-11-11 15:22: E1.1 discovery entregue pelo arquiteto (docs/analises/098-discovery.md, sem commit): o "só SSC" vem de não haver dicionário de times no bm:ref-sync (a tabela de times é só a migração 0019: 50 nomes, 47 "Workflow <id>"); card de story com workflow fora da 0019 some sem aviso; o recorte novo do Acelerato entra no mesmo ac:ref-sync com o vocabulário, e a marca T2.6 pede a entrada 098:recorte-todos-os-times; o 098 só vai à base real depois dos lotes L7a e L7b do 097; E4 por migração com a lista revista pelo dono e bm:projetar --reconstruir. 10 consultas só de leitura (C-AC1 a C-AC5, C-BM1 a C-BM5); perguntas P-098-1 a P-098-5 (recomendações: decidir P-098-1, 3 e 5 com a saída das consultas; P-098-2 recalcular a série inteira com a marca).
- 2026-11-12 07:50: DECISÃO DO DONO (literal): "1 e2 faca suas recomendacoes", sobre (1) rodar a consulta só de leitura pnpm run consultas:098-099 e (2) o recorte da P-098-1. P-098-1 fica (a): todos os times, mantendo o tipo "DSPD - SSSC" e as organizações do DSPD (recomendação do Jarvis às 07:48). A lista explícita de chaves de time sai da saída da consulta; a consulta lê a base real com credenciais do .env, que os agentes não abrem: segue com o dono, sem prazo; até lá o recorte não muda na coleta. · atributos: confere=seguro
- 2026-11-12 15:25: brief selado docs/briefs/098-acelerato-todos-os-times-software-architect-2.md 0ceca2496345bce4184df607c0d2d4477700d6307302983a686b135b982ed8e8
- 2026-11-12 15:26: O dono rodou pnpm run consultas:098-099 (30 de 31 ok; Q-RO-1 falhou); saída filtrada em /home/rodrigoisensee/consultas-098-099-2026-11-12.txt, fora do repositório. E1.2 delegada ao software-architect (software-architect-2): chaves de equipe do Acelerato no recorte todos os times, dicionário de times do BusinessMap e os 47 Workflow <id> com nome real, para o dono revisar.
- 2026-11-12 15:29: E1.2 entregue (software-architect-2, docs/analises/098-recorte-e-dicionario.md, sem commit): Acelerato com 22 chaves de equipe no tipo 23 (JSON proposto no §1.2, tipo e organização iguais); a SSSC INTERNO (202) deve estar quase toda na organização 13, fora do recorte: P-098-6 e consulta C-AC6. BusinessMap: os 47 times (time_id 4 a 50) com nome proposto no §2.2, dois [revisar] (wf 65 e 126), três pares de nomes repetidos (P-098-7: unificar os 2 sem card, Falcon separado); veículo migração (via A). P-098-4 respondida; com o dono P-098-2 (recalcular a série inteira com marca), P-098-3 (depende de C-AC5, 12a, 12b), P-098-5 (workflow 333 time próprio). Lotes: D2, B1, B2 no BusinessMap; D3, A1, A2 a A4 no Acelerato depois do L7a e L7b. E3.23 do 099 delegada (software-architect-13).
- 2026-11-18 02:44: brief selado docs/briefs/098-acelerato-todos-os-times-software-architect-3.md cf3af0b09d512f2b310d9c93912fa864a7f34a45ff260f98d4d631ea89d21af6
- 2026-11-18 02:51: E1.3 entregue (software-architect-3): plano em lotes B0 (ADR 0032), B1 (migração 0042, 45 nomes), B2 (workflow 333 como feature, 0043), A2 (recorte orgs 3 e 13, marca 098:recorte-todos-os-times), A3 (texto). Suposição S-1: o 333 como correção. P-098-3 e a rodada D3 do dono bloqueiam o A1 e o A4, não o código.
- 2026-11-18 02:52: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-1.md ccb65f849bd8f06996163997ecd09e0538b2051e740c20bf3f6d60628009efc6
- 2026-11-18 03:02: E1.4 reprovado (tech-lead-1, docs/reviews/098-plano.md): 3 bloqueantes de texto (motivo do 333 decidido no código; granularidade feature inexistente, é frente; contagem pode subir). B1 e A3 podem começar. Classes: B0 T, B1 N, B2 N, A2 N, A3 T ou N; todo PR do 098 com parecer de segurança. S-1 vai ao dono, sem travar código.
- 2026-11-18 03:02: brief selado docs/briefs/098-acelerato-todos-os-times-software-architect-4.md 75a6bab74fb94c1d8888c1460aa96ef3a432d934e4b3b6869a36bac37f5f1b58
- 2026-11-18 03:02: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-1.md de5886c25a26071e20833cae14c63c4655f166d3cfb45b5a8d61a64b29b025d2
- 2026-11-18 03:07: E1.5 entregue (software-architect-4): plano corrigido, seção 8 por achado; migrações 0043 (B1) e 0044 (B2). Conferido pelo Jarvis: 0043 e 0044 livres em todas as branches locais e remotas do 105 e do 109.
- 2026-11-18 03:07: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-2.md aab6b7e22fb1b54de9490cd6b5e93892ef96b7349bc5a58ed72b83f35b48970e
- 2026-11-18 03:09: E1.6 entregue (node-backend-1, sem commit na 052h): migração 0043_bm_nomes_times, validações em TS e SQL, down com gatilho desligado só na transação, testes T-B1.1 a T-B1.5. Teste pedido ao assistente (fila306). O teste sequenciais falha até a 0042 do T8 chegar à develop: o B1 entra depois do T8.
- 2026-11-18 03:09: E1.7 aprovado (tech-lead-2, seção Delta de docs/reviews/098-plano.md sobre 628f7281). A11 recomendado: aspas simples no --motivo-chave do B3. O frontmatter do parecer segue com o veredito antigo (o brief de delta não autorizava trocá-lo); o veredito vale pela seção Delta. B0 (ADR) e A3 (texto) esperam pasta liberada (item 6 da lista do dono).
- 2026-11-18 03:14: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-2.md e07ccdf38635c1622cff935329fcdf1f9cd3fc69a9103cb23ea9f37b6929781b
- 2026-11-18 03:19: entrega conferida 856804d29c3c5644f0544447c901e40d673b70b0
- 2026-11-18 03:21: B1 medido pelo assistente (fila307-ASSISTENTE: vitest 35/36, só a falha esperada sequenciais; pg 368/368; tsc ok), commit local 856804d2; entrega conferida (forge-check entrega: cumpriu). Classe N (gatilho migração): review, QA e segurança. Os briefs dos portões não selam com a branch só local (o selo exige a branch no remoto), e o envio espera a ordem do dono de não enviar branch; o CI da develop roda em todo push. Os portões do B1 saem depois do #551, que restringe os gatilhos do CI.
- 2026-11-18 05:37: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-3.md 1ff1b67157b88ca5f77703f923adc872d78ae98488f8347f450c62dd99976181
- 2026-11-18 05:37: brief selado docs/briefs/098-acelerato-todos-os-times-qa-engineer-1.md 5542582780cbe50a55091f7e92688d89bcb9eaba2d3ec0f09f748da3ea611d98
- 2026-11-18 05:37: brief selado docs/briefs/098-acelerato-todos-os-times-security-engineer-1.md 41aa63d1a849537052c5f3c0f025d3d6a3038d7eb1b2e18728ca748070ef4a20
- 2026-11-18 05:41: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-3.md 4d4bfeee3c41533c60cc1b462433f271a7cb73c1b77b4083f3e3d13aa0e78ac3
- 2026-11-18 06:25: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-4.md 01cd820453753afb064e53989df68fba4b779aa3883c50c24eefd72226586bf7
- 2026-11-18 06:41: brief selado docs/briefs/098-acelerato-todos-os-times-qa-engineer-2.md f876b7404082f9915e678ae0371c5324cac61e05e9d10d7a0d235d52a32964e2
- 2026-11-18 06:41: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-4.md 4c599db5dc9da2da701a78a093bdf3fd9276bb98e883f2161926eab32620c0fe
- 2026-11-18 06:41: brief selado docs/briefs/098-acelerato-todos-os-times-security-engineer-2.md 49fcaf6080445d489f756b0a06e6dea4af7dbe23f20d1e8f85f6cd71336a8f06
- 2026-11-18 06:44: deltas do B1 no head 34793256: review aprovado (A5: PR com teto excedido, 171 linhas), segurança aprovada, QA reprovado só pelo A7 (falta a 0042 do T8, esperado). B1 entra na fila logo depois do T8, com a branch atualizada e o QA revalidando o A7 no CI do PR (fila325).
- 2026-11-18 09:51: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-5.md 9e0fee2f1aa3b5d32c41a1d9ede7df9926e0d40db2ce6ac7fcd9184a8d223fcf
- 2026-11-19 08:52: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-6.md 77e6e727c7f19e884eb31e3b845ddd143c5e8cba353e74392d3ed74188fdecea
- 2026-11-19 09:03: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-7.md 51fa4c70f5eb6eb8cadc124224f74eddd8ed1315200a1c36dc579e887b82dca2
- 2026-11-19 09:52: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-5.md e8fff8ed2341ba95bab11fd73cd7523574a4847e21148ab9d264ec3bf4669a0e
- 2026-11-19 09:52: brief selado docs/briefs/098-acelerato-todos-os-times-qa-engineer-3.md 9f5ec48353b293d7c3fc9094c9dbcd89ff3a28e4397ed562eeda847a116b0c74
- 2026-11-19 09:52: brief selado docs/briefs/098-acelerato-todos-os-times-security-engineer-3.md 97981e4214d9fdb3a857acd17abeff9ebacbc0eadb439cee8c55fe8fca44884a
- 2026-11-19 13:57: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-8.md 92f1b58dabe939e40d99ad1badd70dcb1d01635e2b1bd2250a03fd7768e3124d
- 2026-11-19 14:05: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-9.md 8736a9997951d314dae461dee34a10b0dff39dcb9076399871e90511fd37a56b
- 2026-11-19 14:10: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-6.md d050985216573fa30a5af33d3aa4b3e2de47d37f55b1117aee47fa7974aacbd9
- 2026-11-19 14:10: brief selado docs/briefs/098-acelerato-todos-os-times-qa-engineer-4.md aac7463b975e3cef3e5a4ff71a06ad485ec6d9b9875de650c1d451f32d4eff0c
- 2026-11-19 14:53: Decisão B sem código: ac:ref-sync aceita data (ref-sync-ac.ts:18); com 2026-11-20 o planejarDominio não recusa (vigente_de 19/11 < 20/11), a linha nova fica com vigente_ate nulo e a coleta lê vigente_ate IS NULL (referencia.ts:29), então passa hoje. Custo: a versão T2.6 do rótulo da 103 fica datada de 20/11. Depende dos rótulos publicados (fila663). DevOps: node dist/entradas/ref-sync-ac.js 2026-11-20 e node dist/entradas/coleta.js ac --reconhecer-mudanca.
- 2026-11-19 15:35: Rótulos do Acelerato mesclados na develop (!60, f15b7047; pronto, pg 375 e e2e 96 rc 0). fila675: promoção e publicação do back; depois o DevOps roda ref-sync 2026-11-20 e a coleta.
- 2026-11-19 15:41: Rótulos publicados na homologação (pipeline 192321, deploy 15:40). Comandos ao DevOps (decisão B): node dist/entradas/ref-sync-ac.js 2026-11-20 e node dist/entradas/coleta.js ac --reconhecer-mudanca.
- 2026-11-19 16:17: Dono (16:19): ref-sync do Acelerato com 2026-11-20 e coleta ac --reconhecer-mudanca rodaram na homologação sem erro ('deu certo'), com npx tsx no contêiner do back (imagem com o código-fonte). Falta o dono ver a contagem dos times novos (P-098-3) antes de publicar o painel.
- 2026-11-19 16:18: Coleta 10 na homologação: estado ok, 6343 chamados lidos, 1197 novos, 32385 etapas (5435 novas), foraDoRecorte 0; projeção 11 com 1197 chamados. Aviso ADR: 628 chamados SSSC das equipes fora das organizações do recorte (orgs 3 e 13, decisão 6 de 12/11; a 8 fica fora). Contagens fora do domínio a analisar pelo time: etapa 3614, workflow 1166, prioridade 1031 (prioridade fora da escala_p 1031), categoria 716, status 195, tipo de prioridade 213, sem etapas 373. P-098-3 levada ao dono com a contagem.
- 2026-11-19 16:24: brief selado docs/briefs/098-acelerato-todos-os-times-software-architect-5.md 01022a1db6e28c6008bf77c4958c4b0805eae52e8a606bc9a43ac8c6d468adbb
- 2026-11-19 16:33: E1.27 entregue (docs/architecture/098-d3-vocabulario.md): a coleta 10 passou o critério de reversão R1 (prioridade 16,3%, categoria 11,3%, acima de 5%); P-098-V0 ao dono (recomendação A: fica na homologação, produção só com o vocabulário e coleta abaixo de 5%); V1 a V5 depois do ac:apoio-vocabulario (comando novo, só SELECT em sessão READ ONLY); runbook do A4 corrigido para coleta ac --releitura --reconhecer-mudanca. Achado: o CLAUDE.md diz API só com GET, mas o ADR 0023 e o código leem a tabela MySQL.
- 2026-11-19 16:43: brief selado docs/briefs/098-acelerato-todos-os-times-ux-designer-1.md 5d6ffb98c675a537812560fafa118852c07fba088ee1c32ac7bbc652b5714e9f
- 2026-11-19 16:43: Dono: 'pode rodar eu nao tenho acesso ao banco'. fila688: pedido ao assistente para rodar a consulta só de leitura das prioridades (sem pessoa) com as credenciais de leitura que ele já usa; senão, lote V (ac:apoio-vocabulario). E1.28 UX do texto do recorte (A3) disparada.
- 2026-11-19 16:44: E1.28 UX do A3 entregue (docs/ux/098-a3-texto-recorte.md): 'Chamados de todos os times de sustentação do DSPD no Acelerato, excluídos os removidos.' e nota dos não cadastrados; CA-1 a CA-7; e2e b3-sust-ei-vg e visoes.test mudam. Implementação no front junto com o resumo em linguagem simples, depois dos termos.
- 2026-11-19 16:48: fila688: prioridades do recorte (6371 chamados): só SSSC - PADRAO (1028, 9 times), PROJETO NOVA ERA - PADRÃO (1) e CONTABILIDADE - PADRÃO (1) sem mapa; 31 nulos. P-098-V1 ao dono: PADRÃO = P4 (recomendação), P3 ou sem prioridade. fila689: consultas de categorias e status para a V2 e a V3.
- 2026-11-19 16:51: brief selado docs/briefs/098-acelerato-todos-os-times-software-architect-6.md 7c5915ac1cf52db83fa05bdbd0f285e58d4a6a91f51e324a135f6a3629c23c8e
- 2026-11-19 16:56: E1.29 de-para (docs/architecture/098-de-para-categorias-etapas.md): 29 categorias novas (715 chamados) entram sem pergunta pela regra de 31/10 (categoria cai para perto de 0%); TESTADEV444 fora; 4 grafias de status entram sem pergunta; 17 nomes de status (166 chamados) em 4 famílias vão ao dono (Q1 classes, Q2 esperas, Q3 SSSC-DEV-INCIDENTE-PROTHEUS como incidente); GMUD, ATU, ADM, M e R de outras áreas (628) sem natureza sem pergunta. Ressalvas: a consulta não agrupa por byte (6 nomes a conferir) e as etapas do histórico pedem a V3.
- 2026-11-19 17:01: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-10.md d5ca3fc6bfbd1e6c94b1ad06ef05d7de82047a53922384f605e287e0c1f54f1f
- 2026-11-19 17:10: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-11.md e6b05dc1e4f0710964146ec643e453f22f28f78b8909762738a782ac11327cfa
- 2026-11-19 17:10: E1.30 vocabulário parte 1 feito (29 categorias, 3 PADRÃO = P4, 3 grafias de status; Em Analise não conferida; pronto do server rc 0). fila696: commit. E1.31 parte 2 (etapas Q1 e Q2) selada; dispara depois do commit.
- 2026-11-19 17:21: E1.31 vocabulário parte 2: 22 etapas novas (Q1 trabalho, entrada, fim; Q2 esperas não decididas; Em Analise), totalizadores com fila inicial, finais e não decididas; critério 098:vocabulario-etapas-times-novos (S1, S9, EI_SUST); pronto de metricas 1525 e server 2801 rc 0. Inclusão das variantes HML/Produção e de 4 etapas do §2.2 E1 como 'parecidas' (decisão do autor, a confirmar com o dono). 7 etapas do histórico sem família ficam nulas e contadas (Deploy Homologação, Em Análise Comissão de TI, Em Concepção, Em Execução, Execução Operações TI, Projeto em Planejamento, Sem Gatilho).
- 2026-11-19 17:24: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-7.md 72e0901f0e34690dc8f807738d03ffa55f66fabd543240a9a4f7dc98ad08c179
- 2026-11-19 17:24: brief selado docs/briefs/098-acelerato-todos-os-times-security-engineer-4.md a12c12cab15b5bea2946f64c89ffa9f9065e69cb5eaf290d9f81c58fb40a863c
- 2026-11-19 17:26: E1.33 segurança do vocabulário aprovada em 409cca1b, sem achados (nenhum valor é pessoa, e-mail ou cliente; allow-list igual; sem credencial).
- 2026-11-19 17:31: brief selado docs/briefs/098-acelerato-todos-os-times-software-architect-7.md 97cd3cd479a13a2bce40dbf33d4a8d976ad254a11b43b7e705a038d19d162c6b
- 2026-11-19 17:36: E1.32 review do vocabulário reprovado só pelo A1: PADRÃO entra como NORMAL (P4, fora do S1, escala_p falso), mas a decisão citou 'prazo da matriz'; ambiguidade da pergunta do Jarvis; nova pergunta ao dono (A: igual NORMAL, fora do S1; B: entra no S1). Recomendados A2 a A5. Runbook: ac:ref-sync 2026-11-19, ac:criterios 2026-11-19, coleta ac --releitura --reconhecer-mudanca. Fora do diff: a regra de incidente do dono olha a organização, o código só o prefixo (item próprio).
- 2026-11-19 17:36: E1.35 documentos do A1: ADR 0031 (recorte, PADRÃO = P4, classes Q1/Q2, Q3, regra de incidente literal; abertos V0, V4, V5), support-team (20 equipes), linguagem ubíqua e acelerato-listas §4 a §12. Lacuna de código: naturezaDaCategoria não olha a organização; precisa de consulta só de leitura antes. fila701: commits.
- 2026-11-19 17:39: fila702: todos os 2366 chamados SSSC-I-* do recorte estão na organização 3; nenhum na 13. A regra de incidente do dono e o código (prefixo) dão o mesmo resultado hoje; olhar a organização no código fica como melhoria para quando outros times abrirem incidentes (cartão baixo).
- 2026-11-19 17:46: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-12.md 1cc2c60bd4f374f58423ac6ed91d3775211a8af39318540793aebff325e8b2d5
- 2026-11-19 17:51: E1.36 volta do vocabulário: comentário da decisão das 17:46, motivo do critério (456 car.), 5 chaves de categoria, teste das 7 etapas parecidas (7 rc 0), dominio-acelerato.qa 3 rc 0. Não rodou dominio-acelerato.test (contagem de categorias pode mudar): o QA confere. fila705: commit.
- 2026-11-19 17:59: brief selado docs/briefs/098-acelerato-todos-os-times-qa-engineer-5.md ce12ec1d2ac618042af1fa45ab5adaeb8fc2c1792de883b37f9468ba8fd370a5
- 2026-11-19 18:03: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-13.md 06cf4360a4a0f8417b97327f934e1af0719d6ae850184b0315bc1d28c10cc57e
- 2026-11-19 18:03: E1.34 QA do vocabulário reprovado por A1 (dominio-acelerato.test espera 164 categorias, arquivo tem 169) e A2 (acelerato-listas.md diz 164); mutantes a a e mortos; os outros 5 arquivos rc 0. E1.37 volta.
- 2026-11-19 18:04: E1.37: contagem 169 no teste e na lista; dominio-acelerato 36, real 22, qa 3 rc 0. fila710: commits; depois delta do QA.
- 2026-11-19 18:07: brief selado docs/briefs/098-acelerato-todos-os-times-qa-engineer-6.md 70be3d895deea3f6099e03f7f8ade82ba232543619f9af85963a8b93e43bec6a
- 2026-11-19 18:09: E1.38 delta do QA aprovado em d33b7abd. Vocabulário com review, segurança e QA aprovados; entra no lote 2 do back (fila711). Depois da publicação: ref-sync e criterios com 2026-11-19 e coleta ac --releitura --reconhecer-mudanca pelo DevOps.
- 2026-11-19 19:35: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-14.md d54a5ff781a5ce0206901001e3ca23e7eae0c7c8c847b5174690ee7560905386
- 2026-11-19 19:38: E1.39: prettier do ei-sust.test e contagem 169 no dominio-acelerato.pg.test; format:check e lint rc 0. fila727: commit e próximo lote.
- 2026-11-19 21:49: Vocabulário dos times novos publicado na homologação (back, pipeline 192434, deploy 21:48, homolog 274a5777), com o K-342 e o bl1. Comandos ao dono para o DevOps: npx tsx src/entradas/ref-sync-ac.ts 2026-11-20; npx tsx src/entradas/criterios-ac.ts 2026-11-20; npx tsx src/entradas/coleta.ts ac --releitura --reconhecer-mudanca.
- 2026-11-20 04:05: 2026-11-20: B1 retomado (nomes reais dos times, parado desde 18/11 com review e segurança aprovados e QA esperando a 0042 do T8, que já está na develop); merge da develop pela fila865 e renumeração da migração para 0045 (0043 e 0044 ocupadas).
- 2026-11-20 04:09: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-19.md 43630cba0a532b8ef5ac73d348ba82e014737fe9fe0991ddcded5a085caf90f4
- 2026-11-20 07:04: E1.40: conflitos do B1 resolvidos e migração renumerada para 0045_bm_nomes_times (0043 reservada e vaga, 0044 da develop mantida); ordem e checksum 23/23, nomes-times e cli 25 rc 0; commit do merge e pg pela fila867.
- 2026-11-20 07:08: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-8.md 72e46fee12a432bbfe98cf302a71385351105f74e47ae7444b84481a6e74eed0
- 2026-11-20 07:08: brief selado docs/briefs/098-acelerato-todos-os-times-qa-engineer-8.md 7564508ad5a7eb4a3b4217b90ebe9e070139d70ff566949fff634c43ed091f32
- 2026-11-20 07:12: E1.42 QA do B1 aprovado (ordem 23/23, mutante de cópia como 0043 derruba só o teste de ordem). E1.41 review reprovado só pelo A7: falta o deploy/sql da 0045 (pnpm run db:sql), achado que já existia e passou em dois reviews; geração e commit pela fila868. Pendência: ADR 0035 linha 36 ainda diz que a 0043 é do B1.
- 2026-11-20 07:14: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-9.md deebdc001c944f16d3b89da76df187f70865e4ea607ad3154c3198264c6af3f2
- 2026-11-20 07:18: B1 aprovado no delta do review do SQL da 0045 (E1.43, d38b39f0; A7 resolvido, A5 teto excedido no PR, A6 recomendado). Commit do parecer, push e MR para a develop pela fila870; merge no primeiro lote do back depois da 0.4.0. Melhoria vista: teste estático exigindo deploy/sql para cada migração (cartão K-439).
- 2026-11-20 07:28: B1 com parecer commitado (a5f8a5ff) e MR !80 aberto para a develop (squash), não mesclado: entra no primeiro lote do back depois do corte da 0.4.0 (fila870). CI do sha sem pipeline (P-110-42).
- 2026-11-20 09:56: K-439 (melhoria vista da E1.43) começa na branch fix/098-k439-sql-por-migracao, empilhada no B1 aprovado (a5f8a5ff); E1.44.
- 2026-11-20 09:56: brief selado docs/briefs/098-acelerato-todos-os-times-node-backend-20.md edd25faab7091fd6e0296cf748dd945562d86a64581a9d80e8cb4bf2ec0144f5
- 2026-11-20 09:58: E1.44 K-439 feito: describe SQL de implantação em migracoes.estatico.test.ts (deploy/sql por migração, consolidado com todas, mapa de exceções vazio; 26/26; mutante de renomear 0042 cai). Commit pela fila935; review E1.45 e QA E1.46.
- 2026-11-20 09:59: brief selado docs/briefs/098-acelerato-todos-os-times-tech-lead-10.md 7e7a4f2bb7b544365d72412c25e7751af0d88cfff996dbd8b9831d50d60d56e1
- 2026-11-20 09:59: brief selado docs/briefs/098-acelerato-todos-os-times-qa-engineer-9.md 544356ba6f1345a6f784e27908ff317437a5e3b73538fbbb33e4f0da08a35bcc
