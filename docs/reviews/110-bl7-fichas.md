---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-bl7-fichas
commit: f3054fe69d208767de5c96f8d4e6e5f608596988
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: K-203 e K-104 (plano 063, ADR 0025, parecer de QA do 063, CAs da R-1), E2.429

**Escopo:** `git diff origin/develop...HEAD` em `f3054fe6` (um commit sobre a base `1b3962fc`), classe T, só documentos: `docs/architecture/063-worklog-acima-do-teto.md`, `docs/architecture/adr/0025-coleta-do-worklog-businessmap.md`, `docs/qa/063-aviso-incompleto.md` e `docs/architecture/features/metricas-tambem-disponiveis.md` (13 linhas a mais, 8 a menos). O código citado não mudou entre a base e a `develop` atual (`6696b337`): `git diff --stat 1b3962fc origin/develop -- server/src` vazio.

**Veredito (rodada 1):** reprovado por um bloqueante (A1). O texto marcava a D-6 como pendente com o dono, mas o pedido registra que o time já a decidiu.

**Veredito (volta, E2.436):** **aprovado**. O A1 foi resolvido nos 4 pontos. O A2 foi aplicado como pedido, mas a linha que eu indiquei estava errada por uma: isso virou o A3, recomendado e erro do revisor.

## Ferramentas (citadas, não refeitas)

- `forge-check docs` na worktree: o rc está no relatório do E2.429 ao Jarvis. Classe T: não há suíte nem mutante a rodar, e nenhum `pnpm` foi rodado (brief).

## Conferência das citações (arquivo e linha, contra `f3054fe6`)

| Citação no diff                                                                                                         | O que está lá                                                                                                                                                          | Bate             |
| ----------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| `lotes.ts:61-96`                                                                                                        | `lerLote` começa na 61 e fecha na 96; lê `page=1..all_pages`, `paginacao_instavel` e `lote_no_teto`                                                                    | sim              |
| `http.ts:87`                                                                                                            | `page: /^[1-9]\d{0,3}$/` em `CONSULTA_WORKLOG`                                                                                                                         | sim              |
| `http.ts:406`                                                                                                           | `get` chama `requisitar` sem contar página (`get` está na 402)                                                                                                         | sim              |
| `http.ts:421-422`                                                                                                       | só `listarPaginas` confere e soma `paginasLidas`                                                                                                                       | sim              |
| `http.ts:244-245`                                                                                                       | `limiteHora` atingido interrompe a execução                                                                                                                            | sim              |
| `lotes.ts:75` (não citado, conferido)                                                                                   | `lerLote` chama `cliente.get('/loggedTime', …)`                                                                                                                        | sim              |
| `coleta.ts:369-372`                                                                                                     | 4 `registrarContagem`: `apontamento`, `_exclusao`, `_reaparecido`, `_usuario`; nenhuma de páginas                                                                      | sim              |
| `grants.ts:27`                                                                                                          | `bm.ctl_apontamento_cobertura`: `cobertura_sk, card_id, estado, detectado_em`                                                                                          | sim              |
| `repositorio.ts:186`                                                                                                    | `DISTINCT ON (card_id) … ORDER BY card_id, cobertura_sk DESC`                                                                                                          | sim              |
| `gravacao.ts:133`                                                                                                       | estado atual = último evento do card                                                                                                                                   | sim              |
| `gravacao.ts:146`                                                                                                       | linha `SELECT f.id_origem` dentro do INSERT da semeadura; a assinatura da função está na 144 (a 143 fecha o JSDoc, que começa na 138)                                  | parcial (A2, A3) |
| `docs/security/063-aviso-incompleto.md`, seções "`page` na lista fechada", "GRANT por coluna", "Delta 675ed96..27bae58" | as 3 existem (linhas 28, 34, 17)                                                                                                                                       | sim              |
| `docs/qa/063-docs-worklog-teto.md`, A1 e A2                                                                             | linhas 21 e 22, mesmo conteúdo                                                                                                                                         | sim              |
| `docs/kanban/escapes.md`, 2026-11-04                                                                                    | linha 6 (063, parecer de QA, `playwright.config.ts` mudou). O arquivo é do quadro do Jarvis e já é citado assim na develop (`docs/qa/077-l4a-tela-janela-fluxo.md:41`) | sim              |
| `e2e/playwright.config.ts`, `VITE_FONTE=mock` explícito                                                                 | linhas 3 e 44                                                                                                                                                          | sim              |
| K-104: CA-46, CA-18 e CA-25 revogados, CA-42, CA-45 em `02-especificacao.md`; item 9 da ADR 0020                        | linhas 384, 376, 383, 369, 370; ADR 0020:53                                                                                                                            | sim              |

## O que o brief pediu

- **Plano 063, A1 (`ctl_coleta_contagem` sem páginas):** o texto antigo foi riscado e trocado pelo que o código faz, com `coleta.ts:369-372` (plano, C1-R.7 e C4). Confere.
- **Plano 063, A2 (GRANT com `cobertura_sk`):** confere com `grants.ts:27` e o uso em `repositorio.ts:186`.
- **ADR 0025 segue `proposta` com a divergência dos itens 4 e 11 registrada:** confere (Estado, itens 4 e 11 e a linha de 2026-11-20 no histórico de reversão). O que falta é a decisão, no A1 abaixo.
- **Parecer de QA do lote 063 corrigido:** o "sem mudança no E2E" ficou riscado e corrigido, com o escape citado. A seção de execução agora diz que é da ponta `675ed96`. Confere.
- **Linha do K-104:** os CAs da R-1 já estão na especificação. A pendência está obsoleta e não pede CA novo. Confere.

## Volta (E2.436): delta lido

- `forge-check parecer delta docs/reviews/110-bl7-fichas.md` deu intervalo `f3054fe6..f3054fe6`, "nenhum arquivo do domínio mudou", rc=0. A volta está **na árvore, sem commit** (o brief manda não commitar), por isso a ferramenta não a vê. Li o delta com `git diff` na worktree: 4 linhas em `063-worklog-acima-do-teto.md` e 2 em `adr/0025-coleta-do-worklog-businessmap.md`, mais nada.
- **A1, resolvido.** A D-6 está registrada como decidida pelo time em 2026-11-20, opção (b), com o cartão K-431 ao `node-backend`. A linha de 2026-11-20 00:03 do histórico do pedido 110 confere, e o K-431 está no `KANBAN.md` (linha 23). Os pontos: plano :14 (frase antiga riscada), :98 (C1-R.7), :150 (C4), :165 (D-6, com o texto original preservado), ADR 0025 :3 (Estado, frase antiga riscada) e :77 (histórico de reversão). Os itens 4 e 11 da ADR ficaram fora do diff, e a ADR e o plano seguem `proposta` até o K-431 entrar na develop. Não afrouxa controle.
- **A2, aplicado como pedido** (`gravacao.ts:146` passou a `:143` no plano :14). A 143 é o fecho do JSDoc de `semearCoberturaDeFalhas`, e a assinatura está na 144. O erro está na minha indicação da rodada 1, não no autor, e virou o A3.
- Quando a volta for commitada, o `forge-check pr` aponta se este parecer precisa de revalidação. O aprovado vale para o conteúdo lido acima.

## Achados

- A1 (bloqueante) docs/architecture/063-worklog-acima-do-teto.md:165 · A D-6 está em "Perguntas ao dono" e o texto diz "vai ao dono" (:14) e "decisão do dono na D-6" (ADR 0025:3, :77). O pedido 110 registra a D-6 decidida pelo time em 2026-11-20 00:03: opção (b), cartão ao node-backend, sem afrouxar o texto. Registrar (b) e o cartão nos 4 pontos.
- A2 (recomendado) docs/architecture/063-worklog-acima-do-teto.md:14 · `gravacao.ts:146` cai no meio do INSERT. A semeadura (`semearCoberturaDeFalhas`) começa em `gravacao.ts:143`, então troque por `:143`.
- A3 (recomendado) docs/architecture/063-worklog-acima-do-teto.md:14 · `gravacao.ts:143` aponta o fecho do JSDoc. `semearCoberturaDeFalhas` começa em `gravacao.ts:144`. O erro está na minha indicação do A2. Trocar por `:144` num commit de documento depois do merge (vira cartão).

## Para a volta

Rodada 1, já cumprida na volta (E2.436). A pendência que resta é o A3, que vira cartão depois do merge. O texto original da rodada 1: corrigir o A1 (e, de preferência, o A2) num commit só de documento. Eu revalido só o delta (`forge-check parecer delta docs/reviews/110-bl7-fichas.md`). Quem abre o cartão do node-backend para o teto de páginas do worklog e para a contagem em `ctl_coleta_contagem` é o Jarvis. Ele ainda não está no `KANBAN.md`, e a linha do A1 deve citar o número dele.
