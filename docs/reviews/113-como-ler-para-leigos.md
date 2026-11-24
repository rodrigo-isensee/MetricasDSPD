---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-acelerato-incidente
commit: c0d85b2a22943a64b52aecc76ba847b71a1fbf6a
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Code review: K-597 L1 e L2, o Acelerato conta só Incidente (E15.4; revalidado na E15.7 e na E15.11)

## Revalidação E15.11: testes do web com o mock só de incidentes, head c0d85b2a

**Veredito: aprovado.** Pelo `forge-check parecer delta`, o intervalo vai de `6ebf9726` a `c0d85b2a`, e o domínio tem só 2 arquivos, ambos de teste do web: `web/src/features/sustentacao/sustentacao.test.tsx` e `web/src/features/coleta/calibracao.test.tsx`. O outro commit do intervalo (63583c2f) mexe só nos pareceres. **Nenhum código de produção mudou.** O que fica abaixo desta seção vale para o head 6ebf9726 e não foi relido.

- S1 e S2 (`sustentacao.test.tsx:217`, `:244-245`; `calibracao.test.tsx:166`): só os números esperados mudaram, para os do mock só de incidentes (P1 com 4 de 20; P2 com 85 de 98 e 77 de 98). As asserções continuam as mesmas, e "Abaixo de 90%" e "Acima de 90%" continuam conferidos.
- S4 (`sustentacao.test.tsx:288-296`): **as duas provas se mantêm.** A prova de que a célula com amostra mostra o tempo foi para o N1 da P3 (`:291`, `/h úteis/`). A prova de que a célula com menos de 20 não mostra tempo ficou no N1 da P2, agora com o texto exato "Amostra insuficiente (13 de 20 itens mínimos)" (`:293-295`), e no N3 (`:296`). A asserção nova é mais forte que a antiga, porque fixa a contagem. O comentário de `:288` explica a troca.
- Rodado na worktree, com a carga de 1 minuto em 3,65: `vitest run --maxWorkers=2` nos 2 arquivos deu 40 testes verdes. Não rodei mutante, porque o delta não tem guarda nem código de produção. Não rodei a suíte inteira, o `pronto` nem o e2e: ficam com o CI do PR.

## Revalidação E15.7: exceção do S7 (decisão 15b), head 6ebf9726

**Veredito: aprovado.** Pelo `forge-check parecer delta`, o intervalo vai de `b9174a69` a `6ebf9726`. O único commit de código é o 6ebf9726, e os 4 arquivos dele estão no domínio: `comum.ts`, `s7.ts`, `incidente.test.ts` e `criterios-acelerato.ts`. São 92 linhas a mais e 16 a menos, e o código fora dos testes tem cerca de 45 linhas. O que fica abaixo desta seção vale para o head b9174a69 e não foi relido.

| Ponto do brief                                                  | Situação                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `selecionarReclassificacaoS7` em `comum.ts`, com o filtro comum | **Conforme.** O filtro saiu para a função privada `filtrarAC` (`comum.ts:27`), que recebe o predicado de natureza. `selecionarAC` (`:46`) passa `NATUREZA_CONTADA`, e `selecionarReclassificacaoS7` (`:59`) passa `() => true`. Não há um segundo filtro de natureza: exclusão, equipe e prioridade são os mesmos. O comentário de `:54` registra a exceção à 7a.                                                                                                                                                                                                                                   |
| Só o `s7.ts` usa a exceção                                      | **Conforme.** Pelo grep, só `s7.ts:13` e `:39` a chamam. O novo teste do T2 (`incidente.test.ts:166`) exige `['s7.ts']`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                            |
| Ajuste de prioridade só com incidente                           | **Conforme.** `abertos` vem de `dentro`, que sai de `selecionarAC` (`s7.ts:41-42`). `fechados` vem de `dentroTodos` (`:43`), que olha todas as naturezas. Os testes `incidente.test.ts:126` e `:142` cobrem os dois lados.                                                                                                                                                                                                                                                                                                                                                                          |
| `foraDoFluxo` com todas as naturezas                            | **Cabe na 15b.** O contrato (`schemas.ts:764`) define o número como os chamados do período que não entram na métrica por estarem fora do fluxo do PROC. Com a 15b, a reclassificação passa a aceitar qualquer natureza. Então um chamado de requisição ou problema fora do fluxo deixa de entrar por causa do fluxo, e não da natureza. Se o número voltasse a contar só incidente, a nota do cartão contaria menos do que de fato ficou de fora da série de reclassificação. O cartão mostra um número só para as duas séries, e a união é o recorte coerente. Faltam o teste e o comentário (A3). |
| A marca 113 descreve a exceção e mantém o S7                    | **Conforme.** `criterios-acelerato.ts:98-100` traz a exceção na descrição e no motivo, e o S7 continua na lista de métricas. A descrição tem 186 caracteres (limite de 300) e o motivo, 366 (limite de 500), conforme `dominio-acelerato.ts:57-58`.                                                                                                                                                                                                                                                                                                                                                 |
| O teste T2 declara a exceção                                    | **Conforme.** O T1 tira o S7 da paridade, com comentário (`incidente.test.ts:94-95`). O T2 traz o comentário da exceção (`:160`) e o teste de uso exclusivo (`:166`).                                                                                                                                                                                                                                                                                                                                                                                                                               |

**Ferramentas e mutantes** (rodados no head 6ebf9726; a carga subiu durante as rodadas, de 3,78 para 7,07 no minuto):

- Na worktree, `vitest run --maxWorkers=2 src/acelerato/incidente.test.ts`: 23 testes verdes.
- Cópia por `git archive` em `mktemp -d` (`/tmp/claude-1000/tmp.hM8xX5F5Oy`), rodando `incidente`, `d2-motivos` e `acelerato.test.ts` (56 testes):
  - M3: `selecionarReclassificacaoS7` volta a filtrar incidente → **morto**, 2 testes falharam.
  - M4: `abertos` passa a vir de `dentroTodos`, e o ajuste olharia todas as naturezas → **morto**, 1 teste falhou.
  - M5: `foraDoFluxo` passa a vir só do recorte de incidente → **vivo**, 56 testes verdes (A3).
- Não rodei a suíte inteira, o `pronto`, o teste do `server/` nem o web, pela restrição de carga do brief. Isso fica com o CI do PR.

## Review original E15.4 (head b9174a69)

**Veredito: aprovado.** Revisei o diff `ce224f15..b9174a69`: o commit 5c420f82 (L1, a regra) e o b9174a69 (L2, a marca). São 7 arquivos, com 160 linhas a mais e 9 a menos. Sem os testes, o código tem cerca de 15 linhas, bem abaixo do teto H1. O desenho de referência é `docs/architecture/113-acelerato-so-incidente.md` (E15.1), na worktree `k597-incidente`. Classe N.

## Conferência com o brief e o desenho

| Ponto                                                   | Situação                                                                                                                                                                                                                                                                                                     |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Filtro único em `selecionarAC`                          | **Conforme.** `NATUREZA_CONTADA = 'incidente'` é o primeiro termo do filtro (`comum.ts:23` e `:34`). O `ctx.idx.chamados` só é lido em `comum.ts:32`. S5, S9 e S10 também partem de `selecionarAC`.                                                                                                          |
| Sem filtro de natureza em outro arquivo                 | **Conforme.** `o17.ts:27` e `s8.ts:23` perderam o filtro próprio. O teste T2 varre `acelerato/*.ts`, exige mais de 10 arquivos e não acha comparação de natureza.                                                                                                                                            |
| Natureza nula fica fora                                 | **Conforme.** O tipo passou a `'incidente' \| 'requisicao' \| null` (`modelo.ts:34`), que é o valor que `mapa.ts:215` já entrega. A comparação estrita deixa o nulo fora, e o T1 tem 6 chamados com natureza nula.                                                                                           |
| Paridade entre base mista e base só com incidentes      | **Conforme, com cobertura fraca em 3 métricas (A1).** O T1 cobre as 15 de `METRICAS_SUSTENTACAO` mais `VISAO_GERAL`, e S3 e S2 têm n = 24 escrito à mão.                                                                                                                                                     |
| Marca T2.6                                              | **Conforme.** `113:acelerato-so-incidente` está em `CRITERIOS_ACELERATO`, com as 15 métricas. O teste T4 compara a lista com `METRICAS_SUSTENTACAO` e confere a gravação (a versão 15 com as 15 métricas) e a idempotência. A descrição tem 131 caracteres (limite de 300) e o motivo cabe no limite de 500. |
| Cálculo só na biblioteca, sem mistura com o BusinessMap | **Conforme.** No teste, o contexto do BusinessMap fica vazio e só serve à assinatura de `calcularMetrica`. Nada do BusinessMap mudou.                                                                                                                                                                        |
| Dado de pessoa                                          | **Conforme.** Não muda coleta, allow-list, staging nem GRANT. Os dados do teste são sintéticos e não têm nome, e-mail nem título.                                                                                                                                                                            |
| Histórico                                               | **Conforme.** A base não muda. O recorte só deixa de contar o que não é incidente.                                                                                                                                                                                                                           |

## Ferramentas (citadas e rodadas no head b9174a69, com a carga de 1 minuto abaixo de 4)

- `packages/metricas`: `vitest run --maxWorkers=2` deu 69 arquivos e 1.708 testes verdes, entre eles `incidente.test.ts` (20), `o17-qa` e os do S8. `tsc --noEmit` não mostrou erro.
- `packages/mock`: 16 arquivos e 281 testes verdes.
- Prettier: os 5 arquivos de `packages/` estão no padrão. Os 2 do `server/` (`criterios-acelerato.ts` e o teste dele) estão fora do padrão, e a base ce224f15 já estava. **O `format:check` da CI não barra:** o script (`package.json:20`) só olha `web packages tools e2e eslint.config.js tsconfig.base.json package.json`, e o `server/` fica fora.
- Não rodei a suíte inteira, o `pronto` nem os testes do web (pela restrição de carga do brief). O CI do PR ainda não rodou, porque a branch não foi enviada. O desenho prevê no R1 que testes do web e do e2e com números fixos do mock podem quebrar, e isso fica com o CI e o QA (L4).

## Mutantes (cópia por `git archive` em pasta própria criada com `mktemp -d`, fora da worktree)

- M1: tirar `x.c.natureza === NATUREZA_CONTADA &&` de `selecionarAC` → **morto**. 15 testes falharam e 5 passaram.
- M2: trocar o termo por `x.c.natureza !== "requisicao"` (o nulo entraria) → **morto**. 15 testes falharam.
- Nos dois casos, S5, S9 e S10 continuaram verdes no T1 (A1).

## Achados

- A1 (recomendado) packages/metricas/src/acelerato/incidente.test.ts:93 · No T1, S5, S9 e S10 ficam verdes com o filtro removido (M1): a base não tem etapa nem escalação. O código está certo; o teste não pegaria regressão ali. Dê etapas e escalação aos intrusos.
- A2 (recomendado) server/tests/criterios-acelerato.test.ts:11 · O título do teste passou a dizer "quinze entradas", mas o parêntese ainda lista só as marcas antigas e não cita a 113. Sugestão: acrescentar "e o Acelerato só com incidente".
- A3 (recomendado) packages/metricas/src/acelerato/incidente.test.ts:122 · `foraDoFluxo` com toda natureza não tem teste (M5 vivo), e o comentário de `s7.ts:26-28` não diz isso. Sugestão: caso com `fluxos_proc` em que uma requisição fora do fluxo soma 1, e uma frase no comentário.
- A4 (recomendado) packages/metricas/src/acelerato/s7.ts:33 · `ReturnType<typeof selecionarAC>` deixa o tipo indireto; o tipo é `ChamadoCalc[]` e pode ser escrito direto.
