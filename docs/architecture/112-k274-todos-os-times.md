# K-274: todos os times no BusinessMap e no Acelerato, e os nomes reais dos 47 times "Workflow <id>"

Pedido 112, etapa E1.2 (`software-architect`). Discovery sem código. Li o código e os documentos na worktree `arq-112` (branch `docs/112-k174-k274-arquitetura`, a partir da `develop` `b040fb7e`), o pedido 098 (decisões 6 a 11 e histórico até 20/11), o plano `docs/architecture/features/098-plano.md` (que só existe na branch de documentação do Jarvis, não na `develop`), o discovery `docs/analises/098-discovery.md` e o pedido 110 nas linhas que citam o B1. Não li a base real nem o `.env`, e não rodei nada. Por isso o estado da homologação aparece como pergunta (§5), com a consulta pronta.

**Revisão K-474 (pedido 112, E1.83).** Aplica os recomendados A1 e A2 de `docs/reviews/112-k274-discovery.md`. O §5.1 passa a dizer que o papel do comando escreve. A regra de decisão da H-2 passa a exigir os 48 ativos. As consultas H-1 a H-4 e as perguntas ao dono não mudaram.

**Conferência com as regras invioláveis: conforme.**

- Time continua só filtro: nenhuma série, ranking ou tela por time. As consultas do §5 devolvem contagens e nomes de time, nunca pessoa.
- BusinessMap e Acelerato ficam em dois trilhos separados (§1 e §2), cada um com sua tabela, sua versão de critério e seu lote. Nenhuma consulta junta as duas bases.
- Histórico nunca sobrescrito: a 0045 só fecha vigências e insere linhas novas; a reprojeção só acrescenta versões em `dim_card_versao`.
- Nada é escrito no Acelerato, e nenhum lote daqui toca a allow-list do coletor.

**Afrouxa regra? Não.** Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle muda. Nenhum mecanismo novo é proposto aqui; o único mecanismo novo pendente é o do workflow 333 (B0/B2), já desenhado no plano 098 §3.3 e ainda sem ADR.

**Gatilhos de segurança:** `banco` (aplicar a 0045 e reprojetar) e `dados-pessoais` (nomes de time e de workflow podem trazer nome de pessoa). A lista dos 45 nomes já tem revisão do dono (decisões 7 a 9) e parecer aprovado do `security-engineer` (E1.11 e E1.16 do 098). Lote novo com nome novo volta ao `security-engineer`.

## 0. Correção de premissa do pedido

O brief diz que a `0045_bm_nomes_times` "ficou fora da develop". Isso não é mais verdade. Pelo histórico do pedido 111 (20/11, 14:09 e 16:44), o lote do back **B1 + K-447 + K-449** foi mesclado na `develop`, e o back foi promovido para `homolog` no !95 (`9e6b5e81`) e publicado (pipeline 192504). A worktree `arq-112` (base `b040fb7e`) já tem `server/migrations/0045_bm_nomes_times.ts` e `deploy/sql/0045_bm_nomes_times.sql`.

O que **não** se sabe pelo repositório: se a 0045 já rodou no banco da homologação e se a projeção rodou depois dela. A pergunta H-1 do §5 responde as duas coisas.

## 1. BusinessMap: de onde vem hoje o nome de cada time

| Camada                                                    | De onde vem                                                                                                                                                                                                                                                                                       | Arquivo                                                                                            |
| --------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Tabela de times (`dspd_bm.ref_time`, `ref_time_workflow`) | Só de migração. A 0019 gravou 50 times: os times 1 a 3 com nome ("Equipe de processos", "Arquitetura", "Auditoria PwC - ITGC") e os times 4 a 50 como `Workflow <id>`. A 0045 corrige os 47: 45 ficam ativos com o nome real e o 24 e o 25 ficam inativos, unificados no 20 e no 10 (decisão 7a). | `server/migrations/0019_*`, `server/migrations/0045_bm_nomes_times.ts:25-44`                       |
| Nome do workflow (`dspd_bm.ref_workflow.nome`)            | É lido da API do BusinessMap pela carga de referência do `bm:coleta`, até 120 caracteres. Na falta dele, fica `Workflow <id>`. Desde a 0044 há também a coluna `habilitado`, com o `is_enabled` da API.                                                                                           | `server/src/modulos/businessmap/referencia.ts:92`                                                  |
| Equipe do card (`dim_card.equipe`)                        | O projetor grava o **nome** do time vigente pelo workflow do card (`ref_time_workflow`). Card de story cujo workflow não tem linha de time fica com `equipe` e `granularidade` nulas, fora de todo o fluxo.                                                                                       | `server/src/modulos/businessmap/projetor.ts:290-295`, `normalizador.ts` (nota `workflow_sem_time`) |
| Opções do filtro "Equipe"                                 | `lerTimesOpcoes`. O id é `slug(ref_time.nome)`. O rótulo cai para o nome do workflow quando o time ainda se chama `Workflow <id>` (E2.269). Times de workflow desabilitado ficam fora (E2.389).                                                                                                   | `server/src/modulos/referencia/repositorio.ts:43-54`, `servico.ts:29`                              |
| Limite de WIP por time (O1)                               | `lerTimesAtivos`, com chave igual ao nome cru de `ref_time`                                                                                                                                                                                                                                       | `repositorio.ts:25-30`, `metricas/servico.ts:162`                                                  |

O `bm:ref-sync` **não** tem dicionário de times: grava só `campos` e `motivo_bloqueio`. Isso foi decisão do plano 098 §3.1, e a via reabre se houver mais de uma correção de nome por mês em dois meses seguidos.

### 1.1 Por que 47 times saem como "Workflow" e um id

1. **Origem:** a carga inicial (0019, plano 052 F0) não tinha a lista de nomes revista pelo dono e gravou o nome provisório. A referência lida da API traz o nome real do workflow, mas nunca escreve na tabela de times. A cópia automática foi recusada no discovery 098 §4.1, via B, porque pularia a revisão de nome de pessoa.
2. **Onde ainda aparece, mesmo com o rótulo do E2.269:** o rótulo só corrige o texto da opção do filtro. Continuam provisórios o id do filtro e da URL (`equipe=workflow-105`), `dim_card.equipe`, a chave do limite de WIP e qualquer tela ou exportação que leia o nome cru. Numa versão anterior ao E2.269 (por exemplo, a `main` antes da 0.4.0), o próprio texto do filtro aparece como `Workflow 105`.
3. **Fim:** depois da 0045 aplicada e de uma projeção, os 45 times ativos passam a ter o nome real em todas essas camadas.

**Reprojeção.** O projetor percorre todo o `stg_card` e refaz cada linha de `dim_card` com DELETE + INSERT por card (`projetor.ts:291`, laço em `projetor.ts:397-403`). Assim, a projeção diária do `bm:coleta incremental --projetar` já regrava `equipe` com o nome novo. O `bm:projetar --reconstruir` do plano 098 §3.2 continua sendo o passo explícito e seguro logo depois da migração: sem ele, o filtro fica vazio até a próxima coleta (risco R2 do plano 098).

## 2. Acelerato: de onde vem hoje o nome de cada time (equipe)

- **Nome:** `rotulo` da lista `equipe` em `docs/architecture/fontes/acelerato-dominio.json`, sincronizado para `dspd_ac.ref_dominio` pelo `ac:ref-sync`. O coletor confere chave **e** nome de cada chamado contra essa lista e falha fechado se divergir (`server/src/modulos/acelerato/allow-list.ts:102-115`). O nome que chega a `dim_chamado.equipe` é, portanto, o nome de domínio da fonte, igual ao rótulo revisto no PR.
- **Estado na `develop`:** o recorte já é o de "todos os times" (P-098-1 = a, decisão 6): tipo 23, organizações 3 e 13, **20 equipes** (as 22 do tipo 23 menos "REMOVER EQUIPE" e "00. Geral"). O vocabulário dos times novos e a marca `098:recorte-todos-os-times` (`criterios-acelerato.ts:79`) também estão lá. Tudo foi publicado na homologação em 19/11, com a coleta 10 (6.343 chamados, 0 fora do recorte) e P-098-3 liberada pelo dono.
- **Sem pendência de nome no Acelerato.** As 628 chamadas de equipes SSSC fora das organizações 3 e 13 seguem fora por decisão do dono (19/11, 16:22).
- **Divergência de documento, não de dado:** o `CLAUDE.md` diz que o Acelerato é lido "pela sua API pública, só com GET". O coletor da `develop` lê a tabela MySQL (`cliente-mysql.ts`, `sql.ts`, ADR 0023), com a mesma allow-list e conta só de leitura. O achado já foi levantado em 19/11 (pedido 098, 16:33) e não é deste cartão. Nada é escrito no Acelerato em nenhum dos dois casos.

## 3. O que já está pronto e o que não entrou

| Item                                                                                       | Estado                                                                                                                                                                                                            | Onde                                                         |
| ------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ |
| B1: migração 0045 com os 45 nomes e a unificação do 24 e do 25                             | **Na `develop` e em `homolog`** (!95). Aplicação no banco da homologação não confirmada (H-1).                                                                                                                    | `server/migrations/0045_bm_nomes_times.ts`                   |
| K-439: teste que exige `deploy/sql` por migração                                           | Na `develop` e em `homolog` (!95)                                                                                                                                                                                 | `server/tests/migracoes.estatico.test.ts`                    |
| A1 e A2: recorte, vocabulário e marca do Acelerato                                         | Na `develop`, publicado e coletado na homologação                                                                                                                                                                 | `acelerato-dominio.json`, `criterios-acelerato.ts`           |
| Filtro com rótulo do workflow (E2.269) e só workflows habilitados (E2.389, 0044)           | Na `develop`                                                                                                                                                                                                      | `repositorio.ts:33-54`, `0044_bm_ref_workflow_habilitado.ts` |
| **Plano técnico 098**                                                                      | **Fora da `develop`**: existe só na branch de documentação do Jarvis (`docs/architecture/features/098-plano.md`)                                                                                                  | —                                                            |
| **B0: ADR 0032** (exceção de nível do workflow 333)                                        | **Não escrito.** O número 0032 está vago na `develop`.                                                                                                                                                            | —                                                            |
| **B2: workflow 333 como frente** (`excecoes_nivel_workflow`, coluna `ref_workflow.motivo`) | **Não implementado.** Não há branch, e o número 0044 que o plano reservou foi usado pelo `habilitado`.                                                                                                            | —                                                            |
| **A3: texto do recorte na Sustentação**                                                    | Texto do UX pronto (`docs/ux/098-a3-texto-recorte.md`). A implementação no front não foi conferida: o front fica em outro repositório. Nos checkouts locais de `web/` o texto antigo das 3 equipes SSSC continua. | `web/src/features/sustentacao/VisaoSustentacao.tsx:64`       |
| **B3: operação no BusinessMap** (migrar, motivo do 333, reprojetar, conferir)              | **Não feito**                                                                                                                                                                                                     | —                                                            |
| **Setores dos quadros**                                                                    | Só os quadros 24 (Escritório de Projetos) e 79 (Marketing e Vendas) têm nome. Faltam os quadros 23, 25, 27, 31 e 35 (decisão 8).                                                                                  | `ref_dominio` campo `setor_quadro`                           |

Branches locais do 098 que ainda aparecem no `packed-refs` (`feature/098-a2-recorte-todos-os-times`, `fix/098-a2-rotulos-origem`, `fix/098-vocabulario-times-novos`, `feature/098-b1-nomes-times`): pelo histórico, o conteúdo de todas já entrou na `develop`. Sem shell, não conferi com `git branch --merged`; fica para o `tech-lead` limpar.

## 4. O que falta, em lotes pequenos

| Lote   | Quem                                                                           | O que                                                                                                                                                                     | Depende de             | Risco e guarda                                                                                                                                                                                                                          |
| ------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **T0** | Assistente ou DevOps (o dono não tem acesso ao banco, pedido 098, 19/11 16:43) | Rodar as consultas H-1 a H-4 do §5 na homologação, só leitura                                                                                                             | —                      | Só `SELECT`, em sessão `READ ONLY`. O papel `dspd_coletor` escreve, então a leitura depende só da sessão (§5.1). A saída fica fora do repositório. H-3 lista nomes de workflow, e cada nome é conferido antes de virar texto de commit. |
| **T1** | DevOps, na homologação                                                         | Se H-1 mostrar a 0045 ausente: rodar o Job `migrar` da imagem publicada. Se H-1 mostrar `dim_card` ainda provisório: rodar `bm:projetar --reconstruir`. Comandos no §5.2. | T0                     | **Banco.** Se a homologação tiver time ativo fora de 1 a 50 ou um dos 47 fora do estado esperado, a 0045 aborta antes de gravar e cita só o `time_id`. Nesse caso volta ao arquiteto, sem mexer à mão.                                  |
| **T2** | Assistente                                                                     | Reconferir H-1 e H-2: 0 times ativos provisórios, 0 cards com equipe provisória e 48 times ativos. Ao dono: abrir o filtro "Equipe" do Operacional na homologação.        | T1                     | Critério R2 do plano 098: time ativo com 0 card (fora o 23, o 27 e o 43, já conhecidos)                                                                                                                                                 |
| **B0** | software-architect                                                             | ADR 0032, exceção de nível do workflow 333 (plano 098 §3.3, com "Por que o existente não basta") e o plano 098 levado para a `develop`                                    | —                      | `dados-pessoais` não; parecer curto do `security-engineer`                                                                                                                                                                              |
| **B2** | node-backend                                                                   | Exceção do 333 como **frente**, com a migração renumerada para a **0046** (a 0044 foi usada pelo `habilitado`)                                                            | B0                     | **Banco** (coluna nova, sem GRANT novo). O motivo vem do operador (`--motivo-chave`), nunca do código.                                                                                                                                  |
| **B3** | DevOps, depois do dono                                                         | `bm:coleta incremental --motivo-chave='ref_workflow:79\|333=<resposta à P-098-S1>'` e depois `bm:projetar --reconstruir`                                                  | B2 publicado, P-098-S1 | Sem resposta, a carga recusa e não grava nada                                                                                                                                                                                           |
| **C1** | Assistente, depois o dono                                                      | Rodar H-3 e H-4 de novo depois da T1. Cada workflow de story sem time (criado depois de 30/10) vira pergunta ao dono: time novo, time existente ou `fora`.                | T1                     | Hoje esses cards saem de todo o fluxo sem aviso. Cada resposta vira linha de `ref_time_workflow` por migração com lista fechada, como a 0045. **Não se infere.**                                                                        |
| **C2** | Dono                                                                           | Nomes de setor dos quadros 23, 25, 27, 31 e 35                                                                                                                            | —                      | Nome de domínio revisto pelo `security-engineer`                                                                                                                                                                                        |
| **A3** | react-frontend (repositório do front)                                          | Conferir se o texto do UX já entrou; se não, implementar o texto e ajustar `b3-sust-ei-vg.spec.ts:13`                                                                     | —                      | Texto fixo, sem lista de equipe nem pessoa                                                                                                                                                                                              |

Pode rodar em paralelo: T0 com B0, C2 e A3. Depois, em fila: T1, T2, C1. B2 espera B0, e B3 espera B2 e a P-098-S1. Os trilhos BusinessMap (T, B, C) e Acelerato (A3) não dependem um do outro.

## 5. O que depende do dono ou da homologação

### 5.1 Consultas só de leitura (H-1 a H-4)

Quem roda: o assistente ou o DevOps, porque o dono não tem acesso ao banco. Se a homologação usa `DSPD_SCHEMA_PREFIXO`, troque `dspd_` pelo prefixo do ambiente.

**O papel do comando não é só de leitura (revisão K-474, A1 de `docs/reviews/112-k274-discovery.md`).** O comando abaixo usa `-U dspd_coletor`, e esse papel escreve. Ele tem `SELECT, INSERT, UPDATE, DELETE` em `dim_card` e nas demais projeções (`server/src/plataforma/db/grants.ts:114`) e `INSERT` em `stg_`, `evt_` e `ctl_` (`grants.ts:113` e `:117`). A garantia de só ler vem da sessão, não do papel. São duas travas: `default_transaction_read_only=on` no `PGOPTIONS` e o `BEGIN READ ONLY` … `ROLLBACK` do arquivo. Nenhum papel com login do projeto é só de leitura com `SELECT` em todas as tabelas consultadas (`deploy/sql/00_papeis_e_banco.sql:59-63`).

**Nota sobre a H-1 (parecer `docs/devops/112-k503-papel-t0.md`, K-503):** o `dspd_coletor` não tem `SELECT` em `dspd_core.pgmigrations`. O `REVOKE ALL` de `grants.ts:97` tira tudo, e no schema `core` ele só recebe de volta as tabelas `ref_` e o `outbox` (`grants.ts:150` e `:155`); a tabela é criada pelo runner (`migrar.ts:91`) e nenhum GRANT a cobre. Por isso a H-1 não lê `pgmigrations`: lê o rastro que a 0044 e a 0045 deixam em tabelas que o `dspd_coletor` já lê (`grants.ts:129` e `:117`). O papel não muda, ninguém ganha escrita e nenhum papel é criado. O limite: o rastro mostra que a migração aplicou, não o `run_on` exato (`registrado_em` serve de proxy). Este texto só descreve a consulta: a H-1 a H-4 seguem como pergunta pendente.

```
PGOPTIONS='-c default_transaction_read_only=on -c statement_timeout=120000' psql -X -v ON_ERROR_STOP=1 -A -F $'\t' -P footer=off -U dspd_coletor -d metricas -f k274-homolog.sql > ~/k274-homolog-$(date +%F).txt
```

Conteúdo de `k274-homolog.sql`, salvo fora do repositório:

```sql
BEGIN READ ONLY;
-- H-1. A 0044 e a 0045 rodaram? E a projeção depois delas? (sem pgmigrations: o dspd_coletor não a lê; K-503)
SELECT count(*) AS coluna_habilitado_0044 FROM information_schema.columns WHERE table_schema = 'dspd_bm' AND table_name = 'ref_workflow' AND column_name = 'habilitado';
SELECT count(*) AS linhas_0045, min(registrado_em) AS aplicada_em FROM dspd_bm.ref_time WHERE registrado_por = 'correcao-098-E4';
SELECT max(iniciado_em) AS ultima_projecao FROM dspd_bm.ctl_coleta WHERE tarefa = 'projecao' AND status = 'sucesso';
-- H-2. Nomes provisórios que sobram (esperado depois da 0045 e da projeção: 0 e 0; ativos = 48)
SELECT count(*) FILTER (WHERE nome ~ '^Workflow [0-9]+$') AS times_provisorios, count(*) AS times_ativos
  FROM dspd_bm.ref_time WHERE vigente_ate IS NULL AND ativo;
SELECT count(*) AS cards_com_equipe_provisoria FROM dspd_bm.dim_card WHERE equipe ~ '^Workflow [0-9]+$';
-- H-3. Workflows de story vigentes sem time (os cards deles ficam fora do fluxo); o 333 é esperado até o B3
SELECT w.quadro_id, w.workflow_id, w.nome AS nome_workflow, w.habilitado, w.vigente_de
  FROM dspd_bm.ref_workflow w
  LEFT JOIN dspd_bm.ref_time_workflow tw ON tw.workflow_id = w.workflow_id AND tw.vigente_ate IS NULL
 WHERE w.vigente_ate IS NULL AND w.nivel = 'story' AND tw.workflow_id IS NULL
 ORDER BY w.quadro_id, w.workflow_id;
-- H-4. Quadros com card e cards de story fora do fluxo (só contagens)
SELECT quadro_id, count(*) AS cards, count(*) FILTER (WHERE granularidade IS NULL AND excluido_em IS NULL) AS fora_do_fluxo
  FROM dspd_bm.dim_card GROUP BY quadro_id ORDER BY quadro_id;
ROLLBACK;
```

O que cada resultado decide:

- **H-1 com `linhas_0045 = 0` (ou `coluna_habilitado_0044 = 0`):** a migração não rodou; T1, migrar. Com a 0045 aplicada, `linhas_0045` é 47: 45 times ativos mais os inativos 24 e 25 (`0045_bm_nomes_times.ts:105-108`).
- **H-1 com a 0045 e a última projeção anterior a `aplicada_em`:** T1, reprojetar.
- **H-2 com `times_provisorios = 0`, `cards_com_equipe_provisoria = 0` e `times_ativos = 48`:** os 47 estão resolvidos na homologação. Os 48 ativos são os 45 renomeados pela 0045 mais os times 1 a 3 (`0045_bm_nomes_times.ts:10-12`, `:25-44`). Os 24 e 25 ficam inativos. As duas contagens zeradas não bastam: uma inativação a mais também zeraria os provisórios. Por isso, `times_ativos` diferente de 48 não conta como resolvido e volta ao arquiteto, como no K1. O que sobra para a produção é a release `homolog` → `main`, do dono.
- **H-3 com linhas além do 333:** C1, pergunta ao dono.
- **H-4 com quadro esperado ausente:** a correção é na variável `BUSINESSMAP_QUADROS_IDS` do ambiente (configuração do dono ou do DevOps), mais a carga inicial do quadro. A 0019 cobre os quadros 23, 24, 25, 27, 31, 35 e 79.

### 5.2 Comandos de operação na homologação (T1 e B3)

Mesma forma já usada pelo DevOps no 098 (no contêiner do back, imagem publicada):

- migrar: `npx tsx src/entradas/migrar.ts` (ou o Job `migrar` do Kubernetes, se é assim que o DevOps aplica);
- reprojetar: `npx tsx src/entradas/projetor-businessmap.ts --reconstruir`;
- B3, só depois do B2 publicado: `npx tsx src/entradas/coleta-businessmap.ts incremental --motivo-chave='ref_workflow:79|333=<correcao|processo>'`.

### 5.3 Perguntas ao dono

- **P-098-S1** (aberta desde 18/11): o workflow 333 (Pequenas Melhorias, quadro 79) sempre foi de features (`correcao`, vale desde 10/11, sem marca) ou passou a ser numa data (`processo`, com marca)? Recomendação: `correcao`. Trava só o B3.
- **P-112-K274-1:** em que tela e em que ambiente você viu "Workflow" e um id? Se foi na produção, a release que leva a 0045 resolve depois de aplicada e reprojetada. Se foi na homologação depois de 20/11 16:44, H-1 dirá se faltou migrar ou reprojetar.
- **P-112-K274-2** (só se H-3 devolver workflow novo além do 333): para cada um, time novo (com qual nome), time existente ou `fora`?
- **Configuração no BusinessMap:** nada é exigido para os 47 nomes, que já estão no código. Se você renomear um workflow no BusinessMap, o nome do time **não** muda sozinho: a mudança vira correção por migração, revista por você. O grupo 2 do pedido 112 (L8 a L13) segue esperando a configuração que você já tem na fila; este cartão não acrescenta pedido de configuração.

## 6. Riscos

| Id  | Risco                                                                                                         | Mitigação                                                                  | Reverter quando (fato observável)                                                                                                                               |
| --- | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| K1  | A 0045 aborta na homologação porque o estado diverge da `develop` (por exemplo, time criado pela tela do 057) | A falha é fechada, sem gravar, e a mensagem só tem `time_id`               | Mensagem `times fora do estado esperado`: o arquiteto revê a lista com H-2. Nada se edita à mão no banco.                                                       |
| K2  | Nome novo publicado sem reprojeção: filtro vazio                                                              | T1 reprojeta. A coleta diária também refaz o `dim_card`                    | Time ativo com 0 card depois da T1, fora o 23, o 27 e o 43                                                                                                      |
| K3  | Links e filtros salvos com `equipe=workflow-<id>`                                                             | O aviso de valor inválido do filtro já existe                              | —                                                                                                                                                               |
| K4  | Workflow criado depois de 30/10 fica fora do fluxo sem aviso no painel                                        | C1 periódico (H-3)                                                         | Se H-3 devolver workflow novo em duas coletas mensais seguidas, vale propor aviso no painel ou no controle da coleta, com ADR e "Por que o existente não basta" |
| K5  | Nome de pessoa em nome de workflow (H-3) ou de setor (C2)                                                     | O nome passa pela revisão do dono e do `security-engineer` antes do commit | — (bloqueia o merge)                                                                                                                                            |
