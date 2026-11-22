---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: feat/112-k530-varredura-reconciliacao
commit: d03f9f1706b8b61537028934f6639dd8f1608391
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: varredura de presença e reconciliação do BusinessMap (K-530; E1.221, revalidações E1.236, E1.246 e E1.256)

- Branch `feat/112-k530-varredura-reconciliacao`, base `develop` em `e564929c`. Primeira rodada no head `b54229f0` (commit `4164ffbd` mais o merge da develop); revalidação no head `0c056d75`. Classe N, com gatilho de segurança no `server/package.json`.
- Diff: 9 arquivos, +634 −7. Código: `varredura.ts` (+284), entrada `varredura-businessmap.ts` (+58), `index.ts` (+3) e `package.json` (+1). Testes: `varredura-businessmap.test.ts` (14), `varredura-businessmap.pg.test.ts` (2) e uma linha no `entradas-drenam-outbox.test.ts`. Documentação: runbook §9 e fragmento do changelog.
- Faz o que a F5 do plano 052 pede (linhas 180 a 184): lista os ids nos três estados, marca `excluido_detectado` sem apagar nada e grava a reconciliação em `ctl_reconciliacao`. O agendamento fica de fora, como manda a H-20.

## Conferências (primeira rodada, head `b54229f0`)

1. **Histórico nunca sobrescrito.** A exclusão é um `INSERT ... SELECT` da última versão com `excluido_detectado = true` e `anterior_sk` = a última (`varredura.ts:171-175`), com `ON CONFLICT ON CONSTRAINT uq_stg_card DO NOTHING`. Não há UPDATE nem DELETE em `stg_card`. O teste pg confere as duas versões (a antiga fica intacta) e que a segunda execução não repete a marca. O gatilho `proibir_alteracao` e o GRANT seguem valendo: o teste pg tenta um UPDATE com o coletor e recebe erro.
2. **Arquivados e excluídos permanecem.** Os três estados são lidos, e o card excluído continua na base como versão nova. `cardsDaBase` só deixa de oferecer como candidato o que já está marcado.
3. **Nenhuma pessoa.** O `fields` é fechado em `card_id,archived_at,discarded_at`, sem `expand` (o teste afirma isso nos três pedidos). A cópia de exclusão reaproveita o `payload` já filtrado pela allow-list da coleta. O resultado e o controle levam contagens e códigos, sem id nem texto. O erro interno fecha a coleta sem a mensagem (`varredura.ts:269`).
4. **BusinessMap e Acelerato não se misturam.** Só o esquema `S.bm` e a trava da fonte `businessmap`.
5. **Sem migração: correto.** `ctl_reconciliacao` (PK `dia, entidade, tipo`, `numeric(7,4)`) e `tarefa = 'varredura'` existem desde a 0002, e o `excluido_detectado` de `stg_card` desde a 0004. O projetor já transforma a versão marcada em `evt_card` `excluido_detectado` (`normalizador.ts:370`). Os GRANTs vêm do `9000_grants.sql`, e o teste pg cobre os três papéis: o coletor insere e não altera, e a API lê as contagens e não lê o staging. O teto `TETO_DIVERGENCIA` protege a coluna `numeric(7,4)`.
6. **Guarda de leitura e de massa.** A exclusão só acontece com todos os quadros completos, e um card movido entre quadros configurados não é marcado. A guarda de 20 % vale sobre a base inteira e fecha a execução como `parcial`, com `exclusao_em_massa`. A reconciliação de um quadro incompleto não é gravada.
7. **As perguntas ao dono (P-K530-1 e P-K530-2) estão bem postas.** A P-K530-1 (recorte dos arquivados a partir da última carga inicial) usa o mesmo piso da carga (Q-2b e Q-2c). O código aplica a recomendação do autor e grava o recorte em `ctl_coleta.parametros.recorte_desde`, então a escolha fica rastreável. A P-K530-2 (card que reaparece com o mesmo payload continua excluído) não vem de uma escolha nova do código. Ela decorre da deduplicação contra a última versão, que já existia (`staging.ts:33-35`), e o `restaurado` do `evt_card` fica sem uso até a resposta. Fora o caso do A3, o código não decide além disso.
8. **Mutantes** feitos numa cópia do SHA (`git archive` em pasta temporária, worktree intocada) com `vitest run tests/varredura-businessmap.test.ts --maxWorkers 2`.
   - mortos: exclusão sem exigir todos os quadros completos (`:217`, 1 falha); guarda de massa desligada (`:222`, 1); base sem tirar os recém-marcados (`:240`, 1); reconciliação de quadro incompleto gravada (`:239`, 2); recorte de data ignorado (`:76`, 1); paginação só na primeira página (`:128`, 2).
   - vivos: card sem id ignorado em vez de invalidar o quadro (`:131`, A1); lista de erros que seguem lendo trocada (`:146`, sem efeito na exclusão, porque qualquer falha já deixa o quadro incompleto).
9. Testes tocados no head: `varredura-businessmap.test.ts` e `entradas-drenam-outbox.test.ts`, 27 de 27 passam. O teste pg roda só no CI (o brief não usa pg aqui).
10. `forge-check docs` na worktree: rc 0. O único aviso vem da branch `forge/upgrade-0.47.14`, fora deste pedido.

Achados da primeira rodada (todos recomendados): A1, guarda de card sem id sem teste; A2, quadro vazio com 200 marcava tudo; A3, card movido para fora do escopo é marcado; A4, `data-model.md:78` desatualizado; A5, teto H1.

## Revalidação (E1.236, head `0c056d75`)

Delta lido pelo `forge-check parecer delta`: intervalo `b54229f0..0c056d75`; no domínio, `data-model.md`, `runbook-coleta-diaria.md`, `varredura.ts` (+10 −1) e `varredura-businessmap.test.ts` (+71, 6 testes novos). Só esse delta foi relido.

1. **A2 resolvido.** Um quadro completo, com zero lidos nos três estados e com cards dele na base, vira incompleto (`quadro_vazio`, `varredura.ts:215-222`). Nada é marcado em nenhum quadro, a reconciliação desse quadro não é gravada e a execução fecha `parcial`. A S1, refeita no teste novo, dá `parcial`, `{ quadro_vazio: 1 }` e zero marcas.
2. **Não decide regra de negócio por inferência.** A regra trata a resposta vazia com 200 como leitura não confiável, da mesma classe das outras falhas de leitura. Ela só segura a marca e não dá significado novo ao card. Um quadro vazio também na base segue `sucesso` (teste próprio).
3. **Não deixa de marcar em execução normal.** A guarda só dispara com os três estados em zero. A exclusão parcial num quadro com cards segue marcada, e a fronteira de 20 % tem teste (1 de 5 marca; 2 de 8 segura). Sem defeito de leitura, o único caso que ela segura é um quadro com todos os cards excluídos. A execução fica `parcial` até alguém agir, e o runbook não diz o que fazer (A7).
4. **A1 resolvido.** O teste com `card_id: null` espera quadro incompleto, `formato` e nenhuma marca.
5. **A3 tratado pela nota.** O runbook (linha 126) registra que hoje o card movido para fora de `BUSINESSMAP_QUADROS_IDS` é marcado como excluído e que isso depende do dono. É a opção "nota no runbook" do achado. A pergunta P-K530-3 segue com o Jarvis.
6. **A4 não resolvido.** A linha nova do modelo afirma que `stg_card_presenca` não existe, mas a migração `0004_bm_staging.ts:46-53` cria essa tabela. A frase é falsa (A6, S2).
7. **Mutantes** feitos numa cópia do SHA (`git archive` em pasta temporária) com `vitest run tests/varredura-businessmap.test.ts --maxWorkers 2`. Linha de base: 20 de 20.
   - mortos (1 falha cada): `:131` com `throw` trocado por `continue`; `:146` sem `break`, com a lista vazia e sem a negação; `:217` com a guarda desligada (`false &&`), sem a condição da base e sem `l.completo`; `:218` sem `l.completo = false`; `:219` sem a falha `quadro_vazio`.
   - vivo: `:217` com `ESTADOS.every(...)` trocado por `l.lidos.active === 0` (20 de 20 verdes). O código está certo, mas falta o teste de um quadro só com arquivados (A8).
8. Durante o review, `varredura.ts:217` apareceu na worktree com `false &&` e voltou ao original sem commit. Era o mutante de outro papel rodando em paralelo na mesma árvore. A leitura e os mutantes deste parecer usaram o SHA (`git show` e a cópia), não a árvore.
9. Teto H1: o delta soma 9 linhas de código, e o item fica em cerca de 355. O A5 segue para o PR.
10. A suíte inteira fica para o CI do PR, que ainda não existe. Sem pg, como pede o brief.

## Revalidação 2 (E1.246, head `10e2e4aa`)

Delta lido pelo `forge-check parecer delta`: intervalo `0c056d75..10e2e4aa`; no domínio, `data-model.md`, `runbook-coleta-diaria.md`, `businessmap-api-configuracao.md` e `varredura-businessmap.test.ts` (+15, 1 teste novo). Sem código de produção no delta. Só esse delta foi relido.

1. **A6 resolvido.** `data-model.md:78` e `businessmap-api-configuracao.md:70` passam a dizer que `stg_card_presenca` existe (0004) e fica sem uso nesta entrega. Conferido contra `server/migrations/0004_bm_staging.ts:46-53`: as colunas (`presenca_sk`, `varredura_id`, `id_origem`, `coletado_em`, `coleta_id`), a única (`varredura_id`, `id_origem`) e o `appendOnly` batem; `git grep stg_card_presenca` em `server/src` no head não acha uso (S2 refeita).
2. **A8 resolvido.** Teste novo: quadro 36 só com arquivados, zero ativos e cards na base, espera `sucesso`, sem `quadro_vazio` e sem marca. Mutante numa cópia por `git archive` do head (worktree intocada, `git diff --quiet` limpo depois), `vitest run tests/varredura-businessmap.test.ts --maxWorkers 2`: linha de base 21 de 21; `:217` com `ESTADOS.every(...)` trocado por `l.lidos.active === 0` dá 1 falha, justamente o teste novo (S3).
3. **A7 resolvido; o runbook não decide regra.** A linha 126 dá o roteiro de conferência (a ferramenta nos três estados, `ctl_coleta_falha` com `varredura_<quadro>` e `quadro_vazio`, tabela que existe desde a 0002) e leva a escolha ao dono, sem edição à mão em `stg_card`. Falta só dizer ao dono a consequência de uma das opções (A9).
4. `forge-check docs` na worktree: rc 0 (o aviso é da branch `forge/upgrade-0.47.14`, fora deste pedido). A suíte inteira fica para o CI do PR, que ainda não existe (a branch não está no origin); sem pg, como pede o brief. A aprovação vale para o head `10e2e4aa`; o merge pede o CI do PR todo verde.

## Revalidação 3 (E1.256, head `d03f9f17`)

Delta lido pelo `forge-check parecer delta`: intervalo `10e2e4aa..d03f9f17`; no domínio, só `server/tests/varredura-businessmap.test.ts` (+89 −5, de 21 para 31 testes, volta 3 de cobertura). O resto do delta são os pareceres (`docs/qa`, `docs/reviews`, `docs/security`). `git diff --quiet 10e2e4aa d03f9f17 -- server/src` sai limpo: nada mudou em `src`. Só esse delta foi relido.

1. **Os testes novos afirmam comportamento, não texto.** Cobrem: execução anterior interrompida fechada como falha (2 fechamentos, sem DELETE nem TRUNCATE); erro de banco fecha `erro-interno` sem a mensagem; falha no fechamento não troca o erro original; `executarVarredura` com a trava livre; resposta sem paginação e o recorte por data de arquivados e descartados (contagens 3/5 e 1/2 conferidas à mão contra `dentroDoRecorte`); elemento que não é objeto vira `formato`; erro que não é do BusinessMap sobe sem virar falha de quadro; `rowCount` ausente; `S` ausente. O falso do banco ganhou só ramos opcionais (`interrompidas`, `baseFalha`, `fechamentoFalha`, `semRowCount`), sem afrouxar os que existiam.
2. **Mutantes** numa cópia por `git archive` do head em pasta temporária (worktree intocada), `vitest run tests/varredura-businessmap.test.ts --maxWorkers 2`, linha de base 31 de 31. Todos mortos, cada um por 1 teste novo (S4):
   - `varredura.ts:103` com `r.rows` trocado por `r.rows.slice(1)`: falha "execução anterior que morreu sem fechar".
   - `varredura.ts:141` sem `if (!(e instanceof ErroBusinessMap)) throw e;`: falha "erro que não é do BusinessMap na leitura".
   - `varredura.ts:278` sem `.catch(() => undefined)`: falha "erro de banco e o fechamento também falha".
3. **Fragmento do changelog.** `changelog.d/feat-112-k530-varredura-reconciliacao.md` (commit `4164ffbd`) é o fragmento esperado desta entrega: nome pela branch, como os demais em `changelog.d/`, seção `### Adicionado` e uma linha que descreve a varredura sem dado de pessoa. Ficou fora do escopo declarado no brief do autor só por omissão da lista; pode seguir.
4. `forge-check docs` na worktree: rc 0. A suíte inteira fica para o CI do PR; sem pg, como pede o brief. A aprovação vale para o head `d03f9f17`; o merge pede o CI do PR todo verde.

## Sondas

- S1 · base com 10 cards no quadro 35 e 2 no 36, ferramenta devolve o 36 vazio (200) · espera: quadro sumido tratado como suspeito · obtido: em `b54229f0`, `sucesso` e 2 marcados; em `0c056d75` (teste "quadro que volta vazio"), `parcial`, `quadro_vazio` e 0 marcados
- S2 · `docs/architecture/data-model.md:78` contra `server/migrations/0004_bm_staging.ts:46` · espera: o modelo descreve as tabelas que a migração cria · obtido: em `0c056d75`, "não existe", mas a 0004 a cria; em `10e2e4aa`, "existe e fica sem uso", com as colunas da 0004
- S3 · cópia do head com `varredura.ts:217` `ESTADOS.every((e) => l.lidos[e] === 0)` trocado por `l.lidos.active === 0` · espera: algum teste falha · obtido: 1 falha (o teste "quadro só com cards arquivados"), 20 passam
- S4 · cópia do head `d03f9f17` com os mutantes de `varredura.ts:103`, `:141` e `:278`, um por vez · espera: algum teste falha em cada um · obtido: 1 falha em cada (o teste novo correspondente), 30 passam

## Achados

- A5 (recomendado) server/src/modulos/businessmap/varredura.ts:1 · O item tem cerca de 355 linhas de código (346 mais as 9 do delta), acima do teto H1 de 150. O PR precisa trazer `teto: excedido, <n> linhas, <motivo>`.
- A9 (recomendado) docs/devops/runbook-coleta-diaria.md:126 · A opção "o quadro sai de `BUSINESSMAP_QUADROS_IDS`" não avisa o dono de que os cards desse quadro ficam sem marca de exclusão de vez (`cardsDaBase` filtra pelos quadros configurados, `varredura.ts:159`). Pôr essa consequência no texto da escolha.
