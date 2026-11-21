---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k466-visao-geral-recom
commit: f35dd02c081a4dcbed6f54840666c30ad514b4dc
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: recomendados do K-463 na Visão geral (K-466, E2.31)

Commit `f89e037` do repositório do front, sobre a `develop` `fa17a6a`: `fix(web): recomendados do K-463 na Visão geral: S1 com nome, motivo em frase e exportação sem número (K-466)`. São 6 arquivos (+413 −29), com cerca de 120 linhas de código em `modelo.ts`, `VisaoGeralPage.tsx` e `textos.ts`, dentro do teto H1. Li com `git diff fa17a6a...f89e037`, sem pnpm e sem escrever na branch. O repositório do front não tem CI com jobs (parecer `110-front-raiz.md`), então a medida é a do autor (pedido 112, Histórico 2026-11-21 04:39): 2130 testes e cobertura de 100%. Não rodei o teste novo, porque o brief pede para não usar a máquina (fila do assistente).

## Fidelidade aos recomendados do K-463 (`111-k463-visao-geral-sem-dado.md`)

- **A2 (FL2 e SUST).** Há dois testes novos de parte isolada, com as outras esperas conferidas sem aviso. O ramo "parte ausente de `esperaInvisivel`" ainda não tem teste, como explica o A1 abaixo.
- **A3 (rótulo do link).** `ROTULO_LINK_NIVEL` em `textos.ts` passa a ser a fonte única do texto, usada pelos dois cartões. O teste do link cobre o cartão com dado e o cartão sem dado.
- **A4 (exportação).** `blocosVisaoGeral` segue `ORDEM_NIVEL` e `ORDEM_ESPERA`. Uma parte que está em `semDadoReal` vira `construirBlocoSemDadoReal`, com `tabela: null`, `base` vazia, sem amostra e sem critérios. Isso vale também quando o nível está ausente de `niveis` (formato real). O S1 sem dado sai como bloco próprio logo depois do bloco da Sustentação. Uma parte que falta no DTO e não está em `semDadoReal` não gera bloco, e um teste prova isso.
- **A5 (mutante da faixa).** Os testes agora afirmam `faixa-atencao-sem-dado-real` e `faixa-atencao-sem-dado-real-parcial` nos dois sentidos, o que mata o mutante `'sem-dado-real'`→`'parcial'`.
- **S1 e motivo.** O S1 virou `li` da lista do cartão Sustentação, com o nome do catálogo e os `TermoDica` de MTTA e MTTR. `fraseDoMotivo` traduz `MOTIVO_ESCALA_NAO_PROJETADA` com a mesma frase do web do back (`k467-motivo-s1`, `textos.ts:133`). Um motivo fora do mapa sai como o servidor mandou, e há teste para isso. A tradução vale na tela e na exportação, que importa `fraseDoMotivo`.

## Regras invioláveis

- **Sem número na parte sem dado.** A tela verifica o motivo antes de procurar o dado, então um nível ou uma espera com dado presente e motivo presente mostra só o aviso. A exportação faz o mesmo. Os testes com a espera presente e o motivo presente provam isso na tela. O teste da exportação prova com o Tático presente em `niveis`. Os indicadores do S1 não aparecem no cartão Sustentação porque a biblioteca do back os retira com `s1SemEscala` (`servico.ts:341` do back). O front não filtra esses indicadores e depende do contrato ("Nunca traz número").
- **Abaixo de 20 itens.** `textoInsuficiente` e os blocos com dado não mudaram.
- **BusinessMap e Acelerato.** `FONTE_DO_NIVEL` liga só a Sustentação ao Acelerato. O S1 e a EI-SUST saem como Acelerato, e o teste confere a fonte dos blocos sem dado. As seções por fonte da exportação não mudaram.

## E2E em `tests-api`

`tests-api` é o lugar certo. O cenário depende de `semDadoReal`, que só existe na API real. O mock roda num worker, e `page.route` não alcança a resposta dele. O precedente é `sem-dado-real-099.spec.ts`, que usa `page.route` no mesmo projeto `chromium-api`. O e2e copia o texto de `MOTIVO_ESCALA_NAO_PROJETADA` à mão em vez de importá-lo. Se o contrato mudar esse texto, `fraseDoMotivo` deixa de traduzi-lo e o e2e fica vermelho, o que é a detecção que queremos. Esse projeto não roda no CI do front porque o CI não tem jobs (pendente abaixo). Quem o roda é o QA.

## Achados

- A1 (recomendado) web/src/features/visao-geral/ramos.test.tsx:240 · Os testes de FL2 e SUST isolados mantêm a parte em `esperaInvisivel`. Falta o formato real que o A2 do K-463 pediu: a parte fora de `esperaInvisivel` e presente em `semDadoReal`. O código cobre os dois casos (o motivo é verificado antes), mas o ramo não tem teste na tela. Abrir um cartão.

## Pendente

- `pendente:` o CI do repositório do front (lint, pronto, e2e mock e smoke), já registrado no parecer `110-front-raiz.md`. A medida deste head é só a do autor.

## Pode seguir?

Sim, no head `f89e037`. Os recomendados A3, A4 e A5 do K-463 estão feitos, e o A2 está feito em parte (A1 acima). Não há bloqueante. O A1 vira cartão depois do merge.

## Revalidação (E2.36, head `f35dd02`)

Delta lido: `git diff f89e037 f35dd02`, 3 arquivos (+36 −6), dos quais só `textos.ts` é código (4 linhas). O frontmatter passa a apontar `f35dd02c081a4dcbed6f54840666c30ad514b4dc`.

- **A1 confirmado.** Os testes de FL2 e SUST isolados (`ramos.test.tsx:240` e `:261`) agora retiram a parte de `esperaInvisivel` e a põem só em `semDadoReal`, o formato real. O aviso aparece e as outras esperas seguem sem aviso.
- **Sustentação sem dado real na exportação.** O teste novo em `exportar/modelo.test.ts:360` afirma fonte `Acelerato`, `tabela: null`, `base` vazia e sem amostra no bloco `VISAO_GERAL_sustentacao`, o que derruba o mutante M8 da fonte.
- **`FRASE_DO_MOTIVO` como `Map`.** `textos.ts:34` passa de `Record` com indexação para `ReadonlyMap` com `.get()`. A única mudança de comportamento é que `constructor`, `toString`, `__proto__` e `hasOwnProperty` deixam de resolver para membros do protótipo e saem como texto. O teste novo (`ramos.test.tsx:376`) cobre os quatro. A frase de `MOTIVO_ESCALA_NAO_PROJETADA` e a saída do motivo fora do mapa não mudam.
- **Medida.** `vitest run src/features/visao-geral --maxWorkers=2`: 2 arquivos, 30 testes passando. O teste novo da exportação, rodado sozinho: 1 passando. A suíte inteira fica com o PQ do autor; o front não tem CI com jobs (pendente acima).

O delta não traz bloqueante nem achado novo. Aprovado no head `f35dd02`.
