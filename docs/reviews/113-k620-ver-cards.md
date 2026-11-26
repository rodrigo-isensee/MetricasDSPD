---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k620-ver-cards
commit: b40392a06f5cdc930e7c3d60ba6a533ce4c862c8
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Review: lista de cards do O10 e do O12, servidor (K-620, E18.144)

- Branch `feature/113-k620-ver-cards`, base `develop` em `a72295a1`, head `b40392a0` (1 commit). Diff: 20 arquivos, +1485 −37. São 330 linhas de produção: `contratos` 88, `metricas` 101 e `server` 141. Dessas, umas 26 só mudaram de lugar, de `calcular` para `corteDoCalculo` e `contextoBM`. O resto do diff são testes, `openapi.json` e `docs/api/metricas.md`.
- Referência: o plano `docs/architecture/113-ver-os-cards.md` (branch `docs/113-ver-cards`), seções 2, 4, 5 e 9, e a ordem do dono de 2026-11-24 20:06 no pedido.
- ci: sem pipeline no MR deste projeto (nota do Jarvis no brief). Não afirmo CI verde. Os testes que rodei estão abaixo.
- Testes rodados aqui (vitest, `--maxWorkers=1`):
  - `server/tests/metricas.cards.test.ts`, `link-card.test.ts` e `plataforma2.test.ts`: 68 de 68.
  - `packages/metricas/src/businessmap/lista-cards.test.ts`: 9 de 9.
  - `pnpm run docs:check`: ok (2193 páginas, 71 métricas, 2 eventos).

## Conferência contra o brief

- **Rotas.** `GET /api/v1/metricas/{O10,O12}/cards` são registradas num laço sobre `LISTAS_CARDS`, antes da rota genérica (`rotas.ts:45-64`).
  - A entrada é o `queryFluxoSchema` do cartão, estrito, com `page` 1 por padrão, `pageSize` 50 por padrão e máximo 200.
  - O 400 vale para parâmetro de pessoa, para `visao=cliente` e para data futura (`exigirDataNaoFutura`, usado pelo cálculo e pela lista). O 422 vale para período fora do histórico.
  - A paginação recorta a lista inteira, ordenada pela biblioteca, e `total` é o da lista inteira.
- **Contrato aditivo.** `lista-cards.ts` traz respostas novas, fechadas com `.strict()`, e as formas de leitura ficam em `SCHEMAS_LISTA_CARDS_LEITURA` (`validacao.ts:146`). Os schemas `resultadoO10` e `resultadoO12` não mudam. Por isso a ADR 0036 não se aplica: não entra chave nova em objeto fechado que já existia. O `docs:check` está verde.
- **Versão do pacote de contratos e convivência com os tipos de nome real.**
  - Este ramo não mexe na versão: `packages/contratos/package.json` segue em 0.6.0. A mudança é só aditiva (exports novos).
  - `feature/113-tipos-nome-real` leva os pacotes a 0.7.0 com uma mudança incompatível: `TipoCard` vira `string`, "Trabalho de produto" sai de `TIPOS_CARD`, e o `tipo` de `schemas.ts` vira `z.string().min(1).max(80)`.
  - Como convivem: o K-620 entra na mesma 0.7.0, sem versão própria. Se entrar depois de a 0.7.0 ser publicada, ganha uma versão menor própria. Em qualquer caso, o front só liga a chamada real com o pin numa versão que traga `SCHEMAS_LISTA_CARDS_LEITURA` (plano, R7; ADR 0034).
  - Há um conflito semântico que o git não acusa. A fusão textual com `feature/113-tipos-nome-real` é limpa (`git merge-tree`). Mesmo assim, o `tsc` da árvore fundida falha em `lista-cards.ts:44` e `:63`, porque `tipo: string` não cabe em `z.enum(TIPOS_CARD)`. Em produção, o enum também recusaria "História" e "Item de trabalho" na resposta, o que daria 500. Quem entrar por último na `develop` troca o `tipo` da lista pelo mesmo schema aberto de `schemas.ts` (A1).
- **Seleção única na biblioteca (T2.5).**
  - O10: `backlogDoTimeO10` é usado pelo cartão e pela lista. A faixa vem de `rotuloFaixaBacklog`, o mesmo `FAIXAS.backlog` do histograma.
  - O12: `acordosDoO12` é usado pelos dois, e `vencidosO12` reaproveita `vencido`. O laço por mês com `vencido` ainda aparece duas vezes, em `calcularO12` e em `vencidosO12` (A5). Hoje só o teste de paridade garante que os dois batem.
  - `diasAtrasoUteis` vai até a entrega, até o descarte (`instanteDoDescarte`) ou até o corte, como diz o plano §4. A conversão `as { instante: number }` é segura porque `conta` já exige descarte não nulo.
  - Nenhuma regra nova no server: o servidor só monta o `link`.
- **Paridade.** O total da lista é igual a `totais.vencidos` (O12) e a `time.n` (O10). A soma por faixa é igual à contagem do histograma. Os testes da biblioteca e da rota conferem isso com 5 combinações de filtro, inclusive `dataReferencia` e `tipo`, e com a equipe. O M17 (tirar `vencido` da seleção) morre.
- **Link.** O modelo `BUSINESSMAP_URL_CARD` é validado na partida (`config.ts:58`). Ele exige https, recusa credencial, `localhost`, `*.localhost`, IPv4 e IPv6 literais, fragmento, marcador desconhecido e marcador no endereço do servidor. A mensagem de erro cita o nome da variável, nunca o valor (há teste para isso).
  - `cardId` e `quadro_id` só entram no endereço se forem só dígitos; fora disso, `link` sai `null`.
  - Em `link-card.ts`, 10 dos 11 mutantes morrem. O que sobrevive (M4) está no A4.
  - Na rota, o caminho do link não é exercido (A2).
- **Sem pessoa.** Os itens trazem só card, título, tipo, link, datas, dias, situação e faixa. Não há responsabilidade do atraso, área solicitante nem visão do cliente. Há teste de chaves na biblioteca e na rota.
  - O título já é publicado no O2 e no Bloqueados: mesma coluna e mesmo GRANT (`9000_grants.sql:133`), sem GRANT novo.
  - A allow-list do CLAUDE.md é do Acelerato, e aqui só o BusinessMap é lido.
  - Nada mistura as fontes: `corteDoCalculo` recebe `ac = null`.
- **Cache e ETag.** A lista fica fora do cache de resultados, conforme o plano §2. A ETag é a chave do cálculo (versão da carga, versão de critério, data de referência e filtros normalizados) mais `page` e `pageSize`, e o 304 respeita `if-none-match`. Os cabeçalhos são `cache-control: private, max-age=60`, `x-data-referencia` e `x-versao-criterio`. M12 e M13 morrem.
- **Sem dado real.** É o mesmo portão do cálculo (`semDadoReal(id)`), com o cabeçalho `x-estado-dado`. O ramo não é exercido porque O10 e O12 estão no mapa real (A3).
- **Teto H1.** As 330 linhas de produção estão num único item. O plano §9 cortava esse trabalho em B1, B2 e B3, de cerca de 140 linhas cada (A6).
- **Changelog.** Falta o fragmento `changelog.d/feature-113-k620-ver-cards.md` (`praticas.md:141`): rotas novas e a variável `BUSINESSMAP_URL_CARD` (A7).
- **Legibilidade.** A extração de `corteDoCalculo`, `contextoBM` e `exigirDataNaoFutura` tira a duplicação entre `calcular` e `listarCards`, e os comentários dizem o porquê.

## Mutantes (cópia por `git archive` em pasta de `mktemp -d`, só os testes dos arquivos tocados)

- M1 sem a exigência de `{card}` (`link-card.ts:11`): morto.
- M2 sem a recusa de marcador desconhecido (`:12`): morto.
- M3 marcador no endereço do servidor aceito (`:15`): morto.
- M4 sem `URL.canParse` (`:18`): **sobrevive**. Ver A4.
- M5 credencial aceita (`:20`): morto.
- M6 fragmento aceito (`:20`): morto.
- M7 IPv6 literal aceito (`:23`): morto.
- M8 IPv4 literal aceito (`:23`): morto.
- M9 `*.localhost` aceito (`:23`): morto.
- M10 `cardId` fora de dígitos aceito (`:31`): morto.
- M11 quadro fora de dígitos aceito (`:32`): morto.
- M12 sem o 304 da lista (`rotas.ts:60`): morto.
- M13 ETag sem `pageSize` (`rotas.ts:56`): morto.
- M14 lista sem `exigirDataNaoFutura` (`servico.ts:345`): morto.
- M15 `BUSINESSMAP_URL_CARD` sem validação (`config.ts:58`): morto.
- M16 descartado com atraso até a entrega ou hoje (`lista-cards.ts:17`): morto.
- M17 vencidos sem `vencido` (`o12.ts:50`): morto.
- M18 situação nunca "entregue-com-atraso" (`lista-cards.ts:38`): morto.
- M19 rota sem o ramo "sem dado real" (`rotas.ts:61`): **sobrevive**. Ver A3.

## Sondas

- S1 · base mock `escala 0.25` com modelo `https://c.exemplo.com/b/{quadro}/c/{card}`, `O10/cards` e `O12/cards` com `pageSize=200` · espera: algum `link` não nulo · obtido: O10 33 itens e 0 links, O12 4 itens e 0 links (`cardId` como `S-0142`, fora de dígitos).
- S2 · árvore de `git merge-tree b40392a0 feature/113-tipos-nome-real`, `tsc --noEmit` em `packages/metricas` · espera: sem erro em `lista-cards.ts` · obtido: TS2322 em `lista-cards.ts:44` e `:63` (`tipo: string` contra `z.enum(TIPOS_CARD)`).

## Achados

- A1 (recomendado) packages/contratos/src/lista-cards.ts:20 · `tipo` é `z.enum(TIPOS_CARD)`; com os tipos de nome real (0.7.0) o `tsc` da fusão falha e o real daria 500 (S2). Quem entrar por último na develop usa o schema aberto de `schemas.ts` (exportado, para ter uma fonte só).
- A2 (recomendado) server/tests/metricas.cards.test.ts:61 · o teste do link na rota não afirma nada: a base mock não tem `cardId` só com dígitos (S1). A ligação `linkDoCard(urlCard, quadroId, cardId)` em `servico.ts:350` não é testada; trocar a ordem dos argumentos passa. Sugestão: base com ids numéricos e link esperado.
- A3 (recomendado) server/tests/metricas.cards.test.ts:183 · o teste "sem dado real" aceita os dois ramos, e O10 e O12 estão no mapa real, então o ramo `rotas.ts:61` nunca roda (M19 sobrevive). Sugestão: injetar o portão (ou outro id fora do mapa) e afirmar o cabeçalho e o corpo.
- A4 (recomendado) server/src/plataforma/link-card.ts:18 · nenhum caso chega ao `URL.canParse` (M4 sobrevive); sem ele, `new URL` lança dentro do refine da configuração. Sugestão: recusar `https://exa mple.com/{card}`.
- A5 (recomendado) packages/metricas/src/businessmap/o12.ts:71 · `calcularO12` repete o filtro por mês e `vencido` que `vencidosO12` (`:44`) já faz; a seleção única do O12 é parcial e a paridade depende só do teste. Sugestão: o cartão contar os vencidos a partir de `vencidosO12`.
- A6 (recomendado) server/src/modulos/metricas/servico.ts:340 · 330 linhas de produção num item (H1: 150; o plano §9 previa B1 a B3). O MR traz `teto: excedido, 330 linhas, <motivo>` ou a justificativa do corte não feito.
- A7 (recomendado) changelog.d/feature-113-k620-ver-cards.md:1 · falta o fragmento do changelog (`praticas.md:141`): "Adicionado" para as rotas de lista e a variável opcional `BUSINESSMAP_URL_CARD` (formato do link a confirmar com o devops).
