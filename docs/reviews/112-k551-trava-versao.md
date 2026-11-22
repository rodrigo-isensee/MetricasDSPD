---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k551-trava-versao
commit: e06c1e55124dd0fef7cc8eae363afccc253c97fc
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: trava de versão dos contratos (K-551; E1.261, revalidação E1.267)

- Branch `fix/112-k551-trava-versao`, base `develop` em `9084c835`, head `e06c1e55`. Primeira rodada em `bfbc7188` (1 commit de código). Diff: `scripts/trava-versao-contratos.sh` (+50), `scripts/trava-versao-contratos.test.sh` (+68 com a volta), `package.json` (+2 −1: teste no `test:trava`, comando `trava:versao` fora do `pronto` até o K-485). Os dois `.sh` com bit de execução. Classe C, revisada como terceiro (autor: tech-lead-101).
- Tamanho: 50 linhas de código, um comportamento. Dentro do teto H1.
- Sem `pronto` nem suíte (brief: integração rodando; carga de 1 min conferida abaixo de 4 antes de rodar). Rodados só os arquivos da entrega.

## O que foi conferido

- **Regra.** Versão publicada = `version` de `packages/contratos/package.json` na ponta de `origin/homolog` (`:27`). Commit publicado = o mais antigo da sequência, na primeira linha da homolog (`rev-list --first-parent -- package.json`), cuja `version` é a publicada (`:37-41`): a laçada sai na primeira versão diferente, o que dá o commit que trouxe a versão à homolog. Com `--first-parent`, o merge `--no-ff` é comparado só ao primeiro pai, então é listado (o caso 1 do teste cairia em rc 2 se não fosse). Depois, `git diff` de `src` entre esse commit e o alvo, fora `*.test.ts` (`:43`). Bate com o card e com o relatório do autor.
- **rc 2.** Ref ausente (`:25`), alvo ausente (`:26`), versão ilegível (`:29`) e commit publicado não achado (`:39`) saem com 2 e mensagem, sem passar em silêncio.
- **Não afrouxa.** O comando novo não entra no `pronto` nem no `pre-push` (só `trava:versao` avulso, e o teste no `test:trava`); `test:trava` ganha um teste e não perde nenhum. Nenhuma trava existente mudou.
- **Contra o repositório real:** `bash scripts/trava-versao-contratos.sh` → rc 1, `packages/contratos/src mudou desde a 0.5.0 publicada (347dd5b14)`, `cartoes.ts` e `origem.ts`. O commit é o da publicação citada no card (347dd5b1).
- `bash scripts/trava-versao-contratos.test.sh`: 8 `ok`, rc 0. `shellcheck` nos dois arquivos: rc 0.

## Mutantes (cópia por `git archive bfbc7188`, fora da worktree, `SCRIPT_SOB_TESTE`)

| #   | Mutação                                                     | Resultado                                                           |
| --- | ----------------------------------------------------------- | ------------------------------------------------------------------- |
| M1  | laçada para no commit mais novo (`PUB_C="$c"; break`)       | morto (2)                                                           |
| M2  | laçada não para na versão diferente (o `break` vira `true`) | sobrevive (fica mais estrita)                                       |
| M3  | `maior` devolve 0 para qualquer versão diferente            | sobrevivia em `bfbc7188` (afrouxa); **morto em `e06c1e55`** (1)     |
| M4  | ref ausente sem `exit 2`                                    | sobrevive (equivalente: a guarda de `:29` dá rc 2 e a mensagem sai) |
| M5  | `if [ -n "$MUDOU" ]` → `if false`                           | morto (2)                                                           |
| M6  | sem a exclusão de `*.test.ts`                               | morto (1)                                                           |
| M7  | versão ilegível sem `exit 2`                                | sobrevive                                                           |
| M8  | alvo ausente sem `exit 2`                                   | sobrevive                                                           |
| M9  | commit publicado não achado sem `exit 2`                    | sobrevive (ramo praticamente inalcançável)                          |

## Sondas

- S1 · mutante M3 (`maior` sempre 0, `scripts/trava-versao-contratos.sh:22`) contra o teste de `bfbc7188` · espera: alguma falha · obtido: 8 `ok`, rc 0 (versão abaixo da publicada com `src` mudado passaria)
- S2 · mutante M3 (mesma troca, `process.exit(a[i]>b[i]?0:1)` → `process.exit(0)`) contra o teste de `e06c1e55`, cópia por `git archive` em pasta própria de `mktemp -d` · espera: alguma falha · obtido: `FALHOU - version menor que a publicada com src mudado falha (rc 1)`, 1 falha, rc 1

## Achados

- A1 (bloqueante) scripts/trava-versao-contratos.test.sh:52 · Fechado em `e06c1e55`. A guarda `:31` do script (versão subiu) não tinha teste do ramo "versão diferente mas menor": o M3 afrouxava e passava (S1). O caso novo (`version` 0.4.9 abaixo da publicada 0.5.0, `src` mudado, espera rc 1 e `version segue 0.4.9`) mata o M3 (S2).
- A2 (recomendado) scripts/trava-versao-contratos.test.sh:28 · O limite inferior da regra "o mais antigo com essa version" não é exercitado: no teste, o commit que sobe para 0.5.0 não muda `src`, então o M2 (ir até o commit mais antigo da história) sobrevive. Fica mais estrita, não afrouxa; um `src` mudado junto com o 0.5.0 mataria o M2.
- A3 (recomendado) scripts/trava-versao-contratos.sh:29 · As guardas de rc 2 de versão ilegível e de alvo ausente (`:26`, `:29`) não têm caso no teste (M7, M8 sobrevivem; não mostrei afrouxamento, porque uma cobre a outra). Um caso de `package.json` sem `version` no alvo esperando rc 2 basta.
- A4 (recomendado) scripts/trava-versao-contratos.sh:37 · Com a homolog rasa (CI), a laçada pode esgotar sem achar a versão anterior e tomar commit mais novo que a publicação: afrouxa em silêncio. Sem gatilho hoje; no K-557, rc 2 se raso e sem `break`, ou fetch completo.
- A5 (recomendado) scripts/trava-versao-contratos.sh:43 · O código de saída do `git diff` não é conferido: se o diff falhar, `MUDOU` fica vazio e a trava diz "ok". Sugestão: `MUDOU="$(git diff …)" || exit 2`.
- A6 (recomendado) scripts/trava-versao-contratos.sh:43 · O pacote leva também `dist/openapi.json` (de `docs/api/openapi.json`, `packages/contratos/package.json:30`) e as `exports`; mudança só neles sem subir não é acusada. O card pede `src`: cartão se o dono quiser.

## Revalidação (E1.267, head `e06c1e55`)

- Delta lido: `forge-check parecer delta docs/reviews/112-k551-trava-versao.md` → intervalo `bfbc7188..e06c1e55`, no domínio só `scripts/trava-versao-contratos.test.sh` (+7 −1: o cabeçalho cita o caso novo e o bloco da `version` 0.4.9). O script `scripts/trava-versao-contratos.sh` e o `package.json` não mudaram; o resto do intervalo são os pareceres (`a581b941`).
- O caso novo fica depois do "mudou e subiu" (mesma branch, `src` já mudado desde a 0.5.0), desce para 0.4.9 e espera rc 1 com a mensagem `version segue 0.4.9`: é o ramo da guarda `:31` que faltava.
- Carga de 1 min abaixo de 4 (3,79) antes de rodar. `bash scripts/trava-versao-contratos.test.sh`: 9 `ok`, rc 0. `shellcheck scripts/trava-versao-contratos.test.sh`: rc 0. M3: morto (S2).
- A1 fecha; A2 a A6 seguem recomendados (cartões depois do merge). Parecer: aprovado no head `e06c1e55`.
