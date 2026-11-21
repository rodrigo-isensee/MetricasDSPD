---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k463-visao-geral-sem-dado
commit: 594c238562def5de02729c99bbd92ac35011672a
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: Visão geral com as partes sem dado real (K-463, E2.18)

Commit `03f0421` do repositório do front, sobre `22963b5`: `fix(visao-geral): mostra as partes de semDadoReal com aviso em vez de escondê-las (K-463)`, com 2 arquivos (+100 −15). São 74 linhas de código em `VisaoGeralPage.tsx` e 41 de teste em `ramos.test.tsx`. Li com `git show`, sem pnpm e sem escrever na branch. O repositório do front não tem CI com jobs (parecer `110-front-raiz.md`), então não há CI de head para citar. A medida da suíte é a do autor (pedido 111, Histórico 2026-11-20 18:43): 219 vitest e e2e `b3-sust-ei-vg` com 19 de 20 (SUS-17 fora do diff).

## O que conferi

- **Níveis.** A grade itera `ORDEM_NIVEIS`. Quando a parte está em `semDadoReal`, mostra `CartaoNivelSemDado` no lugar do nível, com o mesmo `section`, título, `id` e link do cartão normal, `EstadoSemDadoReal` e o motivo, sem status e sem número. Quando o nível falta nos dois, nada aparece, como antes.
- **Espera invisível.** FL1, FL2 e FL3 ficam na lista do fluxo e SUST fica abaixo do separador da fonte Acelerato. Cada linha da parte sem dado mostra o rótulo e o `EstadoSemDadoReal`, sem "Amostra insuficiente" nem número. A troca do filtro por `fonte` por `nivel` mantém a separação, porque o contrato só liga SUST ao Acelerato. BusinessMap e Acelerato continuam sem mistura.
- **Sem o campo, nada muda.** Com `semDadoReal` ausente, `motivoDaParte` devolve `undefined` e o caminho é o cartão e a linha de antes. O segundo teste prova isso.
- **O teste cai sem a correção.** Rodei `ramos.test.tsx` com o vitest da worktree, sem pnpm. No head passa 8 de 8. Para o mutante, usei uma config de rascunho fora da árvore, com alias de `@/features/visao-geral/VisaoGeralPage` para o arquivo de `HEAD~1`. Com ele, o teste K-463 reprova (`Unable to find an element with the text: Sem dado real`) e os outros 7 passam. O controle, com a mesma config apontando para o arquivo do head, passa 8 de 8. O arquivo temporário foi apagado e a árvore ficou como estava.
- **Sem número do seed.** O teste cria `semDadoReal` com motivos próprios e só afirma texto e ausência de lista e de "Amostra insuficiente". Nenhum número do mock entra.
- **Regras invioláveis e tamanho.** A mudança não toca cálculo, credencial nem dado de pessoa. São 74 linhas de código, abaixo do teto de 150, com um comportamento.

## S1: defeito, dentro do escopo

O enum `parte` traz `S1`. O back (`packages/metricas/src/visaoGeral.ts:59-61`, E2.330) **tira o indicador S1 do cartão Sustentação e dos alertas** e manda só `{ parte: 'S1', motivo }` quando há chamado com prioridade sem `escala_p` na API real (`server/src/modulos/metricas/servico.ts:342`). O front nunca consulta `motivoDaParte(semDado, 'S1')`. Nesse caso, o cartão Sustentação mostra S2 e S2_P1, o S1 some sem aviso e o motivo que o servidor mandou é descartado.

É o mesmo defeito que o K-463 corrige ("as partes de semDadoReal com aviso em vez de escondê-las", E2.15) e vai contra a P-110-52 ("mostrar sem dado no resto"). A revisão de UX (Histórico 18:58) diz que o S1 "fica coberto pelo cartão do nível Sustentação". Isso só vale se o cartão disser que o S1 está sem dado real e por quê, e hoje ele não diz. A correção é pequena: no `CartaoNivel` da Sustentação, quando há a parte S1, mostrar uma linha com `EstadoSemDadoReal` (código `VG-S1`) e o motivo, com um teste que cai sem ela.

## Citado sem refazer

- UX A1 (bloqueante, Histórico 18:58): a `FaixaAtencao` diz "Nada pede atenção agora" quando há parte sem dado real. Vai na mesma volta.

## Volta 1 (E2.22): commit `594c238`

Delta lido com `forge-check parecer delta` (intervalo `03f0421..594c238`, no domínio só `VisaoGeralPage.tsx` e `ramos.test.tsx`, +102 −3). São 31 linhas de código e 74 de teste. Revisei só esse commit.

- **A1 (S1): resolvido.** O `CartaoNivel` recebe `motivoS1`, que só é lido quando o nível é `sustentacao`. Com a parte S1, o cartão mostra o rótulo S1 e `EstadoSemDadoReal` com código `VG-S1` e o motivo do servidor, sem número. Sem a parte, nada muda.
- **UX A1 (faixa): resolvido.** `estadoDaFaixa` fica `ok` sem `semDadoReal`, `sem-dado-real` quando os quatro níveis estão sem dado e `parcial` nos outros casos. A `FaixaAtencao` já tratava os dois estados (`FaixaAtencao.tsx:131` e `:153`), então "Nada pede atenção" não aparece com parte sem dado. Os alertas das outras partes continuam aparecendo.
- **A2: resolvido em parte.** Há teste no formato real: o Estratégico sai de `niveis` e entra em `semDadoReal`, e outro teste cobre os quatro níveis, incluindo `sustentacao`. As partes FL2 e SUST da espera invisível ainda não têm teste no formato real. Isso continua recomendado (A2 abaixo).
- **Mutantes**, rodados com o vitest da worktree, sem pnpm e com config de rascunho fora da árvore. A config faz alias de `VisaoGeralPage` para uma cópia mutada e usa `dedupe` de react e react-router. Resultados:
  - Controle (cópia do head): 12 de 12.
  - Arquivo de `HEAD~1`: caem os 3 testes novos de S1, parcial e todos-sem-dado.
  - `motivoS1={undefined}`: cai o teste do S1.
  - `'sem-dado-real'` trocado por `'parcial'`: **sobrevive** (A5).
  - Com a config do projeto, no head, `ramos.test.tsx` passa 12 de 12. Nada foi escrito na árvore.
- **Regras invioláveis e tamanho:** a mudança não toca cálculo, mistura de fontes, credencial nem dado de pessoa. São 31 linhas de código, com um comportamento por volta. Fica abaixo do teto.

## Achados

- A2 (recomendado) web/src/features/visao-geral/ramos.test.tsx:203 · O formato real já cobre o Estratégico e os quatro níveis. Faltam as partes FL2 e SUST da espera invisível, com o nível ausente em `esperaInvisivel` e a parte presente em `semDadoReal`.
- A3 (recomendado) web/src/features/visao-geral/VisaoGeralPage.tsx:102 · O texto do link por nível está duplicado com a l.153. Extrair para um `ROTULO_LINK_NIVEL` ao lado de `ROTA_DO_NIVEL`.
- A4 (recomendado) web/src/features/exportar/modelo.ts:470 · `blocosVisaoGeral` ignora `dto.semDadoReal`. Com a API real, a exportação da Visão geral omite Estratégico, FL2, FL3 e S1 sem o bloco "sem dado real" (o cartão K-463 cita exportar). Abrir um cartão.
- A5 (recomendado) web/src/features/visao-geral/ramos.test.tsx:223 · O teste dos quatro níveis sem dado só confere a ausência de "Nada pede atenção". O mutante `'sem-dado-real'`→`'parcial'` em VisaoGeralPage.tsx:279 sobrevive. Afirmar o texto do estado sem-dado-real da faixa.

## Pendente

- `pendente:` CI do repositório do front (lint, pronto, e2e mock e smoke), já registrado no parecer `110-front-raiz.md`. A medida deste head é só a do autor.

## Pode seguir?

Sim, no head `594c238`. O A1 e o A1 da UX estão resolvidos e não há bloqueante. Os recomendados A2, A3, A4 e A5 viram cartão depois do merge. Continua pendente o CI do repositório do front, como diz a seção Pendente.
