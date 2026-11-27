---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-regularidade-b2
commit: d6ece0105a067344d008fe7ffed912f7696dd66a
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Review: regularidade B2, cálculo na biblioteca e capacidade de 8 h 48 min (E18.179)

- Branch `feature/113-regularidade-b2`, base `develop` em `6e85bc67`, head `cf05cad7` (1 commit). O diff tem 6 arquivos, +721 −12. Código de produção: `regularidade.ts` (+192), `capacidade.ts` (+43 −12), `criterios.ts` (+54) e `index.ts` (+18). Sem comentários nem linhas em branco, são 239 linhas (A6). Testes em `regularidade.test.ts` (+407). Fragmento em `changelog.d/feature-113-regularidade-b2.md`.
- Conferido contra o plano `docs/architecture/113-regularidade-apontamento.md` (branch `docs/113-regularidade-apontamento`), seções 4.3, 4.4, 4.5, 7.2 (lote B2) e "Critério de parada" (classes `calculo` e `capacidade`), e contra as decisões 41a, 42a, 46c, 49a e 11a do pedido.
- Suíte: a branch não tem PR, então não há CI para ler. Este parecer não afirma CI verde. Antes de aprovar, o autor abre o PR em rascunho (G3).
- Rodado aqui com vitest e 1 worker: `src/businessmap/apontamento` passou 119 de 119 testes em 3 arquivos. `tsc --noEmit` do pacote `metricas` saiu com rc=0. `eslint` nos 4 arquivos tocados saiu com rc=0.

## Conferência contra o brief

- **Classes (46c).** `classeDoDia` (`regularidade.ts:85-90`) classifica assim: `sem` para 0 s ou menos; `abaixo` para menos de 31.620 s; `completo` de 31.620 s a 31.740 s, inclusive; `acima` para o que passa disso. A jornada e a tolerância vêm de `PARAMETROS_REGULARIDADE_APONTAMENTO` ou do parâmetro, sem constante no cálculo. As bordas 31.619, 31.620, 31.740 e 31.741 têm teste.
- **Ausência (49a).** O dia útil com qualquer hora de ausência sai inteiro da conta (`:164-167`). Entradas na mesma data somam os segundos, e a ausência vale se qualquer uma delas tiver (`:112-121`).
- **Campo único de fora da conta (A2).** `diasForaDaConta` junta a ausência, os dias fora do período ativo e os dias antes da carga. Nenhuma chave da saída tem `ausencia`, hora, segundo ou pessoa no nome, e há teste disso (`regularidade.test.ts:148-165`).
- **Amostra pequena (11a).** Usa `amostraPequena` de `core/estatistica`: de 1 a 19 dias marca o aviso e mantém a porcentagem; com 0 dia não marca, e `pct` sai `null`.
- **Estados do mês.** Sai `sem-dado` quando não há carga ou coleta, ou quando o mês fica fora da cobertura. Sai `em-andamento` quando a última coleta cai antes do fim do mês, e aí a conta vai só até a coleta. Nos outros casos sai `fechado`. Fim de semana e feriado ficam fora das porcentagens e entram numa contagem à parte.
- **Capacidade (46c, decisão do time de 14:10).** `capacidadeDosDiasUteis` conta dia a dia. Antes de `vigenteDesde`, usa a jornada do calendário; dali em diante, 31.680 s. Mensal e por pessoa passam pela mesma função. O calendário das métricas de fluxo não muda.
- **Versões (42a).** As duas versões ficam em `VERSOES_DO_APONTAMENTO`, com `afeta: []`, fora de `VERSOES_DA_BIBLIOTECA`. A da capacidade tem `ocultaNaHomologacao: true`. Nenhum código lê essa lista ainda (A1).
- **ADR 0020 R10-9 e regras invioláveis.** A função recebe os dias de uma pessoa sem identidade. Não há ordem, média, faixa, meta nem comparação, e só entra BusinessMap. O tempo passa pelo calendário da biblioteca, e percentil não se aplica. Os testes usam só dado sintético (`p1`, `p2`, "Time A"), sem nome nem pessoa real. O histórico fica intacto: não há banco nem migração.

## Mutantes (cópia por `git archive` em pasta de `mktemp -d`, testes de `src/businessmap/apontamento`)

Foram 22 mutantes: 20 morreram e 2 sobreviveram.

- Morreram: as três bordas de `classeDoDia`; `inicioCarga` nulo e `ultimaColetaOk` nulo; `em-andamento` com `<=`; fim de semana contado sem segundos; carga, início e fim do período ativo; ausência removida do `if`; ausência sem o "qualquer"; `pct` com 0 dia; `periodoAtivoDe` com `>=` e sem o `null`; o corte da capacidade antes e depois (`corte - 1` e `corte`); `>=` de `jornadaDaCapacidadeNoDia`; e os dois `continue` com 0 dia útil.
- **Sobreviveram:** `isoDeDia(fim) < e.inicioCarga` trocado por `<=` (`regularidade.ts:127`) e `isoDeDia(ini) > e.ultimaColetaOk` trocado por `>=` (`:128`). Ver A2.

## Revalidação (E18.205, head `e5c1d8bc`)

- Delta lido: `cf05cad7..e5c1d8bc` (1 commit, 12 arquivos, +80 −19), o mesmo que `forge-check parecer delta` aponta. Fora dele, nada relido: o código de `cf05cad7`, já revisado acima, não mudou.
- Suíte: a branch segue sem PR e sem CI. Este parecer não afirma CI verde.
- Rodado aqui com vitest e 1 worker. Em `packages/metricas`, `src/businessmap/apontamento` passou 123 de 123. Em `server`, rodei `apontamento-rota`, `acelerato-ambiente` e `acelerato-ambiente-coleta`: 155 de 156, com **1 falha** (A7). `tsc --noEmit` saiu com rc=0 em `metricas` e em `server`. O `eslint` nos arquivos tocados saiu com rc=0, mas os do `server` caem no padrão de ignorar do lint.
- **A1, resolvido no efeito.** `juntarCriteriosDoCodigo` (`criterios-codigo.ts`) junta `VERSOES_DO_APONTAMENTO` aos `criterios` do banco. O id da capacidade sai com o prefixo `calendario-`, que o front já filtra nos dois cartões de capacidade (`CartoesCapacidade.tsx:92,153`): a marca T2.6 chega ao gráfico. Na homologação a versão some pela `DSPD_AMBIENTE`. O jeito de ler o ambiente quebra um teste da K-593 (A7).
- **Valor inválido de `DSPD_AMBIENTE` na partida da API.** `api.ts:19` chama `carregarAmbienteColeta()` no topo do módulo, e só quando `PG_APONTAMENTO_URL` existe. Com valor fora de `producao` e `homologacao`, ela lança `ErroConfiguracao`, que cita só o nome da variável, e a API não sobe. A exceção acontece fora do `try` da linha 24, com os pools já abertos. Sem a aba configurada, o valor inválido passa sem aviso. Nada disso está documentado: `docs/api/apontamento.md:44` cita só `DSPD_AMBIENTE=homologacao`, e nenhum guia de implantação lista a variável para a API (A8).
- **Decisão do time registrada:** o B2 só entra na `develop` depois que o DevOps puser `DSPD_AMBIENTE=homologacao` nos pods. Sem isso, a variável ausente vale `producao`, e a marca apareceria na homologação, contra a 42a. A mesma variável também liga o reconhecimento automático da coleta do Acelerato na homologação (K-593). O DevOps precisa saber desse segundo efeito ao configurar.
- **A2, resolvido.** Há dois testes novos de borda (`regularidade.test.ts:206,213`), e os mutantes M1 e M2 morreram.
- **A3, resolvido em parte.** O comentário do contrato foi atualizado. O "Como ler" (`web/src/features/apontamento/textos.ts:196,201`) continua com "horas por dia do calendário".
- **A4, resolvido.** `JORNADA_APONTAMENTO_SEGUNDOS` é a fonte única da jornada, e o `versaoId` sem leitor saiu.
- **A5, resolvido.** O comentário agora diz 8 dias úteis.
- **A6, sem mudança.** O delta soma umas 40 linhas de código.

### Mutantes do delta (cópia por `git archive` de `e5c1d8bc` em pasta de `mktemp -d`; base da cópia verde: `apontamento-rota` 122 de 122)

- M1 (`regularidade.ts:127`, `<` vira `<=`): morreu.
- M2 (`:128`, `>` vira `>=`): morreu.
- M3 (`criterios-codigo.ts:13`, `&&` vira `||`): morreu.
- M4 (sem a condição do ambiente): morreu.
- M5 (filtro trocado por `false`): morreu.
- M7 (padrão `'homologacao'`): morreu.
- M8 (sem o `ambiente` em `app.ts`): morreu.
- M9 (sem o `ambiente` em `rotas.ts`): morreu.
- M10 (sem o `d.ambiente` em `servico.ts`): morreu.
- **Sobreviveu** M6 (`criterios-codigo.ts:16`, a deduplicação `doCodigo.filter((c) => !vistos.has(c.id))` trocada por `doCodigo`). Ver A9.

## Revalidação 2 (E18.215, head `e817e60d`)

- Delta lido: `e5c1d8bc..e817e60d` (1 commit, 10 arquivos, +37 −26), o que `forge-check parecer delta` aponta. Fora dele não reli nada.
- Suíte: a branch segue sem PR e sem CI, então este parecer não afirma CI verde. Rodei aqui com vitest e 1 worker, em `server`: `criterios-codigo`, `apontamento-rota`, `acelerato-ambiente` e `acelerato-ambiente-coleta` passaram 158 de 158. O `tsc --noEmit` do `server` saiu com rc=0.
- **A7, resolvido.** O T9 da K-593 (`acelerato-ambiente-coleta.test.ts:198`) passa. A API não lê mais `DSPD_AMBIENTE`: `api.ts` não importa `carregarAmbienteColeta`, e `acelerato/index.ts` deixou de exportá-la (só o `type AmbienteColeta` ficou). Em `server/src`, ninguém fora do módulo do Acelerato cita a variável.
- **42a, agora no front.** A API devolve sempre as versões do apontamento em `criterios`. Na branch `fix/113-marcas-so-producao` (`be67d362`), os dois cartões de capacidade (`CartoesCapacidade.tsx:92,153`, prefixo `calendario`) passam por `CartaoApontamento`. Ali, a linha "Versão vigente" depende de `marcasCriterioLigadas()` (`CartaoApontamento.tsx:64`), e o aviso de critério também (`CartaoMetrica.tsx:451`). Os gráficos de capacidade não recebem `criterios`. Há teste com a chave desligada (`revisao-ux.test.tsx:182`) e com ela ligada (`:196`, `AP-CAPACIDADE-PESSOA`). Não é bloqueante.
- **Condição de integração (substitui a decisão do time da revalidação 1):** o B2 não depende mais do `DSPD_AMBIENTE` nos pods. Agora depende do front: `fix/113-marcas-so-producao` ainda não está na `develop`, e o B2 só entra na `develop` junto com ela ou depois dela. Sem isso, a marca aparece na homologação, contra a 42a.
- **A8, sai.** A API não chama mais `carregarAmbienteColeta` na partida.
- **A9, resolvido.** O teste novo (`criterios-codigo.test.ts:15`) mata o M6. Rodei o mutante numa cópia por `git archive` de `e817e60d`, em pasta de `mktemp -d`. Com o código original, a cópia passou 124 de 124 (`criterios-codigo` e `apontamento-rota`). Com `doCodigo.filter((c) => !vistos.has(c.id))` trocado por `doCodigo`, o teste "não repete o id que já veio do banco" falhou: o M6 morreu.
- A3 e A6 ficam como estavam, porque o delta não toca nos dois. O A10 é novo e saiu do delta.

## Revalidação 3 (E18.443, junção E18.442 da develop `5a8ff6b2f`, head `d4cda2c8`)

- Delta lido: só a resolução da junção, por `git show --remerge-diff d4cda2c8` (2 arquivos, +2 −6). O `forge-check parecer delta` aponta `e817e60d..d4cda2c8`. Do que ele lista, o `70049dda` traz pareceres e o teste do QA (que ficam com o QA), e o resto veio da `develop` sem conflito. Fora disso, não reli nada.
- ci: a branch segue sem PR e sem CI, então este parecer não afirma CI verde.
- **`docs/api/apontamento.md:44`: as duas pontas foram preservadas.** A linha de `criterios` resolvida junta duas coisas. Da `develop`, vêm o prefixo `amostra-pequena-<n>` e a frase da versão `amostra-pequena-` (T2.6, `113:amostra-pequena`, linha `businessmap`). Da B2, vem o trecho do pedido 113: `VERSOES_DO_APONTAMENTO`, a capacidade de 8 h 48 min, a versão `regularidade-` e a ocultação no front pela 42a. Nada de nenhum dos lados sumiu.
- **`server/tests/apontamento-amostra-pequena.test.ts:110`: `toEqual` virou `toContainEqual`.** A troca é necessária, porque na B2 a rota passa por `juntarCriteriosDoCodigo`, que soma as duas versões do código à lista do banco. O relaxamento não esconde regressão. O teste segue exigindo a marca `amostra-pequena-8` com prefixo, data e descrição. A junção das versões do código, a ordem por data e a deduplicação têm teste próprio (`criterios-codigo.test.ts`, que mata o M6 da revalidação 1). O teste seguinte, sobre a forma do SQL (família entre calendário e achados, e presença no `IN`), não mudou.
- Rodei aqui com vitest e `--maxWorkers=1`, com load1 abaixo de 9, em `server`: `apontamento-amostra-pequena`, `criterios-codigo` e `apontamento-rota` passaram 151 de 151. O `tsc --noEmit` do `server` saiu com rc=0. O `.pg` fica no lote integrado.
- Quando o K-600 back entrar na `develop` depois desta branch, o `toEqual` do mesmo teste naquela branch não muda de linha, e a versão `toContainEqual` daqui entra sem conflito.
- A3, A6 e A10 ficam como estavam, porque o delta não toca neles.

## Revalidação 4 (pedido 118, E6.292, K-789; junção E18.475 da develop `55044044a`, head `563b75c5`)

- Delta lido: o que `forge-check parecer delta docs/reviews/113-regularidade-b2.md` aponta (`d4cda2c8..563b75c5`, sem o que veio da base): `qa.regularidade-b2.test.ts` e `core/criterios.ts`. Conferi a resolução por `git show --remerge-diff 563b75c5` (2 arquivos, +24 −8). Fora disso, não reli nada.
- **A junção é da `develop` `55044044a`, não da `d18d906c7`.** O segundo pai do merge é `55044044a`; a `d18d906c7` e o `chore/118-pacotes-0.9.0` (`c07636f0`) não estão na branch, que segue com os pacotes em 0.8.0. A `develop` está agora em `6cc9d587`.
- **`core/criterios.ts`: as duas pontas ficaram.** O conflito era entre o bloco das versões do apontamento (B2) e a `VERSAO_CRITERIO_E6_PRAZO_QUE_SOME_E_VOLTA` (K-758, da `develop`). A resolução mantém `VERSAO_CRITERIO_APONTAMENTO_CAPACIDADE` e `VERSAO_CRITERIO_APONTAMENTO_REGULARIDADE` em `VERSOES_DO_APONTAMENTO`, fora da biblioteca, e a versão do E6 em `VERSOES_DA_BIBLIOTECA`, como na `develop`. Nada sumiu de nenhum lado.
- **O patch da B2 não mudou.** Comparei as linhas `+`/`−` de `packages` e `server` em `5a8ff6b2f..d4cda2c8` e em `55044044a..563b75c5`. A única diferença é a quebra de linha do prettier em 5 trechos de `qa.regularidade-b2.test.ts`, sem mudança de asserção.
- **Dependência do front cumprida.** A condição da revalidação 2 (`fix/113-marcas-so-producao` antes da B2) está atendida: `marcasCriterioLigadas` e `VITE_MARCAS_CRITERIO` estão na `develop` do repositório do front (`gitlab-front/develop`, `CartaoApontamento.tsx`, `CartaoMetrica.tsx`, `docker/web/Dockerfile:15`).
- **Pacotes.** A branch mexe em `packages/contratos/src` (só um comentário) e em `packages/metricas/src`. Com a `homolog` publicada em 0.8.0, a trava pede versão acima. Numa junção de teste com a `develop` atual (`git merge-tree`, sem conflito; commit-sonda `e1072577`, fora de qualquer branch), `trava-versao-contratos.sh` diz `ok, 0.9.0 sobe sobre a publicada 0.8.0`. A 0.9.0 serve se a B2 entrar na `develop` antes da próxima promoção à `homolog`; se a 0.9.0 for publicada sem ela, a B2 vai na 0.9.1 (`chore/118-pacotes-0.9.1`). O avanço da `develop` desde `55044044a` não toca nenhum arquivo da B2: são só os `package.json` dos pacotes e `hashesFixados.test.ts`.
- `openapi:verificar` no head: `openapi.json em dia`. O contrato muda só um comentário, então a junção não muda o openapi.
- ci: a branch segue sem PR e sem CI. Este parecer não afirma CI verde; o merge espera o CI do PR.
- Rodei aqui, com load1 em torno de 13: `tsc --noEmit` de `packages/metricas` rc=0; `eslint` nos 6 arquivos de produção e de teste da B2 em `packages` rc=0; `prettier --check` nos 2 arquivos do delta, ok; vitest `--maxWorkers=1` em `qa.regularidade-b2.test.ts` e `regularidade.test.ts`: 47 de 47. O `server` fica de fora porque o delta não o toca.
- `forge-check pr`: 348 linhas de código, acima do teto H1. Isso reforça o A6: o PR precisa trazer `teto: excedido, 348 linhas, <motivo>` ou cortar a capacidade.
- A3 e A10 seguem; atualizei as linhas.

## Revalidação 5 (pedido 118, E6.345, K-789; junções `66ffe372` e `d6ece010` da develop `b1ce795ec`, head `d6ece010`)

- Delta lido: o que `forge-check parecer delta docs/reviews/113-regularidade-b2.md` aponta (`563b75c5..d6ece010`, sem o que veio da base): `capacidade.ts`, `core/criterios.ts` e `server/src/modulos/apontamento/servico.ts`. Conferi as resoluções por `git show --remerge-diff` dos dois merges. Fora disso, não reli nada.
- A branch contém a `origin/develop` atual (`b1ce795ec`, conferido depois do `git fetch`).
- **`capacidade.ts`: as duas regras valem juntas.** Da B2 ficam `capacidadeDosDiasUteis` (8 h 48 min a partir de `vigenteDesde`, jornada do calendário antes) em `capacidadePessoa` e em `capacidadeMensal`, e `jornadaDaCapacidadeNoDia` em `calcularCapacidade`. Do K-666 ficam `cortado` com `ultimaColetaOk <= periodo.ate`, o `limite`/`dLimite` como fim do laço e do mês, e `parcialAte` com `b === dLimite`. Contra a `develop`, o diff do arquivo é só o da B2.
- **Sonda da junção** (teste fora da worktree, em pasta própria, contra os fontes do head): novembro de 2026, pessoa de 20/11 a 27/11, coleta ok em 26/11, período até 30/11. Espera `capacidadeSegundos = 3 × 28.800 + 2 × 31.680` (20, 23 e 24 a 8 h; 25 e 26 a 8 h 48 min) e `parcialAte: '2026-11-26'`; obtido igual (1 de 1).
- **`core/criterios.ts`: nada se perdeu.** O conflito do `66ffe372` era entre o bloco das versões do apontamento (B2) e a `VERSAO_CRITERIO_S12_REINCIDENCIA` (K-711); o `d6ece010` encaixou a versão do S11 do K-713 sem conflito. Contra a `develop`, o diff do arquivo só acrescenta o bloco da B2 (+62), sem linha removida: S12, S11 e as demais constantes ficam como na `develop`, e as versões do apontamento seguem fora de `VERSOES_DA_BIBLIOTECA`.
- **`servico.ts`:** o patch da B2 segue sendo o `juntarCriteriosDoCodigo` (+2 −1); o resto do delta (o `cortar` do E6.296) veio da `develop`.
- Rodei aqui: vitest em `packages/metricas` com `apontamento.test.ts` (capacidade, com o teste do K-666), `regularidade.test.ts` e `qa.regularidade-b2.test.ts`: 125 de 125; `tsc --noEmit -p .` do `metricas`, sem erro.
- ci: a branch segue sem PR e sem CI. Este parecer não afirma CI verde; o merge espera o CI do PR.
- A3, A6 e A10 seguem como estavam.

## Achados

- A3 (recomendado) web/src/features/apontamento/textos.ts:197 · No repositório do front (`gitlab-front/develop`), o "Como ler" da capacidade ainda diz "horas por dia do calendário". Depois de 2026-11-25, são 8 h 48 min. O comentário do contrato já foi corrigido.
- A6 (recomendado) packages/metricas/src/businessmap/apontamento/regularidade.ts:1 · O item passa do teto H1: são 348 linhas de código pelo `forge-check pr`, com dois comportamentos. Registre no PR `teto: excedido, 348 linhas, <motivo>` ou separe a capacidade.
- A10 (recomendado) packages/metricas/src/core/criterios.ts:596 · Ninguém lê `ocultaNaHomologacao`: nem a API (`criterios-codigo.ts:8`) nem o front. Tire o campo ou deixe escrito no tipo quem o lê, para que ele não pareça uma trava ativa.
