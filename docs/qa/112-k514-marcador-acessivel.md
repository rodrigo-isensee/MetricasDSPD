---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k514-marcador-acessivel
commit: 66b1aa71a628d5c986cef4214f6e6b5dc92cfdab
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# QA: K-514 (front), CA-6 a CA-16 de docs/ux/112-k508-k510.md

Escopo: diff `ca18f58..66b1aa7` (8 arquivos de `web/`), conferido contra o plano `docs/qa/112-k508-k510.md` da worktree k508-k510-ux. Sem pronto e sem pg, por ordem do brief. A suíte inteira e o CI do PR ficam para o PR (ainda não há PR).

## Execução

- Vitest (`src/features/preferencias`, `operacional/resumo`, `percepcao`, `--maxWorkers=2`): 209 passaram, 38 skipped já existentes (nenhum `skip` novo no diff); 1 arquivo (`percepcao.test.tsx`) caiu por `HookTimeoutError` de 60 s no `beforeAll`, sob a carga dos 10 workers; rodado sozinho com 1 worker: 38 de 38 passam. Instável por carga, não por código.
- E2E `preferencias.spec.ts` (Playwright direto, porta 4399, `E2E_SEM_ALT=1`, chromium, 2 workers): 19 de 19 passam, incluindo axe a 375 e 1280 px nos dois temas (PREF-02, PREF-03) e PREF-11 (ocultar, mostrar, foco do título).
- Mutantes numa cópia (`git archive HEAD web` em pasta temporária; a worktree não foi tocada), 10 trocas, cada uma rodada contra preferencias, resumo e percepcao: 10 de 10 mortos (M1 anúncio sem o nome do botão da tela; M2 e M3 retirada da classe de ponteiro grosseiro da seção e do `tabIndex` do `dt`; M4 e M5 sem foco do Mostrar nesta visita e da seção; M6 ordem inversa dos cartões; M7 e M10 sem a reserva `h1`; M8 sem a reserva do rótulo; M9 anúncio sempre de marcador). O controle da cópia sem mutação detectou um resíduo de execução anterior (M1 aplicado); a cópia foi restaurada e todos os mutantes refeitos.
- Vermelho antes do verde: cada comportamento novo (anúncio, foco, classe) caiu sob o mutante que o desfaz, o que faz o papel do vermelho contra a base; `forge-testes --vermelho` não se aplica a este projeto.

## Critério → teste → resultado

| Critério | Teste                                                                          | Fronteira protegida                   | Resultado                                                                  |
| -------- | ------------------------------------------------------------------------------ | ------------------------------------- | -------------------------------------------------------------------------- |
| CA-6     | `preferencias.test.tsx` K510-CA-6 e CA-9 (O7, seção Backlog)                   | seção vazia, sem "no lugar do cartão" | passa; morto por M1, M9                                                    |
| CA-7     | K510-CA-7 (seção sem título)                                                   | seção sem título                      | passa; morto por M1                                                        |
| CA-8     | K510-CA-8 e `preferencias.test.tsx:273`                                        | marcador presente                     | passa; falta o caso "seção esvazia com cartão visível em outra seção" (A1) |
| CA-9     | K510-CA-6 e CA-9 (`botao.textContent` igual ao do anúncio)                     | nome exato                            | passa; morto por M1, M9                                                    |
| CA-10    | `resumo.test.tsx` (foco no `dt` com `tabindex=-1`)                             | foco fora do body                     | passa; morto por M3, M4, M8                                                |
| CA-11    | K510-CA-11 (aviso de critério, foco no título)                                 | foco no título                        | passa; sem mutante dedicado, mesmo caminho de `mostrar` (M4)               |
| CA-12    | K510-CA-12 (primeiro cartão) e `provedores.test.tsx` K510-CA-12 (cabeçalho h2) | ordem, reserva                        | passa; morto por M5, M6                                                    |
| CA-13    | `provedores.test.tsx` K510-CA-13 (dois casos: h1 e popover não move o foco)    | destino ausente, foco só pelo clique  | passa; morto por M4, M5, M7, M10                                           |
| CA-14    | K510-CA-14 e CA-15 (`toHaveClass`, as duas variantes do botão)                 | ponteiro grosseiro                    | passa (só classe); morto por M2                                            |
| CA-15    | mesmo teste (classe `alvo`)                                                    | ponteiro fino                         | só classe, declarado no teste                                              |
| CA-16    | `resumo.test.tsx` (as duas classes no Mostrar do número)                       | alvo do NumeroChave                   | passa                                                                      |

## Achados

- A1 (recomendado) web/src/features/preferencias/preferencias.test.tsx:900 · CA-8 e o plano pedem o caso em que a seção esvazia com cartões visíveis em outra seção (variante pela tela, não pelo contador); não há teste dele. O código usa o DOM, então o risco é baixo.
- A2 (recomendado) e2e/tests/preferencias.spec.ts:122 · sem E2E de teclado do "Mostrar métricas da seção" (Tab, Enter, foco) nem medida em navegador do alvo de 44 px com ponteiro grosseiro (CA-13 e CA-14 do plano); só jsdom e classe. Não rodei emulação de ponteiro grosseiro.
- A3 (recomendado) web/src/features/percepcao/percepcao.test.tsx:11 · o `beforeAll` de 60 s estoura com 10 workers (instável por carga, verde sozinho); vira cartão.
