# Revisão de UX da F9b (K-074) — mob-fundamentos-b

Pedido 110, E2.643. Branch revisada: `feature/mob-fundamentos-b` do front, head `bed3930`, worktree `/home/rodrigoisensee/MetricasDSPD-wt/front-f9b`. Contra a linha F9 de `docs/ux/110-k074-k075-fatias.md` (MOB-CA-5, D-1 = a). Só leitura do código; nenhuma medição (tudo abaixo é `lido`, o QA mede em `celular-chromium`, `celular-webkit`, `tablet-webkit`).

## Veredito

Aprovado com dois achados recomendados. Nenhum bloqueante.

## 1. D-1 = a: nada fixo abaixo de 600 de altura

- `tokens.css:6` define a variante `fixavel` como `(min-width: 48rem) and (min-height: 37.5rem)`: largura >= 768 E altura >= 600. `lido`.
- Cabeçalho: `AppShell.tsx:102` usa `fixavel:sticky fixavel:top-0`; abaixo do limiar rola com a página. `lido`.
- Índice: `IndiceDeSecoes.tsx:42` usa `fixavel:sticky fixavel:top-[var(--h-cabecalho)]`, só com `fixo` (Apontamento). `lido`.
- `scroll-padding-top` só soma `--h-cabecalho` + `--h-indice` dentro da mesma consulta (`tokens.css:117-121`); fora dela fica 1rem, então o foco por Tab não é escondido por elemento que não existe (WCAG 2.4.11). `lido`.
- `BarraFiltros` já não é sticky (`filtros-componentes.test.tsx:298`). `lido`.
- Bônus: zoom de 200% em tela de 1280x800 vira 640x400 CSS e cai fora do limiar, então o cabeçalho deixa de ser fixo (reflow, WCAG 1.4.10). Bom.
- `useAlturaCss` mede a altura real e remove a variável ao desmontar; sem descompasso com cabeçalho de duas linhas.
- Outros `fixed`: skip link (aparece só no foco), diálogos e gavetas modais com `max-h-[90dvh]` ou similar (`DialogoExportar`, `BarraFiltros`, `BotaoMetricas`, `NavegacaoGlobal`, `PreferenciasPage`). São sobreposições modais, não barra fixa de leitura; atendem D-1. Exceção no A1.

## 2. Nota "Amostra insuficiente: com menos de 20 itens a estatística não é publicada"

- Texto de `NotaAmostraTabela.tsx:5` é exatamente o decidido, com `MINIMO_AMOSTRA` (20) vindo de `@metricas-dspd/contratos`, sem número solto. `lido`.
- Uma vez por tabela: cada `TabelaDados` cria o próprio registro (`useNotaDaTabela`, `Set` de ids) e renderiza `{temNota && <NotaAmostraTabela/>}` uma vez (`TabelaDados.tsx:123`), qualquer que seja o número de células. Duas tabelas no mesmo cartão (Apontamento) mostram uma nota cada, o que é o esperado ("por tabela"). `lido`.
- Posição: sob a tabela, fora da `RegiaoRolavel`, portanto não some com a rolagem horizontal e antes do "Expandir". `lido`.
- Só aparece se há célula visível com amostra insuficiente: com `limite`, linhas cortadas não registram. Correto.
- Associação: a tabela ganha `aria-describedby` apontando para a nota (`TabelaDados.tsx:57`); a célula não depende mais de `title` (`AmostraInsuficiente.tsx:132-143`), equivalente no toque e no teclado. `lido`.
- Contraste: `text-texto-2` (#4a5365 sobre #fff, #aab3c5 sobre #0f1420) passa de 4.5:1 a olho pelos tokens; `lido`, não medido.
- `CelulaInsuficiente` só é usada dentro de `TabelaDados` nos arquivos conferidos (Apontamento, O3, sustentação complementar); fora de uma tabela `usePedirNota` não faria nada e a explicação sumiria. Conferido por leitura nos usos listados; um uso futuro fora de tabela não teria nota (A2).

## Achados

- A1 (recomendado) web/src/features/preferencias/ProvedorPainelPreferencias.tsx:184 · O aviso "desfazer" é `fixed bottom-4` em qualquer altura. Em celular deitado (~375 de altura) cobre cerca de um quarto da tela e pode esconder o foco. Contraria D-1 = a até a F1 removê-lo (fatias.md linha 89); manter F1 logo após a F9b, ou só fixar com `fixavel:`.
- A2 (recomendado) web/src/components/ui/NotaAmostraTabela.tsx:40 · Nota em `text-xs` (12 px), a regra mais importante de leitura de estatística. Subir para `text-sm`. Opcional: o teste da QA deve cobrir `CelulaInsuficiente` fora de `TabelaDados`, que hoje ficaria sem nota.
