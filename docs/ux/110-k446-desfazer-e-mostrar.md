# K-446: aviso Desfazer e rótulo dos Mostrar de visita (E2.601)

Fonte lida: front da F2 em `/home/rodrigoisensee/MetricasDSPD-wt/front-f2/web/src` (só leitura). Junta o A4 da revisão de UX da F2 e o A2 do review da F2. Decisão de interface; a aprovação final de produto segue o fluxo do pedido (R-DECISAO).

## Pontos no código (arquivo:linha)

- `features/preferencias/ProvedorPainelPreferencias.tsx:32` `MS_AVISO = 10_000` e `:73-77` o `setTimeout` que apaga o aviso.
- `ProvedorPainelPreferencias.tsx:34-40` tipo `Aviso`; `:147-152` `setAviso` dentro de `ocultar`; `:199-206` `desfazer`; `:215-223` o bloco `fixed inset-x-4 bottom-4` com o botão Desfazer.
- `ProvedorPainelPreferencias.tsx:145` e `:212-214` o anúncio `aria-live` (permanece).
- `components/ui/MarcadorOculto.tsx:34-46` marcador no lugar do cartão: texto "oculta · fica assim nas próximas visitas" ou "só nesta visita" (`:5-6`) e botão Mostrar (persiste, `mostrarNoLugar`, `ProvedorPainelPreferencias.tsx:156-159`).
- `features/preferencias/AvisosCriterioOcultas.tsx:28` botão `Mostrar {c.codigo}` chama `p.mostrar` (`ProvedorPainelPreferencias.tsx:155`), que vale só na visita.
- `features/operacional/resumo/NumeroChave.tsx:53-54` botão com `TEXTO_RESUMO.mostrarOculto`, que chama `p.mostrar`, só na visita. **Divergência com o brief:** o rótulo já é "Mostrar este número nesta visita" (`content/termos.ts:45`), então este já diz. Falta só travar com teste.

## Decisão 1: o aviso Desfazer sai; o marcador no lugar passa a ser o desfazer

Nem "fica" nem "some sem prazo". Por quê:

1. O cronômetro de 10 s é limite de tempo que a pessoa não ajusta (WCAG 2.2.1 Timing Adjustable, A). Deixá-lo sem prazo vira um flutuante que cobre conteúdo (a F1 já tirou o flutuante, e o `fixed bottom-4` sobrepõe o fim da página, risco de WCAG 1.4.10 e 2.4.11).
2. O desfazer já existe de forma permanente e sem tempo: o marcador no lugar do cartão (`MarcadorOculto.tsx`) tem o botão Mostrar, e o foco já vai a ele ao ocultar (`ProvedorPainelPreferencias.tsx:135`, `:19-20`). Reconhecer em vez de lembrar; sem pressa.
3. O efeito é o mesmo: `mostrarNoLugar` usa `persistirId(id, false)`, que tira só aquele id do padrão e do ajuste da visita, sem promover nem apagar o resto (`:84-96`). A única diferença do Desfazer (restaurar a lista inteira de antes) só aparece se outro ajuste mudou entre os dois cliques; o marcador não perde nada que a pessoa fez.
4. A confirmação do que aconteceu continua no anúncio `aria-live` e no próprio marcador, que diz se vale "só nesta visita" ou "nas próximas visitas".

**Exceção à "única diferença" (A2 do review E2.604):** a frase do item 3 não vale num caso. Se o cartão estava oculto no padrão e aparecia só nesta visita (lista da visita sem o id, padrão com o id), ocultar e depois Mostrar no marcador o tira também do padrão (`persistirId(id, false)` remove o id de `salvos` e do ajuste da visita). O Desfazer antigo restauraria o padrão com o cartão oculto. Comportamento desejado: sim. Ocultar disse "fica assim nas próximas visitas" e o Mostrar do marcador persiste; ele devolve o cartão ao estado visível, não ao estado de antes. A perda é do padrão antigo daquele id, e a pessoa a vê no texto do marcador. Fica como decisão de produto para a validação do usuário (R-DECISAO), com esta recomendação; se o dono preferir restaurar o padrão, o Desfazer temporizado volta e o item 1 cai.

Remover: `MS_AVISO`, `Aviso`, o estado `aviso`, o efeito do timer, `desfazer`, o bloco `data-testid="aviso-desfazer"` e os comentários que ainda citam o Desfazer: `ProvedorPainelPreferencias.tsx:37` (tipo `Aviso`), `:43` (cabeçalho "ocultar/mostrar com Desfazer"), `:84` (comentário de `persistirId`, tirar `"Desfazer"`) e `components/ui/PreferenciasPainel.ts:25` ("oferece Desfazer"). Manter: `anuncio` e a região `role="status"`. O texto do anúncio perde o "Mostrar" solto no fim (`:145`): usar "{resumo} Fica assim nas próximas visitas. Use Mostrar no lugar do cartão para voltar."

## Decisão 2: rótulos dos dois Mostrar de visita

- `AvisosCriterioOcultas.tsx:28`: de `Mostrar {codigo}` para `Mostrar {codigo} nesta visita`. Por quê: o clique não altera o padrão da pessoa, e o nome visível precisa dizer isso (WCAG 3.2.4 consistência de identificação; 2.5.3 rótulo no nome). O texto da nota ao lado ("Critério alterado em X (oculta) em data") fica como está.
- `NumeroChave.tsx:53-54`: manter "Mostrar este número nesta visita" (`termos.ts:45`; reaproveitado em `modelo.ts:130`). Sem mudança de texto; só teste de regressão.
- O Mostrar do marcador (`MarcadorOculto.tsx:45`) continua "Mostrar", com `aria-label` "Mostrar {codigo}: {titulo}", porque persiste (apaga do padrão) e o texto ao lado diz o escopo. Os três escopos ficam distintos: marcador persiste; os dois de visita dizem "nesta visita".

## Critérios de aceite

- CA-1 QUANDO a pessoa oculta um cartão O SISTEMA NÃO DEVE exibir nenhum elemento `data-testid="aviso-desfazer"` nem botão "Desfazer" no painel, em nenhum instante após o clique.
- CA-2 QUANDO a pessoa oculta um cartão O SISTEMA DEVE mover o foco ao botão Mostrar do marcador daquele cartão e manter o marcador visível, sem prazo, até a pessoa clicar nele ou mudar o recorte.
- CA-3 QUANDO a pessoa oculta um cartão O SISTEMA DEVE atualizar a região `role="status"` (`data-testid="anuncio-preferencias"`) com o texto exato "{resumo} Fica assim nas próximas visitas. Use Mostrar no lugar do cartão para voltar.", onde {resumo} é o resumo atual do código e da contagem (`:145`).
- CA-4 QUANDO a pessoa clica em Mostrar no marcador depois de ocultar O SISTEMA DEVE devolver o cartão ao padrão da pessoa e ao ajuste da visita sem alterar os outros cartões ocultos, e levar o foco ao título do cartão (`data-cartao-titulo`).
- CA-5 QUANDO a pessoa oculta um cartão e o relógio avança 60 s O SISTEMA DEVE manter o marcador e o botão Mostrar na tela, sem nenhum botão "Desfazer" (teste com relógio falso, `vi.useFakeTimers` e `advanceTimersByTime`; não vale busca de texto na fonte).
- CA-6 ENQUANTO um cartão estiver oculto por mudança de critério O SISTEMA DEVE exibir na nota o botão com nome acessível exato "Mostrar {codigo} nesta visita" (ex.: "Mostrar O3 nesta visita").
- CA-7 QUANDO a pessoa clica em "Mostrar {codigo} nesta visita" na nota de critério O SISTEMA DEVE mostrar o cartão só na visita e manter o padrão da pessoa inalterado; o cartão aparece no lugar, sem marcador, e a nota some. O ajuste da visita vive só na memória da página (`ProvedorPreferencias.tsx:69`, `:114`), então QUANDO a página é recarregada O SISTEMA DEVE voltar ao padrão da pessoa: o cartão aparece oculto, com o marcador "oculta · fica assim nas próximas visitas" (não "só nesta visita"), e a nota de critério volta a oferecer o Mostrar.
- CA-8 ENQUANTO um número-chave estiver oculto O SISTEMA DEVE exibir o botão com nome acessível exato "Mostrar este número nesta visita".
- CA-9 O SISTEMA DEVE manter alvo de toque mínimo de 24x24 px nos três botões Mostrar e, ENQUANTO o dispositivo tiver ponteiro grosseiro (`@media (any-pointer: coarse)`, o mesmo critério da F9 e do `MarcadorOculto.tsx:30` e `:43`), de 44x44 px, em qualquer largura de tela. O `Botao` sozinho só dá 44 px abaixo de 768 px; os dois Mostrar de visita (`AvisosCriterioOcultas.tsx:28`, `NumeroChave.tsx:53-54`) devem receber as classes `[@media(any-pointer:coarse)]:min-h-11 [@media(any-pointer:coarse)]:min-w-11`.

Regressão (não muda): contadores "N de M métricas visíveis" por grupo (`:138-144`); recorte efetivo da visita; link direto `#id` que abre a seção; a faixa "Pede atenção" nunca depende do recorte.

## Para os testes

Os testes existentes que clicam em Desfazer ou procuram `aviso-desfazer` devem ser trocados pelo caminho CA-2 e CA-4. Teste de CA-5: relógio falso (ocultar, avançar 60 s, o marcador e o Mostrar seguem na tela, sem Desfazer). Teste de CA-7: ajuste da visita some ao remontar o provedor (recarga). Teste de CA-9: classes de `any-pointer: coarse` nos três botões (o jsdom não avalia a media query; medir no navegador com ponteiro grosseiro emulado).
