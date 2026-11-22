---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/105-o22-b7c-b8
commit: 2b70daf045a90daf69051cbc539abcfb9ed656f9
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Code review: O22 tempo até a primeira atualização, carga do passado (B7c) e O22 real (B8) (110, E2.356)

Li `git diff origin/develop...HEAD` com base em `35f819b8` (Base-sha) e head em `e9f14598`, sem escrever na branch. São três commits: `00c6fd47` (carga e leitura), `f3a4be53` (merge da develop) e `e9f14598` (P4 e O22 ligado). O diff tem 24 arquivos, +291/-39. Fora testes e documentação, o código soma cerca de 120 linhas, dentro do teto H1. Usei como referência o plano do O22 (B7c e B8), `docs/architecture/features/105-o22-primeiro-toque.md` e as decisões do dono de 2026-11-19 (P2 = A, P3 = A e P4 = A).

**Parecer: reprovado** pelos bloqueantes A1 a A3. Os três são pequenos e cabem numa volta única: uma linha de código com um teste, uma frase de documentação e um fragmento de changelog. A lógica do cálculo está correta.

## O que foi conferido

- **Nenhum `user_id` em tabela de métrica nem no contrato:** as duas leituras novas (`repositorio.ts:450-460`) pedem só `card_id`, `toque_situacao` e `primeiro_toque_em`. O GRANT por coluna do `dspd_api` já cobre as duas colunas do toque (`deploy/sql/9000_grants.sql:129`). O contrato expõe só contagens, em `foraDoCalculo { leituraIncompleta, origemPendente }`. Nenhum nome de campo usa `autor`, e o valor interno `autor_pendente` é uma situação, não uma pessoa. Os testes de leitura afirmam a ausência de `responsaveis`, `user_id` e `autor_id` no SQL.
- **Carga incremental sem sobrescrever histórico:** a gravação (`ctl_toque_leitura`, append-only por `leitura_sk`) não mudou. A diferença está só no conjunto da fila, que agora sai de `conjuntoDaCarga(EXCLUIR_BUG_INTERNO_DA_CARGA)`, um ponto único em `toque-coleta.ts:428-432`. Os testes provam o filtro na carga, no incremental e no portão, e cobrem os dois lados da função pura.
- **O22 no caminho real só com dado real:** em base real, o serviço monta a extensão a partir de `dim_card` (`servico.ts:507-508`, `:517`). No modo mock ela fica vazia, então nada do mock chega ao caminho real. `com_toque` vira um instante, e `sem_toque` vira `null`. `nao_lido`, `autor_pendente` e `leitura_incompleta` ficam fora de `primeiroToque` e nunca contam como "sem toque" (`primeiro-toque-leitura.test.ts`, `primeiro-toque-servico.test.ts`). O toque igual à criação deixou de contar (`o22.ts:335`, `<=`), e o teste novo mata o mutante `<`.
- **P2 = A:** o card encerrado com uma atualização só entra em `origemPendente` e fica fora do cálculo. `o22.test.ts` cobre o filtro por tipo, o Bug interno ignorado e o caso sem nada fora. **P4 = A:** `EXCLUIR_BUG_INTERNO_DA_CARGA = true`. **P3 = A:** a rotina da carga está em `server.md:245`.
- **Regra dos 20:** os percentis e o histograma não mudaram (status `insuficiente` abaixo de 20). `foraDoCalculo` é censo, só contagem, como `semToque`, e não publica estatística.
- **BusinessMap e Acelerato:** não se misturam. O O22 só lê `dim_card` do BM.
- **Contrato e documentação:** `resultadoO22` ganhou `foraDoCalculo` obrigatório. `openapi.json`, `O22.md` (gerado), `metricas.md` e o teste de exemplo (`tambem2.test.ts`) foram atualizados, e o teste de origem e o QA F6 já incluem o O22 nas reais.
- **Ferramenta:** não rerrodei a suíte (`sem pnpm` no brief). Cito o PQ do autor (Histórico 16:50): pronto de contratos 240, de metricas 1526 e do server com rc 0. A branch ainda não tem PR, e o CI obrigatório para o merge é o do PR.

## Decisões pedidas

- **(a) Marco zero: sim, a versão `criterio-2026-11-19-o22-primeira-atualizacao-com-autor` entra em `VERSOES_DO_MARCO_ZERO`.** O O22 nunca publicou número real: antes, saía "Sem dado real". A carga do passado preenche as 12 semanas inteiras com o critério novo, então uma marcação em 2026-11-19 cortaria ao meio uma janela calculada toda do mesmo jeito. O motivo é o mesmo do marco zero (P-110-29 = A, mudança feita durante o desenvolvimento) e da T15 (P-110-33). A lista é nominal, então continua valendo se a data do critério mudar no merge. O registro da versão fica intacto em `VERSOES_DA_BIBLIOTECA` e no changelog. Hoje o código não a inclui: é o A1.
- **(b) Contrato: sim, 0.5.0, depois da 0.4.0.** `foraDoCalculo` obrigatório num schema `fechado` e o O22 em `METRICAS_ORIGEM_REAL` mudam o contrato dos pacotes. A 0.4.0 está fechada (plano `docs/engineering/110-versao-0-4-0.md`, seção 1), e o O14 já foi para a 0.5.0. A troca de versão não entra nesta branch: vai num commit só, no topo da última branch da 0.5.0, como na seção 2 daquele plano. Até lá, nenhuma promoção à `homolog` leva este conteúdo como 0.4.0. Back antes do front (ADR 0034): o front com o pin antigo e o `resultadoO22` estrito recusa o campo novo.

## Delta da volta E2.359 (E2.360)

Li só a saída de `forge-check parecer delta` (intervalo `e9f14598..ff5bc55f`, um commit, `ff5bc55f`; 6 arquivos, +37/-20, todos no domínio do parecer). Não rerrodei nada (`sem pnpm` no brief); a suíte fica para o CI do PR, que ainda não existe.

- **A1 resolvido:** `criterios.ts:495-498` põe a versão do O22 em `VERSOES_DO_MARCO_ZERO`, com o mesmo id de `VERSAO_CRITERIO_O22_PRIMEIRO_TOQUE` (`criterios.ts:430`). `criterios.marco-zero.test.ts:63-67` prova a data 2026-11-19 e nenhuma marcação do O22 na janela que cruza o marco, com e sem a versão.
- **A2 resolvido:** `server.md:243` diz que Bug interno fica fora, com o interruptor em `true` (P4 = A), igual a `toque-coleta.ts:89`.
- **A3 resolvido:** o fragmento `changelog.d/feature-105-o22-b7c-b8.md` traz "Mudanças de critério de cálculo" (critério de 19/11/2026, no marco zero) e "Alterado" (`foraDoCalculo` obrigatório, Bug interno fora da carga).
- **A4 resolvido:** `primeiro-toque-servico.test.ts` ganha o card 4 em `leitura_incompleta` e afirma `foraDoCalculo` igual a `{ leituraIncompleta: 1, origemPendente: 1 }`, então o mutante `toqueFora: {}` morre.
- **A5 resolvido:** o `vi.mock` e o comentário saíram, e o teste usa o mapa de origem real (`origem.ts:34`).
- **A6 resolvido:** `105-o22-primeiro-toque.md:66` descreve o DTO entregue, com o card não lido fora da nota.
- **A7 segue recomendado:** é texto de riscos do PR, que ainda não existe.

**Parecer: aprovado** no head `ff5bc55f`.

## Revalidação do K-545 (pedido 112, E1.339)

Li só a saída de `forge-check parecer delta docs/reviews/110-o22-primeiro-toque.md` (intervalo `ff5bc55f..2b70daf0`, sem o que veio da develop; 27 arquivos no domínio). A parte `ff5bc55f..5004ac34` (merge `98360480`, `003592ea`, `f5642335`, `5004ac34`) já foi revisada e aprovada em `docs/reviews/112-k545-o22.md`, e eu não a reli. Aqui conferi só o que veio depois: o merge `50cfc3cf`, a formatação `c44f6b96` e o hash `2b70daf0`. Não rodei nenhum teste: a carga de 1 minuto estava em 5,98 e depois em 15,21, acima do teto de 4 do brief. A branch ainda não tem PR nem CI, então a suíte fica com o CI do PR.

- **Merge `50cfc3cf`** (`git show --remerge-diff`): tem um conflito só, em `server/tests/qa-f6-painel.test.ts`. Ficou a forma da develop, `[...ORIGEM_REAL_ESPERADA].sort()`, a lista única do K-461. A lista literal da branch saiu, e o O22 entrou em `server/tests/apoio/origem-real-esperada.ts:10`, a única linha que difere da develop nesse arquivo. A `REAIS_BLOQUEIO` sumiu porque a develop já a tinha tirado, e o laço de T e E também passou a usar a lista única. Nada da develop se perdeu, e o O22 continua esperado como real, igual a `origem.ts`.
- **Changelog:** o fragmento `changelog.d/feature-105-o22-b7c-b8.md` não muda desde `5004ac34`. Continua dizendo "opcional no schema e sempre enviado" e "Sem dado real até a carga do passado", o que bate com `tambem.ts` e com `openapi.json`. Neste último, `foraDoCalculo` fica fora do `required` do pai e seus dois campos são obrigatórios. As outras mudanças do `openapi.json` no delta (o `pattern` de `sistema`) vieram da develop (K-513).
- **Hash `2b70daf0`:** a explicação confere com o código. `extensaoTambem.ts:92` põe `toqueForaDoCalculo: {}` no objeto desde o B8 (`e9f14598`), e `extensaoTambemFase2.ts:73` o tira da fase 2, então as streams da fase 2 e a série do T11 (`50d87249`, que não mudou) ficam iguais. O merge `98360480` manteve o `e9df234a` da develop no teste (L6 e K-482), mas esse valor não contava o campo novo. O hash novo, `24ebdd3a`, está igual nos três lugares: `extensaoTambem.test.ts:37`, `nucleoMock.paridade.test.ts:189` e o comentário de `tatico-011-lote2.spec.ts:11`. Os hashes da base (`1e620137`) e do Acelerato (`797abc95`) não mudaram. Como o campo é um objeto vazio, os projetos ocultos citados no e2e continuam os mesmos. O valor em si quem prova é o CI do PR: não o recalculei, por causa da carga.
- **`c44f6b96`:** só linhas em branco nos três pareceres, sem mudança de conteúdo.

**Parecer: aprovado** no head `2b70daf0`.

## Achados

- A7 (recomendado) packages/contratos/src/origem.ts:34 · O plano pede B8 depois de B7c. Se a release chegar à `main` antes da carga do passado, o O22 aparece real com 0 tocados e "sem toque" 0. Pôr no PR, em riscos, que a carga (B7c) termina antes da release e que o cartão do front (nota e aviso, com UX) fica pendente.
