# TabelaDados (componente comum)

`web/src/components/ui/TabelaDados.tsx`. Contrato completo no JSDoc das props; aqui, o comportamento por lote do pedido 114.

## Linhas visíveis (L1)

- Seletor "Linhas visíveis" (5, 10, 25, 50, Todas (n)) e rodapé "Mostrando N de T <unidade>" (`SeletorLinhas.tsx`).
- Abre sempre com 10 (`LINHAS_PADRAO`); a escolha vale só enquanto a tabela está montada, por tabela, sem guardar entre visitas.
- A região rola por dentro com cabeçalho fixo (`alturaParaLinhas`, K-651); com 10 vale a altura padrão da região. Nenhuma linha sai do DOM.
- Some com 5 linhas ou menos (`LINHAS_MINIMO_SELETOR`).
- Não aparece onde há `limite` (Expandir), `linhasVisiveis` (número fixado pelo chamador) ou `ordemFixa` (série ou matriz).

## Ordenar pelo título (L2)

- Coluna com `ordenar: 'numero' | 'texto' | 'data'` ganha botão no título ("Ordenar por <título>", `aria-controls` da tabela); sem `ordenar` não ordena. `ordemFixa` desliga botão e `aria-sort`.
- Ciclo no mesmo título: crescente, decrescente, ordem padrão (a de chegada das linhas). Outra coluna começa em crescente. `aria-sort` no `th` ativo e `none` nas outras ordenáveis; a forma é seta e sublinhado, nunca só cor.
- Anúncio em `role="status"` ("Ordenado por P85, crescente" ou "Ordem padrão restaurada"); o foco fica no título. "Voltar à ordem padrão" aparece com ordem ativa e devolve o foco ao título.
- Valor de ordenação: `celula(exibir, valor)` (`valor: number | string | null`); célula primitiva vale por si. Número por valor, texto por `Intl.Collator('pt-BR', { sensitivity: 'base', numeric: true })`, data por instante (o valor de `data` é ISO, como "2026-11-26", ou o instante em número: "26/11/2026" não é lido e a linha vai ao fim); empate preserva a ordem original (`ordenacao.ts`, função pura).
- Fim da lista em qualquer sentido: `valor` nulo, texto vazio em coluna `numero` (ou inválido) e linhas de `amostraInsuficiente(indiceOriginal)` (CA-8). A ordenação vale para todas as linhas, antes do corte de `limite` ou do seletor.
- `comPessoa`: o aviso "Ordem escolhida por você; ela não mede desempenho." aparece só com coluna `ordenar: 'numero'` ativa (CA-16). A tabela abre sempre pela ordem em que as linhas chegam (quem chama entrega por nome); a ordem não é guardada entre visitas. Barra e posição não existem neste componente até o L3, que as bloqueia com `comPessoa` (CA-15).
- Rodapé "Mostrando N de T" é região de status, com sufixo visual "· ordem padrão" ou "· ordenada por X"; o seletor controla a tabela (`aria-controls`).

## Visual moderno (L3)

- Zebra suave (linha par com mistura de `--superficie-2` e `--superficie`, cor sólida para a primeira coluna fixa herdar), divisória fina e destaque ao passar o mouse (`bg-acento-fundo`); título alinhado igual ao número (`alinhar: 'direita'`); `tabular-nums` nas células.
- `ColunaTabela.barra`: barra fina atrás do número, proporcional ao maior valor da coluna (`BarraCelula.tsx`). A barra é `aria-hidden`, o valor fica sempre escrito, e linha sem valor, de valor zero ou de `amostraInsuficiente` não tem barra. Com `comPessoa` a barra é ignorada (CA-15): a tabela com pessoa não tem barra, posição nem destaque de primeira ou última linha, em nenhuma ordem (teste em `tabela-visual.test.tsx`).
- Estado vazio padrão em duas linhas: "Sem dados neste recorte." e "Amplie o período ou retire um filtro." (`vazio` troca as duas por um texto próprio, para onde não há período nem filtro).
- A escala da barra ignora as linhas de `amostraInsuficiente`; o número tem largura mínima (`5ch`) para as barras alinharem.
- Nota de amostra pequena traz o chip "Menos de 20 itens" escrito (`NotaAmostraTabela.tsx`).
- Anúncio da ordem por valor em tabela com pessoa leva o aviso do CA-16 também ao leitor de tela. O `th` ordenável mantém o nome do título (o botão é que se chama "Ordenar por X"). Se a coluna ordenada sai de `colunas` (ou vira `ordemFixa`), a ordem volta ao padrão.

## Declaração no Operacional (L4a)

- O3-resumo e O7-resumo ordenam (`ordenar`), com `barra` em Itens (O3) e em Entrou e Saiu (O7); coluna numérica formatada usa `celula(exibir, valor)`, e o percentil de amostra insuficiente é `celula(<CelulaInsuficiente />, null)` (vai ao fim).
- O9-relogios, O9-mensal e a série mensal do resumo são `ordemFixa` (a ordem é a informação).
- Bloqueados e O2 (L4a2, decisão do dono P-114-P1 = 1a): sem `limite`; o seletor de linhas (10 por padrão) substitui o Expandir, e as colunas de texto e número ordenam (`barra` em Bloqueado há e em Idade); no O2, Situação e Bloqueado (o motivo) ordenam por texto e o sem bloqueio vai ao fim.

## Declaração no Tático e no Estratégico (L4b)

- T5 e T7 (P-114-P1 = 1a): sem `limite`; seletor no lugar do Expandir; `ordenar` em texto e número, `barra` só em Idade (T7); o T5 não tem barra na tabela porque o gráfico logo acima já desenha o volume (uma codificação só). T4: `razao` e `backlog` ordenam, a linha de amostra insuficiente vai ao fim (`amostraInsuficiente`); a coluna Prioridade não ordena (a ordem das prioridades é a informação).
- T1 (blocos do lead time, em sequência), T10 (uma linha) e T13 (par com e sem dependência) são `ordemFixa`.
- T12, T14, E6, E7 e E9 ordenam; percentual não publicado (menos de 20 itens) e `não exibido` são `celula(..., null)` e vão ao fim. E9 ordena a data de aprovação por instante (`ordenar: 'data'`).
- Legenda de tabela ordenável nunca afirma uma ordem fixa: diz "abre do mais antigo..." (a ordem de abertura), que segue verdadeira depois de o usuário ordenar por outra coluna.
