---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k434-sobras-front
commit: 8ccd9f92cbb668a02f22321b0b744c7cb98e8ce5
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - K-434 do front, sobras de teste e comentário (E2.487)

Head `8ccd9f92` (worktree `front-k434`). O código de produção não mudou: só teste (`equipe.test.tsx`, `size.test.mjs`) e um comentário em `nucleoMock.ts`. Sem PR nem CI no repositório do front: a suíte inteira fica fora desta passada; rodei só os arquivos do escopo, um de cada vez, sem `pronto`.

## Obrigação -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| K-300: a região viva do filtro Equipe fica na árvore de acessibilidade (vazia vira `sr-only`, nunca oculta) | `equipe.test.tsx` "região viva estável do filtro Equipe (K-300)", 3 casos (carregando, carregadas/vazia, erro) | região vazia, estado de carga e erro | 16 de 16 verdes; mutante M1 cai |
| F9 mede o maior caminho (Worker ou fallback), não a soma | `size.test.mjs`, 4 casos, inclusive "Worker maior que o fallback" (75 KB contra 49 KB) | Worker maior que o fallback; sem chunk (zero) | 4 de 4 verdes; mutante M2 cai |
| Mock sem regressão (comentário de `nucleoMock.ts`) | `src/data/mock/`: `MockFonteMetricas` (18), `.transporte` (19), `datas-divergentes` (1), `nucleoMock.paridade` (8) | conjunto `COM_TAMBEM` inalterado | 46 de 46 verdes |

## Mutantes (restaurados com `git show HEAD:<arquivo> > <arquivo>`, `git status` limpo ao fim)
- M1 `FiltroEquipeBloco.tsx`: `empty:sr-only` trocado por `empty:hidden` (as duas regiões). `equipe.test.tsx`: 4 falhas de 16 (os 3 casos do K-300 e o CA-4/CA-5). Morreu.
- M2 `size-f9.mjs`: `pior: Math.max(worker, fallback)` trocado por `pior: fallback`. `size.test.mjs`: cai "F9 com o Worker maior que o fallback mede o Worker", 3 de 4 passam. Morreu.

## Achados
- A1 (recomendado) web/src/features/operacional/resumo/equipe.test.tsx:355 · `semOcultar` lê só a className: não pega o atributo `hidden` nem `aria-hidden="true"`, que também tiram a região da árvore de acessibilidade. Já apontado no review; somar `not.toHaveAttribute` para ambos. Não bloqueia: o mutante da className morre.
