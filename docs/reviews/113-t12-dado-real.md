---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-t12-area-nao-informada
commit: fef66e7c1f038303527af3fe96e423115a8ffbe1
parecer: aprovado
revisor: tech-lead
data: 2026-11-26
---

# Code review: T12 com dado real e a linha "Área não informada" (113, E18.164; revalidações E18.203, E18.217 e E18.379)

## Revalidação do merge da develop (E18.379, head `fef66e7c`)

Delta lido (`forge-check parecer delta`, `fd3b586d..fef66e7c`, sem o que veio da `develop`): `c2a4393b` (teste do QA), `368354e4` (pareceres) e o merge `fef66e7c` da `develop` em `e2216dd4`.

- **Produção igual.** O patch da branch contra a base nova (`e2216dd4..fef66e7c`) tem, arquivo a arquivo, as mesmas linhas do patch aprovado (`a72295a1..fd3b586d`); mudam só testes e pareceres. Em `server/src/modulos/metricas/servico.ts` a resolução junta os dois imports (`guarda-t12.js` da branch e `link-card.js` do K-620 da `develop`), sem tocar a chamada da guarda; `tsc --noEmit` do `server` no head: sem erro.
- **Fixtures.** `guarda-t12.test.ts` e `qa.t12.rota.test.ts` ganham `saiu_backlog_em` na linha de `dim_card` do dublê, a coluna nova da migração 0049 que veio da `develop` (relógios L1 a L4); `qa.t12.criterio.test.ts` só passou pelo prettier (`prettier --check`: ok). Nenhuma asserção mudou.
- **Versão e ordem.** Os três pacotes seguem em 0.7.0; `bash scripts/trava-versao-contratos.sh` no head: `trava-versao: ok, 0.7.0 sobe sobre a publicada 0.6.0`, rc 0. Na `develop` (`e2216dd4`, igual à remota) a trava falha: `packages/contratos/src mudou desde a 0.6.0 publicada (2ce93c1ea) e a version segue 0.6.0` (comum, index, lista-cards, schemas, tambem, validacao, vindos do K-592 L4a, L6 e K-620), rc 1. O T12 é o item pronto que conserta a base; por isso entra **primeiro** no lote do back, e não por último. Depois dele, B3 (pedido 115) mescla a `develop` e fica em 0.7.0 sem subir de novo (o fragmento dele deixa de dizer que leva os pacotes à 0.7.0), e O27, L10 e B1, que mudam `contratos` ou `metricas` em 0.6.0, entram na mesma 0.7.0 trazendo a `develop`. Todos antes da próxima promoção à `homolog`: o que mudar `contratos` depois da 0.7.0 publicada pede 0.8.0. A guarda `NOTA_T12_NA_RESPOSTA` só vira `true` depois do F0 do 115 (front na 0.7.0).
- **Testes rodados aqui (1 worker, na worktree):** `server` `guarda-t12.test.ts` e `qa.t12.rota.test.ts` 14 de 14; `packages/metricas` `qa.t12.criterio.test.ts` 2 de 2.
- Sem PR para a branch: a suíte inteira fica para o CI do PR; nenhum CI verde é afirmado.

Parecer: aprovado no head `fef66e7c`.

## Revalidação final (E18.217, delta `3da4daa9..fd3b586d`)

Delta lido (`forge-check parecer delta`): dois commits, `1d0f1dc9` (contratos, metricas e mock em 0.7.0; changelog; teste da defesa da guarda) e `fd3b586d` (§5 da decisão com a minha aprovação); 6 arquivos, +10 −6.

- **A3 (resolvido).** `packages/contratos`, `packages/metricas` e `packages/mock` em 0.7.0 (dependências internas por `workspace:*`, nada mais a acertar). `bash scripts/trava-versao-contratos.sh` no head: `trava-versao: ok, 0.7.0 sobe sobre a publicada 0.6.0`, rc 0. O fragmento `changelog.d/feature-113-t12-area-nao-informada.md:7,11` agora diz que o T12 leva os três pacotes à 0.7.0 e que a nota fica escondida pela guarda até o front fixar a 0.7.0; coerente com a decisão (A4 e critério `versao`).
- **A4 (resolvido).** Teste novo `server/tests/guarda-t12.test.ts:85-87` ("defesa"): `null`, `undefined`, número, string e booleano voltam intactos (`toBe`). Rodado na worktree, `--maxWorkers=1`: 6 de 6 verdes. Mutante M6 numa cópia por `git archive fd3b586d` em pasta de `mktemp -d` (removida depois): base 6 verdes; com `resultado === null || typeof resultado !== 'object'` retirado, **morto** (1 falha, o teste "defesa").
- **§5 da decisão.** `docs/architecture/113-t12-contrato.md:97` commitado com a aprovação do `tech-lead` (o texto que escrevi na rodada anterior), sem mudança de conteúdo.
- CI: o projeto não tem pipeline neste momento; nenhum CI verde é afirmado. O pronto inteiro não foi rodado (restrição do brief).

## Revalidação (E18.203, delta `59d5d4d7..3da4daa9`)

Delta lido (`forge-check parecer delta`: revalida, o último parecer barrou): três commits, `1068c72d` (nota em dois valores e contrato fotografado), `10111863` (guarda `NOTA_T12_NA_RESPOSTA`) e `3da4daa9` (decisão `docs/architecture/113-t12-contrato.md`); 13 arquivos, +324 −12.

- **A1 (resolvido).** A fotografia `docs/contratos/snapshots/resultados/T12.json` traz `notas` com os dois valores; `aceitas.json` está vazio no head (aceite de uso único registrado e removido antes do commit, política §2); `pnpm run docs:check` aqui: `docs:check: ok (2196 páginas Markdown, 71 métricas, 2 eventos)`, rc 0. A decisão escrita (§5) existe e recebe a minha aprovação abaixo.
- **A2 (resolvido).** `notaDeArea` (`t12.ts:73-82`) emite `-todas` só quando "Área não informada" é a única linha e `-parte` quando há outras áreas; textos em `origem.ts` conferem com a condição. A sonda S1 virou teste (`t12.test.ts`, "A2 (review)"): 2 de Financeiro e 1 sem área dão `t12-area-nao-informada-parte`.
- **Guarda.** `comGuardaDaNotaT12` (`guarda-t12.ts`) é chamada num ponto só, em `servico.ts:393`, depois das notas de publicação e antes de `mapa.set` (cache), sem condição de modo: vale no real e no mock. Tira a chave (não `undefined`), só no T12, sem mutar o objeto de entrada; `calcularT12` e a biblioteca seguem emitindo `notas`. Constante no servidor, sem variável de ambiente. `docs/api/metricas.md` atualizado (linhas 58 e 446 e seção nova do pedido 113).
- **Versão dos contratos.** `packages/contratos/src` muda nesta branch (`origem.ts`, `tambem.ts`) e a `version` segue 0.6.0; `bash scripts/trava-versao-contratos.sh` no head: `trava-versao: packages/contratos/src mudou desde a 0.6.0 publicada (2ce93c1ea) e a version segue 0.6.0; suba a version`, rc 1. A decisão (§3, A4 passo 1, e critério de parada `versao`) exige 0.7.0 na branch do PR; o fragmento `changelog.d/…:11` diz o contrário ("pode entrar na `develop` sem esperar a 0.7.0"). Achado A3.

### Aprovação do aceite na v1 (§5 da decisão)

Aprovo a decisão `docs/architecture/113-t12-contrato.md` (linha do §5 atualizada na worktree, sem commit): A1 provada no caso pela guarda (testes `chave-real`, `chave-mock` e `reversão` em `server/tests/guarda-t12.test.ts`, com `resultadoT12.omit({ notas: true }).strict()` como schema da 0.6.0, e mutantes abaixo); A2 e A3 pela leitura da decisão, que conferi nos pontos citados (`HttpFonteMetricas` valida estrito; `CartaoT12` não lê `notas`); A4 só com a 0.7.0 na branch (A3). Critério de reversão do §4 aceito: a guarda vira `true` num PR sem diff de contrato quando o front da `homolog` fixar 0.7.0 ou maior; vai ao `/api/v2` nos casos (a) a (c). Sem divergência com o arquiteto.

### Testes e mutantes (revalidação)

- Rodados na worktree, `--maxWorkers=1`: `server/tests/guarda-t12.test.ts` e `painel-real-f6.test.ts` (74 verdes); `packages/metricas/src/businessmap/t12.test.ts` (27 verdes).
- Mutantes numa cópia por `git archive 3da4daa9` em pasta de `mktemp -d` (nunca na worktree), contra os dois testes do servidor; base sem mutação: 74 verdes.
  - M1 `NOTA_T12_NA_RESPOSTA = true`: morto (3 falhas).
  - M2 `id !== 'T12'` trocado por `false`: morto (8 falhas).
  - M3 `notaNaResposta` retirado da condição: morto (2 falhas).
  - M4 `delete semNotas.notas` retirado: morto (3 falhas).
  - M5 chamada da guarda retirada de `servico.ts`: morto (2 falhas).
  - M6 `resultado === null || typeof resultado !== 'object'` retirado: **vivo** (74 verdes). O ramo defensivo não tem teste; achado A4 (recomendado).
- CI: o projeto não tem pipeline neste momento; nenhum CI verde é afirmado. O pronto inteiro não foi rodado (restrição do brief).

## Primeira rodada (E18.164, sobre `59d5d4d7`)

Diff `a72295a1..59d5d4d7`: T12 no mapa de origem real, versão de critério `criterio-2026-11-25-t12-dado-real`, nota em enum próprio, `notas` opcional no `resultadoT12`, OpenAPI e `T12.md` regenerados. Conferidos: decisão 44b, abaixo de 20 não publica (pela `taxa` da biblioteca), só `ContextoBM` (sem Acelerato), área solicitante como área organizacional (sem pessoa nem equipe), versão de critério só do T12. Achados de então: A1 (`docs:check` com mudança incompatível) e A2 (texto "todas" com área em parte), os dois resolvidos acima.

Achados da rodada E18.203, resolvidos na revalidação final acima: A3 (bloqueante, contratos em 0.6.0 com a trava K-551 em rc 1) e A4 (recomendado, ramo defensivo da guarda sem teste, mutante M6 vivo).

## Sondas

- S2 · `bash scripts/trava-versao-contratos.sh` no `3da4daa9` · espera: rc 0 e version 0.7.0 · obtido: rc 1, "packages/contratos/src mudou desde a 0.6.0 publicada (2ce93c1ea) e a version segue 0.6.0"
- S3 · `bash scripts/trava-versao-contratos.sh` no `fd3b586d` · espera: rc 0 e version 0.7.0 · obtido: rc 0, "trava-versao: ok, 0.7.0 sobe sobre a publicada 0.6.0"
