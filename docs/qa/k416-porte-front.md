---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: front-k416
commit: e1e31d0ab1680318da25ae8d5c63fabb8d4eced7
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---

# QA do porte do K-416 no front (E2.198)

## Escopo
Commit e1e31d0a (porte do 2c769d90 do back-end): índice "Ir para" fixo só no Apontamento (`fixo`), variável `--h-indice` somada ao `scroll-padding-top` em md+, alvo de toque dos links (WCAG 2.5.8 e 2.4.11, tema escuro).

## Execução
Rodado pelo assistente fora do sandbox (logs k416-unit, k416-tc, k416-e2e, conferidos por mim); unit refeito por mim no sandbox:
- Unit `web/src/features/operacional/indice.test.tsx`: rc 0, 4 testes passaram (log do assistente e minha rerrodada: `Tests 4 passed (4)`).
- Typecheck do web (`tsc -b`): rc 0, sem erro.
- Playwright CT-65, tema escuro, chromium, VITE_FONTE=mock: 4 passed (15.3s). Typecheck e e2e vêm dos logs, não de rerrodada minha.

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Índice por padrão segue o fluxo, sem `--h-indice` | indice.test.tsx "por padrão segue o fluxo" | `fixo` ausente (padrão dos painéis) | aprovado |
| Com `fixo`: sticky abaixo de cabeçalho e filtros | indice.test.tsx "com fixo, fica abaixo..." | classes e `top` por variáveis CSS; links com `alvo` | aprovado |
| Publica e retira `--h-indice` (2.4.11) | indice.test.tsx "publica a própria altura..." | montar e desmontar | aprovado |
| Título da seção e link fora da área fixa após o salto; link não coberto | CT-65 (e2e, tema escuro) | `titulo.y >= fixoAte`; `elementFromPoint` no centro do link | aprovado (log do assistente) |

Leitura estática: `useAlturaCss` aceita `RefObject<HTMLElement | null>` e `SEM_REF` (`{ current: null }`) é compatível; sem `fixo` o efeito sai sem publicar, o que o teste 1 afirma. O e2e só vale em md+ (índice fixo só ali); viewport padrão do Playwright atende.

## Resultado
Aprovado. Nenhum defeito provado; o A1 recomendado segue aberto.

## Achados
- A1 (recomendado) web/src/features/operacional/IndiceDeSecoes.tsx:10 · o JSDoc do `IndiceDeSecoes` ficou acima de `SEM_REF`, separado da função; mover `SEM_REF` para antes do comentário.
