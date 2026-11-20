---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-k443-isencao-link
commit: 5a82d1efe5a6c84c280e3c582698daf52e782e28
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Review: isenção do alvo de 44 px para link em frase (K-443, 110-ship-to-production, E2.589; delta E2.594)

Diff revisado: `git diff origin/develop...HEAD` (`09e19a5b..3cc8ca42`), 2 arquivos, +5 linhas, nenhuma remoção: `docs/ux/compatibilidade-mobile-tablet/02-propostas.md:196-198` (ressalva, critério e aplicação sob `MOB-CA-1`) e `docs/ux/110-k074-k075-fatias.md:106` (efeito na F9). Front lido em `/home/rodrigoisensee/MetricasDSPD-wt/front-f9a` (head `e99decc6`, outro repositório), só leitura.

## O que foi conferido

- **Critério testável sem lista de arquivos:** sim na forma. O `A11Y-13` exclui pelo marcador `data-link-em-frase`, não por arquivo, e a regra estrutural (`<p>`, `<li>` ou `<dd>` com texto da mesma frase; "na dúvida, link sozinho") dá para conferir no DOM. O marcador, porém, é posto à mão: nada impede marcar um link sozinho para escapar da medição (A5).
- **WCAG 2.5.8:** a isenção cabe na exceção "Inline" ("the target is in a sentence or its size is otherwise constrained by the line-height of non-target text"). A justificativa do piso de 24 px está errada (A4).
- **Classificação no front** (`front-f9a/web/src`):
  - `Calibracao` (`components/ui/Calibracao.tsx:92-104`): link irmão do `<p>`, item de `flex`, com `.alvo`; item de flex é bloquificado, então o `min-height` vale. Link sozinho, confere.
  - `SemDadosDaFonte` (`features/coleta/SemDadosDaFonte.tsx:9-21`): item de `flex flex-col`, `.alvo`. Link sozinho, confere.
  - `BotaoMetricas` (`features/preferencias/BotaoMetricas.tsx:86-90`) e `DialogoExportar` (`features/exportar/DialogoExportar.tsx:171-175`): "... se edita em [Preferências]." dentro de `<p>`. Em frase, confere.
  - `LegendaPercentis` (`components/ui/LegendaPercentis.tsx:33-35`) e `LegendaPrevisao` (`components/ui/LegendaPrevisao.tsx:15-17`): **têm link** ("O que é percentil?", "O que é Monte Carlo?"), com `.alvo`, dentro de `<p>` depois de um separador `·`. A busca do autor rodou no `web/src` do repositório do back (só há `components/charts/Legenda.tsx` lá), não no front (A1).
  - `Rodape` (`app/Rodape.tsx:19-26`): dois links num `<p className="flex gap-4">`, sem texto em volta: itens de flex, link sozinho pelo próprio critério (A2).
  - `AvisoCriterio` (`components/ui/AvisoCriterio.tsx:45-47`): link irmão do `<ul>`, fora de `<p>`, ação que fecha o bloco: link sozinho (A2).
  - `Erros` (`app/Erros.tsx:6-12`): "Ir para a Visão geral", item de `flex flex-col` irmão do `<h1>`: link sozinho (A2).
  - `VisaoGeralPage` (`features/visao-geral/VisaoGeralPage.tsx:243-248`): "Esta tela mostra tudo. [Preferências]": o link é frase própria depois do ponto, sem texto da mesma frase; pela regra "na dúvida, link sozinho" não é isento (A3).
- **Escopo:** só documento de UX; sem código, sem teste. Suíte: não se aplica.

## Achados da rodada E2.589 (resolvidos na volta E2.590; registro)

- A1 (resolvido) docs/ux/compatibilidade-mobile-tablet/02-propostas.md:198 · "LegendaPercentis e LegendaPrevisao não têm link" é falso no front: components/ui/LegendaPercentis.tsx:33 e LegendaPrevisao.tsx:15 têm Link .alvo inline em <p> após "·"; a busca foi no web/src do back. Classificar os dois (o mesmo erro está em 110-k074-k075-fatias.md:106).
- A2 (resolvido) docs/ux/compatibilidade-mobile-tablet/02-propostas.md:198 · Rodape (app/Rodape.tsx:19, itens de <p class="flex">, sem texto), AvisoCriterio (AvisoCriterio.tsx:45, irmão do <ul>) e Erros (app/Erros.tsx:10, item de flex-col) são link sozinho pelo critério da linha 197, não em frase; com o marcador escapariam do A11Y-13.
- A3 (resolvido) docs/ux/compatibilidade-mobile-tablet/02-propostas.md:197 · "texto da mesma frase" não diz se separador "·" ou frase anterior terminada em ponto contam (LegendaPercentis:33, VisaoGeralPage.tsx:245). Definir; pela regra "na dúvida", link após "·" ou após ponto final é sozinho e precisa de display inline-flex para o .alvo valer.
- A4 (resolvido) docs/ux/compatibilidade-mobile-tablet/02-propostas.md:196 · "cumprem o piso de 24 px (altura de linha de 20 px mais o espaçamento da frase)" não procede: link inline em text-sm tem caixa de ~20 px e a 2.5.8 o isenta, não o mede. Trocar por "isento pela exceção Inline; sem mínimo de tamanho" (idem fatias.md:106).
- A5 (resolvido) docs/ux/compatibilidade-mobile-tablet/02-propostas.md:198 · O marcador data-link-em-frase é manual e pode isentar link sozinho. Pedir ao A11Y-13 que confira, em todo marcado, pai <p>/<li>/<dd>, display inline e nó de texto irmão não vazio; aí o critério vira verificação, não leitura.

Parecer da rodada E2.589 (head `3cc8ca42`): reprovado por A1 a A3; volta ao `ux-designer`.

## Delta da volta E2.590 (E2.594)

`forge-check parecer delta` lido: intervalo `3cc8ca42..5a82d1ef`, "delta: nenhum arquivo do domínio mudou" (o commit só muda documento de UX). Revisto só o último commit (`git show 5a82d1ef`): `02-propostas.md:196-215` (`MOB-CA-1`) e `110-k074-k075-fatias.md:106`. Front relido só nos pontos citados, em `front-f9a/web/src` (head `e99decc6`).

- **A1 resolvido.** `LegendaPercentis.tsx:32` e `LegendaPrevisao.tsx:16` passam a link sozinho (depois de `·`), com a falta de `inline-flex items-center` anotada; confere: os dois são `<Link className="alvo ...">` inline dentro de `<p>`.
- **A2 resolvido.** `Rodape.tsx:20/23` (itens de `<p class="flex gap-4">`), `AvisoCriterio.tsx:45` (item do `<div class="flex flex-wrap">`) e `Erros.tsx:10` (item de `flex-col`): link sozinho, sem `.alvo`; confere.
- **A3 resolvido.** As três regras (ponto médio e frase terminada em ponto separam; dois-pontos, vírgula e conjunção continuam) e o teste prático decidem os casos; `VisaoGeralPage.tsx:245` ("Esta tela mostra tudo. [Preferências]", só `text-acento underline`) fica sozinho, faltando `.alvo` e `inline-flex`; confere. A condição de CSS (`min-height` não vale em `inline`) está correta.
- **A4 resolvido** nos dois arquivos: a exceção "Inline" isenta de tamanho, sem piso de 24 px.
- **A5 resolvido.** O `A11Y-13` confere, em todo link marcado, pai direto `<p>`/`<li>`/`<dd>`, `display` inline e texto irmão não vazio; o marcador deixa de ser atalho.
- **Nova classificação conferida.** Link sozinho: `FrescorFonte.tsx:82` (item de `<p class="flex">`, já com `.alvo`). Em frase: `BotaoMetricas.tsx:87` (dentro de `Dialog.Description`, `<p>`, "... se edita em [Preferências]."), `DialogoExportar.tsx:172` ("... ou em [Preferências]."), `LinkO15` (`comuns.tsx:32`, `<a>` filho direto do `<p>` de `Leia`; usos `fluxo.tsx:370/492`, "Leia junto com [...].", e `CartaoO27.tsx:121`, "no mesmo painel: [...].") e `Ancora` (`AjudaPage.tsx:15`, termos no meio do `<p>` das linhas 60-66). Todos passam na estrutura do A5.
- **Os quatro não lidos pelo autor não abrem buraco.** `NumeroChave.tsx:150`, `BlocoFluxo.tsx:140/146`, `FaixaAtencao.tsx:203` (`cls`) e `NavegacaoGlobal.tsx:33` (`cls`) já são `alvo inline-flex items-center`. O critério também não tem buraco por construção: o `A11Y-13` mede todo link sem marcador, e só o marcador isenta. O que falta é completar a lista da F9 (A6).

## Achados

- A6 (recomendado) docs/ux/compatibilidade-mobile-tablet/02-propostas.md:200 · "lendo cada arquivo" não procede: ficam fora da lista links sozinhos sem 44 px efetivos, AvisoRegistroIncompleto.tsx:82 (após "topo.", sem .alvo), BlocoSustentacao.tsx:57 (após "diferir."), CartaoT1.tsx:135 e CartaoT4.tsx:125 (.alvo sem inline-flex em <p>). Somar à lista da F9 (fatias.md:106).

## Parecer

**Aprovado** no head `5a82d1ef`. A1 a A5 resolvidos e conferidos no front; a reclassificação dos onze links citados está certa e as regras novas decidem os casos de fronteira. O A6 não bloqueia: os quatro links omitidos não têm marcador, então o `A11Y-13` os mede e os reprova na F9 até ganharem `.alvo` e `inline-flex`; nenhum escapa da medição. Vira cartão depois do merge (ou entra como escopo da F9). CI: não se aplica (sem PR; só documentação).
