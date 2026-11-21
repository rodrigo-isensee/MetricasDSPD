---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-e2e-develop-vermelho
commit: a8bde484c53c1466b74fa80b171f59270acbad4a
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# 110 - Cinco testes e2e vermelhos na develop do front (E2.540)

Worktree `front-e2e-develop`, branch `fix/110-e2e-develop-vermelho`, a partir da develop do front (`2390e8a`). Chromium, um servidor por rodada (`E2E_PORTA=4373 E2E_SEM_ALT=1`). Sem commit; código de produção intocado.

## Resultado

Os cinco falhavam e os cinco eram testes desatualizados. Nenhum defeito real da tela. Duas causas:

1. **Cartão grande abre recolhido (P-110-41, CA-7 de `docs/ux/110-expandir-10-linhas.md`).** S1, O2, T7, T9, E2 e E3 abrem recolhidos a cada carga, sem memória. Recolhido, o cartão só mostra o resumo ("Recolhido. 931 chamados fechados.") e o selo de calibração: corpo, gráficos, `s1-mtta` e o rodapé com "Fonte: Acelerato" não existem no DOM. Os testes liam o corpo sem expandir.
2. **Padrão de vocabulário.** O prazo no singular sai "1 dia útil", e o padrão `dias? úteis?` só casa "dia úteis" ou "dias útei".

| Teste                                | Falha observada                                                                                                            | Veredito                     | Correção no teste                                                                                                          |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------- | ---------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| SUS-01 (b3-sust-ei-vg:12)            | `metrica-S1` sem "Fonte: Acelerato"                                                                                        | desatualizado (causa 1)      | `beforeEach` da Sustentação expande S1 pelo botão `recolher-S1`                                                            |
| SUS-04 (:38)                         | `s1-insuficiente-mtta-p1` não encontrado                                                                                   | desatualizado (causa 1)      | mesmo `beforeEach`                                                                                                         |
| SUS-05/14 (:45)                      | timeout em `s1-mtta` (1ª rodada); depois, com S1 expandido, `P5 · alvo ... dias? úteis?` não casava "P5 · alvo 1 dia útil" | desatualizado (causas 1 e 2) | expande S1; o padrão vira `(?:dia útil\|dias úteis)` (continua exigindo a unidade em dia útil, sem afrouxar)               |
| VG-10 (:283)                         | `metrica-O2` recolhido: "Recolhido. 89 itens abertos." sem o "11" do indicador                                             | desatualizado (causa 1)      | expande O2 antes de ler o texto; a igualdade com o indicador segue exigida                                                 |
| CA-4 (sustentacao-no-operacional:97) | cartão grande recolhido sem rodapé de fonte                                                                                | desatualizado (causa 1)      | antes de ler, expande todo `recolher-*` com `aria-expanded=false`; cada cartão visível ainda tem de conter o selo esperado |

Asserções mantidas: nenhuma removida nem afrouxada. O helper `expandir(page, codigo)` exige o botão visível e `aria-expanded=true` depois do clique (falha se o botão sumir).

## Prova

- Antes: SUS-01, SUS-04, SUS-05/14 e VG-10 vermelhos em chromium (rodados). CA-4 não foi rodado antes (o `-g` da 1ª rodada o filtrou); a causa vem da leitura do código e do snapshot (cartão grande recolhido), e ele passou depois da correção.
- Depois: `playwright test --project=chromium tests/b3-sust-ei-vg.spec.ts tests/sustentacao-no-operacional.spec.ts` -> `60 passed (3.1m)`. `tsc --noEmit` rc=0; `prettier --check` dos dois arquivos ok.
- Diff: `e2e/tests/b3-sust-ei-vg.spec.ts` (+13 -1), `e2e/tests/sustentacao-no-operacional.spec.ts` (+4).

## Observação de UX (não bloqueia; decisão do dono)

Recolhido, o cartão grande não mostra "Fonte: ..." (o chip fica no rodapé, que só existe expandido). O comentário do `CartaoMetrica` diz que "ficam a origem e a calibração", mas `SeloOrigem` só desenha o selo de dado fictício. Na Sustentação a página já traz "Fonte: Acelerato" no topo, então a leitura não se perde; mas o CA-4 ("todo cartão visível tem o selo de fonte") só vale hoje para cartão expandido. Se o dono quiser a fonte também no cartão recolhido, é decisão de UX, não de teste.

## Por que esses specs não rodam no `pronto`

- `pnpm run pronto` (raiz) = lint + format:check + o `pronto` de cada pacote. O de `web` é typecheck, cobertura (vitest), build, sem-mock, size; o de `e2e` é typecheck + `playwright-versao` + `test:guardas` (teste do script de versão). Nenhum executa o Playwright.
- O Playwright só roda por `pnpm run e2e` (manual). O `.gitlab-ci.yml` apenas inclui um pipeline externo (`devops/pipelines`), que não consegui ler: se ele roda o e2e, não dá para afirmar. O que se vê no repositório explica o vermelho: a P-110-41 mudou o comportamento dos cartões grandes, a suíte vitest ficou verde e nada rodou o e2e para acusar.
- Sugestão (ao devops e ao tech-lead): um alvo e2e mínimo (`--grep @smoke` ou estes dois specs) na CI ou na rodada noturna.
