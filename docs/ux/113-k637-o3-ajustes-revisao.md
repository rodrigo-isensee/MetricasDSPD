---
pedido: 113-como-ler-para-leigos
etapa: E18.187
agente: ux-designer
---

# Revisão de UX: K-637, ajustes do O3 (head d46cdb61), pedido 113

Escopo: leitura de `CartaoO3.tsx`, `HistogramaO3.tsx` e `charts/Barras.tsx` na worktree do front. Sem shell: nada foi executado nem renderizado e os testes não foram lidos a fundo; todo item de acessibilidade é `lido`, o QA mede (`@axe`). A referência é a revalidação anterior (`113-f3-o3-revalidacao.md`, E12.32: A1 selo repetido, A2 rótulo da marca na borda); o texto-fonte da especificação do O3 (E12.1) não está neste checkout, então o aviso novo é julgado pela regra de linguagem simples do pedido.

## Veredito

Aprovado com duas ressalvas recomendadas (A1 e A2). Selo e aviso atendem; o rótulo da marca melhorou, mas a regra de ancoragem é por contagem de faixas, não por largura, e ainda pode cortar.

## Os três pontos pedidos

| Ponto | Estado | Evidência (lido) |
|---|---|---|
| Selo duplicado | Resolvido | O selo tem dois pontos de render e eles são excludentes: `CartaoO3.tsx:105-109` só com `p` (valor do servidor) e `HistogramaO3.tsx:41` só com `!valor`. Nunca aparecem juntos. Fica junto dos números que qualifica, como pedido em E12.32-A1. |
| Rótulo da marca na borda direita | Parcial (A2) | `Barras.tsx:269-283` ancora o texto em `end` quando a marca está nas 2 últimas faixas (`:730-732`), então "Prazo seguro: N dias úteis" deixa de sair do SVG nesse caso. |
| Aviso sem histograma | Atende no conteúdo, com ajuste de texto (A1) | `HistogramaO3.tsx:18-23`: só aparece quando há números (`valor`) e faltam as faixas; sem números não há aviso duplicado, porque `AmostraInsuficiente` (`CartaoO3.tsx:126-128`) já responde. Tem `data-testid`, `role="status"` e `text-texto-2` (token do tema, contraste a medir pelo QA). |

## Achados

- A1 (recomendado) `web/src/features/operacional/components/HistogramaO3.tsx:21` · "Sem dado para desenhar o histograma deste tipo." contradiz os números grandes ao lado, que existem, e não diz o que fazer. Trocar por "Não foi possível desenhar o histograma deste tipo. Os prazos ao lado continuam valendo." Corrige Nielsen 9 e 1.
- A2 (recomendado) `web/src/components/charts/Barras.tsx:730` · a âncora em `end` vale só para as 2 últimas faixas, mas o texto (cerca de 25 caracteres, 12 px negrito, perto de 170 px) não cabe nos 16 px de margem direita se a marca cai na 3a faixa do fim e as faixas são estreitas (muitas faixas ou 375 px). Decidir pela largura restante: ancorar em `end` quando `x + texto > largura útil`. Medir no navegador a 375 e 1280 px (hoje `lido`).

Notas sem achado: (1) com P50 e P85 próximas, o rótulo do P50 (escrito para a direita, `:272`) pode cruzar a linha do P85; sem medida, não vira achado. (2) `role="status"` num parágrafo que já nasce na tela costuma não ser anunciado; é inofensivo, só não conta como aviso falado. (3) Selo, aviso e rótulos usam texto, não só cor (lido).

## Provas

- PQ-1: `/home/rodrigoisensee/MetricasDSPD-wt/front-113-k637/web/package.json` e os três arquivos foram lidos pelo caminho (existem).
- PQ-2 `forge-check docs`: rodada pelo Jarvis.
- ci: não verificado por mim (sem shell, sem `gh pr checks`); não afirmo CI verde no `Revisar-sha`. Cabe ao Jarvis confirmar o PR e gravar a linha `ci: <sha40> verde` se for o caso.
