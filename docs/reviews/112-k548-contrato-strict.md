---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k548-contrato-strict
commit: 8c1f7e7dc3ba888fa84446c7829967267afde3f0
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: resultados `.strict()` e front fixado em versão anterior (K-548; E1.231)

- Branch `docs/112-k548-contrato-strict`, base `develop` em `fd2f7319`, head `8c1f7e7d`. Diff: 1 arquivo, `docs/architecture/112-k548-contrato-strict.md` (+167). Classe T, só documentação: sem código, sem guarda, sem mutante.
- Sem testes nem `pronto` (brief: integração rodando). `forge-check docs` nesta worktree: rc=0.

## Provas conferidas no código

Back (develop `fd2f7319`), por leitura:

- `packages/contratos/src/tambem.ts:5` e `:25`: `fechado = z.object(forma).strict()`, com o motivo "nunca descartado em silêncio". Confere.
- `referencia.ts:5-52`: `opcao`, `opcaoEquipe`, `historico`, `recorte`, `opcoesFiltroFluxoSchema` e `opcoesFiltroSustentacaoSchema` são `.strict()`; `recorte` é opcional na resposta de `/filtros/acelerato`. Confere.
- `origem.ts:214-221`: `semDadoRealSchema` `.strict()`. Confere.
- `schemas.ts`: `resultadoO17` e `resultadoS12` são `z.object` sem `.strict()` (strip); PV1 usa `z.strictObject` (`:1428` em diante). Confere: o K-460 não é afetado.
- `tools/docs-contratos/src/fotografias.ts:170-174`: campo novo não obrigatório vai sempre para `compativeis`, sem olhar o `additionalProperties` do objeto pai; `classificarAdicionais` (`:138-148`) só acusa mudança do próprio `additionalProperties`. Confere.
- `docs/contratos/politica-de-mudanca.md:19` (opcional novo = compatível) e `:24` (já admite a recusa, só para obrigatório). Confere.
- ADR 0007 `:32` diz que os resultados não usam `.strict()`: falso para `tambem.ts` e filtros. ADR 0034 `:34`: "back-end antes do front". Confere.
- `packages/*/package.json:3`: 0.5.0 nos três. Confere.

Front (outro repositório, lido por `git show` em `front-k537`):

- `web/src/data/http/HttpFonteMetricas.ts` em `84a4fccf`: `schema.safeParse` e `RESPOSTA_INVALIDA` na falha; métrica por `semDadoRealSchema.or(SCHEMAS_RESULTADO[id])` vindo de `@metricas-dspd/contratos/validacao`; filtros por `opcoesFiltroFluxoSchema`/`opcoesFiltroSustentacaoSchema`. O comentário "os schemas de resultado descartam campo desconhecido" segue errado para `tambem.ts` e filtros. Confere.

## Correção do pin do front publicado (o documento diz "divergente")

O documento leu a worktree `front-e2e-develop`, atrasada, e por isso deixa o pin em aberto (`:16`, `:40`, `:89-90`, §3.5 item 1). O pin está resolvido:

- develop do front `84a4fccf` e homologação do front `25d50b93` (`gitlab-front/homolog`): `web/package.json:25`, `:37`, `:38` fixam `contratos`, `metricas` e `mock` em **0.5.0**; `pnpm-lock.yaml:369-370` em `25d50b93` resolve `@metricas-dspd/contratos@0.5.0` do registro do GitDev.
- Back na homologação: `origin/homolog` `aa973827`, pacotes em 0.5.0. Front e back estão na mesma etiqueta.
- Vale o segundo ramo do §3.4 (`:90`); o primeiro (`:89`, front em 0.3.0) não se aplica. O E9 e o O14 do §3.3 também já não quebram o front publicado (ele está na 0.5.0, que traz as duas quebras).

## Algum caso já quebra hoje?

- **C1 (`recorte` em `/filtros/acelerato`): não quebra hoje.** O pacote 0.5.0 instalado (`front-graficos/node_modules/.pnpm/@metricas-dspd+contratos@0.5.0/.../dist/referencia.js`) tem `recorte`. O C1 foi real só para quem ficou em 0.3.0.
- **C2 (`semEntradaNoCompromisso` no E6): quebra hoje, só no modo mock.** A publicação da 0.5.0 (`347dd5b1`, 21/11 04:06) não tem a chave (grep 0 em `tambem.ts` nesse commit e no `dist/tambem.js` do 0.5.0 instalado). O commit que a trouxe (`48e05968d`, 21/11 05:33, L6) é posterior e não é ancestral de `347dd5b1`, mas está em `origin/homolog` com a `version` ainda 0.5.0. Logo a API da homologação emite a chave (no mock, `tambem.ts:359` "a biblioteca sempre o envia") e o front fixado no pacote 0.5.0 publicado recusa o E6 com `RESPOSTA_INVALIDA`. Na base real não: o E6 continua fora de `METRICAS_ORIGEM_REAL` em `origin/homolog` (só o E9 está, `origem.ts:108`), e a API responde `sem-dado-real`.
- **C3 (`foraDoCalculo` no O22): não quebra hoje.** Está só em `origin/feature/105-o22-b7c-b8` (`tambem.ts:303`); grep 0 na develop, na homolog e no pacote 0.5.0.

O C2 mostra um caminho que o documento não lista: a mesma etiqueta (0.5.0) cobre contratos diferentes, porque o pacote publicado é imutável e a homolog do back continua recebendo mudança de contrato sem subir a versão. A recomendação "S1 numa versão própria" (`:117`) e o critério de reversão da S3 (`:120`) supõem que etiqueta igual quer dizer contrato igual; não é o caso hoje (A3).

## Saídas S1 e S3

- **S3 está certa.** O defeito está em `fotografias.ts:170-174` como o documento diz; o custo baixo procede (o pai já está na mão de `classificar`, basta olhar o `additionalProperties: false` dele antes de mandar o campo para `compativeis`). Endurece, não afrouxa; o critério de reversão é fato observável. Ressalva: ela só pega o caso se a fotografia for regenerada a cada mudança de contrato; o C2 entrou depois da publicação sem subir a versão, e o portão por versão não teria visto (A3).
- **S1 está certa no lugar.** A recusa fica no servidor (saída fora do schema = 500, `politica-de-mudanca.md:12`), onde o dado de pessoa nasce; o front, com `strip`, nunca exibe chave que não conhece. O gatilho de segurança declarado (`:7`) procede: parecer do `security-engineer` antes do plano. Custo médio procede (seis arquivos de schema mais `validacao.ts` e dois pontos do front).

## Pergunta ao dono (§6)

Bem posta: diz o efeito em linguagem do dono, as quatro opções são excludentes, cada uma diz o que muda de regra, e há gatilho de reabertura. Recomendação do tech-lead: **A**, junto com o arquiteto. Antes de enviar, ajustar o contexto: o front publicado está em 0.5.0, e o caso vivo hoje é o C2 no modo mock da homologação, não o C1.

## Achados

- A1 (recomendado) docs/architecture/112-k548-contrato-strict.md:40 · Pin do front publicado não é divergente: front develop 84a4fccf e homolog 25d50b93 fixam 0.5.0 (web/package.json:25,37,38; lock :369). Atualizar :16, :40, :89 e §3.5 item 1 com o fato.
- A2 (recomendado) docs/architecture/112-k548-contrato-strict.md:71 · C2 já quebra hoje no mock da homologação: pacote 0.5.0 publicado (347dd5b1) sem semEntradaNoCompromisso; origin/homolog, ainda 0.5.0, com a chave (48e05968d, posterior). Base real não (E6 fora do mapa real).
- A3 (recomendado) docs/architecture/112-k548-contrato-strict.md:117 · Mesma etiqueta 0.5.0 cobre contratos diferentes (homolog recebeu chave nova depois da publicação). "S1 em versão própria" e a reversão da S3 (:120) supõem etiqueta = contrato; registrar o caso no §3 e na pergunta.
