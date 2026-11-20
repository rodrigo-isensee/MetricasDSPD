---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-ocultar-lembrado
commit: c4dfddd4f0183ddc1c3acce1ed77b02ae52efe60
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - Ocultar lembrado no padrão da pessoa (K-074 F2, E2.592)

Head testado: `b8acc01` (repositório do front, worktree `front-f2`), só leitura exceto este arquivo; sem commit. Execução local no chromium, de dentro de `e2e/`, só os specs pedidos (nunca o pronto nem a suíte inteira); a suíte inteira fica para o CI do PR. Obrigação de origem: fatia F2, decisão U1 (`docs/ux/110-k074-k075-fatias.md`, linha F2).

## Critério -> teste -> resultado
| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| U1: Ocultar grava no padrão e o marcador diz "oculta no seu padrão", nunca "nesta visita" | `ocultar-lembrado-k074-f2.spec.ts` F2-U1, a 1280x800 e 375x667 | texto do marcador | ok (2/2) |
| U1: recarregar mantém oculta; Mostrar do marcador devolve e continua visível após recarregar | mesmo spec | persistência entre cargas | ok |
| Gravação só do que foi ocultado (`paineis.operacional.ocultar == ['o3']`) | mesmo spec, leitura do localStorage | conteúdo gravado | ok |
| Sem rolagem horizontal a 375 px | mesmo spec | largura mínima | ok |
| PREF-11 segue valendo sem o `toBeNull` (nada vai para a URL; foco; Desfazer) | `preferencias.spec.ts` inteiro mais o spec novo: 20/20 passaram | URL, foco | ok |
| Borda: duas métricas ocultas, recarregar, mostrar uma | spec temporário (apagado): storage `[o3,o4]`, recarrega, faixa "2 métricas ocultas: O3, O4", Mostrar O3, storage `[o4]`, recarrega: O3 visível, O4 segue oculta | lista com mais de um item | ok |
| Borda: Mostrar pela faixa "Pede atenção" numa métrica oculta no padrão | spec temporário: botão "Mostrar O2 nesta visita"; O2 aparece na visita, storage fica `[o1,o2,bloqueados]`; após recarregar O2 volta oculta ("3 métricas ocultas: O2, BLOQUEADOS, O1") | visita x padrão | ok: coerente com o rótulo "nesta visita" |
| Borda: limpar o localStorage | spec temporário: ocultar O3, `localStorage.clear()`, recarregar: O3 visível, sem marcador; ocultar de novo grava `[o3]` | estado vazio / reinício | ok |
| Acessibilidade do marcador a 375 e 1280 px | axe (tags WCAG 2.2 AA) na página inteira e só no marcador, com o marcador "no seu padrão": `bloqueantes` vazio nos 4 casos; altura do marcador 40 px (1280) e 82 px (375, texto em duas linhas) | crítica/séria | ok |

## Mutante
Mutante: em `web/src/features/preferencias/ProvedorPainelPreferencias.tsx`, a linha `definirSalvos(painel, prox)` do `persistir()` trocada por comentário; restaurado com `git show HEAD:<arquivo> > <arquivo>` (`git status` limpo depois).
Saída: `F2-U1 [375x667]` e `F2-U1 [1280x800]` falharam: `expect(locator).toContainText: Expected substring: "oculta no seu padrão"`, `element(s) not found`. Morreu (2/2).
Nota: a queda ocorre na primeira asserção (marcador antes de recarregar), antes do `page.reload()`; o trecho de recarregar fica provado pela gravação no storage, não isolado por este mutante.

## Observações
- Item que ocupa sozinho uma seção (O4 em "Fluxo") ou seção com todos os cartões ocultos: aparece "Todas as métricas desta seção estão ocultas" e "Mostrar métricas da seção", não o marcador por cartão. É o comportamento da F1, não regressão.
- A linha F2 da fatia cita também U2 (opção em Preferências para esconder os marcadores). O commit não toca `PreferenciasPage.tsx` nem `fonte.ts`; este parecer cobre só o que o commit entrega (U1).

## Revalidação depois das duas voltas (E2.603)
Head testado: `b3fae28` (`4485fdf`: Ocultar e Mostrar gravam só o id clicado; `b3fae28`: Desfazer restaura padrão e visita de antes). Chromium, de dentro de `e2e/`, só os specs pedidos; a suíte inteira fica para o CI do PR. O parecer segue `aprovado`; as seções acima valem para o head `b8acc01`.

| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Regressão: U1 e PREF-11 a PREF-15 | `ocultar-lembrado-k074-f2.spec.ts` mais `preferencias.spec.ts`: 20/20 | texto do marcador, URL, foco | ok |
| Promoção: ajuste da visita não vira padrão | spec temporário (apagado) `promocao`: caixa Métricas desmarca O3 (O3 some na visita), Ocultar O2 (diária), storage `[o2]`, recarrega: O3 visível e caixa O3 marcada | visita x padrão | ok |
| Perda: Mostrar todas e Ocultar não apagam o padrão | `perda`: padrão `[o5]`, Mostrar todas, Ocultar O2, storage `[o2,o5]`, recarrega: faixa "O5" oculta, O2 oculto, caixa O5 desmarcada, storage `[o2,o5]` | lista salva com mais de um item | ok |
| Desfazer restaura padrão e visita | `desfazer`: padrão `[o5]`, Mostrar O5 pela caixa (storage segue `[o5]`), Ocultar O5, Desfazer, recarrega: O5 oculto, storage `[o5]` | padrão que já continha o item | ok |

O2 só existe na cadência diária e O3/O5 na semanal; o spec temporário trocou de cadência pelo seletor (a visita é estado em memória e sobrevive à troca). Em "Mostrar O5 nesta visita" usei a caixa Métricas: a faixa "Pede atenção" não lista O5.

Mutante (voltar a gravar o recorte da visita): em `web/src/features/preferencias/ProvedorPainelPreferencias.tsx`, `definirSalvos(painel, com(salvos))` trocada por `definirSalvos(painel, com(lista))`; restaurado (`git checkout --`, `cmp` igual à cópia). Saída:
- vitest `provedores.test.tsx`: 2 falharam, 6 passaram. A1 (teste de perda): `expected { operacional: { ocultar: [ 'o2' ] } } to deeply equal { operacional: { ocultar: [ …(2) ] } }`; U1: `[ 'o3' ]` esperado `[]`. Morreu.
- spec temporário: `perda` e `promocao` falharam, `desfazer` passou. Morreu.

## Delta depois da terceira volta (E2.611)
Head testado: `c4dfddd` (K-446: o aviso Desfazer saiu; o marcador no lugar do cartão é o desfazer sem prazo; os Mostrar de visita ganham o rótulo "nesta visita"). Chromium, de dentro de `e2e/`; nunca o pronto nem a suíte inteira (fica para o CI do PR). O parecer segue `aprovado`; as seções acima valem para os heads anteriores.

| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Regressão: U1, perda, promoção e PREF-01 a PREF-15 | `ocultar-lembrado-k074-f2.spec.ts` mais `preferencias.spec.ts`: 22/22 | texto do marcador, URL, foco, padrão x visita | ok |
| K-446 CA-5 no navegador: ocultar e esperar mais de 10 s | spec temporário (apagado), espera de 12 s a 1280 e 375 px: marcador e "Mostrar O3" seguem; sem `aviso-desfazer` e sem botão "Desfazer" | fim do prazo de 10 s | ok (2/2) |
| Mostrar no marcador | mesmo spec: O3 volta, marcador some, padrão salvo `[]`, recarregar mantém O3 visível | tira do padrão | ok (2/2) |
| Mostrar nesta visita pela nota de critério | spec temporário: padrão `[o9]`, nota "Mostrar O9 nesta visita": O9 aparece sem marcador, padrão segue `[o9]`; recarregar: O9 oculto e na faixa de ocultas | visita x padrão | ok (2/2) |
| Acessibilidade a 375 e 1280 px | axe (WCAG 2.2 AA), com o marcador e com a nota de critério: sem violação crítica ou séria nos 4 casos | crítica/séria | ok |

Desvio do brief: o brief cita O5, mas a nota de critério só existe para O7, O9 e O10 (versão de critério da fixture; sondado ocultando todas as métricas); usei O9. O5 oculto não gera nota.

Mutantes sobre `ProvedorPainelPreferencias.tsx` (restaurado com `cp` da cópia; `git status` sem alteração rastreada):
- M1, o aviso Desfazer volta com timer de 10 s (estado `aviso`, `setTimeout` de 10_000, `aviso-desfazer` com botão Desfazer): `preferencias.test.tsx`: 1 falhou, 43 passaram. Caiu o teste CA-1 a CA-4 (aviso presente logo após ocultar). O teste do CA-5 (relógio falso, 60 s) sobreviveu: com o aviso expirando em 10 s ele já sumiu aos 60 s. Morreu pelo CA-1, não pelo CA-5.
- M2, o aviso com timer de 120_000: o CA-5 falhou (`expect(element).not.toBeInTheDocument()`). Morreu pelo CA-5.
Leitura: o CA-5 só pega o aviso que dura mais de 60 s; o aviso de 10 s, como era, é pego pelo CA-1. Juntos cobrem a volta do aviso; a prova pedida (CA-5 cair com o aviso com timer) vale com prazo acima de 60 s.

## Achados
- A2 (recomendado) e2e/tests/ocultar-lembrado-k074-f2.spec.ts:1 · perda e promoção só têm teste unitário (provedores.test.tsx); levar os dois casos para o E2E, que prova o recarregar.
- A1 (recomendado) web/src/features/preferencias/ProvedorPainelPreferencias.tsx:84 · a fatia F2 lista U2 (item "Marcadores de métricas ocultas: mostrar / esconder" nas Preferências) e o commit entrega só U1; confirmar se U2 é outra fatia ou se falta.
