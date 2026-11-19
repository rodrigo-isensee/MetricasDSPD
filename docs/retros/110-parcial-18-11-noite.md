# Retro parcial do pedido 110, tarde e noite de 18/11 (E2.149, agile-coach)

Janela: `## Histórico` de `docs/pedidos/110-ship-to-production.md` de 2026-11-18 15:02 a 21:41 (só as linhas desse período) e `KANBAN.md` (K-420 a K-427). GitDev fora desde ~20:33. Não fecha o pedido. Só dados, causa e ação; nenhuma regra nova em texto (`R-DECISAO`), nenhuma proposta aberta aqui (o limite é 1 aberta; `forge-placar propostas` não rodado nesta passada, `não medido`).
Marcas: `medido` = linha do Histórico citada pela hora; `estimado` = com a base; `não medido` = sem dado.

## 1. O que entrou (lead time até develop e homolog)
Duas leituras, tempo de relógio (não útil), entre "entregue sem commit" (ou push) e o merge na develop, lidos das linhas do Histórico. Amostra de 12 itens: abaixo de 20, sem percentis; valores individuais.

| Item | Entregue/enviado | Na develop | Tempo | Marca |
|---|---|---|---|---|
| pre-push do front (!4) | 15:11 | 15:36 | 25 min | medido |
| lote 5 do front | 15:35 | 16:07 | 32 min | medido |
| K-424 do front (!6) | 16:24 | 16:40 | 16 min | medido |
| APONTAMENTO_HOSTS (!8) | 16:05 | 17:45 | 100 min (1 volta, 3 pareceres reprovados) | medido |
| K-425 (!11) | 17:59 | 18:05 | 6 min | medido |
| K-427 (!13) | 17:58 | 18:32 | 34 min | medido |
| worker fora da produção (!12) | 17:16 (push) | 18:18 | 62 min (cobertura 16:34) | medido |
| F6 do lote 3 (!15) | 18:17 | 19:11 | 54 min | medido |
| ADR 0003 (!17) | 19:41 | 20:09 | 28 min | medido |
| lote 2 (!18) | 18:54 (cobertura) / 19:14 (push) | 20:09 | 75 min do push | medido |
| APM (!19) | 19:17 (push) | 20:32 | 75 min | medido |
| forge/upgrade-0.47.7 (!16) | fora da ordem do 110 | 19:29 | `não medido` (entrada não está nas linhas lidas) | não medido |

Na homolog: back-end 17:45 (!10) e 18:55 (!14, 6 commits); front 18:55 (!7, 6 commits). Em 17:14 o dono mesclou !7, !6 (K-420) e !3 (lote 1) à mão. Fora do ciclo: K-426 (entregue 17:01; review reprovou 17:23, P-110-32 decidida 20:23, delta aprovado 20:27, ainda não mesclado às 21:41), marco zero (78fee612, aprovado 19:47), F5 (c32f350c, aprovado 19:25), pacotes (8022e964), F0 a F7 e lote 5a/5b: tudo commitado local, esperando o GitDev. Esses não têm lead time ainda (`não medido`; idade do WIP crescendo desde ~19:25 para F5, 19:47 para marco zero).
Observação: os trechos de 54 a 100 min têm quase todo o tempo em espera de fila de merges (uma suíte por vez), não em trabalho; `estimado`, base: tempo entre "aprovado" e "mesclado" nas linhas de F5, marco zero e lote 2.

## 2. Retrabalho
- Voltas de portão (pareceres reprovados), 5 em 8 pareceres de reprovação possíveis, `medido`: APONTAMENTO_HOSTS reprovado por QA (E2.83, 16:11), review (E2.82, 16:12) e segurança (E2.84, 16:15), volta única E2.85, delta aprovado 17:07 a 17:11; review do K-426 reprovado (E2.97, 17:23, A1 estouro de F8 já existente); review do desenho do lote 3 reprovado (E2.101, 17:40, corrigido em E2.102 17:43). Taxa: 3 pais devolvidos (APONTAMENTO_HOSTS, K-426, desenho lote 3) de ~12 que chegaram ao code review na janela, ~25% (`estimado`, base: a contagem de entregas da tabela 1 mais K-426, desenho e portões do lote 5a e F-fatias).
- Merges que falharam por cobertura depois do merge da develop, 2, `medido`: worker (16:34, 99.97%, 4697/4698; E2.90, ramo `o.processar ?? processarOutbox` em `drenar.ts`, resolvido 17:13) e lote 2 (18:54, 99.97%, 4720/4721; E2.115, ramo `else` em `acelerato/config.ts`, resolvido 19:10). Mesma causa nos dois: o merge da develop traz código novo que muda o denominador e deixa 1 ramo descoberto; o gate 100% só aparece na hora do merge, na fila.
- Testes que falharam por tempo sob carga, 6 ocorrências `medido`: percepcao.test.tsx (16:41), tatico.test.tsx T7 e visao-geral/ramos.test.tsx:127 (17:06; vitest do web levou 747 s), percepcao.test.tsx (17:45), 3 e 4 testes lentos do web no F6 e no APM (19:11, 19:17), projetor-businessmap.pg.test.ts com 30 s (19:50), F5 e APM com testes de 30 a 100 s e carga 37 (20:17). Sempre passam isolados; são a família do K-418.
- Outras voltas: pronto do marco zero reprovado por páginas geradas (18:33, fila440), forge-check docs reprovou por texto longo em 110-gitdev-e-claude.md (18:00, E2.108) e por K-420 (17:09), pacotes com prettier (19:45, E2.124), 1 teste de pg do F3 (20:54, E2.141) e 1 do F2 (20:56, E2.143), 1 volta do F1 a fazer (21:27, preparar-versao sem recusar argumento).
- Escape: 0 conhecido na janela (`forge-check escape resumo` não rodado: `não medido`).
- Bloqueios: GitDev fora 20:33 a 21:41+ (68 min e contando, `medido`); sem push, os portões do lote 5a e F0 a F7 esperam (o selo do brief exige a branch no remoto, 20:38).

## 3. Erros que se repetiram: causa, ação, dono e cartão
Origem: **fábrica** = Forge; **projeto** = este repositório; **DevOps** e **dono** como indicado. Todas as ações tocam script, hook, agente, workflow ou política do GitLab: eu só proponho (não é entrada direta; `R-DECISAO`). Nenhuma abre proposta no `forge-placar` agora.

### E1. Várias suítes completas em paralelo derrubando a máquina (carga 37)
- Evidência: 20:17 "carga da máquina 37", F5 e APM com testes de 30 a 100 s; 17:06 vitest do web 747 s; 18:46 "o assistente encerrou 4 prontos órfãos de agentes (2 na 110-l3-f5, 2 na 110-l5-apm)" na fila do `suite-unica`. `medido`.
- Causa: os agentes rodam o `pronto` por conta própria na sandbox deles (e o assistente roda o mesmo na fila) sem uma vaga única; a fila do `suite-unica` (2 vagas) só vale para o assistente. As recomendações de recurso do KANBAN (uma suíte por vez) ficam em texto.
- Ação: (a) projeto: o agente entrega sem rodar a suíte completa (o brief diz "sem pnpm") e só o assistente roda via `suite-unica`, com 1 vaga enquanto houver mais de 2 agentes; (b) projeto: tratar o K-418 (tempo dos testes do web sob carga) como cartão do tech-lead, com métrica (testes por tempo esgotado por semana, hoje 6 ocorrências em 6 h); (c) dono: decidir se o runner/máquina muda. Dono da ação: projeto (assistente/Jarvis e tech-lead). Vira cartão de melhoria: sim, medida "prontos por tempo esgotado" hoje 6 em ~6 h.

### E2. Script da fila tomando erro de API por "já mesclado" com o GitDev fora
- Evidência: 20:34 "A fila do assistente pulou F5 e marco zero como já mesclados, sem registro de MR" e 20:35 "os avisos de F5 e marco zero mesclados eram falsos (o script leu o erro como merge)"; antes, 18:54, o mesmo script pulou os pacotes "por ver a branch já mesclada (26eb2852 entrou via homolog)" quando a volta 1 não estava na develop (então, o critério estava errado também sem queda de rede). `medido`, 2 ocorrências.
- Causa: o script trata "não achei o MR" ou erro HTTP 403/ausência como "mesclado"; não separa falha de consulta de estado; o critério não é merge-base.
- Ação: o assistente passa a checar por `git merge-base --is-ancestor` e trata erro de rede ou API como "não sei" (fila463 e fila464 já pedem a conferência). Dono da ação: projeto (script da fila do assistente). Cartão de melhoria: sim, com a prova "erro de API nunca vira mesclado" (caso de teste do script).

### E3. Agente tentando `git stash`
- Evidência: 20:14 "O agente tentou git stash por engano (falhou, sistema somente leitura, sem efeito)" (E2.126). `medido`, 1 ocorrência, sem dano.
- Causa: o agente usou `stash` para comparar o estado antes e depois na worktree compartilhada; o hook/sandbox barrou, por acaso, pelo sistema de arquivos somente leitura, não por regra clara. O que protege é o sandbox, não uma instrução no brief.
- Ação: fábrica (Forge): o brief gerado para tipo código lista `git stash`, `checkout` e `switch` entre os comandos que o hook recusa (junto de "Formas aceitas pelos hooks") e o hook devolve mensagem apontando `git show <ref>:<caminho>` ou `git diff`. Dono da ação: fábrica (cartão do tech-lead no Forge, skill `contribuir-com-o-forge`). Cartão: sim, mas com 1 ocorrência: fica como candidata (sem proposta aberta).

### E4. Briefs "sem commit" pedindo push e `forge-check entrega`
- Evidência: 20:38 "o selo do brief de review exige a branch no remoto, e o push falha"; o brief de que esta retro nasceu pede só arquivo, mas os briefs de código "sem commit" levam as linhas de `forge-check entrega` e de push no Pronto quando; a linha exata dos briefs citados pelo dono não está nas linhas lidas do Histórico (leitura restrita por este brief): `não medido` quanto à contagem; o atrito, `estimado` por 15:53 a 20:38 (cada entrega sem commit passa pelo assistente: fila de commit e push).
- Causa: o gerador de briefs usa o mesmo molde de "Pronto quando" para entrega com e sem commit; o agente não pode commitar nem enviar (hook e sandbox), então a prova nunca cumpre.
- Ação: fábrica (Forge): o gerador, para brief `sem commit`, não inclui `forge-check entrega` nem push e usa só provas locais (arquivo, comando de leitura); `forge-check brief` recusa PQ que exige push em brief sem commit. Dono: fábrica. Cartão: sim (liga ao atrito 5d da retro 105: brief cita ferramenta que a delegação proíbe; reincidente, 2 retros).

### E5. Agentes sem shell recebendo comandos
- Evidência: 18:41 node-backend "não leu .env.example (sandbox) e não pegou o rc do pronto"; 20:36 E2.129 "digest da base (o assistente fixa)" e 15:35 "digests não obtidos no sandbox"; 20:38 F0 "job.pg.test.ts não rodou contra Postgres (sem PG_TESTE_URL no sandbox)"; 17:01 K-426 "pronto cortado por tempo na sandbox do agente"; 15:15 "sem SendMessage nesta sessão" (E2.84). `medido`, 5 linhas.
- Causa: o brief pede comandos e provas (pnpm, PG, rede, `.env`) que o perfil do agente não executa; o agente entrega a lacuna e o assistente fecha, uma volta de fila por item (fila441, fila465 a fila473).
- Ação: fábrica (Forge): gerador filtra a lista de provas pelo perfil do agente e marca as provas "do assistente" desde o selo; projeto: o brief de código lista `prova do assistente: pronto, pg` como etapa explícita, em vez de lacuna no relatório. Dono: fábrica (gerador) e projeto (Jarvis no texto do brief). Cartão: sim (mesmo atrito 5d da retro 105: reincidente).

### E6. Testes pg escritos sem banco e falhando na primeira rodada real
- Evidência: 20:54 F3 (coleta-bm-sinal.pg.test.ts: "a segunda página não foi pedida", 60 s; causa: banco novo sem marca d'água); 20:56 F2 (ref-sync-tudo.pg.test.ts: `ref_tipo_card` vazio, Kaizen não existe); F0 e F1 também escritos sem rodar (20:38, 20:51), mas verdes na primeira rodada real (20:41, 20:53); F4 verde (20:55). Resultado: 2 de 5 pg novos falharam na primeira rodada real (F2, F3), `medido`; cada falha custou 1 volta ao node-backend (E2.141 e E2.143, ~3 min cada, mais fila), sem escape.
- Causa: o agente escreve o teste sem poder rodá-lo (sem `PG_TESTE_URL`) e sem a semente de referência que o banco novo não traz; o banco é construído só pela migração.
- Ação: projeto: (a) helper de semente de `ref_*` e marca d'água no teste pg (cartão do tech-lead/node-backend) para o teste nunca depender do que o banco novo não tem; (b) a rodada pg do assistente fica no mesmo passo do commit (já é a prática, fila467 a fila473), com o tempo de retorno medido. Dono: projeto. Cartão: sim, medida "pg novos que falham na primeira rodada real" (hoje 2/5, `estimado` pela amostra de 5, abaixo de 20).

### E7. A develop do front apagada pela opção "remover branch de origem"
- Evidência: 15:21 "outra pessoa mesclou !3 e !1 develop->homolog apagando a develop; !2 fechado sem merge; homolog do front = ca063160"; recuperada a partir da homolog (fila405), MR do pre-push seguiu 15:36. Perda: ~15 min de fila até o P-110-26 (`estimado`, 15:21 a 15:36). Depois disso, as promoções 17:45 (!10), 18:55 (!14, !7) registram "develop preservada": a prática foi aprendida. `medido`.
- Causa: o MR develop -> homolog foi criado com "remover branch de origem" marcado (padrão do GitLab), e a develop do front não estava protegida contra remoção.
- Ação: DevOps: proteger `develop` e `homolog` no GitDev (nos dois repositórios) contra remoção, e desligar "remover branch de origem" por padrão no projeto; dono: avisar quem mexe nos MRs de promoção (pessoa que mesclou). Dono da ação: DevOps e dono. Cartão: sim, medida: develop/homolog apagadas por mês, meta 0 (hoje 1 no front em ~1 mês de GitDev, `estimado`).

## 4. O que funcionou
- Três portões em paralelo no APONTAMENTO_HOSTS pegaram o mesmo defeito real (IP aceito, R7-2) antes da develop e uma volta única resolveu; 0 escapes (`medido`).
- Prova em cópia e desenho antes do código no lote 3 (E2.101 pegou a regra de uma branch por fatia e o teste de 2019 antes das fatias; E2.100 recebeu o A4 na volta).
- Promoções develop -> homolog com "develop preservada" depois do susto de 15:21 (3 promoções limpas).
- Com o GitDev fora, o time seguiu local: F0 a F7 e lote 5a/5b commitados, pg rodados pelo assistente (fila465 a fila479).

## 5. Dados de fluxo parciais e clareza
- Amostra: 12 merges na develop em 6 h (`medido`, vazão ~2 por hora); lead time e cycle time sem percentis (menos de 20 itens).
- DORA (parcial, `estimado`): frequência 12 merges mais 3 promoções; lead time de mudança 6 a 100 min, mediana individual ~32 min; taxa de falha 0 em produção (nenhuma entrega com reversão; as 2 falhas de cobertura foram antes do merge); recuperação: front develop apagada, 15 min.
- Dois relógios: `forge-check voltas` não rodado (`não medido`); meta de 30 min do segundo relógio: 6 dos 11 itens medidos ficaram abaixo de 35 min.
- Custo (`forge-check transcricao custo`): não rodado (`não medido`).
- Clareza (tags): não lidas, leitura restrita ao Histórico; `não medido`.

## 6. Candidatas e próximo passo
Sete candidatas viram cartões de melhoria (não propostas abertas): E1 e E6 (projeto), E2 (projeto), E4 e E5 (fábrica, reincidentes), E7 (DevOps) e E3 (fábrica, 1 ocorrência, fica no registro). Escolher 1 causa quando as abertas fecharem (`forge-placar propostas`); a de maior evidência é E1 (6 ocorrências de tempo sob carga, 2 voltas de cobertura e carga 37), com métrica "prontos por tempo esgotado". Pendência que só o dono resolve: E7 (proteção da develop) e a máquina de E1.
