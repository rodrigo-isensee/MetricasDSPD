---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-cores-solidas
commit: ebcc06428dca3ba54e5363fd87cbf444e49795c6
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA - Barras empilhadas com cores sólidas (K-595, E13.3)

Head `ebcc0642` após a revalidação (seção própria, antes dos achados); a primeira passada foi no head `6dc71fb5` (front, base `develop`). Obrigação: pedido 113, E13 (barras empilhadas por categoria com cores sólidas, sem hachura, com legenda; acessibilidade por contraste, rótulo e tabela; a barra "Em andamento" pode ter tratamento diferente) e o critério do brief (cores sólidas distintas, legenda certa, contraste de 3:1 entre cores vizinhas e com o fundo). Não há especificação de UX com `CA-n`. Sem PR: a suíte inteira fica para o CI.

## Execução

Carga de 1 minuto: a máquina ficou entre 4 e 5 quase o tempo todo (lotes de outros); o vitest começou com 3,94, o e2e com 5,05 (acima do teto do brief, 1 worker, sem falha por tempo) e o vitest do mutante com 2,39.

- vitest `components/charts`, `features/operacional`, `features/sustentacao`, 2 workers: 28 arquivos, 370 testes, todos passam.
- e2e `a11y.spec.ts` e `atualizando-contraste-k450.spec.ts`, `E2E_PORTA=4397 E2E_SEM_ALT=1`, projeto `chromium`, 1 worker: 45 passam.
- Navegador (Chromium, 1280 px, build mock do head, `vite preview`, scripts fora da worktree), cores resolvidas das variáveis do tema, contraste pela fórmula WCAG:
  - Cores sólidas e distintas: S3 P1 a P5 = série 1 a 5; O4 = série 1, 2, 3, 6, 8; O7 = série 3, 2, 8, 6, 1, 5; legenda igual ao preenchimento das barras (mesma `var(--serie-n)`); sem hachura nos segmentos fechados. Os segmentos com `url(#pat-...listras)` são só o mês "Em andamento" (permitido pelo pedido), com a legenda "Em andamento (fora das estatísticas)".
  - Contra o fundo (cartão branco, claro): 3,06 a 6,86 (a menor é a série 6, 3,06); no escuro (fundo da página): 6,42 a 10,45. Todas acima de 3:1.
  - Entre cores vizinhas (segmentos empilhados na mesma coluna, claro): S3 P1/P2 1,34, P2/P3 1,13, P3/P4 2,01, P4/P5 1,90; O4 1,12 a 1,93; O7 1,13 a 1,93. No escuro, S3 e O4 de 1,02 a 1,28 (série 5 com a 4 passa de 10 só por ser a mais clara). Nenhum par vizinho chega a 3:1 e o segmento tem `stroke` da própria cor, sem borda separadora.
  - A medição do tema escuro do segundo script não valeu (o app recoloca o tema); valem as do primeiro (`colorScheme: dark`).
- Mutante (cópia por `git archive` em `mktemp -d`, apagada): volta `padrao: s.padrao ?? …` no modo empilhado em `Barras.tsx`. Morreu: `graficos-composicao.test.tsx > barras empilhadas: cor sólida distinta por categoria, sem hachura…` e `motivo-nao-classificado.test.tsx > O19 > CA-2 e CA-4 … legenda em cor sólida` falharam (2 de 95).
- Vermelho antes do verde: o mutante é a base funcional (sem o `'liso'` forçado); o teste novo cai com ele e passa no head.

| Obrigação                                                      | Teste                                         | Fronteira protegida               | Resultado                                           |
| -------------------------------------------------------------- | --------------------------------------------- | --------------------------------- | --------------------------------------------------- |
| Empilhado e percentual sem hachura, mesmo com padrão informado | vitest `graficos-composicao` (novo) + mutante | série com `padrao` explícito      | ok                                                  |
| Legenda com a mesma cor sólida das barras (S3, O4, O7)         | navegador, 6 pares legenda/barra              | 5 a 7 categorias                  | ok                                                  |
| Cores distintas entre si (S3 P1 a P5, O4, O7)                  | navegador                                     | nenhuma repetida na mesma legenda | ok                                                  |
| Contraste de 3:1 com o fundo, claro e escuro                   | navegador                                     | série 6 no claro (3,06)           | ok                                                  |
| Contraste de 3:1 entre cores vizinhas                          | navegador                                     | 1,02 a 2,01                       | falha (A1) na 1ª passada; ok na revalidação (borda) |
| a11y e contraste do e2e                                        | `a11y.spec`, `atualizando-contraste-k450`     | WCAG 2.2 AA                       | ok (45)                                             |

## Revalidação (A1)

Head `ebcc0642` (o brief citou `0068d2bd`; os commits depois dele só mexem em teste e docs, o código de produção é o mesmo). Cargas de 1 minuto na largada: vitest 3,19, e2e 3,95, vitest final 3,88 (todas abaixo de 4).

- `forge-check parecer delta`: no domínio `Barras.tsx`, `tema.ts`, `CartaoO15.tsx` e testes. Aviso de base: o merge de `ccfcd43` não está na `origin/develop` local.
- vitest `components/charts` + `features/operacional`, 2 workers: 25 arquivos, 332 testes passam; depois do commit de teste `ebcc0642` (`graficos-composicao`, `graficos`, `semanal`): 69 testes passam.
- e2e `a11y.spec.ts` + `atualizando-contraste-k450.spec.ts`, `E2E_PORTA=4397 E2E_SEM_ALT=1`, `chromium`, 1 worker: 45 passam.
- Navegador (Chromium 1280 px, build mock do head em pasta própria, `vite preview`, `colorScheme` claro e escuro, cores resolvidas das variáveis do tema, razão WCAG):
  - S3, O4, O7: todo segmento empilhado tem `stroke=var(--superficie)` e `stroke-width=2` (superfície 255,255,255 no claro; 22,28,42 no escuro). Cada cor contra a borda fica em 3,06 a 6,86 no claro (menor: série 6) e 5,94 a 8,47 no escuro. Preenchimento e legenda iguais à primeira passada (mesma `var(--serie-n)`, cores distintas, sem hachura fora do "Em andamento").
  - O contraste direto entre vizinhas segue em 1,02 a 2,01 (as cores não mudaram): o A1 se resolve pela borda que ele sugeria, não por 3:1 entre cores.
  - O15: no mock só o grupo "Contido pela equipe" passa dos 20 bugs, e o navegador mostra uma barra da série 1; as 3 cores distintas não aparecem no mock. Ficam provadas pelo vitest novo `semanal.test.tsx > O15: os três grupos ... serie-1, 2 e 3` (20 bugs) e pelo diff de `CartaoO15.tsx` (cor 1, 2, 3, `liso`).
  - Nada mais mudou: `corNaPosicao` usa 1 a 6 e 8 a 10 (a 7 é do "Outros"), a posição 6 vira a série 8; a borda vale só no empilhado, os demais gráficos mantêm o `stroke` da própria cor.
- Mutante: não rodei novo; o da primeira passada segue válido e o diff novo é só `stroke` e cores.

## Achados

- A2 (recomendado) web/src/components/charts/Barras.tsx:588 · O A1 da 1ª passada foi resolvido pela borda (9e8916ed); o contraste direto entre vizinhas segue abaixo de 3:1, aceito com borda, tabela e rótulo.
- A3 (recomendado) web/src/styles/tokens.css:26 · Pares de P1/P2/P3 (azul, laranja, verde) com 1,13 a 1,34:1 dependem só do matiz; conferir com daltonismo (A2 da UX), a tabela e o rótulo cobrem o texto.
- A4 (recomendado) web/src/components/charts/tema.ts:35 · A mesma cor muda de tipo entre gráficos: "Defeito em produção" é série 6 no O4 e série 5 no outro gráfico com legenda de tipos; "Dívida técnica" é série 8 e série 6. Conferir se todo gráfico de tipo usa `marcaDoTipo`.

## Bugs

Nenhum aberto. O A1 da primeira passada (severidade alta) foi corrigido; sem arquivo em `docs/qa/bugs/`.
