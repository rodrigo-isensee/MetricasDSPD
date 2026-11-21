---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-sem-sugestao-por-papel
commit: 2ed2dda256e215e30c1bba22ed4dff528da59ef0
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: F5 do K-074, sem sugestão por papel e ações em massa com confirmação e Desfazer (E2.663)

Diff revisado: `git diff dabe50e...ee4ab85` (15 arquivos, +429 −98), contra a linha F5 de `docs/ux/110-k074-k075-fatias.md` (U4).

## O que a fatia pede e o que está no código
- **Saiu o "Aplicar sugestão do meu papel".** Saíram a seção da `PreferenciasPage.tsx`, o `aplicarSugestao` do provedor e o `ocultosDaSugestao` de `fonte.ts`, com o teste dele. O `grep` por `aplicarSugestao`, `ocultosDaSugestao` e "Aplicar sugestão" em `web/src` e `e2e/tests` só acha o teste que prova a ausência (`preferencias.test.tsx:72`). `PAPEIS`, `ROTULO_PAPEL` e `PAINEIS_DO_PAPEL` ficaram sem uso no front, mas vivem no pacote `@metricas-dspd/contratos` (0.3.0), fora deste repositório. Cumprido.
- **Confirmação que nomeia os códigos.** O "Restaurar padrão" já confirmava nomeando. O "Mostrar todas" virou o componente `MostrarTodas.tsx`, usado nos três lugares: `FaixaOcultas.tsx`, `BotaoMetricas.tsx` (a folha de métricas) e `PainelOcultoVazio.tsx`. O diálogo nomeia os códigos e diz que o padrão salvo não muda. O Cancelar não muda nada e tem teste (`preferencias.test.tsx:440`). Cumprido.
- **Desfazer persistente.** Os dois Desfazer são botões na tela, sem timer, que nomeiam o que volta a ficar oculto. Os testes avançam 60 s e o botão segue lá. O foco vai ao Desfazer quando o gatilho some ou fica desabilitado (`onCloseAutoFocus`). Cumprido.
- **O Desfazer some se o recorte muda por outro caminho.** O Desfazer do "Mostrar todas" some. O do "Restaurar padrão" só some numa edição do perfil (`definirSalvos`), não numa mudança da visita. Ver A1.

## Estado velho (o defeito do A5 da F2)
- **"Mostrar todas": não restaura estado velho.** O botão só aparece com `ocultos.size === 0` e o mesmo padrão do momento do clique (`ProvedorPainelPreferencias.tsx:179-180`). Qualquer mudança no meio sai desse estado. O "Usar minhas preferências" limpa o snapshot. Se a pessoa volta a "tudo visível e mesmo padrão" por outro caminho, o botão reaparece (A2). O estado de então equivale ao de logo depois do Mostrar todas, então o Desfazer não apaga nada. O provedor do painel monta de novo a cada rota (`PainelFluxo` e `PainelSustentacao` são componentes de página distintos), então o snapshot não vaza para outro painel.
- **"Restaurar padrão": restaura estado velho (A1).** O snapshot guarda `visita` e `abertas` inteiros (`ProvedorPreferencias.tsx:127-136`). Ele vive no provedor da aplicação (`App.tsx:78`), então sobrevive à navegação. Só o `definirSalvos` o limpa (`:122`). O `definirNaVisita` (`:152`) e o `definirSecaoAberta` (`:151`) não o limpam. Sequência: perfil `operacional: [o9]`. Em `/preferencias`, Restaurar padrão. Vá a `/operacional` pelo menu e desmarque O3 na folha de métricas (`alternar`, que chama `definirNaVisita`). Abra ou feche a seção de complementares. Volte a `/preferencias`: o "Desfazer: voltar a ocultar O9" segue lá. O clique faz `setVisita(snapshot)` e `setAbertas(snapshot)`, e o O3 que a pessoa ocultou nesta visita reaparece. É a mesma classe do A5 da F2: um snapshot inteiro restaurado por cima de uma mudança feita no meio.

## PREF-03
Não ficou mais fraco. Antes, o estado vazio vinha da sugestão "Gerente", que ocultava o Operacional e a Sustentação inteiros. Agora vem de desmarcar todas as caixas do `grupo-operacional` (`e2e/tests/preferencias.spec.ts:81-88`). As asserções continuam: `painel-oculto-vazio` visível, `faixa-atencao` visível e axe sem bloqueante. Se alguma caixa não chegasse ao armazenamento, o `painel-oculto-vazio` não apareceria e o teste falharia, então não há verde falso. O axe agora varre também o bloco de Sustentação visível, uma página com mais conteúdo. O custo é de 27 cliques por tela e tema, aceitável.

## Ferramentas
Sem `pnpm` neste brief (só leitura). Lint, tipos, unitários e e2e ficam para o CI do PR; nenhuma saída de ferramenta foi rodada aqui. Os testes novos (`preferencias.test.tsx:81-122` e `:688-720`, mais `e2e/tests/sem-sugestao-por-papel-k074-f5.spec.ts` U4a a U4d) cobrem os caminhos felizes e o "outro caminho" do Mostrar todas. Falta o "outro caminho" do Restaurar pela visita, que é o A1.

## Achados da rodada 1 (head ee4ab85)
- A1 (bloqueante) ProvedorPreferencias.tsx:152, Desfazer do Restaurar não sumia em `definirNaVisita` e `definirSecaoAberta`. Resolvido no delta.
- A2 (recomendado) ProvedorPainelPreferencias.tsx:179, snapshot do Mostrar todas não limpo em `definir` e `persistirId`. Resolvido no delta.
- A3 (recomendado) ProvedorPreferencias.tsx:131, texto do Desfazer sem os códigos da visita. Resolvido no delta.

## Delta (E2.704): `git show 4c18687`, só o último commit
10 arquivos, +244 −28. Código de produção ~130 linhas, dentro do teto H1.

- **Review A1, resolvido.** `definirNaVisita` e `definirSecaoAberta` chamam `setRestauracao(null)` (`ProvedorPreferencias.tsx:153-165`). O teste `provedores.test.tsx:263` cobre os dois caminhos: ajusta a visita, restaura, ajusta de novo e o Desfazer some; restaura, fecha a seção e o Desfazer some.
- **Review A2, resolvido.** `definir` (`ProvedorPainelPreferencias.tsx:76-83`) e `persistirId` (`:92`) limpam `mostrouTodas`. O `mostrarTodas` chama `definir([])` antes de gravar o snapshot novo. As duas atualizações vão no mesmo lote, então vale a última (`:182-188`). O teste `preferencias.test.tsx:778` cobre a saída pela folha, e o U4c do e2e cobre a saída pelo marcador.
- **Review A3, resolvido.** `codigos` junta o padrão salvo e o ajuste da visita (`ProvedorPreferencias.tsx:132-137`), com teste (`provedores.test.tsx:287`).
- **QA A1, resolvido.** O PREF-03 espera o `grupo-operacional` ficar visível antes do `count()` (`e2e/tests/preferencias.spec.ts:82-85`).
- **QA A2, resolvido.** U4b e U4c ganharam o passo "outra mudança tira o Desfazer" e conferem que o padrão salvo não foi apagado. Os dois testes têm `test.setTimeout(60_000)`.
- **UX A1, resolvido.** Foco no gatilho depois do Desfazer: Mostrar todas por `setTimeout` com escopo na folha (`MostrarTodas.tsx:71-80`); Restaurar por efeito (`PreferenciasPage.tsx:161-165`). Os dois têm teste.
- **UX A2, resolvido no painel.** O painel anuncia o Desfazer e o sumiço por outro caminho (`ProvedorPainelPreferencias.tsx:79` e `:196`). O Restaurar anuncia o Desfazer, mas deixa um anúncio velho (A1 abaixo).
- **UX A3 a A6, resolvidos.** `rotuloDesfazer.ts` corta em 3 códigos e tem teste; o Desfazer tem `self-start`; o comentário de `fonte.ts` foi corrigido; o Restaurar desabilitado ganhou o `aria-describedby` "Nada oculto no seu padrão.", com teste.

### O Desfazer ainda devolve snapshot velho por outro caminho?
Não. Conferi todos os pontos que escrevem estado (`grep` em `web/src` fora dos testes).
- **Restaurar.** O estado só muda por `definirSalvos`, `definirNaVisita`, `definirSecaoAberta` e `gravar`, e os três primeiros limpam `restauracao`. O `gravar` só é chamado por eles, pelo próprio Restaurar e pelo Desfazer. O `setPrefs` fora do `gravar` só roda na carga inicial. Os chamadores (`MaisMetricas.tsx:59`, folha, marcador, `usarMinhas`, efeito do hash) passam pelo provedor.
- **Mostrar todas.** Toda mudança da visita no painel passa por `definir`, `persistirId`, `usarMinhas` ou o próprio Desfazer, e todos limpam o snapshot. A guarda `padrao === salvos.join()` cobre a mudança do perfil fora do painel. O provedor do painel monta de novo a cada rota.
- **Efeito colateral no sentido seguro (A2 abaixo).** O `definirSecaoAberta` limpa o snapshot mesmo quando o valor não muda. Isso pode fazer o Desfazer sumir sem mudança nenhuma, mas nunca o faz restaurar estado velho.

## Ferramentas (delta)
Sem `pnpm` neste brief (só leitura). Lint, tipos, unitários e e2e ficam para o CI do PR; nenhuma saída de ferramenta rodada aqui.

## Achados da rodada 2 (head 4c18687)
- A1 (bloqueante) PreferenciasPage.tsx:216, `anuncioDesfeito` nunca limpo; o anúncio velho voltava depois de Restaurar, Desfazer, Restaurar e uma edição. Resolvido no delta E2.709.
- A2 (recomendado) ProvedorPreferencias.tsx:155, `definirSecaoAberta` limpava `restauracao` sem mudança. Resolvido no delta E2.709.

## Delta (E2.709): `git show 4d47468`, só o último commit
4 arquivos, +71 −1. Código de produção ~22 linhas, dentro do teto H1.

- **Review A1, resolvido.** Duas peças. (1) O clique do Restaurar limpa o anúncio (`aoRestaurar`, `PreferenciasPage.tsx:131` e `:202`). (2) Um efeito (`:166-172`) anuncia "O botão Desfazer saiu porque você mudou suas preferências." quando o Desfazer some sem o clique dele. Todo caminho em que `restauracao` vira `null` passa por `definirSalvos`, `definirNaVisita`, `definirSecaoAberta` (efeito anuncia o sumiço) ou pelo Desfazer (grava o "Voltaram a ficar ocultas" do momento). Então o `<p>` da região nunca mostra texto de uma restauração anterior. O `desfazerClicado` é zerado quando o Desfazer some, então não vaza para a próxima rodada.
- **Review A2, resolvido.** `definirSecaoAberta` retorna cedo se `(abertas[p] ?? false) === aberta` (`ProvedorPreferencias.tsx:155`). O teste `provedores.test.tsx:296` restaura, reafirma "aberta" (o Desfazer fica) e fecha (o Desfazer sai). Sem o `return`, o segundo `expect` falha: o teste mata o mutante da guarda.

### O teste da sequência basta?
Basta para o defeito do A1. A asserção do meio (`preferencias.test.tsx:758`, o texto velho ausente logo depois do segundo Restaurar) é vazia: com o Desfazer na tela, o ternário mostra "Padrão restaurado…" de qualquer jeito, então ela passa mesmo sem a correção. A prova real é a final (`:762-764`): depois da edição, o mesmo `<p>` mostra a mensagem do sumiço, e um `<p>` só tem um texto, então o "Voltaram a ficar ocultas: O9." velho não está lá. É a sequência do A1, com o efeito observável que o leitor de tela lê. O custo: com o efeito, o `aoRestaurar` fica redundante e nenhum teste o distingue. Não é defeito (o efeito sobrescreve o texto em todo caminho); ver o A1 abaixo.

## Ferramentas (delta E2.709)
Sem `pnpm` neste brief (só leitura). Lint, tipos, unitários e e2e ficam para o CI do PR; nenhuma saída de ferramenta rodada aqui. A aprovação vale com o CI do head todo verde, e2e incluso.

## Achados
- A1 (recomendado) web/src/features/preferencias/PreferenciasPage.tsx:167 · Dois mutantes sobrevivem: tirar `aoRestaurar()` (redundante com o efeito) e tirar `podiaDesfazer.current &&` (ao entrar em /preferencias o leitor anunciaria o sumiço sem Desfazer nenhum). Teste: entrar na página e a região sem anúncio; e remover o `aoRestaurar` ou dar teste que o distinga.

## Parecer
**Aprovado** no head `4d47468`, condicionado ao CI do head todo verde, e2e incluso. O A1 e o A2 da rodada 2 estão resolvidos; o teste da sequência prova o A1 pelo texto final da região. O A1 desta rodada é recomendado e vira cartão depois do merge.

## Delta (E2.7 do pedido 111): `git show b78bf32`, só o último commit
1 arquivo de teste, +5 −0 (`e2e/tests/ocultar-lembrado-k074-f2.spec.ts:78-83`); nenhum código de produção. O F2-A1 caiu na F5 porque o "Mostrar todas" passou a pedir confirmação (revisão de UX da F5, `docs/ux/110-f5-sem-sugestao-por-papel-revisao.md:11` e `:29-35`); o teste clicava no gatilho e esperava a faixa sumir sem confirmar.

- **O diálogo é o da F5.** O teste acha `dialog` pelo nome "Mostrar todas as métricas?" (o `Dialog.Title` de `MostrarTodas.tsx:43`) e clica "Mostrar" com `exact: true` (o `Dialog.Close` que chama `p.mostrarTodas`, `MostrarTodas.tsx:54-58`). São os mesmos seletores do F5-U4 (`sem-sugestao-por-papel-k074-f5.spec.ts:113` e `:123`).
- **O teste segue provando a F2.** A ordem das asserções não mudou: faixa com O5, Mostrar todas confirmado, faixa some (`toHaveCount(0)`), ocultar O3, padrão `['o5', 'o3']`, recarga com as duas ocultas. Se o "Mostrar" do diálogo não chamar `mostrarTodas`, a faixa fica e o `toHaveCount(0)` falha; a perda do O5 (o defeito da F2) segue barrada pelo `toEqual(['o5', 'o3'])`. A confirmação só antecede a espera; nada da prova foi afrouxado.
- Sem guarda nova nem mudada: sem mutante a declarar.

## Ferramentas (delta E2.7)
Sem `pnpm` neste brief (só leitura). O autor relata 30 e2e verdes no histórico do pedido 111 (13:30); lint, tipos, unitários e e2e ficam para o CI do PR. O `Revisar-sha:` do brief (`4d78ced`) não existe nesta worktree; o brief manda pôr o head no campo `commit`, e o head revisado é `b78bf32`.

## Parecer (E2.7)
**Aprovado** no head `b78bf32`, condicionado ao CI do head todo verde, e2e incluso. O ajuste confirma no diálogo especificado pela F5 e mantém a prova da F2. O A1 da rodada anterior segue recomendado.

## Delta (E2.17 do pedido 111): merge da develop, `git show --cc 2ed2dda`
Merge de `22963b5` (develop do front) em `5acb83a` (F5), base comum `20efb8e`; 68 arquivos entram pela develop. Revisei só a resolução dos 5 arquivos do conflito. O `git show --cc` sai vazio: nenhuma linha nova, cada arquivo ficou igual a um dos lados. Nenhum marcador de conflito sobrou (`grep -c` nos 5: 0).

- **`ProvedorPainelPreferencias.tsx`: lado F5.** `git diff HEAD^1 HEAD` vazio. Contra a develop, só troca as linhas que a F5 estende (`definir`, `mostrarTodas`, `usarMinhas`, snapshot `mostrouTodas`); nada da develop se perde. `persistirId` tem uma definição só (`:88`), usada em `:149`, `:157` e `:210`.
- **`provedores.test.tsx`: lado F5.** Igual a `HEAD^1`; contra a develop só acrescenta linhas (+72 −0), então os testes da develop seguem lá.
- **`percepcao.test.tsx`: lado develop.** Igual a `HEAD^2`. O texto esperado, "PV1 oculta. Fica assim nas próximas visitas. Use Mostrar no lugar do cartão para voltar.", é o que o provedor emite (`ProvedorPainelPreferencias.tsx:147`). O lado F5 esperava a frase curta, que o código da F5 já não emitia.
- **`e2e/tests/ocultar-lembrado-k074-f2.spec.ts`: lado F5.** Contra a develop só acrescenta a confirmação no diálogo "Mostrar todas as métricas?" (+5 −0), o ajuste do F2-A1 já aprovado no delta E2.7.
- **`docs/reviews/110-f2-ocultar-lembrado.md`: lado develop.** Igual a `HEAD^2`.
- Sem guarda nova nem mudada na resolução: sem mutante a declarar.

## Ferramentas (delta E2.17)
Sem `pnpm` neste brief (git só leitura). Lint, tipos, unitários e e2e ficam para o CI do PR, que roda a develop e a F5 juntas pela primeira vez.

## Parecer (E2.17)
**Aprovado** no head `2ed2dda`, condicionado ao CI do head todo verde, e2e incluso. A resolução segue o pedido nos 5 arquivos e não descarta linha da develop. O A1 recomendado da rodada anterior segue como está.
