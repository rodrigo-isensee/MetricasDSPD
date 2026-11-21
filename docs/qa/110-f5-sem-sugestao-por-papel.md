---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-sem-sugestao-por-papel
commit: 4d474682e23fb9373943505c9d1a738308641574
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - F5 do K-074, sem sugestão por papel e Desfazer nas ações em massa (E2.664)

Head testado: `4d47468` (delta E2.712; a 1ª rodada foi `ee4ab85`; repositório do front, worktree `front-f5`). Só leitura exceto este arquivo; sem commit. Execução local no chromium, a partir de `e2e/`; nunca o pronto nem a suíte inteira (fica para o CI do PR). Obrigação: sai "Aplicar sugestão do meu papel"; "Restaurar padrão" e "Mostrar todas" confirmam nomeando o que muda e deixam um Desfazer sem prazo, que some quando outra mudança o tornaria destrutivo.

## Critério -> teste -> resultado
| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Sem sugestão por papel; tudo visível; Restaurar desabilitado (U4a) | `sem-sugestao-por-papel-k074-f5.spec.ts` U4a, 375 e 1280 | estado inicial limpo | ok |
| Restaurar padrão confirma nomeando O9, T5; Cancelar não muda; Desfazer sem prazo (12 s) devolve (U4b) | idem U4b, 375 e 1280 | cancelar, prazo | ok |
| Mostrar todas confirma, não mexe no padrão, Desfazer sem prazo, foco no Desfazer (U4c) | idem U4c | padrão salvo intacto | ok |
| Mostrar todas na folha de métricas; Desfazer na folha (U4d) | idem U4d | folha modal | ok |
| Axe a 375 e 1280 px (estado inicial, diálogo, pós-ação, folha) | `rodarAxe` dentro dos 4 testes; zero bloqueantes; sem rolagem horizontal | a11y, reflow | ok |
| Mostrar todas, mudar uma caixa, Desfazer some e não apaga a mudança | spec temporário (apagado): Desfazer na tela e na folha, desmarcar O9 na folha, Desfazer some, O9 segue oculta, padrão salvo `['o9','o3']` | edição posterior | ok |
| Restaurar padrão, Desfazer depois de 30 s | spec temporário (apagado): botão visível após 30 s, clique devolve `{operacional:[o9], tatico:[t5]}` | prazo | ok |
| Restaurar padrão e depois mudar uma caixa: Desfazer some | spec temporário (apagado) | edição posterior | ok |
| Nenhum aviso com cronômetro | spec temporário: zero `role=timer/progressbar/alert` e toast nas duas ações, inclusive aos 30 s | n/a | ok |
| PREF-03 (estado vazio, axe), 375/1280 x claro/escuro | `preferencias.spec.ts` | corrida de carga | ok no delta (20/20, E2.712) |

Execução: F5 spec 8/8; `preferencias.spec.ts` + `complementares.spec.ts` 47 passaram, 1 falhou (PREF-03, 1280 escuro); PREF-03 com `--repeat-each=3` (4 variantes x 3): 11 passaram, 1 falhou (375 px claro, repeat2).

## Mutantes (vitest `src/features/preferencias`, 66 testes; arquivos restaurados do backup e conferidos com diff)
- M1: retirar `setRestauracao(null)` de `definirSalvos` (manter o Desfazer do Restaurar depois de outra mudança). Morreu: `preferencias.test.tsx:120` (`queryByRole Desfazer` ainda presente), `1 failed | 65 passed`.
- M2: `podeDesfazerMostrarTodas` virar só `mostrouTodas !== null` (manter o Desfazer do Mostrar todas depois de outra mudança). Morreu: `o Desfazer some quando outro caminho muda o recorte`, `1 failed | 65 passed`.
- (Rodada `ee4ab85`.) No delta, o E2E U4b/U4c também cobre a regra "Desfazer some". Mutantes não rerrodados no delta; o vitest cobre a regra.

## Bug (resolvido no delta)
- BUG-F5-1 (média, resolvido em `4c18687`): PREF-03 intermitente (2 falhas em 16 execuções no head `ee4ab85`). Causa: `count()` das caixas rodava antes de o grupo existir. Correção: `await expect(grupo).toBeVisible()` antes de contar.

## Delta E2.712 (head `4d47468`, commits `4c18687` e `4d47468` sobre `ee4ab85`)
- A1 (PREF-03 flaky) resolvido: `preferencias.spec.ts -g PREF-03 --repeat-each 5`, chromium, 1 worker: 20 passaram, 0 falharam (eram 2 falhas em 16).
- A2 (Desfazer sumindo sem E2E) resolvido: U4b (Restaurar, depois desmarcar O3) e U4c (Mostrar todas, depois Ocultar O3) ganharam o passo, com o padrão salvo conferido. `preferencias` + `sem-sugestao-por-papel-k074-f5`, chromium, 1 worker, sem PREF-03: 22 passaram (U4a a U4d em 375 e 1280; `setTimeout(60_000)` cobre a espera de 12 s).
- À mão (spec temporário, apagado, árvore limpa), padrão com 6 ocultas: Restaurar; rótulo curto "Desfazer: voltar a ocultar O3, O9, O4 e mais 3"; Restaurar padrão desabilitado com `aria-describedby=restaurar-nada-oculto` e o texto "Nada oculto no seu padrão."; Desfazer; foco no "Restaurar padrão"; região sr-only "Voltaram a ficar ocultas: O3, O9, O4, O5, O6, T5."; Restaurar de novo apaga esse anúncio velho (0 ocorrências); desmarcar O3: o Desfazer some e a região diz só "O botão Desfazer saiu porque você mudou suas preferências."; novo Restaurar limpa também esse aviso. Nenhum anúncio velho em nenhum passo.
- Vitest `src/features/preferencias`: 3 arquivos, 75 testes passaram (eram 66; cobrem visita, seção aberta, rótulo e anúncios).

## Limites
Só chromium; sem leitor de tela real; suíte inteira no CI do PR.
