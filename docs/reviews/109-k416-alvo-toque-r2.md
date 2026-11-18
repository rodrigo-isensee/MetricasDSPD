---
tipo: review
contrato: 1
pedido: 109-pendencias-de-dado
branch: fix/109-k416-alvo-toque
commit: 72691cd82b87fed5da4bedab6c9fe0eb90aa251b
parecer: reprovado
revisor: forge:tech-lead
data: 2026-11-18
---
# Review r2: K-416, índice de seções fixo abaixo do cabeçalho e dos filtros (E1.9)

O brief fala em diff sem commit, mas na worktree `/home/rodrigoisensee/MetricasDSPD-092` ele já está commitado. É o commit local `72691cd8` na `fix/109-k416-alvo-toque`, sobre `acb62951`, ainda sem envio (não existe `origin/fix/109-k416-alvo-toque`). A árvore está limpa. Li só `git show`, sem rodar nada. São dois arquivos, +14 -1:
- `web/src/features/operacional/IndiceDeSecoes.tsx:21-26`: o `<nav>` ganha `z-20 bg-fundo md:sticky md:top-[calc(var(--h-cabecalho)+var(--h-filtros))]`. O acréscimo de `px-1 py-1` da r1 saiu.
- `web/src/features/operacional/indice.test.tsx:25-31`: teste novo que afirma essas classes e a classe `alvo` em cada link.

Teto H1: 6 linhas de código, um comportamento só. Cumpre.

## Resolve o cabeçalho fixo cobrindo o índice?
Resolve, pelo mecanismo que a medida da fila295 apontou. Com a página rolada, os links ficavam em top -7/-3, por baixo do `header` (`md:sticky top-0 z-40`, bottom 87). Agora o índice gruda em `--h-cabecalho + --h-filtros`, que `useAlturaCss` publica com a altura real (`AppShell.tsx:86`, `BarraFiltros.tsx:177`). Ao desmontar, o hook volta ao valor do CSS (`--h-filtros: 0rem` em `tokens.css:42`), então nas páginas sem barra de filtros o índice fica logo abaixo do cabeçalho. O `bg-fundo` impede que o conteúdo apareça por trás do índice. O `z-20` fica abaixo da barra (z-30) e do cabeçalho (z-40) e acima das células fixas das tabelas (z-10). O `<nav>` é irmão das seções nas três páginas (`OperacionalPage.tsx:80`, `VisaoSustentacao.tsx:70`, `ApontamentoPage.tsx:150`), então o bloco que o contém é alto e o sticky funciona.
- **Celular:** não quebra. O sticky vale só em `md:`, e abaixo de 768 px nem o cabeçalho nem a barra ficam fixos (`tokens.css:104-105`). O alvo de 44 px (`tokens.css:139`) não muda.
- **Tema claro:** não quebra. `bg-fundo` usa `--fundo`, definido nos dois temas (`tokens.css:8` e `:47`), e é a mesma cor do fundo da página.

A medida de `/home/rodrigoisensee/pedidos-assistente/fila296-ASSISTENTE-sonda-prova-k416.txt` (fila295) é do diff anterior (`py-1`). Ela prova a causa, não esta correção. A prova da correção é só a frase da mensagem do commit ("CT-65 21/21"), sem log em arquivo.

## O defeito novo: o índice fixo cobre o destino do salto e o foco
O `scroll-padding-top` de md+ é `calc(var(--h-cabecalho) + var(--h-filtros) + 1rem)` (`tokens.css:116`). Ele desconta o cabeçalho e a barra, mas não o índice, que agora também é fixo e ocupa a faixa logo abaixo deles, com no mínimo 24 px (`.alvo`, `tokens.css:134`). Com mais seções, a altura do índice cresce porque o `flex-wrap` quebra a lista em mais linhas. Dois efeitos:
1. Ao clicar num link do índice, o topo da seção para 16 px abaixo do topo do índice. A faixa de pelo menos 8 px seguintes fica coberta, e com o índice em duas linhas, o título inteiro.
2. Ao andar com Tab dentro das seções, o navegador rola o elemento focado até a mesma linha, que fica sob o índice. Um controle de 24 px pode ficar quase todo escondido. Isso viola a WCAG 2.4.11, que o próprio `useAlturaCss` cita.

Isso é aritmética sobre os valores do código. Não rodei sonda: a sessão não tem pnpm nem navegador. O CT-65 não pega o defeito, porque o axe não mede foco coberto.

## O que o CI deve conferir
1. O job e2e do PR roda `e2e/tests/apontamento-qa.spec.ts` inteiro, sem retry que mascare. O teste do tema escuro com todas as tabelas abertas (a partir da linha 798) sai verde, sem nenhum nó `target-size` em `a[href^="#secao-"]`. O CI do push na develop pula o e2e (pedido 099), então só o CI do PR prova.
2. Os CT-65 das linhas 719-796 seguem verdes: os sete estados em 1280 e 375 px, o aviso de Pessoa nos dois temas e larguras, e a linha de nomes ocultos nos dois temas.
3. Depois da correção do A1, o teste do A2 roda verde.

## Achados
- A1 (bloqueante) web/src/styles/tokens.css:116 · O `scroll-padding-top` de md+ não desconta a altura do índice, que agora é fixo. O salto pelo índice e o foco por teclado param sob o `<nav>` (WCAG 2.4.11, requisito AA do projeto; gatilho: clicar num link do índice ou dar Tab numa seção com a página rolada a 1280 px). Correção: publicar `--h-indice` com `useAlturaCss` no `<nav>` (`IndiceDeSecoes.tsx:22`), valor inicial `0rem` em `tokens.css`, e somá-la ao `scroll-padding-top` de md+.
- A2 (recomendado) web/src/features/operacional/indice.test.tsx:25 · O teste afirma strings de classe. Ele não falha se o índice continuar coberto, e no jsdom não há layout. Acrescentar ao CT-65 escuro uma asserção de comportamento: com a página rolada, `elementFromPoint` no centro de cada `a[href^="#secao-"]` devolve o próprio link, não o `header`. Depois do A1, acrescentar outra: depois de clicar num link, o topo do `h2` da seção fica abaixo do `bottom` do índice.
- A3 (recomendado) web/src/features/operacional/IndiceDeSecoes.tsx:21 · O comentário diz "Fixa logo abaixo dos dois". Depois do A1, cite também a variável `--h-indice` e o motivo (WCAG 2.4.11).

## Sondas
- S1 · leitura (sem execução): 1280x900, rolar até o meio do Apontamento, clicar em "Diário" no índice · espera: título da seção abaixo do índice · obtido: não executada; pela conta do código, o topo da seção fica a h-cab+h-fil+16 px e o índice ocupa h-cab+h-fil até pelo menos +24 px, então ficam pelo menos 8 px cobertos. A confirmação fica para a medida local do assistente, junto da que já está na fila.
