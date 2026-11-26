---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-cfd-etapas
commit: ff6b6ffa9fb0a0f66c782ad63b7e1f508e3a9036
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA - O20 com etapas marcáveis (E18.119, CA-9 a CA-21)

Head `ff6b6ffa` (1 commit sobre `9680140`), especificação `113-ei-fl1-e-cfd.md` parte 2.8. Sem PR e sem pipeline neste projeto: a suíte inteira não foi rodada; rodei só o que o diff toca.

## Execução

- `vitest run src/components/charts src/features/complementares --maxWorkers=2` (carga 15 a 17 na máquina): 33 arquivos, 599 testes, todos passam.
- e2e (1 worker, porta própria): `o20-etapas.spec.ts` (autor, axe claro e escuro, teclado, recarregar) e `o20-etapas-qa.spec.ts` (meu, 375 px nos dois temas): 4 de 4 passam. O arquivo do QA ficou sem commit na worktree, para o assistente commitar.
- Vermelho antes do verde: o autor trouxe código e testes no mesmo commit; a prova de que os testes pegam o defeito está nos mutantes abaixo (M3, M4, M5, M6, M8, M9, M10 e M11 caem).

## Critério -> teste -> resultado

| Critério | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| CA-9 grupo "Etapas no gráfico", uma caixa por faixa, todas marcadas | graficos.test "mostra o grupo..." | todas visíveis; botão desabilitado | ok |
| CA-10 desmarcar remove faixa e tooltip, sem confirmação | graficos.test "desmarca e marca de novo"; composicao "tooltip" | faixa 1 de 3 | ok (M10 mata) |
| CA-11 marcar de novo: mesma cor e padrão | graficos.test "mesma cor e o mesmo padrão" | ordem da empilhagem | ok (M4 mata) |
| CA-12 eixo vertical ao máximo da soma visível; datas fixas | graficos.test "desmarca e marca de novo" (topo < 20 e volta a >= 110) | Backlog 100+ escondido | ok |
| CA-13 última marcada e desabilitada, dica ligada | graficos.test "a última caixa..."; o20-etapas-qa (teclado, 375 px) | exatamente 1 visível | ok, ver A1 |
| CA-14 Mostrar todas; desabilitado com tudo visível | graficos.test "Mostrar todas"; o20-etapas-qa | 0 e N escondidas | ok (M6, M9 matam) |
| CA-15 Tab, Espaço, foco na caixa | graficos.test "teclado"; o20-etapas (foco após Espaço) | só teclado | ok |
| CA-16 anúncio em `aria-live="polite"` | graficos.test; o20-etapas (`status`) | texto exato | ok (M8 mata) |
| CA-17 tabela com todas as etapas | graficos.test "modo tabela" | seleção com 1 escondida | ok |
| CA-18 marcas de critério e frase intactas | operacionais.test "mostra o grupo..." | com etapa escondida | ok |
| CA-19 recarregar restaura; outra aba não; nada em localStorage nem URL | graficos.test "lembra só na aba"; o20-etapas (reload); o20-etapas-qa (nova aba, localStorage, URL) | sessionStorage x localStorage | ok (M3 mata) |
| CA-20 chave desconhecida ignorada; etapa nova visível | graficos.test "lembra só na aba" | `fantasma` e `d` | ok, ver A2 |
| CA-21 sem transição: aviso e sem grupo | operacionais.test "sem nenhum dia" | zero dias | ok |
| Axe WCAG AA claro e escuro, 1280 e 375 px | o20-etapas (1280, com e sem faixa escondida); o20-etapas-qa (375 px, com tudo e com 1 visível) | zero bloqueantes; sem rolagem horizontal da página | ok |

Regras invioláveis: só apresentação, sem pessoa, sem mistura de fontes, sem cálculo próprio de métrica (a soma do eixo é do Recharts sobre os dados visíveis); nada novo a recusar.

## Mutação no código alterado (cópia por `git archive`, 12 mutantes em `useEtapasVisiveis.ts`, `LegendaMarcavel.tsx` e `AreaEmpilhada.tsx`)

Controle verde. Morreram 8 de 12: M3 (sessionStorage para localStorage), M4 (chave sem a seleção), M5 (nota e eixo sempre em modo filtro), M6 (Mostrar todas nunca desabilitado), M8 (anúncio sem a conta), M9 (Mostrar todas sem anúncio), M10 (sem filtrar faixas), M11 (dica sem `aria-describedby`).
Sobreviveram 4:
- M1 (tirar `if (trava) return` da caixa): a tela anunciaria "Mostrando 0 de N etapas." ao teclar Espaço na última caixa. O teste só confere que ela continua marcada.
- M2 (tirar o limite do hook): equivalente em comportamento, pois a trava da legenda cobre; defesa em dobro.
- M7 e M12 (reset quando a seleção guardada cobre todas; filtrar chaves desconhecidas antes de contar): com guardada `['a','fantasma']` e séries `a` e `b`, o hook zera a escolha. Nenhum teste cobre.

## Achados

- A1 (recomendado) web/src/components/charts/graficos.test.tsx:1 · no teste "a última caixa..." (CA-13), afirmar também que o status não vira "Mostrando 0 de N etapas." após clicar na última caixa; mata M1.
- A2 (recomendado) web/src/components/charts/graficos.test.tsx:1 · teste de CA-20 com seleção guardada que, somada às desconhecidas, iguala ou passa o total de etapas (ex.: `['a','fantasma']` com séries a e b): a etapa b deve ficar visível; mata M7 e M12.
