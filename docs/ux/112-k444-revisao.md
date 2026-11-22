---
contrato: 0
pedido: 112-prontos-e-recomendados
etapa: E1.210
agente: ux-designer
---

# Revisão de UX: K-444, links sozinhos com 44 px no toque (pedido 112, E1.210)

Branch `fix/112-k444-links-toque`, head e031c2b. Revisão pelo código, pelo plano de fatias (F9, ressalva E2.588) e pelas medidas do parecer de QA (`docs/qa/112-k444-links-toque.md`, E1.207). Não executei nada: cada item de acessibilidade abaixo é `lido`; as medidas de altura e o axe (zero violações) são do QA, citadas, não refeitas aqui. Sem PR: este parecer não afirma CI verde.

## Veredito

Aprovado, sem achado. Nenhuma decisão de produto fica aberta para o dono.

## 24 px no desktop e crescimento de 4 a 12 px: aceito (lido, com medida do QA)

- O piso de 24 px sem toque é o `MOB-CA-2` e o mínimo da WCAG 2.5.8 (AA). `tokens.css:139-142` o define para `.alvo`; a F9 troca justamente o alvo por largura pelo alvo por ponteiro, e passar os links sozinhos a `.alvo` é o efeito dessa troca. Os links sozinhos a 14, 16 e 20 px estavam abaixo do mínimo da norma: o desenho anterior é que estava fora do critério.
- O crescimento medido é pequeno: /ajuda 8238 para 8242, /tático 5233 para 5241, /operacional 3239 para 3251, /preferências 2700 para 2704 (0,05% a 0,4% da altura). Mesmos x e mesma largura, mesma quantidade de links, sem rolagem horizontal nova e sem violação no axe (QA).
- Efeito visual: o rodapé, o "Leia junto…", o "Veja o lead time (T1)" e o "Abrir a aba Sustentação" ficam alguns pixels mais altos, com o texto centrado (`items-center`); a linha dos pares fica um pouco mais arejada, o que ajuda o clique com mouse. Não é preciso compensar espaçamento.

## Link sozinho ou em frase em cada componente: coerente com a ressalva E2.588 (lido)

- A regra da ressalva é a estrutura: link em `<p>`, `<li>` ou `<dd>` com texto da mesma frase em volta é isento e leva `data-link-em-frase`; o resto é sozinho, com 44 px no toque e `inline-flex items-center` quando está dentro de `<p>`. O QA mostra o marcador só nos 4 componentes previstos (`BotaoMetricas`, `DialogoExportar`, `LinkO15`, `Ancora` da Ajuda; 8 links marcados em /ajuda) e os mutantes M3 e M4 provam que o teste A11Y-13 cobra a estrutura.
- Os componentes da lista da F9 (`CartaoT1`/`T4`, `LegendaPercentis`, `LegendaPrevisao`, `BlocoSustentacao`, `AvisoRegistroIncompleto`, `AvisoCriterio`, `Rodape`, `Erros`) são todos ação de fim de bloco ou item de lista: sozinho é a classificação certa. Marcar algum deles como "em frase" para fugir dos 44 px seria o desvio a recusar; não há caso.
- Heurística de consistência (4): o mesmo tipo de link (chamada ao fim de um bloco) agora tem o mesmo alvo em todos os painéis.

## Link "Preferências" da Visão geral (`VisaoGeralPage.tsx:321`): sozinho está correto (lido)

- O texto é "As preferências de métricas valem para os painéis. Esta tela mostra tudo." e depois o link. A frase anterior termina em ponto: pela ressalva, isso não conta como a mesma frase, então o link é uma chamada sozinha ao fim do parágrafo e leva `alvo inline-flex items-center`. Classificá-lo em frase exigiria reescrever o texto para que a palavra "Preferências" fizesse parte da oração; não vale o custo e mudaria microcopy sem pedido.
- Na lista do plano o link é o do `VisaoGeralPage.tsx:245` ("faltam `.alvo` e `inline-flex items-center`"): a linha 244-246 do head (`cfg.link` na lista de estimativas) segue como item de lista com `.alvo`; o de `:321` é outro link do mesmo arquivo, de mesma natureza, que o K-444 corrigiu junto. Aceito como extensão natural da regra, não como desvio de escopo.
- A recomendação do QA (A1: medir a Visão geral no e2e, hoje só vitest) é pertinente; concordo, é cobertura de teste, não problema de interface. Fica com o QA.

## "Pular para o conteúdo" cabe na exceção da WCAG 2.5.8? Sim, e a medida de 24x16 não é a do estado visível (lido)

- O link é `sr-only-focusable` (`AppShell.tsx:86`; `tokens.css:190-197`): fora do foco tem 1x1 px, cortado, e só aparece com foco de teclado (`fixed left-2 top-2`, `px-3 py-2`). Quem usa só toque não o alcança (não há foco sem teclado), então não é alvo de ponteiro; quem usa teclado ou leitor de tela o aciona sem ponteiro.
- Quando visível, o tamanho é o texto mais `px-3 py-2`: a caixa passa de 24 px na largura e de 16 px na altura sem o texto; com uma linha de texto fica acima de 24 px nos dois eixos (lido, sem medida: não o medi focado). Os 24x16 do QA parecem a soma só do padding.
- Mesmo que ficasse abaixo de 24 px, caberia na exceção de espaçamento (alvo subdimensionado sem outro alvo no círculo de 24 px) ou na de equivalente (a navegação por teclado já leva ao `main`); o `A11Y` do QA com axe (`target-size`) não acusou. Não pedir 44 px para ele: está fora do escopo do K-444 e não há ganho.

## Escolha de produto

Nenhuma. Os 24 px sem toque são o mínimo da norma e o plano já os previa; não há alternativa de produto a perguntar ao dono.
