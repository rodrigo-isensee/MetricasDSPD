---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-e2e-develop-vermelho
commit: c8fe2f9989ee5adba5e0d5884354e099f511472d
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: os 5 e2e vermelhos da develop do front (E2.544)

Intervalo `gitlab-front/develop...c8fe2f9` do repositório do front (1 commit, `c8fe2f9` `test(e2e): Sustentação e Visão geral expandem o cartão antes de ler o rodapé (P-110-41)`). Lido com `git diff`: `e2e/tests/b3-sust-ei-vg.spec.ts` (+13 −1), `e2e/tests/sustentacao-no-operacional.spec.ts` (+4) e o parecer do QA `docs/qa/110-e2e-develop-vermelho.md`. Nenhum código de produção no diff.

Ferramentas citadas, sem refazer: o QA rodou os dois specs em chromium, `60 passed (3.1m)`, `tsc --noEmit` rc 0 e `prettier --check` dos dois arquivos ok (`docs/qa/110-e2e-develop-vermelho.md`, "Prova"). O front não tem CI com jobs que rode o Playwright (K-435): não há CI de head para citar.

## O que conferi

- **Expande antes de ler.** O comportamento vem da P-110-41 e do CA-7 reescrito (`docs/ux/110-expandir-10-linhas.md:106` do front): O2, T7, T9, E2, E3 e S1 abrem recolhidos a cada carga, sem memória. O `beforeEach` do K-008 chama `expandir(page, 'S1')` depois do `aria-busy` zerado, antes de SUS-01, SUS-04 e SUS-05/14 lerem corpo e rodapé de S1. O VG-10 expande O2 depois de `aria-busy` sair e antes do `innerText`. O CA-4 expande todo `recolher-*` com `aria-expanded="false"` antes do `evaluateAll`. Correto.
- **O helper não mascara falha.** `expandir` exige o botão visível, clica só se `aria-expanded` for `false` e depois exige `true`; sem o botão ou sem o atributo, o teste falha. O laço do CA-4 só sai com zero recolhidos (um clique que não expande trava no timeout, falha visível) e não troca a seleção de cartões: o `evaluateAll` continua sobre todo `metrica-*`, com `toBeGreaterThan(2)` e o selo esperado em cada um.
- **Nenhuma asserção saiu nem ficou mais fraca.** O diff só acrescenta linhas, salvo a regex da `:94`. Nenhum `expect` removido, nenhum `toContainText` trocado por algo mais frouxo.
- **A regex de dia útil.** `/P5 · alvo \d+(?:,\d+)? (?:dia útil|dias úteis)/` aceita "1 dia útil", "3 dias úteis", "1,5 dias úteis" e "10 dias úteis" e recusa "1 dia úteis", "3 dias útei" e "3 h úteis" (sondas abaixo). É mais estrita que a anterior (`dias? úteis?`, que aceitava "dia úteis" e "dias útei"). Ainda aceita número e forma sem concordância ("3 dia útil", "1 dias úteis"): ver A1.
- **Outros testes do K-008 não dependem de S1 recolhido.** O único spec que olha o estado recolhido é `recolher-097-qa.spec.ts` (O4, O3, O9), fora do `describe` alterado.
- **Regras invioláveis.** Nada de cálculo, pessoa, credencial nem mistura BusinessMap x Acelerato entra no diff; o CA-4 segue exigindo "Fonte: Acelerato" na Sustentação e "Fonte: BusinessMap" no resto.

## Sondas

- S1 · `"P5 · alvo 1 dia útil"` · espera: casa · obtido: casa
- S2 · `"P5 · alvo 3 dias úteis"` · espera: casa · obtido: casa
- S3 · `"P5 · alvo 1,5 dias úteis"` · espera: casa · obtido: casa
- S4 · `"P5 · alvo 1 dia úteis"` · espera: não casa · obtido: não casa
- S5 · `"P5 · alvo 3 h úteis"` · espera: não casa · obtido: não casa
- S6 · `"P5 · alvo 3 dia útil"` · espera: não casa · obtido: casa (A1)
- S7 · `"P5 · alvo 1 dias úteis"` · espera: não casa · obtido: casa (A1)

## Achados

- A1 (recomendado) e2e/tests/b3-sust-ei-vg.spec.ts:94 · a regex aceita "3 dia útil" e "1 dias úteis" (S6, S7): exige a unidade, mas não a concordância. Para casar só "1 dia útil" e "N dias úteis": `/P5 · alvo (?:1 dia útil|(?!1 )\d+(?:,\d+)? dias úteis)/` (sondado: S1 a S7 com o esperado).
