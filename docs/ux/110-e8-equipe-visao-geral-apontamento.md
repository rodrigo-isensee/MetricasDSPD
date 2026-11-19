---
contrato: 0
pedido: 110-ship-to-production
etapa: E2.309
agente: ux-designer
---

# E2.309 (pedido 110): E8 do 097, Visão geral com Equipe por fonte e continuidade no Apontamento

Decisão do dono P-110-37 (2026-11-19 08:56, as três recomendações, "A"): P1 o Estratégico fica sem filtro Equipe, exceção declarada na tela; P2 Catálogo, Dados, Preferências, Ajuda e 404 ficam sem o filtro; P3 o Apontamento recebe e devolve a equipe.

Base: levantamento `docs/ux/097-equipe-em-todas-as-telas.md` (leitura do código, `lido`, nada medido nem executado). Este arquivo fecha o que faltava: A2 (Visão geral) e A1 (Apontamento), já sem as perguntas P1 a P3 abertas. O desenho da Visão geral repete o padrão do Resumo, já validado em `docs/ux/prototipos/097-filtros.html`; o dono decidiu a direção em P-110-37 ("filtro Equipe por fonte" é a recomendação A que ele aceitou). O protótipo navegável da Visão geral continua sendo o pedido do levantamento (A2 "protótipo antes"): o texto da seção 1 serve de protótipo em texto; se o dono quiser ver em HTML antes do desenvolvimento, é uma etapa à parte (ver seção 6).

Regras que valem em tudo aqui: BusinessMap e Acelerato nunca se misturam; nenhum número por equipe, ranking ou comparação entre equipes; abaixo de 20 itens, "Amostra insuficiente"; equipe só como slug/nome de equipe (nada de pessoa).

## 1. A2: Visão geral com filtro Equipe por fonte

### Objetivo e contexto
Quem abre a Visão geral (liderança de operação, desktop e celular, uso diário) quer ver "o que pede atenção" para a sua equipe sem trocar de tela. A tela hoje diz "Consolidado de todas as equipes, sem filtros nesta tela". Como há duas fontes, há dois filtros, nunca um só.

### Fluxo
1. A pessoa abre a Visão geral: dois filtros Equipe, ambos em "Todas".
2. Marca uma ou mais equipes em uma fonte: os níveis daquela fonte recalculam; a outra fonte não muda.
3. Vê o chip "Equipe: <nome>" por valor e o botão "Limpar filtros" junto ao filtro daquela fonte.
4. Clica em "Abrir Operacional" (ou Tático, Sustentação) e chega ao painel com a mesma equipe.
5. Alternativos: opções não carregam (erro com "Tentar de novo"), fonte sem equipes (filtro desabilitado), carregando (altura reservada).

### Protótipo em texto

```
Visão geral
O que pede atenção agora?
+- Filtros por fonte -------------------------------------------------+
| Fluxo de projeto · BusinessMap      | Sustentação · Acelerato        |
| [Equipe: Mobile v]  Limpar filtros  | [Equipe: Todas v]              |
| chips: (Equipe: Mobile x)           |                                |
| Resultado consolidado de 2 equipes. O sistema não compara equipes.   |
|   (aparece por fonte, só com 2 ou mais equipes marcadas)             |
+----------------------------------------------------------------------+
Recorte: Fluxo de projeto, Equipe: Mobile · últimas 12 semanas.
         Sustentação: todas as equipes · últimas 12 semanas.
Por nível:
 [Operacional - recortado] [Tático - recortado]
 [Estratégico - nota: Não recortado por equipe: projetos envolvem várias equipes.]
 [Sustentação - todas as equipes]
Espera invisível: FL1, FL2 recortados | FL3 com a nota acima | Sustentação conforme o filtro dela
Celular (375 px): um filtro por linha, na ordem BusinessMap, Acelerato.
```

Estados de cada filtro: carregando "Equipe: carregando…" | vazio "Equipe: sem opções" (desabilitado) | erro "Equipe: indisponível" | sucesso "Equipe: Todas" / "Equipe: Mobile" / "Equipe: 2 selecionadas" | sem permissão: não se aplica (leitura pública do painel).

Componentes reaproveitados: `FiltroEquipeBloco` (um por fonte, com busca e os três estados), `ChipsFiltros`, o aviso consolidado existente. Nenhum componente novo.

### Critérios de aceite

- CA-110-E8-1 QUANDO a pessoa abre a Visão geral O SISTEMA DEVE exibir dois filtros Equipe, um com as equipes do BusinessMap (legenda "Fluxo de projeto · BusinessMap") e outro com as da Sustentação (legenda "Sustentação · Acelerato"), ambos com valor inicial "Todas" e com busca.
- CA-110-E8-2 QUANDO a pessoa marca equipe(s) no filtro do fluxo O SISTEMA DEVE recalcular os níveis Operacional e Tático, os alertas deles e as linhas de espera invisível FL1 e FL2, sem alterar os níveis Estratégico e Sustentação.
- CA-110-E8-3 QUANDO a pessoa marca equipe(s) no filtro da Sustentação O SISTEMA DEVE recalcular só o nível Sustentação, seus alertas e a espera invisível da Sustentação, sem alterar os níveis do fluxo.
- CA-110-E8-4 O SISTEMA DEVE manter o nível Estratégico e a espera invisível FL3 sem recorte por equipe, com ou sem equipe marcada, e exibir neles a nota "Não recortado por equipe: projetos envolvem várias equipes." (exceção declarada, seção 3).
- CA-110-E8-5 ENQUANTO há equipe marcada em uma fonte O SISTEMA DEVE mostrar o chip "Equipe: <nome>" por valor e o botão "Limpar filtros" junto ao filtro daquela fonte; o clique volta só aquela fonte a "Todas".
- CA-110-E8-6 ENQUANTO duas ou mais equipes de uma fonte estão marcadas O SISTEMA DEVE exibir "Resultado consolidado de N equipes. O sistema não compara equipes." e um conjunto único de números, sem números por equipe nem equipes lado a lado.
- CA-110-E8-7 ENQUANTO há equipe marcada O SISTEMA DEVE trocar, no texto de recorte e no `publico` do cabeçalho, "Consolidado de todas as equipes… sem filtros nesta tela" por um texto que cita a equipe de cada fonte (ou "todas as equipes" na fonte sem filtro).
- CA-110-E8-8 O SISTEMA NÃO DEVE misturar BusinessMap e Acelerato em nenhum cálculo ao aplicar os filtros, e cada filtro DEVE listar só equipes da sua fonte.
- CA-110-E8-9 QUANDO a pessoa abre um nível pelo link do cartão ("Abrir Operacional", "Abrir Tático", "Abrir Sustentação") com equipe marcada na fonte daquele nível O SISTEMA DEVE abrir o painel com a mesma equipe (`equipe` no fluxo, `sust_equipe` na Sustentação); o link do Estratégico não leva equipe.
- CA-110-E8-10 O SISTEMA DEVE guardar a escolha da Visão geral só na URL, NÃO DEVE gravá-la na memória de sessão do fluxo, e a navegação global DEVE continuar abrindo a Visão geral sem filtros.
- CA-110-E8-11 SE as opções de equipe de uma fonte não carregam ENTÃO O SISTEMA DEVE mostrar "Equipe: indisponível", a mensagem "Não foi possível carregar as opções de Equipe." e "Tentar de novo", sem esconder os números dos níveis.
- CA-110-E8-12 SE uma fonte não tem equipes na base ENTÃO O SISTEMA DEVE mostrar o botão desabilitado "Equipe: sem opções" com a frase "Ainda não há equipes na base para este período. O filtro aparece quando houver dados.".
- CA-110-E8-13 ENQUANTO as opções carregam O SISTEMA DEVE mostrar "Equipe: carregando…" com a altura reservada, sem deslocar o conteúdo.
- CA-110-E8-14 QUANDO a largura é de 375 px O SISTEMA DEVE manter os dois filtros operáveis por teclado e por toque, um por linha, com alvo mínimo de 24 por 24 px e foco visível.
- CA-110-E8-15 SE, com o recorte aplicado, um nível tem menos de 20 itens ENTÃO O SISTEMA DEVE mostrar "Amostra insuficiente" naquele cartão, sem percentil nem número.
- CA-110-E8-16 SE a URL traz uma equipe que não existe nas opções da fonte ENTÃO O SISTEMA DEVE abrir sem essa equipe e exibir o aviso existente "Valor inválido ignorado em: equipe.", sem erro de página.

Nota para o dev (não é CA): o `useFiltros('operacional')` hoje grava a memória de sessão; para CA-110-E8-10 a Visão geral precisa ler `equipe` e `sust_equipe` da URL sem gravar memória.

## 2. A1: continuidade da equipe entre Resumo, Tático, Fluxo e Apontamento

### Fluxo
1. Com `Equipe: Mobile` no Resumo, a pessoa escolhe "Apontamento" no seletor de visões: a aba abre com Equipe em "Mobile", chip "Equipe: Mobile" e "Limpar filtros".
2. Muda ou limpa a equipe na aba; ao voltar a Resumo, Diária, Semanal ou abrir o Tático, a equipe é a que ficou (ou nenhuma).
3. Do Apontamento para a Sustentação nenhuma equipe segue (outra fonte).

Hoje (`lido`, levantamento 097): o seletor navega com URL vazia (`ApontamentoPage.tsx:71`, `OperacionalPage.tsx:138`) e a aba não lê nem grava a memória de sessão. Muda só a ponte de navegação e a memória de sessão do fluxo (nunca `localStorage`); a tela do Apontamento e seus componentes (`FiltroMulti`, `ChipsFiltros`, "Limpar filtros") não mudam. Estados: os existentes da tela e do filtro Equipe.

### Critérios de aceite

- CA-110-E8-17 QUANDO a pessoa escolhe Apontamento no seletor de visões com equipe do fluxo ativa O SISTEMA DEVE abrir a aba com o parâmetro `equipe` igual, o filtro Equipe mostrando essa seleção e o chip "Equipe: <nome>".
- CA-110-E8-18 O SISTEMA NÃO DEVE levar à aba nenhum outro filtro do fluxo (período, tipo, sistema); a aba mantém o período e os filtros próprios.
- CA-110-E8-19 SE a equipe levada não existe nas opções do Apontamento ENTÃO O SISTEMA DEVE abrir sem equipe e exibir "Valor inválido ignorado em: equipe.", sem erro de página.
- CA-110-E8-20 QUANDO a pessoa muda ou limpa a Equipe no Apontamento O SISTEMA DEVE gravar essa escolha na memória de sessão do fluxo, de modo que Resumo, Diária, Semanal e Tático abram com a mesma equipe (ou sem equipe).
- CA-110-E8-21 QUANDO a pessoa sai do Apontamento para Resumo, Diária ou Semanal pelo seletor O SISTEMA DEVE levar só a `equipe` e nenhum filtro próprio da aba (projeto, tipo, subgrupo, subtarefa, qualidade, período, ordem).
- CA-110-E8-22 QUANDO a pessoa sai do Apontamento para a Sustentação O SISTEMA NÃO DEVE levar equipe alguma.
- CA-110-E8-23 ENQUANTO há equipe ativa no Apontamento O SISTEMA DEVE mostrar "Limpar filtros", e o clique remove a equipe e os demais filtros da aba, como hoje.
- CA-110-E8-24 QUANDO não há equipe na memória O SISTEMA DEVE abrir o Apontamento exatamente como hoje, sem equipe.

Condição técnica (arquiteto, seção 4): a continuidade só vale se o slug de equipe do Apontamento for o mesmo do BusinessMap do fluxo. Se não for, A1 cai e volta como decisão ao dono.

## 3. Exceção declarada no Estratégico

Texto curto na tela (dica do nível e nota nos cartões do Estratégico e na espera invisível FL3 da Visão geral): "Não recortado por equipe: projetos envolvem várias equipes." Dica "Por que não há filtro de equipe?": "O nível estratégico olha projetos, que reúnem várias equipes. Recortar por equipe aproximaria o painel de dizer quem entrega, o que o sistema não faz."

- CA-110-E8-25 O SISTEMA NÃO DEVE exibir filtro Equipe em `/estrategico`; QUANDO há equipe guardada O SISTEMA DEVE mostrar o aviso existente "equipe guardada não se aplica ao nível estratégico" e manter os números sem recorte.
- CA-110-E8-26 O SISTEMA NÃO DEVE exibir filtro Equipe em Catálogo de métricas, Dados e coletas, Preferências, Ajuda e 404 (P2); essas telas ficam como estão.

## 4. O que precisa do back (para o arquiteto)

- Contrato da Visão geral por fonte: `VISAO_GERAL` hoje é chamado sem filtros (`useMetrica('VISAO_GERAL', {})`). Precisa aceitar duas listas separadas e nunca somadas: equipe(s) do fluxo (BusinessMap) e equipe(s) da Sustentação (Acelerato); aplicar a primeira aos níveis Operacional e Tático e às linhas de espera invisível FL1 e FL2, e a segunda ao nível Sustentação, seus alertas e à espera invisível da Sustentação; Estratégico e FL3 sem recorte; manter os recortes de janela de 12 semanas e a regra de menos de 20 itens.
- O campo `recortes` da resposta precisa dizer qual equipe foi aplicada em cada fonte (alimenta CA-110-E8-7), e a resposta deve distinguir "sem recorte" de "recorte com amostra insuficiente".
- Opções de equipe por fonte: reaproveitar as listas do Resumo; só slug/nome de equipe, nenhuma coluna de pessoa, nome, e-mail ou texto livre (allow-list e GRANT por coluna, como no L2).
- Cache por combinação de (equipe do fluxo, equipe da Sustentação); cálculo de tempo e percentil pela biblioteca compartilhada (T2.5), sem cálculo próprio.
- A1: confirmar que o slug de equipe do Apontamento (`apontamento/types.ts`, "slug do time (097)") é o mesmo da lista de equipes do BusinessMap do fluxo, sem coluna de pessoa.
- Parecer de viabilidade e de custo de consulta dentro do orçamento de performance (ADR 0003).

## 5. Microcopy
- Rótulos: "Equipe" (fluxo e Apontamento); "Equipe de sustentação" onde a legenda não disser a fonte. Nunca "Time".
- Legendas: "Fluxo de projeto · BusinessMap", "Sustentação · Acelerato".
- Botões e estados: "Equipe: Todas", "Equipe: 2 selecionadas", "Limpar filtros", "Equipe: carregando…", "Equipe: sem opções", "Equipe: indisponível", "Tentar de novo".
- Aviso consolidado: "Resultado consolidado de N equipes. O sistema não compara equipes."
- Nota do Estratégico: "Não recortado por equipe: projetos envolvem várias equipes."

## 6. Perguntas ao dono

Nenhuma bloqueante: as decisões de produto (P1 a P3) estão fechadas em P-110-37. Ponto de processo, não de regra: o levantamento 097 pedia protótipo HTML da Visão geral antes do desenvolvimento. Recomendação: dispensar, porque o desenho repete o bloco do Resumo, já validado, e o texto da seção 1 mostra a composição; se o dono preferir ver, abro o protótipo como etapa à parte. Estado da validação do desenho: aguardando o usuário (nenhum retorno literal registrado além da decisão P-110-37).

## 7. O que não deve mudar (regressão)
- Resumo: um filtro por bloco; "Limpar filtros" do bloco limpa só a equipe.
- Diária, Semanal, Sustentação e Tático: barra, chips, "Limpar filtros" e memória de sessão como estão; a Sustentação continua independente do fluxo.
- Visão geral: navegação global continua abrindo sem filtros.
- Em nenhuma tela: ranking, comparação entre equipes, número por equipe, mistura BusinessMap e Acelerato, percentil abaixo de 20 itens.
