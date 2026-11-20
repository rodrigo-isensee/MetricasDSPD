---
contrato: 0
pedido: 110-ship-to-production
etapa: E2.284
agente: ux-designer
---

# E2.284 (pedido 110; E2.388 troca 10 por 5): conteúdo grande mostra 5 linhas com Expandir

Pedido do dono (19/11 09:06): nas telas, em vez do Recolher do cartão quando o conteúdo é grande, mostrar 5 linhas (decisão do dono, 19/11 19:55: 5 e não 10, recolhido) com a opção Expandir; expandido, aparece Recolher.

Base: leitura do código em `/home/rodrigoisensee/MetricasDSPD-wt/front-t15/web/src` (`CartaoMetrica.tsx`, `Recolhidos.tsx`, `TabelaDados.tsx`, `ContextoPainel.tsx`, `features/apontamento/dezMaiores.ts`, `CartaoDistribuicao.tsx`, `CartaoO2.tsx`). Nada medido, nenhuma ferramenta rodada (`lido`). O que o dono ainda não confirmou está marcado como hipótese.

## 1. Comportamento hoje

- Todo cartão de métrica dentro de um `ProvedorRecolhidos` (painéis e Apontamento) tem, no cabeçalho, o botão **Recolher/Expandir cartão** (`recolher-<codigo>`, `aria-expanded`, `aria-controls`). Ficam de fora os de número único (`recolhivel={false}`, ex.: `CartaoKpis`) e as telas sem provedor (Visão geral).
- Recolhido, o cartão **esconde quase tudo**: nota "Como ler", ações, "Ver como tabela", base, selos, pergunta, notas fixas, gráfico/tabela, leitura, critérios e rodapé (meta, status, chips). Sobra o código, o título, o selo de origem/calibração e uma linha de resumo ("Recolhido. 24 projetos."). Estados de erro, carregando, vazio e sem dado real aparecem sempre no resumo (M1, M2).
- A escolha vale por painel e fica no `localStorage` (`metricas-dspd:recolhidos:v1`). Com algum cartão recolhido surge o botão "Restaurar cartões recolhidos".
- O botão é do cartão inteiro e não depende do tamanho do conteúdo: um cartão de 3 linhas e um de 40 têm o mesmo Recolher.
- Cortes por tamanho existem só em dois lugares: `CartaoDistribuicao` (Apontamento) mostra os 10 maiores projetos e "Ver todos os N projetos" (097 CA-33 a CA-37); `CartaoO2` corta em 10 na montagem da lista (`.slice(0, 10)`) e **não oferece como ver o resto**.
- `TabelaDados` (a tabela equivalente do gráfico e das listas) mostra sempre todas as linhas.

## 2. Comportamento novo

### 2.1 Regra do corte

- "Linha" = uma linha de tabela, um item de lista ou uma posição de ranking. Texto corrido não conta (ver P-2).
- Região com **mais de 5 linhas**: mostra as **10 primeiras, na ordem em que já chegam** (sem reordenar; mesma ordem expandida e recolhida), e abaixo o botão **Expandir (mais N itens)**, com N = total menos 5. Perto do botão, texto visível "Mostrando 5 de 24 projetos".
- Clicado, mostra **todas** as linhas, o botão vira **Recolher** e o texto vira "Mostrando todos os 24 projetos". Recolher volta às 5 primeiras.
- Região com **até 5 linhas**: sem botão, sem texto de contagem. Com exatamente 5 não há botão; com 6, o botão diz "mais 1 item".
- As linhas fora das 5 **não são desenhadas** (nada de `display:none` com 14 linhas lidas pelo leitor de tela).
- O botão fica **depois** da região cortada, dentro do corpo do cartão, nunca no cabeçalho. A unidade do texto ("projetos", "cards", "itens", "linhas") vem de cada cartão; sem unidade própria, "itens".
- Estado de expandido vive no componente (por região), **sem memória** no navegador. Ao mudar filtro ou período, a escolha se mantém; se a lista passar a ter 5 ou menos, o botão some sem erro. Cartão que muda para carregando, erro, vazio ou sem dado real não mostra o botão.
- Regras que continuam: a linha "sem projeto" do Apontamento fica fora das 5 vagas e das contagens (K-341); a linha "Demais N projetos" do gráfico de distribuição continua (CA-34); percentis, base mínima de 20 e demais regras de cálculo não mudam (só se corta a exibição, nunca o dado calculado).
- Wireframe (tabela com 24 linhas):

```
O2  Cards mais antigos em andamento              [Como ler] [Ver como tabela]
+---------------------------------------------------------+
| # | Card                 | Idade (d.u.) | Parado (d.u.) |
| 1 | ...                  |  41          |  12           |
| ...  (5 linhas)                                        |
| 5 | ...                  |  18          |   3           |
+---------------------------------------------------------+
Mostrando 5 de 24 cards            [v Expandir (mais 19 itens)]

expandido:
| ...  (24 linhas) |
Mostrando todos os 24 cards         [^ Recolher]
```

### 2.2 O Recolher do cartão inteiro (SUPERADA pela P-110-41: o botão fica; ver CA-6 e CA-7)

A frase do dono troca um botão pelo outro. Manter os dois no mesmo cartão geraria dois "Recolher" com efeitos diferentes (esconder o cartão x esconder linhas), e nome igual para ação diferente fere a consistência e a correspondência com o mundo real.

- **Recomendado (P-1, hipótese até o dono confirmar):** o botão Recolher/Expandir do cartão inteiro **sai de todos os cartões**, grandes e pequenos. Cartão pequeno não ganha botão nenhum; cartão grande ganha o Expandir/Recolher da seção 2.1. Sai também o "Restaurar cartões recolhidos", a linha "Recolhido. ..." e o `ProvedorRecolhidos`. Quem quer menos cartões na tela continua com o **Ocultar** (preferências do painel, que já existe e não muda). Ganho: nenhum estado (erro, sem dado real) fica escondido atrás de um cartão recolhido, e a tela tem um só conceito de abrir/fechar.
- Alternativa: o Recolher do cartão fica só nos cartões que não têm região cortável. Convive com o novo botão em telas diferentes, mas o mesmo verbo passa a significar duas coisas. Não recomendo.
- A chave antiga `metricas-dspd:recolhidos:v1` deixa de ser lida; pode ser apagada na primeira carga (decisão do tech-lead; sem efeito para a pessoa).

## 3. Acessibilidade (WCAG 2.2 AA; tudo abaixo é `lido`, a medição é do QA com `@axe`)

- É um `<button type="button">` com `aria-expanded` (`false` cortado, `true` expandido) e `aria-controls` apontando para o `id` da região cortável.
- **Nome acessível contém o texto visível** (WCAG 2.5.3): visível "Expandir (mais 19 itens)", nome "Expandir (mais 19 itens): O2 Cards mais antigos em andamento"; visível "Recolher", nome "Recolher, mostrar só os 5 primeiros: O2 Cards mais antigos em andamento". O título do cartão entra sempre, porque há vários botões iguais na página.
- **Foco não se perde:** é o **mesmo elemento** que troca de texto e ícone; o foco permanece nele ao expandir e ao recolher. Ao recolher, se o botão sair da área visível, rolar com `scrollIntoView({ block: 'nearest' })` (sem animação suave com `prefers-reduced-motion`). O botão nunca é desmontado enquanto houver mais de 5 linhas.
- **Anúncio na região viva já existente:** estender `anuncio-painel` (`ContextoPainel`, `role="status"` `aria-live="polite"`) com uma função `anunciar(texto)`, no-op fora de painel. Textos: "O2 Cards mais antigos em andamento: mostrando todos os 24 itens." e "O2 Cards mais antigos em andamento: mostrando os 5 primeiros de 24." "Atualizando painel" e "Painel atualizado" têm prioridade e não se perdem. Os dois textos são diferentes entre si, então cada clique é anunciado. Não criar região viva nova.
- Alvo de toque: classe `alvo` já usada nos botões do cartão (mínimo 44 px, acima dos 24 px exigidos); foco visível igual ao dos demais botões; ícone com chevron mais texto, nunca só cor ou só ícone.
- Contraste: reusar os tokens do botão atual (`border-borda-controle`, `text-texto`); sem cor nova.
- Tabela cortada continua com `caption` e região rolável com rótulo; o rótulo não promete linhas que não estão no DOM (o texto "Mostrando 5 de 24" está visível e ligado à tabela por `aria-describedby`).
- Sem animação de abertura; troca instantânea (compatível com `prefers-reduced-motion`).
- Teclado: Enter e Espaço acionam; ordem de foco natural (o botão vem logo depois da última linha mostrada, antes do rodapé do cartão).

## 4. Cartões e componentes afetados

Raiz: criar um comportamento comum (sugestão ao react-frontend e ao arquiteto: componente de rodapé `Expandir/Recolher` mais um hook de limite, usados por `TabelaDados` com uma prop `limite` e pelas listas/rankings que não passam por ela). Quatro peças mudam em `components/ui`: `CartaoMetrica` (remove Recolher e resumo), `Recolhidos` (remove), `TabelaDados` (limite) e `ContextoPainel` (`anunciar`). Contagem: 46 arquivos citam `CartaoMetrica`/`Recolhidos`; a remoção do Recolher não exige mudar cada cartão (a prop `recolhivel` e `resumoRecolhido` saem, e cada chamada que as passa é limpa).

Critério de entrada na lista: **listas ordenadas por relevância ou recência** (rankings, itens, bloqueados, motivos, falhas) recebem o corte. **Fora do corte, por regra:** (a) tabelas equivalentes de **séries temporais** (as 5 primeiras seriam as mais antigas e esconderiam as recentes) e (b) **matrizes** (mapa de calor, Matriz, Diário), onde cortar linhas esconde categorias e não "o resto de uma lista". Gráficos (modo gráfico) não são cortados. Onde a ordem ou a natureza não foi confirmada, a tabela marca "confirmar" e o react-frontend decide com o UX na entrega.

| Tela / painel        | Cartão (arquivo)                                                                                      | Região                           | Situação                                                                                                |
| -------------------- | ----------------------------------------------------------------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------- |
| Operacional          | O2 `CartaoO2.tsx`                                                                                     | lista de cards mais antigos      | hoje corta em 10 sem saída; passa a ter dado completo com Expandir                                      |
| Operacional          | O3, O7, O9, Bloqueados                                                                                | tabelas                          | cortar se ordenadas por relevância (confirmar ordem)                                                    |
| Operacional (Resumo) | `SerieMensal.tsx`                                                                                     | tabela de série                  | fora (série temporal)                                                                                   |
| Tático               | T1, T4, T5, T7                                                                                        | tabelas                          | confirmar; T9 `<table>` própria cortar se lista                                                         |
| Estratégico          | E3 `<table>` própria                                                                                  | tabela                           | cortar se lista                                                                                         |
| Sustentação          | S1, S2, S3, S4, S7, Motivos                                                                           | tabelas                          | confirmar ordem; S1 e S2 podem ser série (fora)                                                         |
| Espera invisível     | `CartaoEI.tsx` `<table>`                                                                              | tabela                           | cortar se lista                                                                                         |
| Percepção            | `Distribuicao.tsx`                                                                                    | tabela                           | confirmar                                                                                               |
| Percepção            | `Tendencia.tsx`                                                                                       | tabela                           | fora (série temporal)                                                                                   |
| Apontamento          | `CartaoDistribuicao.tsx`                                                                              | projetos                         | **já tem 10 + "Ver todos os N"**; migrar para o componente comum, mantendo CA-33 a CA-37 e K-341        |
| Apontamento          | `CartoesCapacidade`, `CartoesQualidade` (2 tabelas cada)                                              | tabelas                          | confirmar                                                                                               |
| Apontamento          | `CartaoMatriz`, `CartaoDiario` (mapa e tabela do mapa)                                                | matrizes                         | fora                                                                                                    |
| Complementares       | `fluxo.tsx`, `operacionais.tsx`, `taticas.tsx`, `estrategicas.tsx`, `previsao.tsx`, `sustentacao.tsx` | várias `TabelaDados` e `<table>` | confirmar uma a uma; `MapaCalor` e matrizes fora; previsão e séries fora                                |
| Dados (não é cartão) | `FalhasRecentes`, `HistoricoColetas`, `MudancasCriterio`                                              | tabelas longas                   | **hipótese: incluir** (mais recentes primeiro), por serem as listas que mais crescem; confirmar a ordem |
| Catálogo, Ajuda      | tabelas de referência                                                                                 | catálogo e ajuda                 | fora (tabela de consulta, o leitor procura por rolagem e busca)                                         |

## 5. Critérios de aceite (EARS)

Os CA-6 e CA-7 seguem a decisão do dono P-110-41 (19/11 09:15): o Recolher do cartão inteiro fica e os gráficos grandes abrem recolhidos.

- `CA-1` QUANDO uma região de lista, ranking ou tabela tem mais de 5 linhas O SISTEMA DEVE desenhar as 5 primeiras na ordem recebida e o botão "Expandir (mais N itens)", com N igual ao total menos 5, e o texto visível "Mostrando 5 de T <unidade>".
- `CA-2` QUANDO a pessoa aciona "Expandir" O SISTEMA DEVE desenhar todas as linhas, trocar o botão para "Recolher" com `aria-expanded="true"` e mostrar "Mostrando todos os T <unidade>".
- `CA-3` QUANDO a pessoa aciona "Recolher" O SISTEMA DEVE voltar às 5 primeiras linhas, na mesma ordem, e trocar o botão para "Expandir (mais N itens)" com `aria-expanded="false"`.
- `CA-4` ENQUANTO uma região tem 5 linhas ou menos O SISTEMA NÃO DEVE mostrar o botão nem o texto de contagem; com exatamente 5 linhas não há botão, com 6 o botão diz "mais 1 item".
- `CA-5` ENQUANTO a região está cortada O SISTEMA NÃO DEVE desenhar no documento as linhas acima da quinta (verificável: o número de linhas do corpo da tabela ou itens da lista é 5).
- `CA-6` (P-110-41, dono 19/11 09:15) O botão Recolher/Expandir do cartão inteiro PERMANECE e alterna entre "Recolher cartão: <título>" e "Expandir cartão: <título>"; o nome acessível do botão das 10 linhas ("Expandir (mais N itens): <título>", "Recolher, mostrar só os 5 primeiros: <título>") é sempre diferente do dele. "Restaurar cartões recolhidos" permanece.
- `CA-7` (P-110-41) QUANDO a página carrega O SISTEMA DEVE abrir recolhidos os cartões de gráfico grande (corpo de 1000 px ou mais em `ALTURAS_ESQUELETO`: O2, T7, T9, E2, E3, S1), mesmo que a memória `metricas-dspd:recolhidos:v1` guarde outro estado; a escolha nesses cartões vale só na visita e não é gravada. Os demais cartões seguem a memória.
- `CA-8` O botão DEVE ter nome acessível que contém o texto visível e o título do cartão ("Expandir (mais 19 itens): <título>"; "Recolher, mostrar só os 5 primeiros: <título>").
- `CA-9` QUANDO a pessoa aciona o botão com Enter, Espaço ou clique O SISTEMA DEVE manter o foco no mesmo botão (o mesmo elemento do DOM), e, ao recolher, o botão fica visível na tela.
- `CA-10` QUANDO a região é expandida ou recolhida DENTRO de um painel O SISTEMA DEVE escrever na região viva `anuncio-painel` "<código> <título>: mostrando todos os T itens." ou "<código> <título>: mostrando os 5 primeiros de T."; fora de painel não escreve nada e não dá erro.
- `CA-11` SE o cartão está carregando, com erro, vazio ou sem dado real ENTÃO O SISTEMA NÃO DEVE mostrar o botão.
- `CA-12` QUANDO os filtros ou o período mudam e a região continua com mais de 5 linhas O SISTEMA DEVE manter o estado expandido ou recolhido; se passa a ter 5 ou menos, o botão desaparece sem mensagem de erro.
- `CA-13` O SISTEMA DEVE cortar só a exibição: a ordem, os totais, as bases amostrais e o "Demais N" do Apontamento permanecem iguais aos de hoje, e a linha "sem projeto" continua fora das 5 vagas e das contagens (097 CA-33 a CA-37, K-341).
- `CA-14` O SISTEMA NÃO DEVE aplicar o corte a gráficos, tabelas de série temporal, matrizes, Catálogo e Ajuda.
- `CA-15` ONDE `CartaoO2` mostrava só 10 cards sem saída O SISTEMA DEVE trazer o total na lista e permitir ver todos com Expandir.
- `CA-16` O botão DEVE ter alvo de pelo menos 44 px (classe `alvo`), foco visível e contraste dos tokens atuais, e a troca de estado não deve usar animação.
- `CA-17` O SISTEMA DEVE usar o mesmo comportamento, texto e testid (`expandir-<codigo>`; com duas regiões no cartão, `expandir-<codigo>-<regiao>`) em todas as telas, sem versão própria por cartão.

Rastreabilidade: o QA converte cada CA em teste (nome com o `CA-n`). Os testes atuais de Recolher (`recolhidos.test.tsx`, trechos de `componentes.test.tsx` e `ui.test.tsx`) mudam ou saem com P-1.

## 6. Perguntas ao dono (produto)

- **P-1 (RESPONDIDA em 19/11 09:15, P-110-41: o Recolher do cartão fica; gráficos grandes abrem recolhidos; a seção 2.2 fica superada):** o Recolher do cartão inteiro sai de todos os cartões? **Recomendação: sai** (seção 2.2); o Ocultar continua para quem quer menos cartões. Alternativa: fica nos cartões sem lista grande.
- **P-2 (não bloqueante):** "notas longas" são texto corrido (nota "Como ler", frase de leitura): entram no corte de 5 linhas? **Recomendação: fora desta entrega.** O "Como ler" já abre e fecha por botão próprio, e cortar texto exige medir a altura renderizada (frágil em teste e em telas estreitas). Se o dono quiser, vira entrega seguinte com limite por linhas visuais.

Sem resposta do dono, o react-frontend pode entregar CA-1 a CA-5, CA-8 a CA-17 e deixar CA-6/CA-7 para depois da resposta de P-1, sem retrabalho (o corte é independente da remoção do botão antigo).
