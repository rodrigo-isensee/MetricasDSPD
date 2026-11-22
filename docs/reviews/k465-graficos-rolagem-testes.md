---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k465-graficos-recomendados
commit: bc3c0ff7b95d194f40e95b47d6c3e112ceb2c348
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review do delta: K-465 volta, testes dos dois ramos sem cobertura (E4.100)

Intervalo `b893c947..bc3c0ff7` do repositório do front (1 commit: `bc3c0ff` `test(graficos): cobre o salto de rótulo e a vez do gráfico com rolagem (K-465)`; 2 arquivos, +33 −0). Lido com `git diff`. O `Revisar-sha` do brief (`fece0281`) é do repositório do Jarvis e não existe no front; o `commit` acima é o head revisado da branch do front. Base do delta: o head aprovado no parecer anterior (`docs/reviews/k465-graficos-rolagem.md`, `9c43a9c`) mais o commit de pareceres `b893c947`.

Ferramentas: sem PR aberto para a branch; a suíte inteira, e2e incluso, fica para o CI do PR, e este parecer não afirma CI verde. Pronto e pg não rodados (restrição do brief). Rodado aqui:

- Cobertura só de `web/src/components/charts` (`TZ=UTC npx vitest run src/components/charts --maxWorkers=2 --coverage --coverage.reporter=json-summary --coverage.include='src/components/charts/**'`): 89 de 89 verdes; ramos `Barras.tsx` 192/192, `GraficoBase.tsx` 18/18, `agruparMaiores.ts` 5/5, 0 ramos descobertos nos três.
- `forge-check docs` na worktree: rc=0.

Tamanho: 0 linhas de código de produção; só testes (`barras-ajustes.test.tsx` +15, `filaDeGraficos.test.tsx` +18).

## O que conferi

- **Só testes mudaram.** `git diff --stat b893c947 bc3c0ff7` lista só os dois `*.test.tsx`; nenhum arquivo de produção, configuração ou limiar de cobertura tocado.
- **Os testes provam comportamento, não texto da fonte.** O de `Barras` desenha 12 categorias em 600 px (todos os 12 rótulos) e em 200 px (12 px por linha, metade do mínimo de 24 px, 6 rótulos); o de `GraficoBase` monta a região com rolagem, confere que a altura de 900 px é reservada sem o filho e que o filho aparece na vez dele.
- **Mutantes** (cópia por `git archive bc3c0ff7` em pasta temporária com `node_modules` por link, `--cache=false`, 2 workers; cópia apagada depois). Controle sem mutação: 14 de 14 verdes nos dois arquivos.
  - M1, `Barras.tsx:222` com `? 0 : 0` no lugar de `? 0 : Math.ceil(ALTURA_MINIMA_ROTULO / porLinha) - 1`: falha "com 24 px ou mais por linha mostra todos; abaixo disso pula rótulos em vez de sobrepor" (`expected 12 to be 6`).
  - M2, `GraficoBase.tsx:51` com `{children}` no lugar de `{vez ? children : null}`: falha "a região com rolagem reserva a altura sem o gráfico e o libera na vez dele" (`expected SVGSVGElement to be null`).
- **Regras invioláveis.** Só testes de layout; nada calcula métrica, mistura fontes nem expõe pessoa.
