# K-211 (pedido 110): verificações V1 e V2 para o dono rodar

Origem: `docs/architecture/110-k211-tendencia-fluxo.md`, seção 4 (V1 e V2). Etapas E2.520 e E2.521 (correção do ambiente). Só leitura e medição: nada aqui escreve no banco, gasta dinheiro ou leva credencial no texto, com uma exceção: o bloco "Rodar a carga inicial no Kubernetes" (só se a V1 não achar `sucesso`) escreve na base de homologação, por decisão do dono.

**Ambiente (corrigido na E2.521).** A homologação do dono não é o `docker-compose.homolog.yml` (esse é o ambiente local sob demanda). É o Kubernetes do pipeline do DevOps, aberto pelo Rancher: namespace `homolog-metricas-dspd`, deployment `metricas-dspd-api`. As variáveis do back ficam no Secret `homolog-metricas-dspd-backend-secret`, sincronizado do OpenBao. O dono tem acesso ao shell do pod pelo Rancher; a imagem roda o código-fonte em `/repo/server` (sem `dist`), então os comandos vão com `node` ou `node --import tsx` a partir dali. A imagem **não tem `psql`** e o dono **não tem acesso direto ao banco**: toda consulta sai do shell do pod, pela conexão que o pod já tem. Nenhum `docker compose` vale aqui.

## V1. Há carga inicial com sucesso do BusinessMap?

### Consulta

Só agregada (status, data de início da carga, contagem). Nenhuma coluna de pessoa: `ctl_coleta` guarda controle de coleta, e `parametros ->> 'inicio_carga'` é uma data. Esquema do BusinessMap: `dspd_bm` (prefixo vazio fora dos testes, `server/src/plataforma/db/esquemas.ts`).

```sql
SELECT status,
       parametros ->> 'inicio_carga' AS inicio_carga,
       count(*) AS execucoes
FROM dspd_bm.ctl_coleta
WHERE tarefa = 'coleta_incremental'
  AND parametros ->> 'tipo' = 'carga_inicial'
GROUP BY 1, 2
ORDER BY 2 DESC, 1;
```

### Qual conexão serve (conferido no código, só leitura)

O pod da api já tem `PG_API_URL` (papel `dspd_api`; obrigatória, `server/src/plataforma/config.ts:50`). Esse papel **lê** todas as colunas usadas: `ctl_coleta` entra na lista de tabelas da API (prefixo `ctl_`, `server/src/plataforma/db/grants.ts:112-117`), e o GRANT só é por coluna quando a tabela tem coluna de pessoa ou fora da API (`colunasApi`, `grants.ts:83-90`). `ctl_coleta` não está em `COLUNAS_PESSOA` (`lgpd.ts`) nem em `COLUNAS_FORA_DA_API` (`grants.ts`), então vale `GRANT SELECT` da tabela inteira, `parametros` incluída. A prova de uso é o código da própria API: `lerHistoricoDesdeBM` (`server/src/modulos/metricas/repositorio.ts:203-211`) lê `parametros` de `ctl_coleta` com essa conexão (o `inicio_carga` sai depois, no zod de `:197`); a consulta abaixo, com `->>`, lê as mesmas colunas. A versão anterior deste roteiro dizia o contrário, citando `grants.ts:25`; aquela linha é do papel da aba Apontamento, não do `dspd_api`. Não precisa de outra conexão nem de credencial no texto.

### Comando exato (colar no shell do pod `metricas-dspd-api`, pelo Rancher)

Uma linha, só `SELECT`, em transação somente leitura, com o cliente `pg` que já está em `/repo/server` e a variável que o pod já tem. Não imprime a URL nem a senha.

```
cd /repo/server && node -e 'const pg=require("pg");const u=process.env.PG_API_URL;if(!u){console.log("PG_API_URL ausente neste pod");process.exit(2)}const c=new pg.Client({connectionString:u,options:"-c default_transaction_read_only=on"});(async()=>{await c.connect();const r=await c.query(`SELECT status, parametros ->> $$inicio_carga$$ AS inicio_carga, count(*)::int AS execucoes FROM dspd_bm.ctl_coleta WHERE tarefa = $$coleta_incremental$$ AND parametros ->> $$tipo$$ = $$carga_inicial$$ GROUP BY 1, 2 ORDER BY 2 DESC, 1`);console.log(JSON.stringify(r.rows));await c.end()})().catch(e=>{console.log("erro:",e.message);process.exit(1)})'
```

- Se `require("pg")` falhar, pare e avise o time: o plano B `node --import tsx -e` resolve o `pg` do mesmo `/repo/server`, então falha no mesmo ponto (e o pacote é `"type": "module"`). Não instale pacote no pod nem troque de credencial; o time ajusta o comando.
- `default_transaction_read_only=on` faz qualquer escrita falhar; o comando não altera nada, não grava arquivo e não abre porta.
- Saída esperada: uma lista JSON de `{"status":...,"inicio_carga":...,"execucoes":N}`; `[]` é "nenhuma linha". Cole só essa linha na resposta (status, data e contagem, sem pessoa).
- Se aparecer `permission denied` na tabela ou coluna, pare e avise o time: seria divergência entre o catálogo de grants e o banco da homologação. Não troque de credencial por conta própria nem cole URL.

### Como ler a resposta

| Resultado                                                               | Leitura                     | Ação                                                                   |
| ----------------------------------------------------------------------- | --------------------------- | ---------------------------------------------------------------------- |
| Ao menos uma linha `sucesso` com `inicio_carga` no formato `AAAA-MM-DD` | Há carga inicial concluída  | V1 cumpre a primeira metade; confira a segunda abaixo                  |
| Só `em_andamento`, `parcial` ou `falha`                                 | Carga inicial não concluída | Rodar a carga inicial no shell do pod (bloco abaixo). Não mudar código |
| Nenhuma linha                                                           | Nunca houve carga inicial   | Mesma ação: bloco abaixo; o dono decide a data de início (`--inicio`)  |

### Rodar a carga inicial no Kubernetes (só se a V1 não achou `sucesso`)

O runbook da coleta diária (`docs/devops/runbook-coleta-diaria.md`) é da VM (`docker compose`, `systemctl`) e não vale aqui. No Kubernetes o dono roda a entrada da carga, `server/src/entradas/coleta-businessmap.ts` (a mesma do script `bm:coleta`), no shell do pod pelo Rancher, a partir de `/repo/server` com `node --import tsx` (a forma que o CronJob da homologação usa no pod, imagem 893.1.192539 quando se escreveu; em 27/11 o dono conferiu a 893.1.194173, mesma forma; K-610). Não há prova no repositório de que o pod da api tenha as variáveis do BusinessMap: `src/entradas/coleta.ts` é a coleta do Acelerato (só aceita `ac`) e não serve de evidência. Se faltarem, vale o aviso abaixo. Aqui há **escrita** na base de homologação (carga de cards) e leitura do BusinessMap só por GET: o dono decide a data e dispara.

```
cd /repo/server && node --import tsx src/entradas/coleta-businessmap.ts carga-inicial --inicio=AAAA-MM-DD
```

- `AAAA-MM-DD` é a data de início do histórico, escolhida pelo dono (não há padrão a assumir; `--inicio` só vale em `carga-inicial`).
- A entrada lê `PG_COLETOR_URL`, `BUSINESSMAP_URL_BASE`, `BUSINESSMAP_APIKEY` e `BUSINESSMAP_QUADROS_IDS` do ambiente do processo, mais a conexão de referência: `PG_REF_URL` ou, no lugar dela, `DSPD_PWD_REF` (basta uma das duas) (`server/src/plataforma/config.ts`). Se o shell do pod da API não as tiver, a saída é `bm:coleta falhou: ...` só com o nome da variável: pare e avise o time, que indica em qual pod ou job rodar. Não cole valor nenhum.
- Saída: JSON com contagens e códigos; código de saída 0 = `sucesso`, 3 = parcial ou trava ocupada (outra coleta em curso: espere), 1 = erro (inclui configuração inválida, como variável ausente), 2 = uso (argumento errado). Cole só `estado` e as contagens. Depois, repita a consulta da V1.

Segunda metade do "pronto" do plano: `GET /api/v1/metricas/TENDENCIA_FLUXO` responde 200 com `meses` (não `estado: sem-dado-real`). Anote o que viu, sem colar corpo de resposta com dado de negócio além do nome das chaves.

Atenção, dado fictício: a homologação do Kubernetes pode estar com `DSPD_MODO_MOCK` ligado e seed fictício, em vez da base real do BusinessMap. Nesse caso "carga inicial com sucesso" pode vir do seed, e a medida da V2 vale para dado fictício, não para a "base real carregada" que o plano pede. Como o dono confirma sem acesso ao banco: no shell do pod, `printenv DSPD_MODO_MOCK` (imprime só essa variável, que não é credencial; ausente ou vazia indica base real, `homologacao` indica seed fictício); ou no Rancher, na aba de variáveis do deployment `metricas-dspd-api`, olhando só o nome e o valor dessa variável. Diga na resposta qual é o caso: base real carregada pela coleta, ou seed mock.

## V2. Medida fria da primeira chamada da tendência

Quem roda: o dono (ou o `qa-engineer` com o dono presente). **De onde:** de uma máquina com o repositório na versão a medir (com `pnpm` e o Playwright instalados) e com rede até a URL pública da homologação, a mesma que o dono abre no navegador, passando pelo ingress do cluster. **Não** do shell do pod: a imagem do back é só runtime (sem `pnpm`, sem Playwright), e medir de dentro do pod tiraria o ingress da conta. Limite: **300 ms** (A1, ADR 0003) para a primeira chamada da `TENDENCIA_FLUXO`. Só roda depois de a V1 mostrar carga inicial com sucesso.

Pré-condição: o teste faz `GET` sem cabeçalho de autenticação. Se a URL da homologação exigir login ou token na borda, o teste recebe resposta não 200 (aparece em "métricas com resposta não 200") e não mede nada; nesse caso pare e avise o time, sem criar credencial nem colar token.

### Regra de ouro

A chamada medida tem de ser a **primeira requisição** à API depois do evento (a coleta). Ninguém abre o Resumo nem a tela na homologação entre o evento e a medida, e não se roda o arquivo inteiro nem o projeto inteiro: o teste "A1 no navegador" carrega o Resumo antes e a tendência chegaria quente (número falso).

### Comando

Na raiz do repositório, com `E2E_API_URL` apontando para a URL da homologação (sem barra final; a URL da homologação é `https://metricas-dspd.homol.redeunifique.com.br`, com a API em `/api/v1` no mesmo host e sem login na borda pelo teste anônimo do assistente):

```
cd e2e
E2E_API_URL=https://metricas-dspd.homol.redeunifique.com.br pnpm exec playwright test --project=perf-api --grep "A1 isolada"
```

Com `E2E_API_URL`, o Playwright builda o web (`dist-api`) e sobe um `vite preview` local com `/api` encaminhado à homologação como proxy; o teste fala com `localhost`, não direto com o ingress (`e2e/playwright.config.ts:31-39`). Assim, o salto local entra na medida e, se a CA interna da homologação não for confiada por essa máquina, o proxy devolve resposta não 200 (aparece em "métricas com resposta não 200"): pare e avise o time.

O `--grep "A1 isolada"` seleciona só o teste de `e2e/perf/perf-api.spec.ts:83`. Efeito colateral do próprio teste, a conhecer: ele primeiro faz `GET /api/v1/referencia` (não aquece a tendência) e consulta as 15 métricas operacionais antes das duas tendências; a `TENDENCIA_FLUXO` continua sendo a primeira chamada **da tendência**, mas não a primeira da API. Sobre a regra de primeira requisição: o teste chama a O1 antes da tendência, e a O1 carrega a base do BusinessMap em memória, cacheada por versão (`server/src/modulos/metricas/servico.ts:198-210`); no cenário único a fria da tendência sai, portanto, sem o custo dessa recarga. O número ainda vale porque a tela também pede os números (O1 e as demais) antes das tendências, então a ordem do teste reproduz o que o usuário faz (aceite do review do plano, A5 do E2.513). Réplicas: a homologação tem 2 réplicas de `api` (`docs/architecture/110-p110-36-nomes-homolog.md:34`), cada uma com cache em memória, e o ingress reparte as chamadas. A O1 e a tendência do teste podem cair em réplicas diferentes, e a medida cair numa réplica fria (a tendência ainda não calculada ali) ou quente (outra chamada já a calculou). Como o dono lê: depois da coleta, repita o comando uma vez por réplica sem abrir a tela entre elas e registre todos os valores `fria`; o maior vale contra os 300 ms, pois é o que um usuário pode pegar. Se não repetir, aceite a variação e registre que a medida é de uma réplica não identificada, lida como piso, nunca como prova de estar abaixo do limite. Ressalva: a base do BusinessMap, quando O1 e tendência caem na mesma réplica, já chega carregada à tendência, no teste e na tela; a medida não é a "tendência como primeira requisição absoluta". Se o time achar que isso contamina (CPU ou pool de conexões), vira ajuste do teste em cartão à parte, não deste roteiro.

### Por que não há cenário "logo depois de subir a API"

Decisão técnica do Jarvis: a V2 mede só o cenário depois de uma coleta. A API sobe com `aquecer: true` (`server/src/entradas/api.ts:25`) e o aquecimento calcula a `TENDENCIA_FLUXO` e a deixa no cache com a mesma chave que o teste usa (`servico.ts:252-266,320`). Depois da subida, a "fria" mediria um acerto de cache, e o número seria falso. A coleta nova muda a versão da carga e, com ela, a chave: é o único momento em que a primeira chamada é de fato fria.

### Cenário único: logo depois de uma coleta nova terminar

1. Espere uma coleta do BusinessMap terminar (a diária das 06:00 ou uma disparada pelo dono; nada de coleta só para a medida sem o dono decidir).
2. Confirme o fim da coleta no Kubernetes (o item 6 do runbook é da VM e não vale aqui), sem abrir a tela da aplicação:
   - coleta disparada pelo dono no shell do pod: o JSON da saída com `estado` `sucesso` e o código de saída 0 (`echo $?` logo em seguida) marcam o fim;
   - coleta agendada (a diária das 06:00): use o comando de pod da V1 trocando só o SQL por `SELECT status, finalizado_em FROM dspd_bm.ctl_coleta WHERE tarefa = $$coleta_incremental$$ ORDER BY iniciado_em DESC LIMIT 1` (`status` `sucesso` e `finalizado_em` preenchido, depois do início esperado da coleta). `em_andamento` é coleta ainda rodando: espere. Consulta ao banco não é chamada de métrica e não aquece a tendência.
3. Rode o comando acima. Se alguém consultou a API depois da coleta, o cenário vale só como "quente": repita na próxima coleta.

### O que registrar

Na saída do teste, a linha `[perf-api] TENDENCIA_FLUXO (dataReferencia AAAA-MM-DD): fria N ms | quente ...`. Anote:

- o valor de `fria` da `TENDENCIA_FLUXO` contra 300 ms (um por réplica, se repetiu);
- a declaração de que a chamada foi a primeira da tendência depois da coleta, e quem consultou a API no intervalo (ninguém);
- a base: real ou seed mock (ver V1).

O teste também grava `perf-results/resultado-api.json` (chave `A1_isolada_TENDENCIA_FLUXO`, campo `friaMs`); é local, não commitar.

### Decisão (do plano, seção 7)

- Medida abaixo de 300 ms, V1 ok: o K-211 fecha sem código (B1 não abre).
- Medida acima de 300 ms: abre a ADR do B1 (aquecimento), e o número decide se o reaquecimento pós-coleta é coberto.

## Limites deste roteiro

Só `SELECT` (V1, transação somente leitura) e `GET` pela API (V2). Sem credencial no texto e sem serviço pago. Sem escrita no banco, salvo o bloco da carga inicial (só se a V1 não achar `sucesso`), que o dono decide e dispara. O redeploy do cenário 1 reinicia o pod de homologação do próprio dono; não toca em produção. O Secret `homolog-metricas-dspd-backend-secret` é sincronizado do OpenBao: ler variável não credencial é seguro, mas valor editado pelo Rancher é desfeito pela sincronização.
