# 113: contrato do T12 com dado real (`notas` em objeto fechado), aceite na v1 com guarda no servidor

Pedido 113, etapa E18.184 (`software-architect`). Decisão escrita na forma do §2 de `docs/contratos/politica-de-mudanca.md` ("Forma da decisão"), pedida pelo review E18.164 (A1: o `docs:check` acusa contrato incompatível). Worktree `t12` (branch `feature/113-t12-area-nao-informada`, base `develop` `a72295a1`). Só desenho, sem código. Li com Read e Grep (sem shell nesta etapa):

- `docs/contratos/politica-de-mudanca.md` (§1, §2, "Como o gate funciona", §5);
- `packages/contratos/src/tambem.ts:28`, `:233-239`; `packages/contratos/src/origem.ts:12-80`, `:326-355`; `packages/contratos/package.json:3`;
- `packages/metricas/src/businessmap/t12.ts` (inteiro); `packages/metricas/src/calcular.ts:69`;
- `server/src/modulos/metricas/servico.ts:264-368`; `server/src/modulos/metricas/mapa.ts:51`;
- `packages/mock/src/businessmap/gerador.ts:198-201`, `:410-423`; `packages/mock/src/businessmap/catalogos.ts:41-50`;
- `web/src/data/http/HttpFonteMetricas.ts:97-118`; `web/src/features/complementares/taticas.tsx:275-349`;
- `docs/api/` (busca por "consumidor" e "T12");
- `scripts/trava-versao-contratos.sh`;
- ADR 0036 (inteira), ADR 0034 (`:3`, `:34`); precedente `docs/architecture/112-k545-o22-contrato.md`;
- pedido 113: `## Decisões` (44b, linha 636) e Histórico de 2026-11-25 13:12, 13:44, 13:52, 14:11 e 14:26.

Não li o repositório do front separado: o pin dele vem do Histórico (13:44, "pacote de contratos fixado no front (0.6.0 antigo)").

## Resumo

| #   | Decisão                                                                                                                                                                                                                                                                                                                         | Classe                            | Quem executa   |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------- | -------------- |
| 1   | O caso cabe no **aceite na v1** (não vai ao `/api/v2`), **com uma condição**: a branch leva uma guarda no servidor que não emite a chave `notas` do T12, no modo real e no modo mock, até o front fixar a 0.7.0. Sem a guarda, a A1 falha e o caso vai ao `/api/v2`.                                                            | técnica (política §2 e §5)        | `node-backend` |
| 2   | A decisão do time ("o T12 do back só entra na `develop` junto com a publicação dos contratos 0.7.0") **prova a A4, mas não basta para a A1**.                                                                                                                                                                                    | técnica                           | `tech-lead`    |
| 3   | A guarda sai num PR próprio, pequeno, quando o fato do critério de reversão da guarda for observado (front da `homolog` fixado em `@metricas-dspd/contratos` 0.7.0 ou maior).                                                                                                                                                   | técnica                           | `node-backend` |

Afrouxa regra? **Não.** Aplica a linha existente do §2 (ADR 0036 D1) sem tirar nem trocar texto de `docs/regras/`, de `tests/config.json` nem de controle.

## 1. O fato

- `resultadoT12` é objeto fechado: `fechado = z.object(forma).strict()` (`tambem.ts:28`), usado em `tambem.ts:233`. A fotografia anterior do T12 tem `"x-fechado": true`.
- A branch acrescenta `notas: z.array(notaT12IdSchema).optional()` (`tambem.ts:238`), com o enum `t12-area-nao-informada-todas` e `t12-area-nao-informada-parte` (`origem.ts:337-341`), e põe o T12 em `METRICAS_ORIGEM_REAL` (`origem.ts:43-44`; decisão 44b do dono, "T12 já no dado real com Área não informada e nota").
- `calcularT12` emite `notas` sempre que existe a linha "Área não informada" (`t12.ts:73-82`, `:118`). Na base real, sem o campo Gerência (41) carregado, **toda** demanda cai nessa linha (`mapa.ts:51`: `area_solicitante ?? ''`; `t12.ts:94`): toda resposta real do T12 leva `notas: ['t12-area-nao-informada-todas']`.
- O classificador acusa "campo novo em objeto fechado" (política, "Como o gate funciona"). O E18.176 usou o aceite de uso único e o removeu no mesmo PR (Histórico 14:26). Falta esta decisão escrita para o aceite valer (política §5, linha "Incompatível com aceite na v1").

## 2. Linha da tabela

`politica-de-mudanca.md:20`: "Campo opcional novo na resposta, em objeto **fechado**" → incompatível; `/api/v2` ou aceite na v1 (ADR 0036 D1), com "A1 a A4, com a A1 provada por 'o servidor não emite a chave, no modo real e no mock, enquanto o pin do front publicado for anterior'". O T12 não é `eventos/*`: a linha se aplica.

O molde aditivo (`:48`) não resolve: a chave já é opcional, e num objeto fechado o front fixado na versão anterior recusa qualquer chave nova emitida, opcional ou não (`HttpFonteMetricas.ts:103-115`: `semDadoRealSchema.or(SCHEMAS_RESULTADO[id])`, chave a mais = `RESPOSTA_INVALIDA`).

## 3. Prova de A1 a A4

### A1. Só restringe a saída: vale **só com a guarda** (decisão 1)

Sem guarda, a A1 falha. Prova:

1. Hoje o T12 está fora do mapa real na versão publicada e responde `sem-dado-real` (`servico.ts:282-283`, `:296`; `docs/api/metricas.md:58`, `:446`), que o front antigo aceita.
2. Com a branch, o T12 sai real e, na base real, sempre com `notas` (§1). O front fixado na 0.6.0 (Histórico 13:44) valida com o `resultadoT12` sem `notas` e estrito: o cartão do T12 cai em `RESPOSTA_INVALIDA`. Não é número errado, mas é regressão (de "Sem dado real" para erro).
3. A leitura tolerante do front (K548-6a, ADR 0036 D3) não está provada no front publicado: o lote dela caiu no SIS-ROB-04 (Histórico 13:12). Não conto com ela.

**Por que a decisão do time não basta para a A1 (decisão 2).** Ela garante que a 0.7.0 existe quando o T12 chega à `develop`, não que o front já a fixou. Na homologação, "a publicação dos pacotes e a subida do back são o mesmo push" (ADR 0036, alternativa S4; `scripts/trava-versao-contratos.sh:4-6`): o back com o T12 real fica no ar na `homolog` antes de o front fixar a 0.7.0, que só pode ser fixada depois de publicada. A janela existe por construção, e na `homolog` a base é real (marca oculta na homologação, 42a). A ordem da ADR 0034 abre a janela em vez de fechá-la (ADR 0036, "Por que o existente não basta").

**A guarda (requisito para o `node-backend`, nesta branch):**

- Um ponto único no servidor, em `MetricasServico.calcular` (`servico.ts`), depois do cálculo e antes de guardar no cache e devolver: para `id === 'T12'`, a chave `notas` é retirada do resultado (a chave some do objeto; não basta `undefined`) enquanto a constante `NOTA_T12_NA_RESPOSTA` (nome sugerido) for `false`.
- Vale **nos dois modos** (sem condição em `modoMock`). No mock a chave hoje não sai por construção (toda story do gerador tem área: `gerador.ts:410-413`, `catalogos.ts:41-50`; o Bug interno com `AREA_INTERNA` não é demanda), mas a guarda não depende disso: um mock futuro com card sem área repõe o risco.
- A constante fica no **servidor**, não em `packages/contratos` nem em `packages/metricas`:
  - em `packages/contratos/src` a troca exigiria subir a versão (trava K-551, `trava-versao-contratos.sh:31-48`) só para ligar uma chave já declarada;
  - em `packages/metricas` o desligamento iria também para quem consome a biblioteca com a 0.7.0 (o mock do front), que pode e deve receber a nota. `calcularT12` continua emitindo `notas` como hoje; os testes da biblioteca (`t12.test.ts`) não mudam.
- O cálculo, a linha "Área não informada", a ordem das áreas e a versão de critério `criterio-2026-11-25-t12-dado-real` não mudam: a resposta guardada é exatamente a válida pelo `resultadoT12` da 0.6.0.

Com a guarda: toda resposta do T12, real ou mock, é válida pelo schema publicado da versão anterior (`area` é `z.string()`, e "Área não informada" é um valor dele). A A1 vale.

Efeito na tela durante a janela: o front antigo mostra o T12 real com a linha "Área não informada", sem a nota. Ele não poderia mostrar a nota de qualquer forma: o texto (`TEXTO_NOTA_T12`, `origem.ts:330-335`) só existe na 0.7.0. A guarda não atrasa a decisão 44b além do que o próprio pin já atrasa, desde que o PR da decisão 3 entre logo depois do pin (ver divisão).

### A2. Consumidores conhecidos: vale

Busca em `docs/api/` por "consumidor" e "T12": nenhum consumidor externo. As menções são do `web` do monorepo, do OpenAPI gerado (`openapi.json:28553`) e de notas internas ("nenhum consumidor lê estes contratos", `metricas.md:323`). Consomem a rota só o `web` do monorepo e o front separado, e os dois validam com `@metricas-dspd/contratos` (`HttpFonteMetricas.ts:103-115`).

### A3. Nenhum consumidor depende do valor recusado: vale

Nada é removido nem recusado; a guarda tira uma chave que nenhum consumidor da versão anterior conhece.

- `web` do monorepo: `CartaoT12` (`taticas.tsx:295-349`) e `leituraT12` (`:283-292`) leem `total` e `areas`, nunca `notas`. O `web` lê os contratos por `workspace:*`, então está sempre na mesma versão do back e não tem janela.
- Front separado, fixado na 0.6.0: o tipo `ResultadoT12` da 0.6.0 não tem `notas` (a fotografia anterior não tem a chave), então nenhum código do front pode ler o campo sem erro de `tsc`. A ausência de `notas` é o comportamento publicado de hoje.

### A4. Ordem back antes do front e minor: vale, provada no caso (ADR 0034 ainda `proposta`, `politica-de-mudanca.md:44`)

1. O back com o T12 entra na `develop` junto com a 0.7.0 (decisão do time, Histórico 14:11): `packages/contratos/package.json:3` está em 0.6.0 e `packages/contratos/src` muda nesta branch, então a trava K-551 obriga a subir; sobe o _minor_ (0.6.0 → 0.7.0), nunca o _patch_.
2. Push na `homolog`: publica a 0.7.0 e sobe o back com a guarda ligada (T12 real, sem `notas`).
3. O front fixa a 0.7.0 depois de a API dela estar na `homolog` (ADR 0034 `:34`).
4. Só então o PR da decisão 3 desliga a guarda.
5. No PR de release para a `main`, front e back sobem juntos (ADR 0036, desvio da D4). Se a release sair com o front já em 0.7.0, a produção nunca vê a chave com o front antigo; se sair antes do passo 4, a produção mostra o T12 sem a nota até a release seguinte.

O review do PR do T12 confere a ordem 1 a 4; sem essa prova, falta a A4 e o caso vai ao `/api/v2`.

## 4. Critério de reversão

- **Da guarda (decisão 3):** o `web/package.json` do front na branch `homolog` (e na branch do PR de release do front) fixa `@metricas-dspd/contratos` em 0.7.0 ou maior. Observado o fato, a constante vira `true` (ou a guarda sai) num PR sem diff de contrato nem de fotografia. Não escolhi a K548-6a (leitura tolerante) como gatilho: com ela, o front em 0.6.0 deixa de quebrar, mas também não mostra a nota (o texto é da 0.7.0). Ligar antes do pin não traz ganho na tela.
- **Do aceite para o `/api/v2`:** (a) aparece consumidor do `resultadoT12` fora do `web` do monorepo e do front separado (busca em `docs/api/` não vazia, A2); ou (b) é preciso emitir `notas` para um front publicado fixado abaixo da 0.7.0, e a guarda não pode esperar o pin; ou (c) a ADR 0034 é recusada ou substituída por uma ordem que não põe o back antes do front, antes de a guarda sair (A4 sem prova).
- Fica valendo a volta geral da ADR 0036 (D5): quando o critério de reversão da S3 for observado, campo novo em objeto fechado volta a compatível, e casos como este deixam de precisar de aceite e de guarda.

## 5. Texto do `motivo`, linha do PR e aprovação

- `motivo` em `aceitas.json` (uso único; o E18.176 já registrou, fotografou e removeu a entrada no mesmo PR): `T12 notas opcional em resultadoT12 fechado: aceite na v1 com guarda no servidor ate o front fixar 0.7.0 (docs/architecture/113-t12-contrato.md)`. A entrada já saiu do arquivo, então não é preciso refazer o aceite por causa do texto: a história fica no git e no PR.
- Descrição do PR: `contrato: incompatível para o gate (aceite na v1, docs/architecture/113-t12-contrato.md)`.
- Aprovação (§5): `software-architect` nesta decisão; **`tech-lead`: aprovado em 2026-11-25** (E18.203, review do T12 em `docs/reviews/113-t12-dado-real.md`, sobre `3da4daa9`): A1 provada no caso pela guarda (`guarda-t12.ts`, chave ausente no real e no mock, resposta válida pelo schema da 0.6.0; mutantes da guarda mortos), A2 e A3 pela leitura acima; A4 vale com a condição do critério de parada `versao`: a branch sobe `packages/contratos` para 0.7.0 antes do merge (no `3da4daa9` a version segue 0.6.0 e a trava K-551 sai com rc 1, achado A3 do review). Critério de reversão do §4 aceito como está. Divergência entre os dois leva o caso ao `/api/v2`.

## Por que o existente não basta

A guarda é um interruptor novo no servidor (uma constante e um ponto de retirada da chave), no molde do portão do K-545 (`servico.ts:304-306`).

- **Ordem da ADR 0034 e minor (decisão do time):** provam a A4, mas não fecham a janela da `homolog`, porque lá o mesmo push publica a 0.7.0 e sobe o back (ADR 0036, S4).
- **Molde aditivo:** em objeto fechado, chave opcional emitida também é recusada pelo front antigo (§2).
- **Tirar o T12 do mapa real até o pin (molde do O27):** atrasa o número, não só a nota, e contraria a 44b ("já no dado real"). A guarda atrasa só a nota, que o front antigo não sabe mostrar.
- **Variável de ambiente:** muda o comportamento da API sem code review e é configuração nova. A constante muda por PR, com review e QA.
- **Versão negociada por cabeçalho:** recusada na ADR 0036 (S2).
- **`/api/v2`:** o gerador não tem suporte a v2 de métrica (`politica-de-mudanca.md:72`), e é desproporcional para uma nota.

Evidência: leitura do código citado, não execução (esta etapa não tem shell). A janela da `homolog` foi observada no C2 da ADR 0036 (modo mock da homologação quebrado com front e back na 0.5.0, Histórico do pedido 112, 2026-11-22 02:13). O QA prova pelos oráculos abaixo.

## Critério de parada

- bloqueia: resposta do T12 com a chave `notas`, no modo real ou no mock, enquanto a guarda estiver ligada, ou T12 na `develop` sem a 0.7.0
- chave-real · `GET /api/v1/metricas/T12` na base real com demandas sem área devolve `notas` · oráculo: teste do serviço (modo real, base com toda demanda sem área e outra com parte sem área) que confere a ausência da chave e valida a resposta com `resultadoT12.omit({ notas: true })` estrito (o schema da 0.6.0)
- chave-mock · a mesma resposta com `modoMock === true` e card sem área devolve `notas` · oráculo: o mesmo teste no modo mock, com um card de story sem área na base
- guarda-desligada · `NOTA_T12_NA_RESPOSTA` diferente de `false` nesta branch · oráculo: teste que afirma o valor da constante (mutante `true` morre) e o teste de `calcularT12` que continua vendo `notas` (a biblioteca não é desligada)
- versao · `packages/contratos/package.json` abaixo de 0.7.0 na branch do PR · oráculo: `bash scripts/trava-versao-contratos.sh` com rc 0 e a versão 0.7.0
- gatilho · oráculo: `pnpm run docs:check` verde com `aceitas.json` vazio e parecer do QA em `docs/qa/`

## Divisão

| Ordem        | Agente                   | O quê                                                                                                                                                                                                                                         |
| ------------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1            | `tech-lead`              | aprovar ou divergir desta decisão (§5)                                                                                                                                                                                                        |
| 2            | `node-backend`           | guarda em `servico.ts`, testes dos oráculos `chave-real`, `chave-mock` e `guarda-desligada`; atualizar `docs/api/metricas.md:58` e `:446` (ainda dizem "T12 segue fora do mapa real") e dizer que `notas` não sai até a decisão 3          |
| 2 (paralelo) | `qa-engineer`            | oráculos do critério de parada, com mutante na guarda (cópia por `git archive`, nunca na worktree)                                                                                                                                            |
| 3            | `tech-lead`              | review do delta; PR com a linha de contrato do §5 e a ordem 1 a 4 da A4 nos riscos; o T12 entra na `develop` só com a 0.7.0                                                                                                                  |
| depois       | `react-frontend` (front) | fixar a 0.7.0 depois da API dela na `homolog`; mostrar a nota no `CartaoT12` (cartão próprio, com UX)                                                                                                                                        |
| depois       | `node-backend`           | decisão 3: desligar a guarda quando o fato do §4 for observado, antes do PR de release se possível; review e QA como sempre                                                                                                                   |

## Leituras

| Fonte                                                                                 | Para quê                                                       |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| `politica-de-mudanca.md:20`, `:39-46`, `:48`, `:72`                                   | linha da tabela, A1 a A4, forma da decisão, aditivo, v2        |
| `tambem.ts:28`, `:233-239`; `origem.ts:43-44`, `:330-341`                             | objeto fechado; chave nova; T12 real; texto só na 0.7.0        |
| `t12.ts:73-82`, `:94`, `:118`; `mapa.ts:51`                                           | a chave sai sempre na base real sem Gerência                   |
| `servico.ts:282-306`, `:343-344`                                                      | portão de origem, molde do K-545, ponto antes do cache         |
| `gerador.ts:410-413`, `catalogos.ts:41-50`                                            | mock sem card sem área (hoje)                                  |
| `HttpFonteMetricas.ts:103-115`; `taticas.tsx:283-349`                                 | front recusa chave a mais; o cartão não lê `notas`             |
| ADR 0036 (S4, D3, desvio da D4, D5); ADR 0034 `:3`, `:34`; `trava-versao-contratos.sh` | mesmo push na `homolog`; ordem; minor obrigatório               |
| pedido 113, Decisões (44b) e Histórico 13:12, 13:44, 14:11, 14:26                     | decisão do dono; pin 0.6.0; K548-6a fora; decisão do time      |
