---
contrato: 0
---
# 098 E1.27: vocabulário dos times novos do Acelerato (A1 e D3) a partir da coleta 10

Desenho do `software-architect` para o pedido 098, em 2026-11-19. Público: Jarvis, dono, `node-backend`, `devops-engineer`, `security-engineer`, `tech-lead`, `qa-engineer`, `ux-designer` e `react-frontend`.

- **Base lida:** worktree `~/MetricasDSPD-wt/098-rotulos` (branch `fix/098-a2-rotulos-origem`, base `develop` em `5c313531`), mais `docs/architecture/features/098-plano.md` (A1, A3, A4, D3 e R1) e `docs/analises/098-discovery.md` §1.1, que estão só na branch de documentação. Esta sessão não tem shell: nada foi executado, nenhum `.env` foi lido, nenhum commit foi feito.
- **Dado de entrada:** a coleta 10 da homologação (dono, 19/11 16:19): 6343 chamados lidos, `foraDoRecorte` 0, e as contagens fora do domínio citadas no brief. Nenhum valor fora do domínio é conhecido: a coleta conta, nunca guarda o valor (`allow-list.ts:87-93`).
- **Decisões do dono que este texto segue:** P-098-1 = (a); 6 (organizações 3 e 13); 11 (série inteira recalculada, marca `098:recorte-todos-os-times`); P-110-40 (20 equipes, sem REMOVER EQUIPE e 00. Geral, já no `acelerato-dominio.json`); P-098-3 = A de 19/11 16:22 (painel liberado com os times novos; os 628 fora das organizações 3 e 13 seguem fora).
- **"Só GET":** desde o ADR 0023 a fonte do Acelerato é a tabela MySQL `ACELERATO_CHAMADOS`, não a API. Aqui, "só GET" quer dizer só `SELECT`, na sessão `READ ONLY` da coleta. Nada é escrito no Acelerato nem em outra base.
- **Afrouxa?** Não. A allow-list da coleta e `docs/regras/` não mudam, e nenhum controle sai. A entrada nova (§2.3) imprime valores de domínio, como as consultas C-AC5, 12a e 12b, que o dono já roda à mão. Ela não lê coluna de pessoa nem texto livre.

## 1. O que cada contagem significa e o efeito no painel

Classes de efeito: **nenhum** (nulo e contado, sem métrica que leia o campo); **some** (o chamado sai da métrica, contado em algum lugar); **distorce** (o chamado fica na métrica com um valor errado, sem aviso no gráfico).

| Contagem (`ctl_coleta_contagem`) | n | Onde soma | Unidade | Proporção | O que fica nulo | Efeito no painel | Classe |
|---|---|---|---|---|---|---|---|
| `fora_dominio_etapa` | 3614 | `allow-list.ts:151` | **linha de etapa** (`estatisticas.workflow.etapas[]`), não chamado | denominador = `etapa.lidos` da coleta 10 (o Jarvis copia) | `descricao` da etapa no staging | A etapa sem nome não gera intervalo (`etapas-sinteticas.ts:51`): o chamado continua, o tempo dessa etapa some de `fato_etapa_chamado`. **S1:** uma espera com nome desconhecido não pausa o relógio (`indice.ts:82`), e o tempo de SLA aumenta. **Espera invisível** (`ei.ts:54`), **S9** e **S10** perdem esse tempo. **S4 e S5:** o nível de resolução fica nulo se o atendimento N1 a N3 do time tiver outro nome (`normalizador.ts:89`). | distorce (S1, EI, S9, S10); some (S4, S5) |
| `fora_dominio_workflow` | 1166 | `allow-list.ts:152` | linha de etapa | idem | `descricao_workflow` da etapa | O `fluxo` do chamado ignora os nulos (`normalizador.ts:147-152`). Com todos nulos, `fluxo` fica nulo: o chamado sai do S11 com contagem (`s11.ts:22`) e de S5 a S7 (`motivos.ts:53`), de onde os times novos já ficam fora por não estarem no PROC. Com um workflow nulo e outro conhecido, `fluxo` vira o conhecido e não soma `fluxo_multiplo`. | some (S11); distorce em caso raro |
| `fora_dominio_prioridade` | 1031 | `allow-list.ts:129` | chamado (a releitura lê cada um uma vez) | **16,3%** | `prioridade` | Prioridade P nula: o chamado vai para "sem prazo" no S1 (`s1.ts:47`) e sai de S2, S3, S4, S10, da espera invisível (`ei.ts:46`) e do filtro de prioridade. No S11, só entra se foi encerrado por contorno. | some, contado no S1 |
| `prioridade_fora_da_escala_p` | 1031 | `normalizador.ts:183` (projeção, `projecao_*`) | **versão projetada** na rodada, não chamado | denominador = `projecao_versao` da mesma rodada | — | Soma o caso de cima, os valores do domínio sem mapa para P (DHO, CONTABILIDADE e outros) e a prioridade vazia na origem. A igualdade com 1031 não prova que os dois contam o mesmo: as unidades são diferentes. | some (o mesmo de cima) |
| `fora_dominio_categoria` | 716 | `allow-list.ts:130` | chamado | **11,3%** | `categoria` | `categoria_sistema` nula e natureza nula (linha de baixo) | some |
| `natureza_sem_prefixo` | 1059 | `normalizador.ts:181` (projeção) | versão projetada | denominador = `projecao_versao` | `natureza` | Soma as categorias anuladas, as categorias do domínio sem prefixo de natureza (`SSSC-P-`, `SSSC-DEV-`, `SSSC-CFG-`, `SSSC-GMUD-`, `SSSC-ADM-`, "PEQUENAS MELHORIAS", "Outros"; `acelerato-listas.md` §10) e as categorias vazias. Sem natureza, o chamado sai do S8 (`s8.ts:23`) e do O17 (`o17.ts:22`), que só leem incidentes. | some |
| `fora_dominio_tipo_prioridade` | 213 | `allow-list.ts:269` | chamado | 3,4% | campo de etapa `tipo_prioridade` | Nenhum. O domínio `cpe_tipo_prioridade` nunca foi carregado (está sem decisão do dono: `docs/reviews/099-d1b-dominios.md`), e nenhuma métrica o projeta. Não é efeito do 098. | nenhum |
| `fora_dominio_status` | 195 | `allow-list.ts:128` | chamado | 3,1% | `status`, depois `dim_chamado.etapa` | Nenhum. O painel não lê `dim_chamado.etapa` (`metricas/repositorio.ts:125`). O `status` que o painel lê é Concluído ou Aberto, tirado de `data_pronto`. Atenção: `status` e etapa usam a mesma lista (`etapa`), então incluir um nome de status muda as etapas (§3). | nenhum |
| `fora_dominio_motivo_encerramento` | 1 | `allow-list.ts:269` | chamado | — | `motivo_encerramento` | Um chamado sai do S6 e do S7 e, no S11, do escopo de contorno | some (1) |
| `nome_variante_motivo_encerramento` | 17 | `allow-list.ts:208` | linha da Q6 | — | nada | O nome do campo volta ao canônico e o valor segue. É um aviso de grafia do **nome** do campo, não do valor. | nenhum |
| `chamado_sem_etapas` | 373 | `coletor.ts:123` | chamado | 5,9% | todas as etapas do chamado | Sem intervalo, sem nível e sem fluxo: o chamado sai do S4, do S5 e do S11, e no S1 e na espera invisível fica sem pausa e sem tempo por etapa. Não é vocabulário: a origem não trouxe `estatisticas.workflow.etapas` (§2.3, consulta V4). | some e distorce |

**R1 do plano 098 aconteceu.** O critério de reversão do R1 é "`fora_dominio_categoria` ou `prioridade_fora_da_escala_p` acima de 5% dos chamados lidos na primeira coleta". Na coleta 10, que pelo brief é a primeira com o recorte do A2, a prioridade está em 16,3% e a categoria em 11,3%. A decisão do dono de 16:22 cita as contagens de chamados, mas não as de fora do domínio. Por isso a pergunta P-098-V0 (§3.1) vai ao dono. A liberação dele não é desfeita aqui.

## 2. Como obter os valores que faltam, sem dado pessoal

### 2.1 O que existe
| Entrada | O que imprime | Responde à pergunta? |
|---|---|---|
| `ac:apoio-l9c` (`server/src/apoio/apoio-l9c.ts`) | Só contagens: esquemas A e B (`apoio-l9c.ts:41-42`), sobre os campos de etapa | Não. Diz quantos, nunca quais valores. |
| `ac:apoio-colunas` | Não existe nesta base (`server/package.json:22-27` tem só `ac:ref-sync`, `ac:apoio-l9c`, `ac:reprojetar-*` e `ac:criterios`). Pelo desenho do 110 (`110-consultas-e-o22.md` §1 e critério de parada), imprime nomes e tipos de colunas e é bloqueado se ler uma linha da tabela. | Não, por desenho |
| SQL escrito à mão: C-AC5 (`098-discovery.md` §1.1), 12a e 12b (`acelerato-listas.md` §12), rodados pelo dono no terminal dele | Todos os valores distintos com a contagem | Em parte (§2.2) |

### 2.2 Por que o existente não basta (evidência de execução)
1. **A intercalação junta grafias.** A coleta 10 contou 17 `nome_variante_motivo_encerramento`. Esse contador só soma quando o `IN` do MySQL casou um nome que a comparação exata recusou (`allow-list.ts:199-208`). Isso prova que a intercalação do servidor ignora caixa, acento e espaço. Um `GROUP BY` sobre essa intercalação, como nas consultas C-AC5, 12a e 12b, junta em uma linha as grafias que a coleta trata como valores diferentes (`noDominio` compara por igualdade exata), e pode devolver justamente a grafia que já está no domínio.
2. **A comparação à mão falha.** As consultas imprimem todos os valores, e o dono compara com o arquivo a olho. A equipe 103 precisou de rótulo corrigido (decisão de 19/11 14:52, E1.24) porque o nome da origem tem espaço no fim (`acelerato-dominio.json:30`, `"PROJETO NOVA ERA "`).
3. **O filtro é do recorte antigo.** A 12a e a 12b filtram pelos nomes das 3 equipes SSSC e por `LIKE` de organização (`acelerato-listas.md:162` e `:172`), não pelas chaves do recorte vigente.
4. **A versão com `UNION ALL` falhou** no servidor com o erro 1271 (`acelerato-listas.md` §12, E4.22).
5. **Nada mede `chamado_sem_etapas` por causa.**

### 2.3 Entrada nova: `ac:apoio-vocabulario` (lote V, `node-backend`)
| Peça | Conteúdo |
|---|---|
| `server/src/apoio/apoio-vocabulario-ac.ts` | As 4 consultas abaixo (constantes), o esquema zod de cada linha, a comparação com o arquivo e a montagem da saída |
| `server/src/entradas/apoio-vocabulario-ac.ts` | O mesmo molde de `entradas/apoio-l9c.ts`: `carregarConfigAcelerato`, `prepararTlsDaConfig`, `lerDominio()` e `comSessaoMysql` |
| `server/package.json` | Script `ac:apoio-vocabulario` |
| `server/tests/apoio-vocabulario-ac.test.ts` | T-V1 a T-V6 |

Parâmetros: tipo, organizações e equipes vêm de `lerDominio().arquivo.dominios`, como no `apoio-l9c` (`entradas/apoio-l9c.ts:11-12`). Nenhum número fica fixo no código. `<recorte>` abaixo é `c.tipo_ticket_key IN (<tipos>) AND c.organizacao_key IN (<organizacoes>) AND c.equipe_key IN (<equipes>)`, expandido por `expandir`.

```sql
-- V1: uma por coluna de chamado (status, prioridade); o nome da coluna vem de constante do código, nunca de entrada
SELECT CAST(CONVERT(c.status USING utf8mb4) AS BINARY) AS valor, c.equipe_key, COUNT(*) AS chamados
  FROM ACELERATO_CHAMADOS c
 WHERE <recorte> AND c.status IS NOT NULL
 GROUP BY valor, c.equipe_key;

-- V2: categoria, com a chave (o arquivo grava codigo = categoria_key)
SELECT c.categoria_key AS chave, CAST(CONVERT(c.categoria USING utf8mb4) AS BINARY) AS valor, c.equipe_key, COUNT(*) AS chamados
  FROM ACELERATO_CHAMADOS c
 WHERE <recorte> AND c.categoria IS NOT NULL
 GROUP BY chave, valor, c.equipe_key;

-- V3: etapa e workflow juntos (o workflow dá o contexto da etapa para a decisão do dono); mesmo caminho json da Q2
SELECT CAST(CONVERT(e.descricao USING utf8mb4) AS BINARY) AS etapa, CAST(CONVERT(e.workflow USING utf8mb4) AS BINARY) AS workflow,
       c.equipe_key, COUNT(*) AS etapas, COUNT(DISTINCT c.ticket_key) AS chamados
  FROM ACELERATO_CHAMADOS c,
       JSON_TABLE(c.estatisticas, '$.workflow.etapas[*]' COLUMNS (descricao VARCHAR(255) PATH '$.descricao', workflow VARCHAR(255) PATH '$.descricaoWorkflow')) e
 WHERE <recorte>
 GROUP BY etapa, workflow, c.equipe_key;

-- V4: chamados sem etapa, por causa (só números e a chave da equipe)
SELECT c.equipe_key, COUNT(*) AS chamados, SUM(c.estatisticas IS NULL) AS sem_estatisticas,
       SUM(c.estatisticas_em IS NULL) AS sem_estatisticas_em, SUM(c.data_pronto IS NULL) AS abertos
  FROM ACELERATO_CHAMADOS c
 WHERE <recorte> AND COALESCE(JSON_LENGTH(c.estatisticas, '$.workflow.etapas'), 0) = 0
 GROUP BY c.equipe_key;
```

Regras:
- **Sessão:** a da coleta (`comSessaoMysql`: `READ ONLY`, `ROLLBACK` no fim, TLS com impressão fixada; ADR 0023 §1 e §3). Só `SELECT`. As consultas ficam fora de `CONSULTAS` e não entram no hash do SQL versionado. Nada é escrito em base nenhuma, e o comando não abre o PostgreSQL.
- **Grafia exata:** `CAST(CONVERT(... USING utf8mb4) AS BINARY)` agrupa por byte, sem a intercalação e sem preencher com espaço (resolve o item 1 do §2.2). No Node, o texto é decodificado com `new TextDecoder('utf-8', { fatal: true })`. UTF-8 inválido falha fechado, só com o código.
- **Só o que falta:** cada valor é comparado por igualdade exata com a lista do arquivo, a mesma regra de `noDominio`: `etapa` para status e etapa, `prioridade`, o rótulo de `categoria` e `descricao_workflow`. Imprime só os valores que **não** estão no arquivo. Os valores do arquivo viram só a soma `no_dominio`.
- **Fronteira:** zod `strict` por linha. Coluna a mais falha fechado e o erro traz só o nome, como no `falhar` do `apoio-l9c.ts:52-56`. O valor tem no máximo 255 caracteres depois de decodificado. Chave e contagem são inteiros não negativos.
- **Guarda de pessoa:** valor com `@` não é impresso e vira `{ "omitido": "forma-de-email", "chamados": n }`. Nome de pessoa ou de cliente num valor de domínio não se detecta por regra. Por isso a saída vai primeiro ao dono e passa pelo `security-engineer` antes de qualquer valor entrar no arquivo (CP-pessoa do plano 098).
- **Saída (JSON no stdout, valores escapados, com o espaço do fim visível):** `recorte` (quantidade de tipos, organizações e equipes); `status`, `prioridade`, `categoria`, `etapa` e `workflow`, cada um com `no_dominio` e `fora: [{ valor, (chave), (workflow), chamados, (etapas), por_equipe: { "<equipe_key>": n } }]`; e `sem_etapas: [{ equipe_key, chamados, sem_estatisticas, sem_estatisticas_em, abertos }]`.
- **Erro:** só `ErroColeta.paraLog()` ou `erro-interno`, como no `apoio-l9c`.

Quem roda: o `devops-engineer`, na estação que tem o `.env` da homologação com as variáveis `ACELERATO_MYSQL_*` (as mesmas do `ac:apoio-l9c`), com `pnpm --filter @metricas-dspd/server ac:apoio-vocabulario`. Se a homologação já estiver no cluster (ADR 0033, R03), roda como Job único da mesma imagem, só com o segredo do Acelerato. Ninguém abre nem copia o `.env`. **A saída vai só ao dono** e só circula (pedido, brief, arquiteto) depois de ele liberar, como na ordem do dono de 12/11 15:26. O comando roda duas vezes: antes do A1, e depois do A4 em homologação, para conferir. Na segunda vez, `fora` deve trazer só o que o dono decidiu deixar fora.

Testes (o QA prepara junto com o lote):
| Id | Prova |
|---|---|
| T-V1 | Fixture com "Concluído", "concluído" e "Concluído " (espaço no fim): três linhas distintas; só as que não estão no arquivo saem em `fora` |
| T-V2 | Valor que está no arquivo não aparece em `fora`, e `no_dominio` soma certo, por lista |
| T-V3 | Valor com `@` sai como `omitido`, sem o texto |
| T-V4 | Coluna desconhecida na linha ou UTF-8 inválido: falha fechada sem o valor |
| T-V5 | Os parâmetros são as listas do arquivo (2 organizações, 20 equipes), sem número fixo; o hash das `CONSULTAS` da coleta não muda |
| T-V6 | Teste estático do texto: só `SELECT`; nenhuma coluna barrada de `acelerato-listas.md` §1 (`titulo`, `agente`, `agente_email`, `solicitante`, `solicitante_email`, `solicitantes`, `raw`, `url`, `origem`) nem `campos_personalizados*` |

Alternativa sem código, só como recurso: o dono roda as quatro consultas à mão, com os `IN` preenchidos pelas chaves do arquivo. Isso resolve os itens 1, 3 e 5 do §2.2, mas não o 2 (comparação a olho) e imprime todos os valores. Não recomendo, a não ser que o cartão do `node-backend` demore mais que o dono quer esperar.

## 3. Quem decide o quê

### 3.1 Decisões do dono (regra de negócio; nada se infere)
- **P-098-V0 (R1).** A coleta 10 passou o critério de reversão do R1: prioridade 16,3% e categoria 11,3%, acima de 5%. A liberação de 16:22 continua valendo assim? (A) Os times novos ficam no painel da homologação, e o 098 não vai à produção antes de o vocabulário (A1) entrar e uma coleta em homologação mostrar prioridade e categoria fora do domínio em até 5%. (B) Vai à produção já, com os nulos contados: o S1 mostra "sem prazo", e a natureza nula some do S8 e do O17. (C) O recorte anterior volta pelo `ac:ref-sync`, como o R1 escreve, até o vocabulário ficar completo. **Recomendação: A.** Voltar o recorte custa outra releitura, e os nulos já aparecem contados. Em produção, o recorte e o vocabulário entram no mesmo `ac:ref-sync`, e uma só marca `098:recorte-todos-os-times` cobre as duas mudanças.
- **P-098-V1 (prioridade).** Para cada família de prioridade nova da saída (valor e equipes), vale a escala P1 a P5 por qual mapa, ou o chamado fica sem prioridade (nulo e contado, "sem prazo" no S1)? Mapear quer dizer aplicar ao time a matriz de prazos do DSPD (`ref_alvo_prioridade`) no S1, no S2 e na espera invisível. **Recomendação:** a família com os cinco níveis nominais da D-12 (URGENTE, ALTA, MÉDIA, NORMAL, BAIXA) usa o mesmo mapa, se o dono confirmar que os prazos da matriz valem para aquele time. As demais ficam sem prioridade até a decisão. O mapa novo muda `FAMILIAS_D12` (`normalizador.ts:46`) e é mudança de critério (T2.6).
- **P-098-V2 (natureza).** Para cada prefixo novo de categoria: incidente, requisição ou nenhuma? **Recomendação:** só os prefixos com a letra I ou R explícita, no formato de `SSSC-I-` e `SSSC-R-`, um a um; o resto fica sem natureza. O prefixo entra no arquivo (`natureza_prefixo`) e o `ac:ref-sync` registra a versão (decisão P-E3-1).
- **P-098-V3 (etapas).** Para cada nome novo de etapa: é final, espera (com qual motivo da D5a), fila inicial, não decidida ou tempo do time? E qual nome é atendimento N1, N2 ou N3? Hoje, um nome que entra no vocabulário sem classe vira "tempo do time" na espera invisível e não pausa o SLA (`totalizadores.ts:93-133`). Ou seja, deixa de sumir e passa a contar como tempo do time. **Recomendação:** o nome entra no arquivo junto com a classe. A classe muda as listas da biblioteca (`totalizadores.ts`; `ETAPAS_DA_BIBLIOTECA`, em `normalizador.ts:73`, para o nível) e é mudança de critério (T2.6). Nome sem resposta fica fora do vocabulário, nulo e contado.
- **P-098-V4 (workflows).** Incluir o nome de um workflow novo tem efeito no S11: o chamado com fluxo fora do PROC passa a ser julgado pela regra "passou pela Causa Raiz" dos fluxos antigos (`s11.ts:13-23`, decisão 18b, que era sobre os fluxos do SSSC). Essa regra vale para os times novos? **Recomendação:** não por enquanto. Os workflows novos ficam fora do vocabulário, e o `fluxo` nulo tira o chamado do S11 com contagem, que é o comportamento de hoje, sem código. Nenhum entra em `fluxo_proc` (S5 a S7) sem o dono dizer.
- **P-098-V5 (chamados sem etapas), depois da consulta V4.** Se a consulta V4 mostrar `sem_estatisticas` ou `sem_estatisticas_em`, a causa está na origem, e o dono leva a pergunta ao time de ciência de dados. O código não muda.
- **Revisão (sem pergunta nova):** categorias novas seguem a regra do dono de 31/10 (entram todas, menos teste, pessoa ou cliente). O dono marca na saída as que ficam fora.

### 3.2 Decisões do time (aplicam regra já decidida)
- A grafia exata entra como entrada própria ("cada grafia é uma entrada", `regra` do arquivo) quando a regra já existe: prioridade no formato `P<n> - ...` (vale como está, `normalizador.ts:43`); categoria com prefixo `SSSC-I`/`SSSC-R` já mapeado; etapa que só muda a caixa de um nome já classificado (a biblioteca compara sem caixa). A revisão de pessoa e cliente continua.
- Nada a fazer em `fora_dominio_tipo_prioridade` (o domínio está pendente com o dono desde o 099 e sem métrica), em `nome_variante_*` (nome canônico por desenho) e no único `motivo_encerramento` (fica nulo; entra na próxima revisão dos `cpe_*`, se o dono quiser).
- O formato do comando V, a unidade de cada contagem e a conferência de até 5% no runbook do A4 ficam com o time: proporção sobre `chamado.lidos`, para as contagens por chamado, e sobre `projecao_versao`, para as da projeção.

## 4. Ordem do A1 e do A3 até o painel

Estado: o A2 (recorte das organizações 3 e 13 e das 20 equipes) já rodou na homologação (coleta 10). Do A1 faltam o vocabulário, o ADR 0031 e os textos de domínio. Do A3 falta tudo: o texto do `ux-designer` e o front.

| # | Quem | O quê | Depende de | Em paralelo com |
|---|---|---|---|---|
| 1 | dono | Responde a P-098-V0 | — | 2 a 5 |
| 2 | `node-backend` | Lote V (`ac:apoio-vocabulario`, §2.3) | — | 3 a 5 |
| 3 | `ux-designer` → `react-frontend` | A3: texto do recorte sem listar equipes e sem "SSSC" fixo; `VisaoSustentacao.tsx:64`, `visoes.test.tsx` e `e2e/tests/b3-sust-ei-vg.spec.ts:13`. Não depende do vocabulário. | — | 2, 4 |
| 4 | `software-architect` | A1, parte 1: ADR 0031 (revê a D-8 e a população "DSPD-SSSC" do briefing), `support-team.md`, linguagem ubíqua e `acelerato-listas.md` §4 a §6 | — | 2, 3 |
| 5 | `tech-lead`, `qa-engineer`, `security-engineer` | Review, QA e parecer curto de 2, 3 e 4 (gatilho `dados-pessoais` do plano) | 2, 3, 4 | — |
| 6 | `devops-engineer` | Roda o `ac:apoio-vocabulario` com o `.env` (ou o cofre) da homologação; a saída vai só ao dono | 2 mesclado | 3, 4 |
| 7 | dono | Libera a saída; responde V1 a V5; marca as categorias que ficam fora | 6 | — |
| 8 | `software-architect` | A1, parte 2: `acelerato-dominio.json` (status e etapa, prioridade, categoria, natureza e, se o dono decidir, workflow) e `acelerato-listas.md` §7, §8, §10 e §12 | 7 | 9 |
| 9 | `node-backend` | Lote A2b, **só se** V1 ou V3 criarem regra: `FAMILIAS_D12`, as listas de `totalizadores.ts` e `ETAPAS_DA_BIBLIOTECA`, mais a entrada de critério em `CRITERIOS_ACELERATO`, com métricas que o dono confirma (T2.6) | 7 | 8 |
| 10 | `tech-lead`, `qa-engineer`, `security-engineer` | Review, QA e revisão dos nomes (CP-pessoa) de 8 e 9; `develop` → `homolog` | 8, 9 | — |
| 11 | dono + `tech-lead` | A4 na homologação: `ac:ref-sync` → `criterios-ac <mesma data>` (se houver 9) → **`pnpm coleta ac --releitura --reconhecer-mudanca`** → projeção → conferir as contagens (até 5%) → `ac:apoio-vocabulario` de novo | 10 | — |
| 12 | dono | Release para a produção conforme a P-098-V0: recorte e vocabulário no mesmo `ac:ref-sync` | 11 | — |

- **Por que `--releitura` no passo 11:** uma mudança só de vocabulário não relê o recorte (`acelerato-listas.md:7`; `coletor.ts:219` só troca para releitura quando o `recorte_sha256` muda). Sem a releitura, os chamados já gravados com o valor nulo ficam nulos até mudarem na origem. A releitura só acrescenta versões, sem sobrescrever o histórico.
- **Marca nos gráficos:** o vocabulário puro entra como versão de critério do `ac:ref-sync`, sem marca. O passo 9 tem marca. Na produção, a marca `098:recorte-todos-os-times` na data do mesmo `ac:ref-sync` cobre o recorte e o vocabulário (P-098-V0 A).

## 5. Riscos
| Id | Risco | Mitigação | Reverter quando (fato observável) |
|---|---|---|---|
| R-V1 | Nome de pessoa ou de cliente num valor de domínio, na saída do V ou no log do Job | A saída vai só ao dono, com revisão do `security-engineer` antes do arquivo; o `@` é omitido | Um valor com nome de pessoa aparece numa saída: o comando passa a imprimir só um hash e a contagem, e o dono vê os valores no próprio terminal |
| R-V2 | Classe de etapa ausente faz o tempo virar "tempo do time" | Etapa entra só com a classe (V3) | A espera invisível dos times novos acima de 0 h em etapa sem classe decidida, na conferência do passo 11 |
| R-V3 | Mapear uma família para P aplica prazos que não valem para o time | O dono confirma os prazos por família (V1) | O dono pede outra matriz para um time: a família sai do mapa por critério novo (T2.6) |

## Critério de parada
- bloqueia: o `ac:apoio-vocabulario` imprime ou grava algo além de valor de domínio (status, prioridade, categoria, etapa, workflow), chave de equipe ou de categoria e contagem; lê coluna barrada ou `campos_personalizados*`; ou escreve em qualquer base.
- coluna-de-pessoa · coluna barrada de `acelerato-listas.md` §1 ou `campos_personalizados*` no texto das consultas · oráculo: T-V6 (teste estático do texto)
- email-na-saida · valor com `@` impresso · oráculo: T-V3
- escrita · consulta que não é `SELECT` ou sessão sem `READ ONLY` · oráculo: T-V6 e o uso de `comSessaoMysql` conferido no review
- grafia-juntada · duas grafias que só diferem em caixa ou espaço no fim saem como uma · oráculo: T-V1
- gatilho · oráculo: `pnpm run pronto` na branch do lote V, com o parecer do QA em `docs/qa/`
