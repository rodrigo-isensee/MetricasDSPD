---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k446-web-desfazer
commit: 2f4b52d69c1c1cc6c1473e13703041620b0d2320
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# QA: K-446 e K-504 (marcador no lugar, fim do Desfazer, rótulos "nesta visita")

Especificação: `docs/ux/110-k446-desfazer-e-mostrar.md` (CA-1 a CA-9). Sem PR ainda: a suíte inteira e o check `bateria` ficam para o CI do PR; não se afirma CI verde. Sem pronto e sem pg, por ordem do brief.

## Achados

- A1 (recomendado) web/src/features/operacional/resumo/componentes.test.tsx:27 · CA-9 segue sem teste no Mostrar do NumeroChave (NumeroChave.tsx:52): o mutante de tirar as classes sobrevive (146 testes passam). Marcador, Avisos e Faixa agora têm teste.

## Critério → teste → resultado

| Critério                                                           | Teste                                                                                                                                                            | Fronteira protegida                          | Resultado                    |
| ------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | ---------------------------- |
| CA-1 sem `aviso-desfazer` nem botão Desfazer                       | preferencias.test.tsx "Ocultar esta métrica deixa o marcador no lugar..."; e2e PREF-11 (`toHaveCount(0)` nos dois)                                               | ausência do elemento após o clique           | ok                           |
| CA-2 foco no Mostrar do marcador, marcador sem prazo               | mesmo teste (`toHaveFocus`) e e2e PREF-11 (`toBeFocused`); "ocultar o último cartão da página leva o foco ao Mostrar"                                            | último cartão da página; foco por teclado    | ok                           |
| CA-3 texto exato do anúncio                                        | preferencias.test.tsx (`textContent` igual ao texto da especificação); e2e PREF-11 (`toHaveText`)                                                                | texto exato, região `role="status"`          | ok                           |
| CA-4 Mostrar devolve ao padrão, preserva os outros, foco no título | preferencias.test.tsx "Mostrar do marcador devolve..." (o9 permanece, o10 sai); provedores.test.tsx (id ausente); e2e PREF-11 (padrão volta a vazio, foco no h3) | outro oculto no padrão; id ausente da página | ok                           |
| CA-5 60 s depois, marcador e Mostrar seguem, sem Desfazer          | preferencias.test.tsx "segue na tela 60 s depois" (`vi.useFakeTimers`, `advanceTimersByTime(60_000)`)                                                            | passagem do tempo (WCAG 2.2.1)               | ok                           |
| CA-6 nome exato "Mostrar {codigo} nesta visita"                    | preferencias.test.tsx "mudança de critério ... nesta visita" (nome exato); e2e PREF-13                                                                           | nome acessível exato                         | ok                           |
| CA-7 mostra só na visita, padrão intacto; recarga volta ao padrão  | preferencias.test.tsx "o ajuste da visita some na recarga" (remonta, marcador "próximas visitas"); provedores.test.tsx (alternar não grava; ocultar não promove) | recarga; padrão inalterado                   | ok                           |
| CA-8 nome "Mostrar este número nesta visita"                       | resumo.test.tsx:461 (botão do número-chave oculto)                                                                                                               | nome acessível exato                         | ok                           |
| CA-9 alvo 24/44 px nos três Mostrar                                | sem teste (A1); classes presentes no diff nos três botões                                                                                                        | ponteiro grosseiro                           | ok no código, sem teste (A1) |

Teclado (WCAG 2.1.1, 2.2.1): ocultar, foco no Mostrar do marcador, Mostrar, foco de volta ao título: coberto pelo e2e PREF-11 (foco verificado nos dois passos) e por PREF-15 (popover por teclado). Nada some por tempo: CA-5. Não emulei ponteiro grosseiro no navegador.

## Execução (local, 2 workers)

- `cd web && npx vitest run --maxWorkers=2 src/components/ui src/features/preferencias src/features/percepcao src/features/operacional/resumo` → 14 arquivos, 306 testes, todos passam.
- `cd e2e && E2E_SEM_ALT=1 E2E_PORTA=4397 npx playwright test tests/preferencias.spec.ts --project=chromium` → 18 passaram (axe de PREF-01 a PREF-03 em 1280 e 375 px, claro e escuro; PREF-11 a PREF-15).

## Vermelho antes do verde

Os testes trocados falham na base por construção: a base exibe `aviso-desfazer` e o anúncio terminava em "Desfazer"; as asserções novas (aviso ausente, texto do anúncio, foco no Mostrar, `marcador-oculta-O3`) não passam sem o código novo. Não rodei a base numa cópia.

## Mutação (refeita)

Mutante: em `ProvedorPainelPreferencias.tsx`, `ocultar` troca `persistirId(id, true)` por `definir([...ocultos, id])` (ocultar sem gravar no padrão). Resultado: 4 testes caem (CA-1/2/3 "Ocultar esta métrica...", CA-4 "Mostrar do marcador...", e em provedores.test.tsx "mostrar no lugar..." e "ocultar o que só a visita mostrava..."); mutante morto. Arquivo restaurado.

## Bugs

Nenhum.

## Revalidação (delta 853002648a0706920ba3cc85914cc2b4583b99b1..2f4b52d69c1c1cc6c1473e13703041620b0d2320)

`forge-check parecer delta` listou 4 arquivos de código/teste: FaixaAtencao.tsx, MarcadorOculto.tsx, MarcadorOculto.test.tsx, preferencias.test.tsx. Os testes novos conferem as classes `[@media(any-pointer:coarse)]:min-h-11/min-w-11` no Mostrar do MarcadorOculto, no da Faixa ("nesta visita") e no do AvisosCriterioOcultas, e o foco em "Mostrar métricas da seção" quando a seção inteira some.

Mutantes (classes tiradas de cada Mostrar, restaurado com `git show HEAD:`; vitest `--maxWorkers=2`):

| Mutante                                                                            | Resultado                                                                   |
| ---------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| tirar classes em MarcadorOculto.tsx                                                | morto: MarcadorOculto.test.tsx "alvo de 44 px (CA-9)" cai                   |
| tirar classes em FaixaAtencao.tsx                                                  | morto: preferencias.test.tsx "Pede atenção mantém o alerta..." cai          |
| tirar classes em AvisosCriterioOcultas.tsx                                         | morto: preferencias.test.tsx "mudança de critério em métrica oculta..." cai |
| tirar classes em NumeroChave.tsx                                                   | sobrevive: 146 testes passam (A1)                                           |
| ProvedorPainelPreferencias.tsx `focar` sem o `data-secao-cartoes` (foco vai ao h1) | morto: "ocultar o último cartão visível da seção leva o foco..." cai        |

Nota: na rodada do mutante de MarcadorOculto o teste de foco da seção também apareceu caído; outro agente mutava a mesma worktree em paralelo (FaixaAtencao.tsx apareceu alterado e restaurado). Não atribuo esse efeito ao mutante de classes; o mutante de foco foi refeito sozinho e morreu. Árvore de `web/` conferida limpa ao fim.

Execução: `cd web && npx vitest run --maxWorkers=2 src/components/ui src/features/preferencias src/features/operacional/resumo` → 13 arquivos, 270 testes, todos passam. Sem CI do PR ainda; a suíte inteira e o e2e ficam para o check `bateria`.

Parecer mantido: aprovado, com A1 recomendado (vira cartão depois do merge).
