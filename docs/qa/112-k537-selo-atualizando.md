---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k537-k539-selo-preferencias
commit: 7d8de36
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA do K-537: selo "Atualizando..." sobreposto à borda, sem vaga (E1.249, revalidação)

## Escopo

Revalidação do head 7d8de36 (selo `absolute`, preso à borda superior do cartão, fora do fluxo; a vaga de 6,25 rem foi removida) sobre o parecer anterior (3ac327a, E1.230). Delta (`forge-check parecer delta`): `CartaoMetrica.tsx`, `componentes.test.tsx` e `e2e/tests/atualizando-contraste-k450.spec.ts`. Sem PR, sem pronto e sem pg: não afirmo CI verde; a suíte inteira fica para o CI do PR. Tudo rodou em cópia (`git archive` do head, `node_modules` por link); a worktree só recebeu este parecer e o fechamento do bug K537-1.

## Execução

- Playwright, `atualizando-contraste-k450.spec.ts`, 1 worker, `E2E_PORTA=4397 E2E_SEM_ALT=1`, projeto `chromium` (só nele o spec entra, como no parecer anterior): 19 de 19 passaram em 1,3 min (K-497 altura; K-537 a 320, 375, 768, 1280 e zoom 200%; axe do K-450; e os 12 casos "sem vaga" de painel x largura).
- K537-1, medida de novo: os 12 casos "sem vaga" medem a altura do `header` de todo `metrica-*` antes e durante o selo, nos 9 cartões que a medida anterior listou a 1280 px (O10, O7, O15, O18, O1, T1, T2, T4, T5) e em todos os cartões de cada painel a 375 e 320 px, e afirmam igualdade (0 px), o selo com o centro na borda (+-1 px), dentro da largura do cartão e sem cobrir o cabeçalho. Passaram. Não há mais a linha extra de botões: o selo saiu do fluxo, então o cabeçalho em repouso volta à altura sem a vaga. K537-1 resolvido.
- Sonda temporária (em cópia, não vira teste): 320, 375 e 1280 px x tema claro e escuro, 5 rotas (`/operacional` semanal, diária e sustentação, `/tatico`, `/estrategico`), `page.goto` e `page.reload` reais, altura do `header` de cada cartão `ok` ou `atualizando` amostrada a cada quadro (`requestAnimationFrame`): zero saltos nos 6 casos. Axe (WCAG 2.2 AA, dentro de `metrica-*`): zero violações, bloqueantes e informativas, nos 6 casos.
- Vitest `componentes.test.tsx` (`--maxWorkers=2`, TZ=UTC), cópia: 64 de 64 (tinha 63; entrou o teste do recolhido, que fecha o A1 anterior).

## Critério -> teste -> resultado

| Obrigação                                                 | Teste                                                                                                                                                                | Fronteira protegida                        | Resultado           |
| --------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ | ------------------- |
| CA-1: cabeçalho sem salto antes, durante e depois do selo | e2e K-537 a 320, 375, 768, 1280 e zoom 200%; sonda de recarga                                                                                                        | altura do `header` com o selo de pé        | aprovado            |
| CA-2: linha do título igual depois do selo                | e2e K-537 (`linhaDoTitulo`)                                                                                                                                          | 320 px e zoom 200% (quebra máxima)         | aprovado            |
| CA-3: selo em linha única, sem vaga                       | e2e (altura do selo, na borda, dentro do cartão); `componentes.test` (`absolute`, `top-0`, sem `min-w-`, `whitespace-nowrap`, sem `aria-hidden` ao lado do Recolher) | texto longo em 320 px                      | aprovado            |
| K537-1: nenhum cartão ganha linha de botões               | e2e "sem vaga" (12 casos)                                                                                                                                            | 9 cartões a 1280, 1 por painel a 375 e 320 | aprovado            |
| Selo `aria-hidden`; anúncio único                         | `componentes.test` (`aria-hidden`); anúncio medido no parecer anterior (1 + 1), sem mudança de markup do anúncio                                                     | região `aria-live` única                   | aprovado            |
| Contraste, dois temas                                     | e2e axe K-450 (claro); sonda axe nos dois temas e três larguras                                                                                                      | `color-contrast`                           | aprovado            |
| Recolhido: selo some                                      | `componentes.test` (A1 anterior)                                                                                                                                     | `!recolhido`                               | aprovado (M1 morto) |

## Mutação (cópia; `componentes.test.tsx` contra cada mutante, um por vez)

| Mutante                                                   | Resultado              |
| --------------------------------------------------------- | ---------------------- |
| M1 `!recolhido &&` removido (selo com o cartão recolhido) | morto (1 falha, 63 ok) |
| M2 cartão sem `relative`                                  | morto (1 falha)        |
| M3 selo sem `pointer-events-none`                         | morto (1 falha)        |
| M4 selo sem `-translate-y-1/2`                            | morto (1 falha)        |
| M5 selo sem `bg-superficie`                               | morto (1 falha)        |
| M6 selo sem `aria-hidden`                                 | morto (1 falha)        |
| M7 `right-3` do compacto vira `right-4`                   | sobreviveu (64 ok)     |
| M8 selo sem `z-10`                                        | sobreviveu (64 ok)     |

6 de 8 mortos. M7: o teste só afirma `right-4` (variante padrão); o `right-3` do compacto não tem teste de classe, e o e2e só garante "dentro da largura". M8: `z-10` não tem teste; o selo pode ficar atrás do conteúdo, mas ele só toca o padding superior, e o e2e confirma que não cobre o cabeçalho. Ambos de baixo impacto.

## Resultado

Aprovado no domínio do QA no head 7d8de36. K537-1 fechado; os recomendados A1, A2 e A3 do parecer anterior foram resolvidos (A1 com teste, A2 e A3 pela remoção da vaga). Dois mutantes de classe CSS sobreviveram e vão como recomendados.

## Achados

- A1 (recomendado) web/src/components/ui/componentes.test.tsx:892 · M7 sobreviveu: o `right-3` do cartão compacto não tem teste. Montar `variante="compacto"` com `atualizando` e afirmar `right-3` no selo.
- A2 (recomendado) web/src/components/ui/CartaoMetrica.tsx:252 · M8 sobreviveu: `z-10` do selo sem teste. Afirmar a classe no selo, junto das demais (`pointer-events-none`, `bg-superficie`).
- A3 (recomendado) docs/ux/112-k536-selo-atualizando.md:21 · a emenda da UX segue pendente; o selo agora é sobreposto à borda e a vaga deixou de existir.

## Provas

Ver o bloco `Provas:` do relatório.
