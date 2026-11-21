# Revisão de UX · K-480 no front · A1 a A3 da revisão do K-466 (E2.49)

Escopo: confirmar no código os recomendados A1 a A3 de `docs/ux/112-k466-visao-geral-recomendados-revisao.md`. Base: head 646ddccd, branch `fix/112-k480-visao-geral-segmento`. Leitura de código e testes (`lido`); nenhum comando rodado, nada medido. Não afirmo CI verde: a suíte inteira fica para o CI do PR.

## Confirmados

- A1 (nome do S1 na exportação) confirmado. `web/src/features/exportar/modelo.ts:557` monta o título `Visão geral · ${entradaDoCatalogo('S1').nome} (S1)`, e `modelo.test.ts:349-350` afirma "Visão geral · Primeiro atendimento e restauração (S1)". Mantém o código entre parênteses, bom para quem cruza com o catálogo. `lido`.
- A2 (frase do motivo) confirmado. `textos.ts:37` traz a redação do parecer, sem "na base". A mesma `fraseDoMotivo` serve a tela (`VisaoGeralPage.tsx:60`) e a exportação (`modelo.ts:489`), então não divergem. `ramos.test.tsx:238-241` afirma a frase e que `escala_p`, `ac:reprojetar` e "na base" não aparecem; `modelo.test.ts:354` afirma a mesma frase na exportação. Fora do mapa o texto do servidor segue como veio (`ramos.test.tsx:405-413`). `lido`.
- A3 (selo da Sustentação) confirmado. `VisaoGeralPage.tsx:119-122`: só quando `status === 'dentro'` e há motivo do S1 o selo vira "Dentro da meta, sem o S1"; os outros status não mudam, e o status continua vindo da API. O texto está no próprio selo (não depende só de cor). `ramos.test.tsx:250-273` cobre os dois ramos (com o S1 sem dado: texto novo; com o S1 avaliado: "Dentro da meta" e sem "sem o S1"). `lido`.

## Achados

- A1 (bloqueante) e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts:11 · `FRASE_ESCALA` ainda tem a redação antiga ("...ainda não foi calculada na base."); a asserção da linha 117-119 espera `Motivo: ${FRASE_ESCALA}` e vai falhar contra a tela, que agora mostra a frase nova. Atualizar para a frase de `textos.ts:37`. Obs.: o spec só roda com a API, então o vitest verde não pega.
- A2 (recomendado) web/src/features/visao-geral/VisaoGeralPage.tsx:121 · O selo diz "sem o S1" com o código nu, o que o K-466 criticou no cartão (o item usa o nome do catálogo, `:162`). Quem não conhece o código não sabe o que falta. Considerar "Dentro da meta, sem o indicador S1" ou a dica `TermoDica` ao lado; como o selo é curto, decisão do dono do texto.

## Observações sem achado

- O selo em calibração (`:135-138`) continua substituindo o status; a combinação calibração + S1 sem dado não foi tocada. `lido`.
- Contraste e leitor de tela do selo novo: `lido`; o QA mede (`@axe`).

## Revalidação do delta 646ddccd..fc69c442 (E2.53)

Escopo: só a volta E2.50. Leitura de código e testes (`lido`); nenhum comando rodado, nada medido. Não afirmo CI verde: a suíte inteira fica para o CI do PR; o e2e `tests-api` só roda com a API, então a prova dele é do QA.

- A1 (bloqueante) resolvido. `e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts:12-13` traz `FRASE_ESCALA` literal, idêntica caractere a caractere à de `web/src/features/visao-geral/textos.ts:37`. O comentário das linhas 7-8 diz a origem e o motivo da cópia (o e2e não importa do web) e manda mudar nos dois lugares. A asserção das linhas 117-122 segue esperando `Motivo: ${FRASE_ESCALA}` e a ausência de `escala_p|ac:reprojetar`. `lido`.
- A2 (recomendado) resolvido. `VisaoGeralPage.tsx:121` usa `NOME_S1` (`:52`, `entradaDoCatalogo('S1').nome`), a mesma fonte do nome no item (`:162`). O selo diz "Dentro da meta, sem Primeiro atendimento e restauração"; sem o código nu. `ramos.test.tsx:267-270` afirma o texto novo e que "sem o S1" não aparece; `:274-275` mantém o ramo com o S1 avaliado. `lido`.
- Teste novo do caso atenção (`ramos.test.tsx:278-296`) confere: com status `atencao` da API e o S1 sem dado, o selo segue "Atenção", sem "Dentro da meta, sem" e sem a qualificação, e o aviso `s1-sem-dado` continua na tela. Isso confirma que a qualificação só vale para `dentro` e que o status continua vindo da API. `lido`.

Achado novo:

- A3 (baixo) web/src/features/visao-geral/VisaoGeralPage.tsx:121 · O selo agora tem 54 caracteres e é `w-fit`; em 375 px ou cartão estreito vai quebrar em duas linhas. Não é bloqueio (texto não é cortado, não depende de cor, alvo não interativo), mas confirme visualmente na validação do usuário e, se o espaço apertar, quebre a linha do selo em vez de truncar. `lido`, sem medição de largura.

Contraste e leitor de tela do selo: `lido`; o QA mede (`@axe`). Parecer da revalidação: aprovado sem bloqueio.
