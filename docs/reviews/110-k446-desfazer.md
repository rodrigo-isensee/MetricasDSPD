---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-k446-desfazer
commit: 0982f99e7356cdf5d52f324bd4eb626bc3ce64e0
parecer: reprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Review: K-446, Desfazer sem cronômetro e Mostrar com "nesta visita" (110-ship-to-production, E2.604)

Diff revisado: `git diff origin/develop...HEAD` (`08ec989d..eb313e09`), 1 arquivo, +41 linhas: `docs/ux/110-k446-desfazer-e-mostrar.md`. Front lido em `/home/rodrigoisensee/MetricasDSPD-wt/front-f2/web/src` (head `b3fae28`, outro repositório, com as duas voltas da F2), só leitura.

## O que foi conferido

- **Citações arquivo:linha:** todas batem no head `b3fae28`. `ProvedorPainelPreferencias.tsx:32` (`MS_AVISO`), `:34-40` (`Aviso`), `:73-77` (timer), `:84-96` (`persistirId`), `:135` (foco ao Mostrar), `:145` (anúncio com "Mostrar" solto), `:147-152` (`setAviso`), `:155` (`mostrar`, só visita), `:156-159` (`mostrarNoLugar`), `:199-206` (`desfazer`), `:212-214` (região `role="status"`), `:215-223` (bloco `fixed inset-x-4 bottom-4`); `MarcadorOculto.tsx:5-6`, `:34-46`, `:45`; `AvisosCriterioOcultas.tsx:28` (`Mostrar {c.codigo}`, chama `p.mostrar`); `NumeroChave.tsx:53-54` com `TEXTO_RESUMO.mostrarOculto`, `content/termos.ts:45` ("Mostrar este número nesta visita"), reaproveitado em `operacional/resumo/modelo.ts:130`.
- **Divergência do NumeroChave:** procede. O rótulo já diz "nesta visita"; só falta o teste de regressão (CA-8).
- **Ressalva do autor (Desfazer x Mostrar do marcador):** procede no mecanismo. O `desfazer` (`:199-206`) grava as fotos `salvosAntes` e `visitaAntes` tiradas no Ocultar, a lista inteira; o `mostrarNoLugar` (`:156-159`) chama `persistirId(id, false)`, que filtra só aquele id de `salvos` e, havendo ajuste, de `lista`, lidos no clique. A afirmação seguinte, porém, de que a única diferença é outro ajuste entre os cliques, não vale num caso (A2).
- **A5 do delta da F2 (E2.602), aviso aberto 10 s restaura estado velho:** a decisão elimina esse caminho. Sem `Aviso`, não sobra foto de estado anterior em lugar nenhum; o único desfazer passa a ser o `mostrarNoLugar`, cujo `persistirId` lê `lista` e `salvos` do render atual (dependências em `:95` e `:184-197`), então uma preferência mudada entre o Ocultar e o Mostrar não é revertida. O que resta é o caso do A2, que não é estado velho e sim o Mostrar do marcador persistir por desenho.
- **Decisão 1 (tirar o aviso):** coerente com WCAG 2.2.1 e com o que a F1 já fez com flutuantes; a lista do que remover está completa no provedor, faltam comentários que citam o Desfazer (A6).
- **Decisão 2 (rótulos):** o `Mostrar {codigo} nesta visita` alinha o nome ao efeito (`p.mostrar` só mexe na visita); o Mostrar do marcador fica distinto porque persiste. Correto.

## CA testáveis

- CA-1, CA-2, CA-4, CA-6 e CA-8: testáveis em Vitest com Testing Library (consulta por `data-testid`, `getByRole('button', { name })`, `document.activeElement`); CA-2 com relógio falso avançado além de 10 s.
- CA-3: testável, mas não fixa o texto; a Decisão 1 fixa (A4).
- CA-5: escrito sobre o código, e o teste proposto é busca textual na fonte (A3).
- CA-7: o parêntese de verificação é impossível de cumprir (A1).
- CA-9: testável só em E2E (jsdom não mede caixa) e o código atual não o cumpre nos dois botões de visita (A5).

## Delta da volta E2.605 (E2.606)

Delta lido: `forge-check parecer delta` no intervalo `eb313e09..0982f99e` diz "nenhum arquivo do domínio mudou" (o domínio do parecer é código e testes; o único arquivo do commit é `docs/ux/110-k446-desfazer-e-mostrar.md`, +8/-6). Revisado só `git show HEAD`; o front relido em `/home/rodrigoisensee/MetricasDSPD-wt/front-f2/web/src` (head `b3fae28`), só leitura. Achados do parecer anterior (E2.604), no commit `eb313e09`: A1 bloqueante (CA-7 ao recarregar), A2 a A6 recomendados.

- **A1 (CA-7, :36):** metade resolvida. A parte da recarga agora bate com o código: a visita é estado em memória (`ProvedorPreferencias.tsx:69`; `ocultosNaVisita` em `:114` cai em `salvos`), então ao recarregar o cartão volta oculto, o marcador mostra "· oculta · fica assim nas próximas visitas" (`MarcadorOculto.tsx:5-6`, `:35-36`) e a nota volta (`AvisosCriterioOcultas.tsx:11` filtra `p.ocultos`). A frase nova do meio não vale (A1 abaixo).
- **A2 (:20):** resolvido por escrito. Caso conferido: com o id em `salvos` e fora de `lista`, o Ocultar não muda `salvos` (`persistirId`, `ProvedorPainelPreferencias.tsx:87-90`) e o Mostrar do marcador o tira de `salvos`. O registro como pergunta ao dono, com a recomendação do UX de manter, atende; a decisão é de produto (R-DECISAO).
- **A3 (CA-5, :34 e :43):** resolvido; teste de comportamento com relógio falso, busca na fonte vetada no texto.
- **A4 (CA-3, :32):** resolvido; o texto exato está fixado e o "Mostrar" solto da `:145` deixa de passar.
- **A5 (CA-9, :38):** resolvido, e o limite que o autor não achou está conferido: `Botao.tsx:17` ("44 px abaixo de 768 px") e `:29` (classe `alvo`); `tokens.css:133-145` dá 24 px sempre e 44 px só com `max-width: 47.99rem`. Os dois Mostrar de visita usam `Botao` (`AvisosCriterioOcultas.tsx:28`, `NumeroChave.tsx:53`), então em tela larga com toque ficam em 24 px. As classes que o CA-9 nomeia são as mesmas do Mostrar do marcador (`MarcadorOculto.tsx:43`); critério correto e implementável.
- **A6 (:22):** resolvido; as quatro linhas citadas batem (`ProvedorPainelPreferencias.tsx:37`, `:43`, `:84`; `PreferenciasPainel.ts:25`), e fora de teste não há outro "Desfazer" além do bloco a remover (`:221`).

## Achados

- A1 (bloqueante) docs/ux/110-k446-desfazer-e-mostrar.md:36 · CA-7 diz que, após "Mostrar {codigo} nesta visita", o marcador continua a dizer "só nesta visita"; mas o cartão fica visível e não há marcador (CartaoMetrica.tsx:468-470). Trocar por: o cartão aparece no lugar, sem marcador, e a nota some.

## Parecer

Reprovado, ainda por A1: a recarga ficou certa, mas a frase nova do CA-7 pede ao QA um marcador que não existe enquanto o cartão está visível, o mesmo defeito do A1 original (verificação impossível, que seria lida como mudança de código). A correção é de uma frase na :36. A2 a A6 estão resolvidos; a decisão do K-446 segue aprovada no mérito.
