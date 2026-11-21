# Revisão de UX da F5 do K-074 (E2.665): sem sugestão por papel, Restaurar padrão e Mostrar todas

Branch revisada: `feature/ux-sem-sugestao-por-papel`, head `ee4ab85` (delta no head `4c18687`, abaixo), worktree `/home/rodrigoisensee/MetricasDSPD-wt/front-f5`. Contra a linha F5 de `docs/ux/110-k074-k075-fatias.md` e a decisão do K-446 (`docs/ux/110-k446-desfazer-e-mostrar.md`). Só leitura; itens de acessibilidade abaixo são `lido` (pelo código), nenhum `medido`.

## Veredito

Aprovada com ressalvas recomendadas. Nenhum bloqueante. A linha F5 foi cumprida:

- "Aplicar sugestão do meu papel" saiu: `grep` por `sugest` e `papel` em `web/src` (fora de teste) não acha mais `aplicarSugestao` nem `ROTULO_PAPEL` na área de preferências.
- O padrão é tudo visível (`PREFERENCIAS_PADRAO`).
- "Restaurar padrão" e "Mostrar todas" pedem confirmação que nomeia o que muda e o desfazer é um botão persistente, sem prazo, na própria tela. Isso respeita a decisão do K-446 (nada de cronômetro, WCAG 2.2.1).

## Decisão sobre o texto do Desfazer: fica "Desfazer: voltar a ocultar <códigos>"

Fica. Razões:

1. Verbo de ação no começo, e a segunda parte diz o efeito ("voltar a ocultar"), em vez de um "Desfazer" solto (reconhecer em vez de lembrar, prevenção de erros).
2. É a mesma redação nas duas telas (Preferências e painel), então há consistência (WCAG 3.2.4).
3. Nomeia o que será afetado, como a skill pede para ações com efeito.

A ressalva é só de escala (A3): com muitas métricas ocultas a lista de códigos vira um botão longo.

## Decisão sobre o sumiço do Desfazer quando o recorte muda por outro caminho: fica

Fica o comportamento (`ProvedorPainelPreferencias.tsx:179-180`: só vale com tudo visível e o mesmo padrão; `ProvedorPreferencias.tsx:122`: nova edição do padrão apaga o desfazer do Restaurar). Um Desfazer antigo sobrescreveria uma escolha mais nova da pessoa, o que é pior que ele sumir. É coerente com a decisão do K-446 de que o desfazer não restaura estado que a pessoa já mudou.

O que falta é o que acontece em volta do sumiço: foco e anúncio (A1, A2). Sem isso o sumiço é silencioso para teclado e leitor de tela.

## Confirmação do Mostrar todas e do Restaurar padrão

Adequadas.

- Título em forma de pergunta, descrição com a lista de códigos, singular e plural corretos, "Cancelar" antes e "Restaurar"/"Mostrar" como única ação primária.
- Mostrar todas diz "nesta visita" e "Seu padrão salvo não muda"; Restaurar diz que reabre "Mais métricas deste painel". O escopo de cada uma está claro e distinto.
- Ambas avisam de antemão que dá para desfazer sem prazo. Isso reduz o medo de confirmar.
- Gatilhos desabilitados quando nada está oculto (heurística de prevenção de erros). Desabilitado é isento de contraste (WCAG 1.4.3), mas a pessoa não sabe por quê; ver A6 se quiser ir além.
- Foco: `onCloseAutoFocus` leva ao Desfazer quando o gatilho fica desabilitado (`MostrarTodas.tsx:27-40`, `PreferenciasPage.tsx:93-100`). Bom, e cobre a folha de métricas aberta.
- O Restaurar tem anúncio permanente em `role="status"` (`PreferenciasPage.tsx:171-180`), com "Padrão restaurado. O botão Desfazer segue nesta tela.".

## Achados

- A1 (recomendado) web/src/features/preferencias/MostrarTodas.tsx:70 · Ao ativar o Desfazer o botão se desmonta e o foco cai no `body` (vale também para `PreferenciasPage.tsx:166`). Levar o foco ao gatilho ("Mostrar todas" / "Restaurar padrão"), que volta a ficar habilitado (WCAG 2.4.3, lido).
- A2 (recomendado) web/src/features/preferencias/ProvedorPainelPreferencias.tsx:182 · `desfazerMostrarTodas` e `desfazerRestaurarPadrao` não anunciam o resultado, e o sumiço do botão por outro caminho (`:179-180`) também é mudo. Usar o `anuncio` existente: "Voltaram a ficar ocultas: O3, O5." (WCAG 4.1.3, lido).
- A3 (recomendado) web/src/features/preferencias/MostrarTodas.tsx:71 · A lista completa de códigos no rótulo do Desfazer vira texto longo com muitas ocultas (o Restaurar junta todos os painéis, `PreferenciasPage.tsx:167`). Acima de 3 códigos, mostrar "Desfazer: voltar a ocultar O3, O5, T2 e mais 4"; a lista completa já está na confirmação e fica no anúncio de A2.
- A4 (recomendado) web/src/features/painel/PainelPagina.tsx:127 · `DesfazerMostrarTodas` cai solto num `flex-col` com `align-items: stretch`, então o botão ocupa a largura inteira no desktop. Dar `self-start` no botão (ou envolvê-lo) para ficar do tamanho do texto, como as demais ações.
- A5 (recomendado) web/src/features/preferencias/fonte.ts:15 · O comentário ainda cita o diálogo "Começar do padrão do meu papel", que a F5 aboliu (todos veem tudo). Remover a referência para não reabrir a ideia na entrega do SSO.
- A6 (recomendado) web/src/features/preferencias/PreferenciasPage.tsx:87 · "Restaurar padrão" desabilitado sem explicação quando nada está oculto. Acrescentar texto auxiliar curto ("Nada oculto no seu padrão") ou `aria-describedby` (heurística 1, visibilidade do status).

## Delta (E2.705): releitura no head `4c18687`

Só leitura, tudo `lido` (nenhum `medido`). Veredito do delta: A1, A3, A4, A5 e A6 resolvidos; A2 resolvido no painel e parcial em Preferências, com uma volta curta.

- A1 resolvido: `MostrarTodas.tsx:74-80` leva o foco ao "Mostrar todas" (da folha, se aberta); `PreferenciasPage.tsx:161-165` leva ao "Restaurar padrão".
- A2 painel resolvido: `ProvedorPainelPreferencias.tsx:79` anuncia o sumiço ("O botão Desfazer saiu porque o recorte mudou.") e `:196` anuncia o resultado do Desfazer. Preferências: o Desfazer do Restaurar anuncia o resultado (`PreferenciasPage.tsx:196-198`), mas o sumiço por edição de caixa não tem anúncio (ver abaixo).
- A3 resolvido: `rotuloDesfazer.ts` limita a 3 códigos e "e mais N".
- A4 resolvido: `className="self-start"` em `MostrarTodas.tsx:73`.
- A5 resolvido: `fonte.ts:16` diz que não há padrão por papel.
- A6 resolvido: `PreferenciasPage.tsx:97` e `:187-191` ("Nada oculto no seu padrão.", ligado por `aria-describedby`).

### Pergunta do autor: o "Salvo neste navegador" basta para o sumiço do Desfazer por edição de caixa?

Não basta, precisa de volta curta. Duas razões:

1. Promessa quebrada em silêncio: ao restaurar, o leitor de tela ouve "O botão Desfazer segue nesta tela" (`PreferenciasPage.tsx:214`). Se a pessoa marca uma caixa e o botão some, "Salvo neste navegador" não diz que a promessa deixou de valer. É a mesma situação que o painel já anuncia.
2. Defeito real, pior que o mudo: o `anuncioDesfeito` (`:159`) nunca é limpo. Fluxo: Restaurar, Desfazer (guarda "Voltaram a ficar ocultas: O3, O5."), Restaurar de novo, editar uma caixa. O botão some, `podeDesfazerRestaurar` vira falso e a região `role="status"` (`:216`) passa a exibir o texto velho "Voltaram a ficar ocultas: O3, O5.", que é falso naquele momento (WCAG 4.1.3, 3.3.1 pela informação errada).

Sem prejuízo de foco: a edição acontece na caixa, que mantém o foco; o sumiço não o rouba.

O que não precisa: um aviso visual extra. O botão que some ao lado de "Salvo neste navegador" é visível; o ajuste é só no texto da região de status.

## Achados do delta

- A7 (recomendado) web/src/features/preferencias/PreferenciasPage.tsx:216 · Quando o Desfazer some por edição de caixa, a região de status mostra o `anuncioDesfeito` antigo (nunca limpo, `:159`) ou nada. Anunciar "O botão Desfazer saiu porque você mudou suas preferências." nesse caso e limpar o `anuncioDesfeito` ao voltar a restaurar.

## Delta (E2.710): releitura no head `4d47468`

Só leitura, tudo `lido`. Veredito: A7 resolvido, sem achado novo.

- Sumiço por edição anunciado: `PreferenciasPage.tsx:166-172` detecta a passagem de `podeDesfazerRestaurar` de verdadeiro para falso sem clique no Desfazer (`desfazerClicado`) e grava "O botão Desfazer saiu porque você mudou suas preferências."; a região `role="status"` (`:225-236`) o exibe no ramo sem Desfazer.
- Anúncio velho limpo: `aoRestaurar={() => setAnuncioDesfeito('')}` (`:202`), chamado antes de `restaurarPadrao()` (`:131-132`). O fluxo Restaurar, Desfazer, Restaurar, editar caixa agora ouve o aviso de sumiço, não "Voltaram a ficar ocultas".
- Pelo clique: `desfazerClicado` evita o aviso de sumiço e fica o resultado do Desfazer (`:214-216`); o flag é rearmado quando o botão some (`:170`). O foco segue indo ao "Restaurar padrão" (`:174-178`).

## Fora do que foi pedido, sem achado

Marcado como `lido`: alvos de toque herdam `alvo` do `Botao` (44 px abaixo de 768 px; a regra de ponteiro grosseiro do K-446 CA-9 não foi reavaliada aqui, é do QA medir); o par de Desfazer duplicado quando a folha de métricas está aberta (painel atrás inerte) é aceitável.
