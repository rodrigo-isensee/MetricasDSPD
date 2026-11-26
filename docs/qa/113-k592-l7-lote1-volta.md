---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k592-l7-amostra
commit: 753b0b25888d31261822d7cbe92703bbc95d4aa6
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA (volta) - K-592 L7 lote 1

Revalidação do delta `c1c69bd` a `753b0b2` contra os achados de `docs/qa/113-k592-l7-lote1.md` (A1 a A4). Sem PR: a suíte inteira e o e2e ficam para o CI e para o lote; o e2e do delta (2 linhas de regex em `apontamento-qa.spec.ts` e `b3-sust-ei-vg.spec.ts`) não rodou.

## Execução

- Vitest dos 23 arquivos do delta e vizinhos (`components/ui`, `features/ajuda`, `sustentacao/ramos`, `visao-geral`, `complementares/estados`, `operacional/resumo`, `content`), `--maxWorkers=2`: 23 arquivos, 527 testes, todos passam.
- Mutação numa cópia por `git archive 753b0b2` (pasta de `mktemp -d`, `node_modules` ligado por link, worktree intocada): 13 mutantes novos, 10 morreram, 3 sobreviveram (abaixo).
- Vermelho antes do verde: não rodado (sem `forge-testes` neste projeto); cada teste novo prova-se por mutante morto: um teste que mata o mutante falha sem a implementação.

## Critério -> teste -> resultado

| Obrigação (achado ou foco da volta)                  | Teste / prova                                                            | Fronteira protegida     | Resultado                                  |
| ---------------------------------------------------- | ------------------------------------------------------------------------ | ----------------------- | ------------------------------------------ |
| A1: Ajuda e termo sem "mínimo" nem "20 itens"        | `AjudaPage.test.tsx` (texto, entrada do termo, rótulo, curto); N4 e N5   | texto da Ajuda, rótulo  | resolvido, mutantes mortos                 |
| A2: singular do selo e do `TextoInsuficiente`        | `ui.test.tsx` (n=1 e n=12); `sustentacao/ramos.test.tsx`; N2 e N3        | n = 1                   | resolvido, mutantes mortos                 |
| A3: travessão da célula sem valor                    | `nota-amostra-tabela.test.tsx` (`celula-travessao`); N1                  | valor ausente           | resolvido, mutante morto                   |
| Célula sem valor pede a nota; com valor não pede     | mesmo arquivo; N6 e N8 mortos                                            | valor ausente x presente| ok                                         |
| Texto da nota sob a tabela sem "servidor" nem mínimo | `nota-amostra-tabela.test.tsx` (texto exato); N12 morto                  | texto                   | ok                                         |
| Frase do aviso serve a qualquer `oQue` (0 a 19 itens)| `ui.test.tsx` (plural, feminino, sem `oQue`, n=12); N7 morto             | oQue ausente            | ok                                         |
| Indicador da Visão Geral sem `amostra` diz "pequena" | `visao-geral/ramos.test.tsx`; N11 morto                                  | sem `amostra`           | ok                                         |
| Subtítulo e vazio da Tendência de Sustentação        | `operacional/resumo/componentes.test.tsx`; N9 e N13 sobrevivem           | texto                   | sem prova do texto (A1 abaixo)             |
| Frase da Visão Geral "que não têm amostra pequena"   | `visao-geral`; N10 sobrevive                                             | texto                   | sem prova do texto (A2 abaixo)             |
| 20 ou mais itens: componentes seguem sem texto de 20 | grep nos componentes comuns: só comentários e constantes de layout       | n/a                     | ok                                         |
| Leitor de tela                                       | nota ligada à tabela por `aria-describedby` (`toHaveAccessibleDescription`, já no teste MOB-CA-26 com o texto novo); travessão `aria-hidden` e "amostra pequena" em texto | leitor de tela | ok |

## Mutantes (cópia por git archive)

| Id  | Mutante                                                         | Veredito   |
| --- | --------------------------------------------------------------- | ---------- |
| N1  | travessão da célula sem valor trocado por "x"                   | morreu     |
| N2  | `BadgeBase` sempre "itens"                                      | morreu     |
| N3  | `TextoInsuficiente` (Sustentação) sempre "itens"                | morreu     |
| N4  | texto da Ajuda volta "mínimo de 20 itens"                       | morreu     |
| N5  | rótulo do termo volta "Mínimo de 20 itens"                      | morreu     |
| N6  | célula sem valor deixa de pedir a nota                          | morreu     |
| N7  | sem a primeira letra maiúscula no aviso                         | morreu     |
| N8  | `CelulaInsuficiente` sem valor não usa `CelulaSemValor`         | morreu     |
| N9  | subtítulo da Tendência volta "com 20 chamados ou mais"          | sobreviveu |
| N10 | frase da Visão Geral volta "com 20 itens ou mais"               | sobreviveu |
| N11 | indicador sem `amostra` volta "Amostra insuficiente"            | morreu     |
| N12 | texto da nota volta "o servidor ... mínimo de 20 itens"         | morreu     |
| N13 | vazio da Tendência volta "teve 20 chamados ou mais"             | sobreviveu |

Os achados A1 a A3 do parecer anterior estão resolvidos. A4 (telas com `n < 20` e "de 20 itens mínimos") segue como lote 2, fora deste delta.

## Achados

- A1 (recomendado) web/src/features/operacional/resumo/TendenciaSustentacao.tsx:53 · subtítulo e textos de vazio da Tendência sem teste do conteúdo (N9, N13 sobrevivem); o texto "20 chamados ou mais" poderia voltar sem queda. Teste: renderizar e exigir ausência de `/20|mínimo/`.
- A2 (recomendado) web/src/features/visao-geral/VisaoGeralPage.tsx:408 · a frase "que não têm amostra pequena" não tem teste (N10 sobrevive); o mesmo teste de ausência de `/20 itens/` cobre.
- A3 (recomendado) web/src/components/ui/SeletorLocal.tsx:85 · a aba ainda diz "(amostra insuficiente)", e `charts/SerieLinhas.tsx:124` diz "— amostra insuficiente"; a marca pede "amostra pequena". Não é o mínimo de 20; junte ao lote 2 (A4 do parecer anterior).

## Pronto?

Aprovado: nenhum bloqueante, nenhum bug aberto; nenhum texto de mínimo de 20 sobra nos componentes comuns (só comentários). A suíte inteira e o e2e ficam para o CI do PR; este parecer não afirma CI verde.
