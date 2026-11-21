---
contrato: 0
pedido: 112-prontos-e-recomendados
etapa: E1.136
agente: ux-designer
---

# Revisão de UX: K-497 (pedido 112, E1.132 e E1.136)

Branch `fix/112-k497-atualizando`, head bdcaf3a. Revisão pelo código e pelos testes, sem execução: todo item de acessibilidade abaixo é `lido`, nenhum é `medido`. Sem PR; este parecer não afirma CI verde (a suíte fica para o CI do PR).

## Veredito

Aprovado, sem achado bloqueante. Os dois pontos que recomendei na revisão do K-450 (A1 e A4) estão resolvidos. Um recomendado novo, de baixa severidade, sobre o deslocamento.

## A1 (sinal único de 2 px): resolvido (lido)

- `CartaoMetrica.tsx:417-429`: depois de 150 ms de demora, a barra traz o trilho de 2 px e o texto "Atualizando..." (`text-xs text-texto-2`, 4,5:1 como os demais textos secundários). A atualização deixa de depender só de um sinal visual de 2 px (WCAG 1.4.11 e 1.4.1: há texto, não só forma).
- O texto é a constante `TEXTO_ATUALIZANDO` (`:140`), a mesma do cartão recolhido (`:155`): consistência entre estados (heurística 4).
- A barra é `aria-hidden`; quem usa leitor de tela continua servido pelo `aria-busy` do cartão e pela região única "Atualizando painel / Painel atualizado" do `ContextoPainel`, sem anúncio duplicado (lido).
- Movimento reduzido: o trilho tem `motion-reduce:animate-none` e o texto sustenta o sinal parado (lido; teste em `componentes.test.tsx:861-864`).
- Testes: `componentes.test.tsx:859-866` (barra com o texto, trilho sem animação com movimento reduzido, sem `.opacity-80`) e `:889` (barra some ao terminar); o e2e `atualizando-contraste-k450.spec.ts:52` confere o texto com a barra de pé. A medição de contraste com axe é do QA (`@axe`).

## A4 (rótulo com três ou mais resumos): resolvido (lido)

- `ContextoPainel.tsx:142-146`: com mais de dois itens sai "a, b e c" (vírgula nos anteriores, "e" no último); com dois, "a e b".
- `avisos-agrupados.test.tsx:52-63` cobre os dois casos de três (sem palavra comum e com palavra comum: "calibração do BusinessMap, do Acelerato e do ERP"); o caso de dois segue em `:65`.

## Pergunta do brief: texto abaixo do trilho ou sobreposto?

Recomendo manter abaixo do trilho (aceitável), não sobrepor.

- Sobrepor esconde o que a pessoa está lendo: a barra cairia sobre a frase de leitura ou o topo do gráfico, e o texto ficaria ilegível sobre conteúdo (contraste 1.4.3 dependente do fundo). Seria troca de um problema pequeno por um maior.
- O deslocamento só ocorre depois de 150 ms e é pontual: aparece e some com a atualização. Resposta rápida (a maioria) não move nada.
- Tamanho: pelo código o bloco ocupa cerca de 26 px, não 20 (margem de 4 px da barra + trilho de 2 + espaço de 4 + linha de `text-xs` de 16). Aceitável do mesmo modo.
- Efeito colateral a conhecer (sem achado): a leitura e o gráfico descem na entrada da barra e sobem na saída. Quem estiver com o ponteiro sobre um controle do corpo no instante pode errar o alvo. O risco é baixo (o cartão está em atualização, sem dado novo para decidir) e o cartão mantém o conteúdo anterior.

## Achados

- A1 (recomendado) `web/src/components/ui/CartaoMetrica.tsx:417` · o bloco da barra entra no fluxo e desloca a leitura e o gráfico uns 26 px (não 20) na entrada e na saída; aceito. Se o QA ou o dono virem o salto incomodar, trocar por chip "Atualizando..." na linha dos selos (`selos-<código>`, que quebra linha sem reserva) em vez de reservar altura, que moveria todo refresh rápido. **Resolvido na volta (head 96867ae), ver a revalidação abaixo.**

## Revalidação do delta bdcaf3a..96867ae (E1.136)

Revisão pelo código e pelos testes, sem execução: tudo `lido`, nada `medido`. Sem PR; sem afirmar CI verde (a suíte, e2e incluso, fica para o CI do PR).

### Veredito

Aprovado, sem achado bloqueante. O selo atende à alternativa que recomendei (A1) e, nos casos que o e2e cobre, nada se desloca. Um recomendado novo, de baixa severidade, sobre a quebra de linha em largura estreita.

### Conferido (lido)

- Selo (`CartaoMetrica.tsx:321-329`): o texto "Atualizando..." saiu do fluxo do corpo e virou chip na linha `selos-<código>`, depois de `SeloOrigem`, com a constante `TEXTO_ATUALIZANDO` (a mesma do recolhido, `:155`). É a alternativa que o A1 pedia. Só aparece com `!recolhido && demora` (150 ms): resposta rápida não mostra nada. Recolhido, o texto segue na linha de resumo.
- Sem deslocamento vertical no caso comum: o corpo do cartão não ganhou nenhum bloco. A linha dos selos tem altura dada pelo `ChipFonte` (`Chips.tsx:6`: `text-sm`, 20 + 4 + 2 = 26 px, sempre presente) e, com base, `min-h-6` (24 px). O selo (`text-xs`, 16 + 4 + 2 = 22 px) é menor que o chip da fonte: entrar e sair na mesma linha não muda a altura (lido, por conta de classes; não medi).
- Trilho (`:427-433`): voltou a `absolute inset-x-0 top-0 h-0.5` dentro do `relative mt-1` do corpo; fora do fluxo, não ocupa altura. Cor `bg-acento`, sem troca de cor de texto. `motion-reduce:animate-none` presente: parado, o sinal fica no selo em texto (WCAG 1.4.1, não só forma/cor; 2.3.3 respeitado).
- Acessibilidade: selo e trilho `aria-hidden`; o cartão mantém `aria-busy` e a região única "Atualizando painel / Painel atualizado" (`ContextoPainel.tsx:88`), sem anúncio duplicado. O selo não é focável e não cria alvo de toque. Texto `text-texto-2` como os demais secundários (contraste 4,5:1 a medir pelo QA com axe; o e2e `atualizando-contraste-k450.spec.ts:102-108` o faz com o selo de pé).
- Testes: `componentes.test.tsx:859-866` confere o texto no `atualizando-barra-<código>` e `motion-reduce:animate-none` no trilho; o e2e `atualizando-contraste-k450.spec.ts:18-63`, com `reducedMotion: 'reduce'`, compara `boundingBox().height` do primeiro cartão antes e durante a atualização (selo visível, resposta do mock retida, com guarda de que algo foi retido), com igualdade exata. Cabeçalho e comentários do spec (`:3-6`) e do componente (`:225-227`) descrevem o selo e não o bloco antigo.

### Achados

- A1 (recomendado) `e2e/tests/atualizando-contraste-k450.spec.ts:21` · o e2e da altura roda só a 1280 px e no primeiro cartão. A linha dos selos tem `flex-wrap`: em 375 px, num cartão com fonte, base, janela, origem e calibração, o selo pode ir para uma segunda linha e subir o cartão uns 26 a 34 px na entrada, que é o salto que a volta quis tirar. Acrescentar o caso a 375 px (ou escolher o cartão com mais selos); se a quebra aparecer, reservar a linha ou deixar o selo ao lado do botão Recolher, que não quebra.
