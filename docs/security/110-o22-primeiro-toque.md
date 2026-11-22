---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/105-o22-b7c-b8
commit: 2b70daf045a90daf69051cbc539abcfb9ed656f9
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-22
---

# Review de segurança: O22, carga do passado e leitura do primeiro toque (B7c e B8; revalidação do K-545, E1.341 do pedido 112)

Propósito: revalidar, pelo lado da segurança, a branch do B8 do O22 na cabeça `2b70daf0`, depois do parecer aprovado em `e9f14598` (rodada anterior no git) e da revalidação `docs/security/112-k545.md` em `5004ac34`. Público: tech-lead, node-backend, qa-engineer, Jarvis.

**Resumo.** **Aprovado.** O delta não traz campo de pessoa novo, rota nova nem mudança de GRANT. O merge da develop `50cfc3cf` (base `9084c835`) não mudou o que a branch traz; o `2b70daf0` só regrava hashes fixados em testes do mock. Nenhum achado.

Gatilhos: dado de pessoa (autor da revisão) na carga e na leitura; campo no contrato público (`foraDoCalculo`); leitura de `dim_card` e `ctl_coleta` pelo `dspd_api`.

## Achados

## Sondas

## Delta lido

`forge-check parecer delta` (intervalo `e9f14598..2b70daf0`) lista no domínio a OpenAPI, os contratos, a biblioteca, o mock e `toque-coleta.ts`, `repositorio.ts`, `servico.ts`. O trecho até `5004ac34` já foi revalidado em `112-k545.md`; aqui entra o que veio depois: `5ceecb19` e `c44f6b96` (só pareceres), o merge `50cfc3cf` e o `2b70daf0`.

- **O merge não mudou a contribuição da branch: conferido.** O patch da branch sobre a base mesclada antes (`git diff e564929c 5004ac34`) e depois (`git diff 9084c835 50cfc3cf`) só difere nos três pareceres acrescentados (`docs/qa/112-k545-o22.md`, `docs/reviews/112-k545-o22.md`, `docs/security/112-k545.md`); código, contrato e OpenAPI saem iguais linha a linha.
- **OpenAPI: só `foraDoCalculo`.** `git diff 9084c835 2b70daf0 -- docs/api/openapi.json` traz só o objeto `foraDoCalculo { leituraIncompleta, origemPendente }`, dois números, `additionalProperties: false`, opcional. O resto que o delta mostra (`recorte` com `organizacoes`, `tipos`, `equipes`; `semSistema` do S12 e do O17) é da develop (K-215 e K-460, `packages/contratos/src/schemas.ts`), revisto lá: nomes de opção de filtro e contagens, nenhum campo de pessoa.
- **Sem rota nem GRANT novo.** `server/src` (inclusive `plataforma`, `modulos/acelerato`) e `server/migrations` não mudam na develop entre `e564929c` e `9084c835`, e a branch não toca rota, `grants.ts`, `lgpd.ts` nem migração. As linhas novas de `server/src` sobre a base só leem `card_id`, `toque_situacao`, `primeiro_toque_em` e `ctl_coleta`, como já aprovado; nenhuma leitura de `responsaveis`, `user_id`, autor, e-mail ou nome, nem `process.env`.
- **`2b70daf0`: só teste.** Troca o hash fixado da extensão do mock (`packages/mock/src/extensaoTambem.test.ts:37`, `e9df234a` para `24ebdd3a`, pela chave `toqueForaDoCalculo: {}` do O22) e os equivalentes em `e2e/tests-api/tatico-011-lote2.spec.ts` e `web/src/data/mock/nucleoMock.paridade.test.ts`. Nenhum código de produção, segredo ou dependência.

Achados anteriores: nenhum (as rodadas anteriores aprovaram sem achado). As observações ao tech-lead da 1a rodada seguem com ele.

## Provas

- Leitura estática do delta acima; nenhum teste rodado (revisão estática, por ordem do brief; o delta não muda código de produção).
- Suíte inteira: fica para o CI do PR; este parecer não afirma CI verde.

## Riscos aceitos e ferramentas

Nenhum risco aceito. Ferramentas: leitura estática do diff. O varredor de segredos, o de dependências e o SAST não foram rodados nesta estação; o job de segurança do CI os cobre.
