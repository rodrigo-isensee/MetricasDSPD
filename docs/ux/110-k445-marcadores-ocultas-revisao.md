# K-445 (F2b) · Revisão de UX: marcadores de métricas ocultas (U2)

Data: 2026-11-20. Autor: ux-designer. Branch `feature/ux-marcadores-ocultas`, head `2d890f8`. Referência: item U2 e fatia F2 de `docs/ux/110-k074-k075-fatias.md` (decisão U2: "sempre visível, com opção nas Preferências para desligar os marcadores"; padrão mostrar; linha do topo continua contando).

Todas as constatações são `lido` (leitura do código em `web/src`, sem execução). Contraste, leitor de tela e alvos não foram medidos; o QA mede (`@axe`). Suíte e CI do head: não verificados por mim (sem PR consultado); a aprovação final depende do CI do head todo verde, e2e incluso.

## Veredito

Aprovado com ressalvas. O que U2 pede está entregue e coerente: opção nas Preferências, padrão "mostrar", persistência separada e tolerante a valor inválido, métrica oculta continua contada na linha do topo, anúncio diferente por modo. Os achados abaixo são de descoberta e de orientação, nenhum quebra a decisão do dono.

## Conferência por ponto pedido

| Ponto | Resultado | Evidência (`lido`) |
| --- | --- | --- |
| Rótulo do item | Adequado: "Marcadores de métricas ocultas" nomeia o objeto na linguagem da tela | `PreferenciasPage.tsx:94` |
| Posição do item | Ressalva (A1): fica depois de todos os grupos de painel e antes de "Restaurar padrão", com o mesmo peso visual de um painel | `PreferenciasPage.tsx:232-236` |
| Radios | Corretos como controle (fieldset + legend, `name` comum, alvo `.alvo`, texto de ajuda associado); rótulo curto demais (A2) | `PreferenciasPage.tsx:90-114` |
| O que a pessoa entende ao esconder | Texto de ajuda diz o efeito e a saída ("a linha no topo continua dizendo quantas estão ocultas e deixa mostrá-las de novo"); ressalvas A3 e A4 | `PreferenciasPage.tsx:95-98`, `FaixaOcultas.tsx` |
| Linha do topo | Cumpre U2 (conta e oferece "Mostrar todas") mesmo com marcadores escondidos; lista só códigos (A4) | `FaixaOcultas.tsx:14-25`, `CartaoMetrica.tsx:469-471` |
| Anúncio ao ocultar | Texto certo por modo, mas o foco não acompanha o texto no modo "esconder" (A3) | `ProvedorPainelPreferencias.tsx:133-151` e `17-29` |

## Achados

- A1 (recomendado) web/src/features/preferencias/PreferenciasPage.tsx:235 · O item fica no fim de uma página longa (um grupo por painel) e igual a um painel (legend `text-lg`); é difícil de achar e o "Salvo neste navegador" aparece mais abaixo. Subir para antes dos grupos, com legend menor.
- A2 (recomendado) web/src/features/preferencias/PreferenciasPage.tsx:86 · Radios "Mostrar" e "Esconder" dependem da legend para dizer o quê; lidos soltos (leitor de tela, teste, busca) são ambíguos. Rotular "Mostrar marcadores" e "Esconder marcadores" e indicar "(padrão)" no primeiro.
- A3 (recomendado) web/src/features/preferencias/ProvedorPainelPreferencias.tsx:22 · Com marcadores escondidos, ao ocultar um cartão o foco cai no "Mostrar métricas da seção" ou no h1 (topo da página), mas o anúncio manda usar a faixa. Focar o botão "Mostrar todas" da faixa, que é a saída anunciada.
- A4 (recomendado) web/src/features/preferencias/FaixaOcultas.tsx:20 · Com marcadores escondidos a faixa é a única marca na tela e lista só códigos ("O2, O5"); o nome vem na F3. Enquanto isso, ao menos trazer o nome ("Idade do trabalho (O2)") neste modo e dizer que os marcadores estão escondidos.
- A5 (recomendado) web/src/components/ui/CartaoMetrica.tsx:471 · Com marcadores escondidos o cartão some sem o `id` de âncora; link direto a uma métrica oculta (`/operacional#o3`) chega a lugar nenhum e sem explicação. Mostrar o marcador só na chegada por link ou avisar na faixa.

## Fora desta revisão

Texto "oculta nesta visita" e "fica assim nas próximas visitas" já seguem F2. "Usar minhas preferências" segue na faixa (`FaixaOcultas.tsx:24`) e o aviso flutuante não aparece neste código; ambos são da F1, não da F2b.
