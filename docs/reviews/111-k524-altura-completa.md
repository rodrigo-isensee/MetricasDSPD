---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k524-altura-completa
commit: bf3814ee9a08986b0589688ce5ef5d8069161c00
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Code review: CartaoDistribuicao usa alturaCompleta (K-524, E4.102)

Intervalo `04a628e3..bf3814ee` do repositório do front (1 commit, `bf3814e`, classe T). O `Revisar-sha:` do brief (`db25aa91`) é a `develop` do repositório do produto e não existe neste repositório; o head revisado aqui é o do front, `bf3814ee`. Lido com `git show bf3814e`: 3 arquivos, 5 linhas adicionadas e 6 removidas.

Ferramentas citadas, sem refazer: a suíte inteira fica para o CI do PR (sem PR aberto para a branch; não afirmo CI verde). Rodado por mim, com `--maxWorkers=2`: vitest de `src/components/charts` e `src/features/apontamento`, 27 arquivos, 373 de 373 verdes; cobertura de `agruparMaiores.ts` e `CartaoDistribuicao.tsx` em 100% (linhas, ramos, funções e instruções). Sem pronto, sem pg e sem e2e, como o brief manda.

## O que conferi

- **Nenhuma altura muda.** Antes, `alturaAutomatica(n, teto)` era `min(teto, max(200, n x 32 + 56))`; `alturaCompleta(n)` é `max(200, n x 32 + 56)`. Com `teto = Infinity`, as duas são idênticas para todo `n`, então a troca em `CartaoDistribuicao.tsx:80` é a mesma função. A nova `alturaAutomatica(n)` é `min(480, alturaCompleta(n))`, idêntica à antiga com o teto padrão de 480. Os testes que medem altura não mudaram e seguem verdes com os mesmos valores: `dez-maiores.test.tsx:185` (Ver todos com 60 projetos, `1976px`), `barras-agrupadas.test.tsx:165` e `:179` (região rolável em `720px`) e `agruparMaiores.test.ts:73-77` (200, 200, 408, 480).
- **A asserção removida não deixa comportamento sem teste.** `alturaAutomatica(60, 720)` testava o parâmetro `teto`, que deixou de existir (o TypeScript recusa a chamada com dois argumentos). O teto de 720 do domínio fechado é do `Barras` (`Barras.tsx:215`) e segue provado pelas asserções de `720px` em `barras-agrupadas.test.tsx`. O caminho do `CartaoDistribuicao` com Ver todos é provado pelo `1976px`: trocar `alturaCompleta` por `alturaAutomatica` ali daria 480 e o teste morreria.
- **Uso restante.** Fora dos testes, `alturaAutomatica` não tem chamador em produção (só o export de `index.ts`); a remoção está no K-542 do quadro, depois do merge deste item. Não abro achado.
- **Tamanho e commit.** 11 linhas mudadas, um comportamento só (refatoração sem mudança de saída), dentro do teto. Mensagem `refactor(graficos): ...` em Conventional Commits, coerente com o diff.
