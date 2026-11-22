---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k516-k458-k518-preferencias
commit: e5df110d
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# QA: lote do front K-516 / K-458 / K-518

Escopo: diff `b37587f..3d474bd` (11 arquivos, `web/` e `e2e/`), conferido contra os critérios dos cartões K-516, K-458 e K-518 no quadro e contra a decisão do dono de 21/11 (Restaurar padrão também volta a mostrar os marcadores). Sem pronto e sem pg, por ordem do brief; a suíte inteira fica para o CI do PR (ainda não há PR). O `Revisar-sha` do brief (`d41f972`) é a base do pedido; o head revisado é `3d474bd`, o que está no campo `commit`.

## Critério -> teste -> resultado

| Critério                                                                                   | Teste                                                                                                      | Fronteira protegida                                 | Resultado                   |
| ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------- | --------------------------------------------------- | --------------------------- |
| K-516: Mostrar nesta visita da faixa leva o foco ao link "Ver código", com 44 px em toque  | preferencias.test.tsx "A1 e A2 da UX" (K-516)                                                              | foco ao item da faixa; alvo coarse                  | passa                       |
| K-516: anúncio limpo ao mostrar; correto com marcadores escondidos                         | "A3 da UX", "A4 da UX" (K-516)                                                                             | mesmo texto repetido; seção vazia x com cartão      | passa                       |
| K-516: CA-8 com cartão em outra seção                                                      | "A1 da QA (CA-8 pela tela)"                                                                                | seção esvaziada com outro cartão visível            | passa                       |
| K-516: teclado e 44 px no navegador                                                        | e2e PREF-17, PREF-18                                                                                       | só teclado; ponteiro grosseiro a 375 px             | passa                       |
| K-516: selo Atualizando a 375 px                                                           | e2e atualizando-contraste-k450 (`test.fail` declarado: defeito conhecido, decisão da UX, fica como cartão) | altura do cabeçalho com muitos selos                | falha esperada; suíte verde |
| K-458: item dos marcadores no topo, rótulos com objeto, ajuda sem "vazio"                  | unit "A1 e A2 da UX", "A3 da review"; e2e PREF-16                                                          | ordem na página; nome do radio                      | passa                       |
| K-458: faixa com nome e aviso com marcadores escondidos                                    | unit "A4 da UX" e contraprova                                                                              | modo mostrar x esconder                             | passa                       |
| K-458: foco ao ocultar com marcadores escondidos                                           | unit "A3 da UX"                                                                                            | foco em "Mostrar todas"                             | passa                       |
| K-458: link direto a métrica oculta sem marcador                                           | unit "A5 da UX" (âncora)                                                                                   | âncora fora da grade                                | passa                       |
| K-458: falha de gravação e valor desconhecido                                              | unit "falha de gravação", "valor guardado desconhecido"                                                    | erro de salvar; entrada inválida                    | passa                       |
| K-518: Restaurar volta a mostrar marcadores, avisa no diálogo, grava                       | unit K-518 (1)                                                                                             | esconder -> mostrar                                 | passa                       |
| K-518: Desfazer devolve o Esconder                                                         | unit K-518 (2)                                                                                             | desfazer                                            | passa                       |
| K-518: marcadores já mostrados: sem aviso e sem gravação                                   | unit K-518 (3)                                                                                             | no-op                                               | passa                       |
| K-518 (revalidação): Restaurar com perfil falho e marcadores salvos mantém o erro          | unit "Restaurar padrão: perfil falha e marcadores salvam"; sonda no navegador                              | resultado de uma gravação apagando a falha da outra | passa                       |
| K-518 (revalidação): Desfazer com versão nova no perfil e marcadores salvos mantém o aviso | unit "Desfazer: perfil falha com versão nova"; sonda no navegador                                          | prioridade versão-nova > erro > salvo               | passa                       |
| K-518 (revalidação): Restaurar com perfil falho e marcadores salvos mantém o erro          | unit "Restaurar padrão: perfil falha e marcadores salvam"; sonda no navegador                              | resultado de uma gravação apagando a falha da outra | passa                       |
| K-518 (revalidação): Desfazer com versão nova no perfil e marcadores salvos mantém o aviso | unit "Desfazer: perfil falha com versão nova"; sonda no navegador                                          | prioridade versão-nova > erro > salvo               | passa                       |

## Execução

- Vitest (`src/features/preferencias`, `src/features/percepcao`, `src/components`, `--maxWorkers=2`): 17 arquivos, 362 testes, todos passam.
- E2E (`preferencias.spec.ts` e `atualizando-contraste-k450.spec.ts`, chromium, 1 worker, porta própria, `E2E_SEM_ALT=1`): 24 de 24 (o `test.fail` do selo a 375 px conta como esperado). Inclui axe a 375 e 1280 px nos dois temas.
- Teclado e leitor de tela, no navegador (sonda descartável, removida depois): com marcadores escondidos, Enter em Ocultar leva o foco a "Mostrar todas" e a região de status lê "O3 oculta. 11 de 12 métricas visíveis. ... Use a faixa de métricas ocultas no topo do painel para voltar."; Restaurar padrão por Enter abre o diálogo que cita os marcadores, o radio volta a "Mostrar marcadores (padrão)", o status diz "Padrão restaurado. O botão Desfazer segue nesta tela."; Desfazer devolve "Esconder marcadores" e o foco volta a "Restaurar padrão".
- Mutantes numa cópia por `git archive` (a worktree não foi tocada), 11 trocas, rodadas contra `preferencias.test.tsx`: 11 de 11 mortos (foco da faixa, limpeza do anúncio, gravar e desfazer marcadores no Restaurar, âncora, nomes na faixa, foco em Mostrar todas, aviso do diálogo, frase da faixa, classes de toque, ordem do item).
- Vermelho antes do verde: cada comportamento novo cai sob o mutante que o desfaz; `forge-testes --vermelho` não se aplica a este projeto.

## Observação

O e2e não tem o caminho Restaurar padrão com marcadores escondidos; ele está coberto no unitário (K-518) e na sonda manual acima, sem defeito. Não bloqueia.

## Revalidação E1.195 (delta 3d474bd..e5df110)

Delta: ProvedorPreferencias.tsx (gravar e gravarMarcadores devolvem o resultado; concluir junta as gravações e prioriza versão-nova, depois erro, depois salvo) e 2 testes novos em provedores.test.tsx. Sem pronto e sem pg; a suíte inteira fica para o CI do PR.

- Vitest (src/features/preferencias, src/features/percepcao, src/components, --maxWorkers=2): 17 arquivos, 364 testes, todos passam (362 antes, mais os 2 novos).
- E2E preferencias.spec.ts (chromium, 1 worker, porta 4391, E2E_SEM_ALT=1): 21 de 21.
- Navegador, sonda descartável (removida; setItem do perfil lançando erro sob demanda, marcadores em esconder, O10 e O7 ocultas): (a) Restaurar padrão com falha: o alerta "Não foi possível salvar suas preferências" aparece e continua após 500 ms, "Salvo neste navegador" não aparece, o radio volta a "Mostrar marcadores (padrão)", o foco vai a "Desfazer: voltar a ocultar O10, O7"; (b) Desfazer com falha: o alerta aparece e continua após 500 ms, o radio volta a "Esconder marcadores", o foco volta a "Restaurar padrão". Sem defeito.
- Mutante no delta (edição in loco, revertida; git status sem alteração em arquivo rastreado): trocar a prioridade do erro por "último resultado" mata "Restaurar padrão: perfil falha e marcadores salvam" (1 falha, 19 passam).
- Vermelho antes do verde: o mutante acima reproduz o comportamento antigo (a última gravação vencia) e o teste cai sob ele. forge-testes --vermelho não se aplica a este projeto.
