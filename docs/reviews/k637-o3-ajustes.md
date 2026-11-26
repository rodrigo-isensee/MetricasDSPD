---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k637-o3-ajustes
commit: d46cdb617bf905d2deddc7230a9f329fe8a82779
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: K-637, ajustes do O3 (E18.185)

Branch `fix/113-k637-o3-ajustes` do repositório do front, head `d46cdb61`, um commit sobre `gitlab-front/develop` (`9680140c`). O `Revisar-sha` do brief, `90ae6597`, é do repositório do back; o campo `commit` acima traz o head revisado aqui. Diff: `Barras.tsx`, `CartaoO3.tsx`, `HistogramaO3.tsx` (cerca de 20 linhas de código) e dois arquivos de teste. Dentro do teto H1. Sem pipeline e sem PR: a suíte inteira fica para o CI do PR; este parecer não afirma CI verde.

## Lido

- Selo de amostra pequena: com valor do servidor (decisão 11a), o selo sai só na coluna dos números (`CartaoO3.tsx:107`), com o `n` de `faixasDiasAmostraPequena` e, na falta, o da estatística; no histograma, só quando não há valor (`HistogramaO3.tsx:41`). Um selo por aba, nos dois casos.
- Rótulo da marca: `noFim` vale para as duas últimas faixas do gráfico (`Barras.tsx:731`), com `textAnchor="end"` e o texto 4 px à esquerda da linha. As marcas já vêm filtradas para categorias do gráfico (`Barras.tsx:485`), então o `findIndex` nunca devolve -1. Só o O3 usa `marcasNaCategoria`; nenhum outro gráfico muda.
- Teste antigo `barras-marcas-viewbox`: com 2 faixas, a marca em `3-5` passaria a ser `noFim` e o `x` esperado viraria -4; com 4 faixas ela volta a ser a do início, e o teste segue provando o que provava (viewBox sem `x`/`y` escreve o rótulo no canto de origem, `x=4`, `y=12`). A intenção se manteve para o ramo do início; o ramo do fim sem viewBox ficou sem teste (A2).
- Aviso "Sem dado para desenhar o histograma deste tipo." com `role="status"`, só quando há valor e não há faixas; sem valor e sem faixas, nada (o aviso de amostra insuficiente da coluna basta).
- Testes novos de "piorou" e "ficou igual" do prazo seguro cobrem os dois ramos de `textoVariacao` que faltavam.
- Regras invioláveis: nenhum cálculo no front (faixas, faixa de cada linha, valor e `n` vêm do servidor); abaixo de 20 itens a estatística continua só com o valor e o selo do servidor; sem pessoa, sem mistura de fontes.

## Ferramentas (cópia por `git archive d46cdb61` em pasta de `mktemp -d`)

- `eslint` e `prettier --check` nos 5 arquivos do diff: rc=0.
- `vitest run --maxWorkers=1 --cache=false` em `histograma-o3.test.tsx` e `barras-marcas-viewbox.test.tsx`: 10 de 10 verdes.

## Mutantes (revisor, só na cópia; mesmos dois arquivos de teste)

- M1 `Barras.tsx:731` `>= noGrafico.length - 2` → `- 1` (só a última faixa): sobrevive.
- M2 `Barras.tsx:274` `textAnchor` sempre `start`: morto pelo teste "P85 nas últimas faixas".
- M3 `HistogramaO3.tsx:19` `valor ?` → `true ?`: sobrevive (o aviso aparece também sem valor, junto do aviso de amostra insuficiente).
- M4 `HistogramaO3.tsx:41` `pequena && !valor` → `pequena`: morto (dois selos).
- M5 `CartaoO3.tsx:108` `faixasDiasAmostraPequena?.n ?? est.n` → `est.n`: sobrevive (o fixture usa o mesmo `n` nos dois).
- M6 `Barras.tsx:272` `x - 4` → `x + 4` no ramo do fim: sobrevive.

## Achados

- A1 (recomendado) web/src/features/operacional/histograma-o3.test.tsx:211 · na aba Requisição (sem valor e sem faixas) falta afirmar a ausência de `o3-histograma-sem-dado`; M3 sobrevive. O código está certo por leitura; o teste mata o mutante.
- A2 (recomendado) web/src/features/operacional/histograma-o3.test.tsx:174 · o P85 em `9+` (última faixa) não prova o limite: falta a marca na penúltima faixa (`6-8`) com `text-anchor="end"` e o `x` deslocado à esquerda; M1 e M6 sobrevivem.
- A3 (recomendado) web/src/components/charts/Barras.tsx:731 · com 1 ou 2 faixas (O3 de amostra pequena), a marca na primeira faixa também fica `noFim` e o texto corre para a esquerda, sobre o eixo Y, e pode cortar no celular; sem viewBox, o rótulo do fim fica em `x=-4`, fora do gráfico. Avaliar `índice > 0` junto da condição.
- A4 (recomendado) web/src/features/operacional/components/CartaoO3.tsx:108 · o `n` do selo prefere `faixasDiasAmostraPequena.n` a `est.n`; se o contrato garante os dois iguais, basta `est.n`; se não, falta o teste com os dois diferentes (M5 sobrevive).
- A5 (recomendado) web/src/features/operacional/histograma-o3.test.tsx:200 · o nome do teste ainda diz "histograma com o selo"; o selo agora fica junto dos números.
