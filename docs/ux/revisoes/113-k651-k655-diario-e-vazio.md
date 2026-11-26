---
pedido: 113-como-ler-para-leigos
etapa: E18.372
head: d2633d93
---

# Revisão de UX: K-651 (tabela do dia a dia com 10 linhas) e K-655 (estado vazio na largura do card)

Método: leitura do código e das specs (`docs/ux/113-k651-diario-rolagem.md`, `docs/ux/113-k600-modos.md`). Itens de acessibilidade abaixo são todos `lido`; nada foi medido (o QA mede com axe).

## K-651
- 10 linhas visíveis: `alturaParaLinhas(10)` = legenda 1,5 rem + cabeçalho 2,25 rem + 10 x (2,25 rem + 1 px). Confere com `text-sm` (1,25 rem) + `py-2` (1 rem) em `TabelaDados.tsx:117-123`. Conforme a spec (lido).
- Rolagem: `vertical` só liga quando as linhas desenhadas passam de `linhasVisiveis`; com 10 ou menos não rola e o rótulo não promete rolagem para baixo (`RegiaoRolavel.tsx:29-35`). Cabeçalho `sticky top-0` e coluna Pessoa `sticky left-0`, canto com z-20 (lido). Todas as linhas ficam no DOM.
- Leitor de tela e teclado: `role="region"`, `tabIndex=0`, rótulo "Tabela de <legenda>, role para os lados e para baixo"; `caption`, `th scope="col"` e `th scope="row"` preservados (lido). Sem regressão nas outras tabelas: sem `linhasVisiveis` vale a altura do K-625.
- Seguinte limite já documentado na spec: linha com texto quebrado (coluna Observação, `min-w-28`) fica mais alta e mostra menos de 10. Aceito.

## K-655
- `col-span-full` no `EstadoVazio` ocupa as 12 colunas da `Secao` (`grid lg:grid-cols-12`, `Secao.tsx:35`) na aba Apontamento (`ApontamentoPage.tsx:172`), então o aviso tem a largura do card (lido).
- Dentro do `CartaoMetrica` (linha 430) o pai é um `div` em bloco: `col-span-full` é inócuo, sem efeito colateral.
- Texto e botões: título com ícone, texto em `text-texto-2`, botões "Limpar filtros" e "Remover filtro X" só com filtro ativo, `flex-wrap`, alinhados à esquerda; sem mudança de microcopy. Conforme `113-k600-modos.md` (lido).

## Achados
- A1 (recomendado) web/src/features/apontamento/components/CartaoDiario.tsx:249 · a legenda do dia a dia é longa (recorte + datas) e quebra em tela estreita; a legenda tem altura fixa de 1,5 rem na conta, então mobile mostra menos de 10 linhas. Pode seguir assim (limite já na spec); registre na spec que o 10 vale a partir de ~640 px.

Provas: ver o relatório ao Jarvis.
