---
pedido: 110-ship-to-production
etapa: E2.297
agente: ux-designer
---

# E2.297: revisão de interface do Expandir (10 linhas e cartão inteiro)

Revisado: commit 3588cdd5 da branch `feature/110-expandir-10-linhas`, contra `docs/ux/110-expandir-10-linhas.md` (CA-1 a CA-17) e a P-110-41. Tudo é `lido` (pelo código); nenhuma ferramenta rodada, a medição (`@axe`, leitor de tela) é do QA.

## O que confere (lido)

- Textos dos botões das linhas: visível "Expandir (mais N itens)" (singular "mais 1 item") e "Recolher"; nomes acessíveis "Expandir (mais N itens): <código> <título>" e "Recolher, mostrar só os 10 primeiros: <código> <título>". Os dois contêm o texto visível (WCAG 2.5.3) e o título do cartão (CA-8).
- Contagem visível "Mostrando 10 de T <unidade>" / "Mostrando todos os T <unidade>", ligada à tabela por `aria-describedby`; sem botão nem contagem com 10 linhas ou menos (`cortavel = total > limite`); linhas acima da décima não são desenhadas (`slice`), CA-4 e CA-5.
- `aria-expanded` e `aria-controls` (id da tabela). O botão é o mesmo elemento enquanto `cortavel`; o foco permanece nele.
- Nome do botão do cartão inteiro ("Recolher cartão: <título>" / "Expandir cartão: <título>") é diferente do das linhas, em todos os estados (CA-6). "Restaurar cartões recolhidos" permanece e ignora os grandes.
- Anúncio: `anunciar` existe em `ContextoPainel` (região viva já existente, no-op fora de painel), CA-10.
- Alvo 44 px (classe `alvo` do `Botao`), tokens atuais, chevron mais texto, sem animação (CA-16). Botão fora de carregando, erro, vazio e sem dado real porque o corpo só desenha os filhos com `ok` (CA-11).
- Cartões grandes (`cartaoGrande`, corpo desktop >= 1000 px em `ALTURAS_ESQUELETO`): **O2 (1300), E2 (1229), E3 (1229), S1 (1336), T7 (2683), T9 (2683)**; é exatamente a lista do pedido. T3 e T4 (998) ficam de fora por 2 px. Abrem recolhidos a cada carga, sem memória, e o Restaurar não os conta (`Recolhidos.tsx:141-155`).
- Os 7 pontos com corte: O2 ("cards"), T7 ("frentes"), Bloqueados ("itens"), T5 ("itens"), Motivos ("motivos"), Falhas recentes ("falhas") e Mudanças de critério ("mudanças"); todos em ordem de relevância ou recência, nenhum em série temporal ou matriz (CA-14).

## Achados

- A1 (bloqueante) web/src/components/ui/ExpandirLinhas.tsx:57 · Fora de cartão (Falhas recentes e Mudanças de critério, aba Dados) o botão não tem código nem título: `nome` vira "regiao", e o nome acessível fica "Expandir (mais 4 itens): regiao" nos dois botões (iguais entre si; fere CA-8, 2.4.6). Repassar legenda/código de `TabelaDados` (TabelaDados.tsx:110) e testid único.
- A2 (bloqueante) web/src/components/ui/ExpandirLinhas.tsx:75 · `scrollIntoView` roda no clique, antes de o React recolher a tabela: o botão ainda está visível no layout antigo, então não rola, e depois sobe 14 linhas e pode sair da tela (CA-9). Rodar após a renderização (efeito ao mudar `expandido`, só ao recolher).
- A3 (recomendado) web/src/components/ui/CartaoMetrica.tsx:287 · Dois botões visíveis "Recolher" no mesmo cartão (cartão e linhas) e controle por voz não distingue. Texto visível mais específico em um deles (ex.: "Mostrar só 10"); nomes acessíveis já diferem.
- A4 (recomendado) web/src/components/ui/ContextoPainel.tsx:86 · O aviso do Expandir nunca é limpo: depois de "Atualizando painel", o anúncio volta ao texto antigo do Expandir em vez de "Painel atualizado". Zerar `aviso` ao começar a atualizar ou após o anúncio.
- A5 (recomendado) web/src/features/sustentacao/components/CartaoMotivos.tsx:103 · "Não informado" entra como última linha e conta em "N motivos": com 11 motivos fica escondido no Expandir e a contagem soma uma categoria que não é motivo. Mantê-lo fora do corte (como a "sem projeto" do Apontamento) ou fixo abaixo.
- A6 (recomendado) web/src/components/ui/alturasEsqueleto.ts:70 · `cartaoGrande` usa só a altura desktop; em coluna única (375 px) cartões de 2000 a 3977 px (O7, O9, T7...) abrem expandidos e E2 (704) abre recolhido. Confirmar com o dono se o critério vale também no mobile.
- A7 (recomendado) web/src/components/ui/ExpandirLinhas.tsx:80 · `data-testid="contagem-<cod>"` ignora `regiao`: dois cortes no mesmo cartão repetem o testid (CA-17 pede sufixo). Incluir `-<regiao>`.
- A8 (recomendado) web/src/components/ui/TabelaDados.tsx:24 · Cobertura: só 7 regiões usam o corte; seguem sem ele as listas marcadas "cortar se lista" na seção 4 da especificação (T9, E3, CartaoEI, S3/S4/S7, O3/O7/O9 se forem listas) e a migração do `CartaoDistribuicao` (Apontamento). Registrar como entrega seguinte ou decidir uma a uma com o dono.

## Delta E2.314 (commit 40a8fd70)

Revisado o head 40a8fd70 (ref da branch lida em `.git`), tudo `lido`.

- A1 resolvido: `TabelaDados.tsx:118-121` repassa `legenda` e `codigo` (`FALHAS-<dominio>`, `CRITERIOS-<dominio>`); nome acessível único por região. Nota: o código interno entra no nome falado, aceitável.
- A2 resolvido: `ExpandirLinhas.tsx:82-87` rola em efeito depois do render, só ao recolher (`recolheu`), sem animação.
- A4 resolvido: `ContextoPainel.tsx:66-69` zera `aviso` ao começar a atualizar; volta a "Painel atualizado".
- A7 resolvido: `ExpandirLinhas.tsx:93` inclui `-<regiao>` no testid da contagem, igual ao do botão.
- A3, A5, A6, A8 não fazem parte deste delta; seguem como estavam.

Nenhum achado novo.

## Notas

- Sem região nova de aviso; a troca de nome mais `aria-expanded` no mesmo botão fala duas vezes o estado em alguns leitores ("Recolher... expandido"), aceitável e previsto na especificação; o QA confirma com leitor real.
- Estado de "expandido" se perde ao recolher o cartão inteiro (a tabela desmonta); coerente com a falta de memória prevista.

## Provas

Não cumpridas por falta de shell neste agente (`git ls-remote`, `forge-check docs`).
