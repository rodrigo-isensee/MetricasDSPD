---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k497-atualizando
commit: 96867ae
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# QA do K-497: "Atualizando..." no cartão aberto (E1.131)

## Escopo

Delta dfcc8cd..bdcaf3a no front (5 arquivos): `CartaoMetrica.tsx`, `ContextoPainel.tsx`, `componentes.test.tsx`, `avisos-agrupados.test.tsx` e `e2e/tests/atualizando-contraste-k450.spec.ts`. Sem pronto, sem pg e sem PR ainda: não afirmo CI verde; a suíte inteira fica para o CI do PR. E2E, spec temporário e mutantes rodaram em cópia (`git archive` do head em `/tmp/claude-1000/k497cp`, `node_modules` por link); a worktree só recebeu este parecer e o relato do bug.

## Execução

- `vitest run src/components/ui src/features/coleta --maxWorkers=2` (TZ=UTC): 15 arquivos, 240 testes, todos passaram.
- Playwright direto, uma vez, `E2E_PORTA=4397 E2E_SEM_ALT=1`, chromium, 1 worker: `atualizando-contraste-k450.spec.ts`, 1 teste, passou (13,9 s).
- Movimento reduzido (spec temporário, `reducedMotion: 'reduce'`, na cópia): `animationName=none` no trilho (nada anima), mas a altura do cartão vai de 1371 px a 1397 px quando a barra entra. Bug K497-1.

## Critério -> teste -> resultado

| Obrigação                                              | Teste                                                        | Fronteira protegida                            | Resultado              |
| ------------------------------------------------------ | ------------------------------------------------------------ | ---------------------------------------------- | ---------------------- |
| Cartão aberto mostra "Atualizando..." em texto         | `componentes.test` atualizando; e2e `toContainText`          | texto igual ao do recolhido                    | aprovado               |
| Sem animação com movimento reduzido                    | `componentes.test` (`motion-reduce:animate-none` no trilho)  | classe do trilho                               | aprovado (só a classe) |
| Com movimento reduzido nada se move                    | nenhum                                                       | altura e posição do conteúdo ao entrar a barra | falha (A1, K497-1)     |
| Rótulo "a, b e c" com 3 ou mais avisos                 | `avisos-agrupados` K-497 (3 resumos, com palavra comum)      | n=3; com e sem palavra comum                   | aprovado               |
| E2E retém a resposta e prova a barra no momento do axe | `atualizando-contraste-k450` (`__segurados > 0`, texto, axe) | mock deixa de reter                            | aprovado               |

## Mutação (cópia temporária; `componentes.test.tsx` e `avisos-agrupados.test.tsx` contra cada mutante)

| Mutante                                            | Resultado              |
| -------------------------------------------------- | ---------------------- |
| M1 span "Atualizando..." removido da barra         | morto (1 falha, 72 ok) |
| M2 `motion-reduce:animate-none` removido do trilho | morto (1 falha)        |
| M3 `TEXTO_ATUALIZANDO` vira "Carregando"           | morto (1 falha)        |
| M4 `itens.length > 2` vira `> 3`                   | morto (1 falha)        |
| M5 vírgula vira " e " na lista                     | morto (1 falha)        |
| M6 último item vira `itens[0]`                     | morto (1 falha)        |

6 de 6 mortos. Nenhum teste mede o salto de layout.

## Resultado

Primeira rodada (head bdcaf3a): reprovado por A1, "com movimento reduzido nada se move" não se cumpria. A barra deixou de ser `absolute` e o cartão saltava 26 px em toda atualização acima de 150 ms (1371 a 1397 px). Resolvido no head 96867ae, ver a revalidação abaixo.

## Revalidação (delta bdcaf3a..96867ae, E1.135)

Delta: `CartaoMetrica.tsx` (o texto virou selo `aria-hidden` na linha dos selos do cartão aberto; o trilho de 2 px voltou a `absolute inset-x-0 top-0` com `motion-reduce:animate-none`), `componentes.test.tsx` (selo dentro de `selos-O3`, `aria-hidden`, trilho `absolute`) e o e2e `atualizando-contraste-k450.spec.ts` (teste novo com `reducedMotion: 'reduce'` que compara a altura do cartão antes e durante). Sem PR, sem pronto e sem pg: a suíte inteira fica para o CI do PR.

- Head, cópia `git archive 96867ae`, Playwright direto, 1 vez, `E2E_PORTA=4397 E2E_SEM_ALT=1`, chromium, 1 worker: 2 de 2 passaram (o novo em 4,2 s e o do axe em 7,3 s).
- Vitest `componentes.test.tsx` (TZ=UTC), na worktree: 62 de 62 passaram.
- Mutante K497-1 (cópia; bloco devolvido ao fluxo: `mt-1 flex flex-col gap-1`, trilho sem `absolute`, texto `text-xs` em fluxo), mesmo comando do e2e: o teste novo caiu em `expect(durante?.height).toBe(antes?.height)` (linha 57) e o do axe passou (1 falha, 1 ok). O e2e agora guarda o salto de layout.

| Obrigação                                   | Teste                                                            | Fronteira protegida                | Resultado |
| ------------------------------------------- | ---------------------------------------------------------------- | ---------------------------------- | --------- |
| Com movimento reduzido nada se move         | e2e K-497 (altura antes = durante); o mutante de fluxo o derruba | altura do cartão ao entrar a barra | aprovado  |
| Selo na linha dos selos, fora da leitura    | `componentes.test` (`selos-O3` contém o selo; `aria-hidden`)     | posição e `aria-hidden` do selo    | aprovado  |
| Trilho fora do fluxo, sem animação reduzida | `componentes.test` (`absolute`, `motion-reduce:animate-none`)    | classe do trilho                   | aprovado  |

Bug K497-1 fechado (arquivo atualizado, com frontmatter). A1 resolvido. Aprovado no domínio do QA no head 96867ae.
