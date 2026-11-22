# K-548: resultados `.strict()` e front fixado em versão anterior: prova e saídas

Pedido 112, etapa E1.219 (`software-architect`). Só documentação, sem código. Worktree `k548-contrato` (branch `docs/112-k548-contrato-strict`, base `origin/develop` `fd2f7319`). Li com Read e Grep, sem shell: não rodei `forge-check`, `git` nem testes. O front foi lido em `/home/rodrigoisensee/MetricasDSPD-wt/front-e2e-develop` (só leitura), inclusive o pacote `@metricas-dspd/contratos@0.3.0` instalado em `node_modules/.pnpm/@metricas-dspd+contratos@0.3.0/node_modules/@metricas-dspd/contratos/dist/` (abaixo, `dist-0.3.0/`).

**Afrouxa regra?** Este documento não muda nada. Das saídas propostas, a S1 troca um controle no front (o front deixa de recusar chave desconhecida; o servidor continua recusando) e a S4 troca a ordem de release da ADR 0034. As duas vão ao dono (`R-DECISAO`), na pergunta do §6.

**Gatilho de segurança:** sim na S1 (controle de campo de pessoa na fronteira do front). O `security-engineer` dá parecer antes da implementação.

## 1. Resposta curta

- **Sim, quebra.** Toda chave nova, opcional ou não, num objeto `.strict()` da resposta faz o front fixado na versão anterior recusar a resposta inteira (`RESPOSTA_INVALIDA`). O cartão ou o filtro vai a erro. Não sai número errado.
- **O portão não acusa.** A política e o classificador chamam essa mudança de compatível, e o e2e do front roda contra a imagem da API com a mesma etiqueta do pin, então nunca cruza versões.
- **A ADR 0007 diz o contrário do código.** Ela diz que os resultados não são `.strict()`, mas os de `tambem.ts` são.
- **Já existe ao menos um caso publicado:** `recorte` em `GET /api/v1/filtros/acelerato` (0.4.0, K-215), num schema `.strict()` que o front 0.3.0 não conhece. Mais dois casos estão na develop ou na fila: `semEntradaNoCompromisso` no E6 e `foraDoCalculo` no O22 (K-545).
- **O K-460 não é afetado.** S12 e O17 não são `.strict()`.
- Se a homologação está hoje nessa situação depende de qual pin o front publicado tem. As fontes divergem (§3.4); o §3.5 traz a conferência.

## 2. Provas (a), (b), (c)

### (a) Os resultados são `.strict()` e o front valida a resposta pelo schema da versão fixada

| Onde                                                  | O que diz                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/contratos/src/tambem.ts:25`                 | `const fechado = ... z.object(forma).strict()`. Todos os resultados de `tambem.ts` (O19 a O26, T10 a T14, E6 a E9, `paradosSchema` do O2) usam `fechado`.                                                                                                                             |
| `tambem.ts:5`                                         | Diz por que é assim: "campo extra (inclusive de pessoa) é rejeitado, nunca descartado em silêncio".                                                                                                                                                                                   |
| Outros `.strict()` de resposta                        | filtros e referência (`referencia.ts:5-8`, `:20`, `:27`, `:37`, `:52`), `semDadoRealSchema` (`origem.ts:214-220`), coletas (`coletas.ts:26-82`), apontamento (`apontamento.ts:160-442`), PV1 (`schemas.ts:1428-1528`, `z.strictObject`) e `itensMeta` do O2 (`validacao.ts:104-110`). |
| Não são `.strict()`                                   | Os resultados de `schemas.ts` (O1 a O18, S1 a S12, Visão geral, tendências), por exemplo `resultadoO17` (`schemas.ts:1164`) e `resultadoS12` (`:1385`). Neles o Zod descarta a chave desconhecida (`strip`).                                                                          |
| Front, `web/src/data/http/HttpFonteMetricas.ts:88-93` | `schema.safeParse(json)`; se falha, `throw new ErroApi(resp.status, 'RESPOSTA_INVALIDA', requestId)`.                                                                                                                                                                                 |
| Front, `HttpFonteMetricas.ts:103-115`                 | Métrica: `semDadoRealSchema.or(SCHEMAS_RESULTADO[id])`, importados de `@metricas-dspd/contratos/validacao`, a versão fixada. Uma chave a mais falha nos dois lados da união: no resultado `.strict()` e no `semDadoReal` `.strict()`.                                                 |
| Front, `HttpFonteMetricas.ts:120-127`                 | Filtros: `opcoesFiltroSustentacaoSchema` ou `opcoesFiltroFluxoSchema`, os dois `.strict()`, pelo mesmo `buscar`.                                                                                                                                                                      |
| Front, `HttpFonteMetricas.ts:38-40`                   | O comentário diz que "os schemas de resultado descartam campo desconhecido". Isso vale para `schemas.ts`, não para `tambem.ts` nem para os filtros.                                                                                                                                   |

### (b) Versões: o que o front fixa e o que o back publica

| Lado                   | Prova                                                                                                                                                                                                                                                                                                                                                                                                           |
| ---------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Front (worktree lida)  | `web/package.json:25`, `:37`, `:38`: `contratos`, `metricas` e `mock` em `0.3.0`. `pnpm-lock.yaml:72-74` e `:369-370`: resolvido `0.3.0` do registro do GitDev.                                                                                                                                                                                                                                                 |
| Back (develop)         | `packages/contratos/package.json:3`, `packages/metricas/package.json:3` e `packages/mock/package.json:3`: `0.5.0`.                                                                                                                                                                                                                                                                                              |
| Back publicado         | 0.4.0: `CHANGELOG.md:7` e `:44` ("O front fixa a 0.4.0 depois da publicação do back"). 0.5.0: publicada pela homolog `347dd5b1` (`docs/reviews/111-k468-o14-recom.md:24`). Não há seção 0.5.0 no `CHANGELOG.md`: `[Não publicado]` está vazio (`:5`) e o fragmento da quebra da 0.5.0 continua em `changelog.d/fix-110-o14-mapa-real.md:3`. A divergência do CHANGELOG vai como melhoria vista, não entra aqui. |
| Pin do front publicado | Divergente. A worktree lida diz 0.3.0. `docs/reviews/111-k494-e4-real.md:38` diz que "o front publicado lê `@metricas-dspd/contratos` 0.5.0 do registro". O documento do K-545 (`o22-b7c/docs/architecture/112-k545-o22-contrato.md:14`) já avisava que a ponta dessa worktree não foi conferida contra a `develop` do front (`84a4fccf`, pelo Histórico). **Sem git, não confirmo qual pin está no ar.**       |

### (c) A política e o classificador chamam de compatível o campo opcional novo

- `docs/contratos/politica-de-mudanca.md:10`: "Mudança compatível não muda a versão: campo novo opcional na resposta".
- `politica-de-mudanca.md:19`: "Campo opcional novo na resposta | compatível | PR normal".
- `politica-de-mudanca.md:24` já reconhece o mecanismo, mas só para o campo **obrigatório**: "Os resultados são `.strict()` (`tambem.ts:25`): o consumidor antigo recusa a chave nova". A mesma recusa vale para o opcional, e a linha 19 não diz isso.
- `politica-de-mudanca.md:51` e `:58`: o classificador trata como compatível o "campo novo opcional"; o `docs:check` só pede para fotografar.
- `tools/docs-contratos/src/fotografias.ts:49` (anotações) e `:52-53` (comentário): "Lista fechada do que é compatível: campo novo OPCIONAL e anotação".
- `fotografias.ts:170-174`: `if (obrigN.has(campo)) incompativeis ... else r.compativeis.push('campo novo opcional')`. A função `classificarCampos` não olha o `additionalProperties: false` do objeto que recebe o campo. `classificarAdicionais` (`:138-148`) só acusa quando o próprio `additionalProperties` muda.
- `docs/architecture/adr/0007-contratos-e-validacao-front-back.md:32`: "Os schemas de **resultado** não usam `.strict()` [...] acrescentar campo opcional a um resultado é compatível com front já publicado". Isso é falso para `tambem.ts` e para os filtros.
- `docs/architecture/adr/0034-biblioteca-publicada-no-gitdev.md:34`: a ordem é "back-end antes do front", e "o front só sobe a versão fixada depois que a API daquela versão estiver no ambiente". Com resposta `.strict()` e chave nova, essa ordem **abre** a janela da quebra, em vez de fechá-la.
- Por que nenhum teste acusa: o e2e do front sobe a imagem da API com a etiqueta igual ao pin (ADR 0034, item 8, citado em `docs/engineering/110-versao-0-4-0.md:35`). Front e API estão sempre na mesma versão no teste.
- Dois documentos já julgaram mal a direção da compatibilidade:
  - `docs/reviews/111-te-l6.md:22`: "Um resultado antigo, sem o campo, continua válido". Isso prova o schema novo lendo resposta antiga, não o schema antigo lendo resposta nova.
  - `docs/engineering/110-versao-0-4-0.md:33-35`: analisou a Visão geral (`strip`, correto) e tratou o `recorte` do K-215 como entrada ("mandaria `recorte` a um servidor `.strict()`"). O `recorte` é campo da **resposta** de `/filtros/acelerato`.

## 3. Prova (d): quais mudanças mandam chave nova em objeto `.strict()`

Método: comparei o `dist-0.3.0/` do front com o `src/` da develop do back, nos arquivos com schemas `.strict()` de resposta:

- comparação inteira: `tambem`, `referencia` e `semDadoReal`;
- comparação das chaves opcionais: `apontamento` (mesmas chaves opcionais nas duas versões);
- comparação do número de campos: `coletas` (31 nas duas versões);
- PV1: sem chave opcional na 0.3.0 (`dist-0.3.0/pesquisa.js`, Grep vazio). Não comparei campo a campo.

### 3.1 Casos encontrados

| #   | Mudança                                                                          | Objeto `.strict()`?                                                               | Desde                                                                | O servidor envia ao front antigo?                                                                                                                                                                    | Efeito no front 0.3.0                                                                                             |
| --- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| C1  | `recorte` em `opcoesFiltroSustentacaoSchema` (`referencia.ts:21-37`)             | sim (`:37`); na 0.3.0 o schema não tem a chave (`dist-0.3.0/referencia.js:19-26`) | 0.4.0, publicada (`CHANGELOG.md:16`, `:44`)                          | Sim, sempre que as três listas do recorte têm item (`CHANGELOG.md:16`: "ausente se alguma lista está vazia").                                                                                        | `opcoesFiltro('acelerato')` vira `RESPOSTA_INVALIDA`: o filtro do painel de Sustentação não carrega.              |
| C2  | `semEntradaNoCompromisso` no E6 (`tambem.ts:375`)                                | sim; na 0.3.0 o E6 não tem a chave (`dist-0.3.0/tambem.js:296-310`)               | develop (pedido 111, L6). Se está na 0.5.0 publicada, não confirmei. | Base real: não. O E6 está fora de `METRICAS_ORIGEM_REAL` (`origem.ts:12-114`), e a API responde `sem-dado-real`. Modo mock: sim, porque "a biblioteca sempre o envia" (`tambem.ts:359`).             | No mock, cartão E6 em erro. Na base real, nada até o E6 entrar no mapa real.                                      |
| C3  | `foraDoCalculo` no O22 (K-545; `o22-b7c/.../112-k545-o22-contrato.md:29`, `:43`) | sim (`tambem.ts:286`); a 0.3.0 não tem a chave (`dist-0.3.0/tambem.js:238-247`)   | fila: branch `feature/105-o22-b7c-b8`, para a 0.6.0 ou a 0.7.0       | Base real: só depois da carga B7c. O portão da decisão 2 do K-545 segura `sem-dado-real` até lá (`112-k545-o22-contrato.md:56-62`, `:80`). Modo mock: sim, porque o portão não vale em mock (`:90`). | No mock, cartão O22 em erro. Na base real, erro se a carga terminar antes de o front fixar a versão nova (`:62`). |

### 3.2 Casos que não são do K-548

- **K-460 (S12 e O17, campos `semSistema*`):** não é afetado. `resultadoS12` (`schemas.ts:1385-1415`) e `resultadoO17` (`:1164-1175`) são `z.object` sem `.strict()`, e o front antigo descarta as chaves novas. O `min(1)` só restringe a saída (A1 da política, `:38`). O desenho do K-460 (`docs/architecture/112-k493-k460-contratos.md:101`, `:133`) está certo nesse ponto. O cartão K-548 citava o K-460 como afetado: a prova não confirma.
- **T10:** `esperaFornecedores` e `motivoSemFornecedores` já estão na 0.3.0 (`dist-0.3.0/tambem.js:164-166`). Sem diferença.
- **Visão geral, `semDadoReal`:** `strip` (`110-versao-0-4-0.md:33`). Sem diferença de contrato.

### 3.3 Mesma janela, outra causa (fora do K-548, registrado para o dono ver o quadro inteiro)

Duas quebras não dependem do `.strict()`. O front antigo as recusa de qualquer forma, e elas aumentam o custo de o front ficar numa versão antiga:

- **E9:** na 0.3.0 é `segmentoPor: 'tipo'` com `referenciasP85[]` (`dist-0.3.0/tambem.js:206-223`). Na develop é `segmentoPor: 'todos'` com `referenciaP85` único (`tambem.ts:252-268`). O E9 é real (`origem.ts:108`).
- **O14:** `porOrigem` no lugar de `porArea` e `porSistema`. Quebra declarada da 0.5.0 (`changelog.d/fix-110-o14-mapa-real.md:3`).

### 3.4 A homologação já está nessa situação?

- **Se o front publicado fixa 0.3.0** (como na worktree lida) e o back da homologação está em 0.4.0 ou 0.5.0: **sim**, pelo C1, na base real. Com ele vêm o E9 e o O14 do §3.3.
- **Se o front publicado fixa 0.5.0** (como diz `111-k494-e4-real.md:38`): o C1 não quebra. O C2 depende de a L6 estar ou não na 0.5.0. O C3 só aparece na versão em que o K-545 sair. A janela reabre a cada versão do back que trouxer chave nova em objeto `.strict()`, pela ordem "back antes" da ADR 0034:34.

### 3.5 Conferência que fecha o §3.4 (Jarvis ou devops, só leitura; não rodei)

1. Pin do front: `git -C <front> show origin/develop:web/package.json | grep contratos` e o mesmo para a branch ou etiqueta publicada.
2. Versão do back na homologação: `curl -s https://<homolog>/health` (ou a etiqueta da imagem em execução).
3. C1: `curl -s https://<homolog>/api/v1/filtros/acelerato | jq 'has("recorte")'`. Se der `true` com front em 0.3.0, a quebra está no ar.
4. C2 na 0.5.0: `git show origin/homolog:packages/contratos/src/tambem.ts | grep -n semEntradaNoCompromisso`.

## 4. Saídas

A pergunta de fundo: quem tolera a chave nova? Hoje ninguém: o servidor valida com o schema novo, e o front antigo recusa.

| Saída                                                                                                                                                                                                                                                                                                                                                                                                                                                                             | Custo                                                                                                                                                                                                                                                                               | Risco                                                                                                                                                                                                                                                                                                                                           | Muda regra ou ordem?                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **S1. Leitor tolerante no consumidor.** O pacote passa a gerar cada schema de resposta `.strict()` em duas formas, a partir da mesma forma: a do **servidor** continua `.strict()` (a saída fora do schema segue dando 500, e a guarda de pessoa fica onde o dado nasce) e a de **leitura** usa `strip`. O front usa a de leitura (`@metricas-dspd/contratos/validacao`). Na prática, `fechado` recebe o modo e há dois mapas, `SCHEMAS_RESULTADO` e `SCHEMAS_RESULTADO_LEITURA`. | Médio. Mexe em `tambem.ts`, `referencia.ts`, `origem.ts` (`semDadoReal`), `coletas.ts`, `apontamento.ts` e PV1, mais `validacao.ts`, uma troca em `HttpFonteMetricas.ts` e em `features/apontamento/api.ts:93`, e testes de que as duas formas têm os mesmos campos. Sem `/api/v2`. | Só protege depois que o front fixar a versão que traz a S1: a primeira transição ainda precisa do cuidado de hoje (C1 a C3). O front deixa de recusar chave desconhecida; o servidor continua recusando, e o front nunca exibe chave que não conhece. Com S1, a política e o classificador voltam a dizer a verdade para os consumidores novos. | Sim. Troca o controle de `tambem.ts:5` ("nunca descartado em silêncio") **no front**. Pede parecer do `security-engineer` e decisão do dono. A ADR 0007:32 passa a ser verdadeira sem mudar o texto. |
| **S2. Versão negociada.** O front manda `X-Contrato-Versao`, e o servidor só inclui a chave nova para cliente igual ou acima da versão em que ela nasceu.                                                                                                                                                                                                                                                                                                                         | Alto. Mecanismo novo no servidor, ramos por versão em cada DTO, testes por par de versões, e a fotografia do gate não sabe de versão (`politica-de-mudanca.md:68`).                                                                                                                 | Alto. Todo campo novo vira código condicional para sempre. Esquecer um ramo repõe a quebra. Contraria "simplicidade primeiro".                                                                                                                                                                                                                  | Muda a regra de contrato (mecanismo novo). Não recomendo.                                                                                                                                            |
| **S3. Gate honesto.** O classificador marca "campo novo em objeto com `additionalProperties: false`" como **incompatível**. A linha 19 da política passa a ter a exceção para objeto fechado, e a ADR 0007:32 ganha nota de correção.                                                                                                                                                                                                                                             | Baixo. Algumas linhas em `fotografias.ts:150-176`, um teste, e o texto da política.                                                                                                                                                                                                 | Sozinha, trava o trabalho: todo campo novo em `tambem.ts` passa a exigir `/api/v2` (sem suporte no gerador, `:68`) ou uma proteção caso a caso como a do K-545. Aceite na v1 não serve, porque a A1 falha (`:24`, `:38`). Endurece, não afrouxa.                                                                                                | Sim. Muda a classificação da política (`:19`). Não afrouxa: endurece.                                                                                                                                |
| **S4. Ordem invertida para mudança só aditiva.** O front fixa a versão nova **antes** de o back subir. O schema novo aceita a ausência da chave opcional, como `111-te-l6.md:22` mostra.                                                                                                                                                                                                                                                                                          | Baixo em código, alto em processo. A publicação dos pacotes e a subida do back na homologação são o mesmo push (`110-versao-0-4-0.md:28`), então na homologação a janela continua. Release com entrada endurecida e saída aditiva juntas precisa ser partida em duas.               | Médio. Contradiz a ordem da ADR 0034:34, e o e2e do front depende da imagem da mesma etiqueta (`110-versao-0-4-0.md:35`). É só processo: nada no código impede o erro.                                                                                                                                                                          | Sim. Muda a ordem de release da ADR 0034. Vai ao dono.                                                                                                                                               |
| **S5. Caso a caso (o que se faz hoje).** Cada chave nova em objeto fechado só vai ao ar quando a métrica ainda está em `sem-dado-real` para o front antigo, como o K-545 fez.                                                                                                                                                                                                                                                                                                     | Baixo por caso, mas recorrente.                                                                                                                                                                                                                                                     | Alto. Depende de alguém lembrar. Não cobre métrica já real nem os filtros (C1). O modo mock fica exposto (C2, C3).                                                                                                                                                                                                                              | Não muda regra, mas a regra escrita (`:19`) continua errada.                                                                                                                                         |

## 5. Recomendação

**S3 já, S1 em seguida. Quando o front publicado fixar a versão com a S1, a S3 volta ao estado de hoje (critério de reversão abaixo).** Não recomendo S2 (mecanismo novo para um problema que a S1 resolve no lugar certo) nem S4 (ordem que o push da homologação não respeita).

- **Por que S3 primeiro:** é a única saída que faz o portão parar de chamar de compatível o que quebra o front. Endurece, não afrouxa, e custa pouco. Durante a transição, cada campo novo em objeto fechado passa a aparecer no `docs:check`, e quem muda o contrato decide caso a caso (S5) com a prova na mão. Hoje isso depende de lembrar.
- **Por que S1 depois:** resolve a causa. Quem precisa da recusa é o servidor, onde o dado nasce e onde a saída fora do schema já dá 500 (`politica-de-mudanca.md:12`, ADR 0007:13). O front não ganha nada recusando chave que ele não exibe, e perde o painel a cada versão. A S1 também torna verdadeira a ADR 0007:32.
- **Ordem da S1:** sai numa versão própria do pacote (0.6.0 ou a seguinte), sem outra chave nova em objeto fechado na mesma versão. Assim a primeira transição para ela não tem nada a recusar.
- **Imediato, sem esperar o dono** (técnico, não muda regra): rodar a conferência do §3.5. Se o C1 estiver no ar, o caminho é o front fixar a versão em que o back já está (≥ 0.4.0). Esse pin traz junto as quebras do E9 e do O14 (§3.3), que o front precisa tratar no mesmo cartão. Para o C3, vale o que o K-545 já decidiu, com uma nota nova: o portão do O22 não vale em mock, então o O22 em mock vai a erro no front antigo.

**Critério de reversão da S3 (fato observável):** o pin do front publicado (`web/package.json` da branch publicada) é igual ou maior que a versão que trouxe a S1. Daí em diante, campo novo opcional volta a ser compatível no classificador.

**Critério de reversão da S1 (fato observável):** aparece consumidor da API fora do `web` do monorepo e do front separado (busca em `docs/api/` não vazia, A2 da política) que precise da recusa estrita, ou o `security-engineer` aponta um caminho em que o front exibe uma chave que não está no schema de leitura.

**Por que o existente não basta** (a S1 cria uma segunda forma de schema; a S3 muda uma regra do classificador):

- **Política e classificador:** chamam de compatível o que quebra (§2c, `fotografias.ts:170-174`).
- **Ordem da ADR 0034:** abre a janela em vez de fechá-la (`:34`), e a homologação publica e sobe o back no mesmo push (`110-versao-0-4-0.md:28`).
- **e2e do front:** usa a mesma etiqueta do pin, então nunca cruza versões (`110-versao-0-4-0.md:35`).
- **Proteção do K-545:** é caso a caso e não cobre mock nem filtros.
- **Evidência:** leitura do código e do pacote 0.3.0 instalado, não execução (este sandbox não tem shell). O oráculo de execução está no critério de parada abaixo.

## 6. Pergunta ao dono

> **K-548: o front fixado numa versão anterior recusa toda resposta que traga um campo novo nos cartões "também disponíveis" e nos filtros. Hoje a regra de contrato chama esse campo de compatível, e o portão não acusa.**
>
> - **A (recomendada):** o portão passa a tratar esse campo novo como incompatível já. Em seguida, o front passa a ignorar campo que não conhece, e o servidor continua recusando campo fora do contrato, inclusive de pessoa. Quando o front no ar tiver essa versão, o portão volta a aceitar campo novo opcional. Muda a regra de contrato e um controle do front, com parecer de segurança.
> - **B:** só o portão honesto. Cada campo novo nesses cartões espera o front ou usa proteção caso a caso. Mais lento para todo campo novo.
> - **C:** inverter a ordem de release para mudança só aditiva (front antes do back). Muda a ordem da ADR 0034, e a homologação continua com a janela.
> - **D:** manter como está. A regra continua errada, e o risco fica na lembrança de quem muda o contrato.
>
> Reabre se: um campo novo em objeto fechado chegar ao ar e derrubar um cartão ou filtro do front publicado, com qualquer escolha diferente de A.

Depois da resposta, o arquiteto escreve a ADR que revisa a ADR 0007 (§32) e, na A ou na C, a ADR 0034 (§34). Nenhuma decisão de regra foi tomada aqui.

## Critério de parada (para o plano da S3 e da S1, se aprovadas)

- bloqueia: chave nova em objeto `.strict()` da resposta classificada como compatível enquanto o front publicado valida com schema estrito, ou front com leitor tolerante exibindo chave fora do schema de leitura
- campo-novo-fechado · fotografia antiga com `additionalProperties: false` e schema novo com propriedade a mais, opcional · oráculo: teste de `classificar` em `tools/docs-contratos` que espera `incompativeis` não vazio
- campo-novo-aberto · o mesmo num objeto sem `additionalProperties: false` (S12, O17) · oráculo: o mesmo teste, que espera `compativeis` com "campo novo opcional"
- leitura-tolerante · schema de leitura aceita a resposta da versão N+1 com chave extra, e o do servidor a recusa · oráculo: teste em `packages/contratos` que valida o mesmo corpo com chave extra pelas duas formas de cada id de `SCHEMAS_RESULTADO`
- gatilho · oráculo: `pnpm run docs:check` e `pnpm run pronto`, com o parecer do QA em `docs/qa/`

## Leituras

| Fonte                                                                                                                                           | Para quê                                          |
| ----------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------- |
| `packages/contratos/src/tambem.ts:5`, `:25`, `:252-268`, `:286-297`, `:359-378`                                                                 | resultados fechados; E9, O22, E6                  |
| `packages/contratos/src/referencia.ts:5-52`, `origem.ts:12-114`, `:214-220`, `schemas.ts:1164-1175`, `:1385-1415`, `:1428-1528`                 | filtros, mapa real, `semDadoReal`, S12, O17 e PV1 |
| front `web/src/data/http/HttpFonteMetricas.ts:38-40`, `:54-95`, `:103-127`; `web/package.json:25`, `:37-38`; `pnpm-lock.yaml:72-74`, `:369-370` | validação do front e pin                          |
| front `dist-0.3.0/tambem.js`, `referencia.js:19-26`, `origem.js:177-183`, `apontamento.js`, `coletas.js`, `pesquisa.js`                         | o contrato que o front antigo aplica              |
| `packages/*/package.json:3`, `CHANGELOG.md:5-7`, `:16`, `:44`, `changelog.d/*.md`                                                               | versão publicada e versão da develop              |
| `docs/contratos/politica-de-mudanca.md:10-12`, `:19`, `:24`, `:38`, `:51`, `:58`, `:68`                                                         | regra atual                                       |
| `tools/docs-contratos/src/fotografias.ts:49-60`, `:138-148`, `:150-176`                                                                         | classificador                                     |
| ADR 0007 `:13`, `:16`, `:32`; ADR 0034 `:3`, `:34`                                                                                              | decisão de contrato e ordem                       |
| `docs/engineering/110-versao-0-4-0.md:28`, `:33-35`; `docs/reviews/111-te-l6.md:22`; `111-k494-e4-real.md:38`; `111-k468-o14-recom.md:24`       | análises anteriores e versões publicadas          |
| `docs/architecture/112-k493-k460-contratos.md:101`, `:133`; `o22-b7c/docs/architecture/112-k545-o22-contrato.md:29`, `:54-62`, `:90`            | K-460 e K-545                                     |
| `KANBAN.md:52`, `:55`                                                                                                                           | K-545 e K-548                                     |
