---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-horas-por-tipo
commit: 7fe7360d92c944782d543d7ccbd2e77099429202
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-23
---

# Review: 113-como-ler-para-leigos · K-605 L3, horas por projeto, tipo e subgrupo (E18.3)

Branch `feature/113-horas-por-tipo` do repositório do front, head `7fe7360d` sobre `a46d8477` (commits `be1a005c` e `7fe7360d`). O `Revisar-sha` do brief (`b2cbb864`) é do repositório do back; o campo `commit` traz o head revisado aqui. Diff: 4 arquivos (167+, 13−), `CartaoDistribuicao.tsx` e `textos.ts` da aba Apontamento e dois testes. É o achado A5 da revisão de gráficos (`docs/ux/113-revisao-graficos.md`, worktree k605-graficos), com a pergunta Q3 decidida pelo time ("renomear Sem tipo no front agora", histórico do pedido, 2026-11-23 21:42).

## Achados

- A1 (recomendado) web/src/features/apontamento/components/CartaoDistribuicao.tsx:49 · ids `sem-tipo` e `nao-classificado` escritos à mão; `ID_SEM_PROJETO` vem de `contratos`. Exportar os dois de `contratos` (Detalhe A1).
- A2 (recomendado) web/src/features/apontamento/horas-por-tipo.test.tsx:95 · sem teste do caso abaixo de 20 apontamentos (frase de cima e frase do Sem tipo); o código está certo (S1). Acrescentar o caso da S1.
- A3 (recomendado) web/src/features/apontamento/textos.ts:354 · `FRASE_TOPO` e `TIPO_SEM_TIPO` entraram entre o comentário do `MAIORES` e o `MAIORES`; mover as duas para antes do comentário.
- A4 (recomendado) web/src/features/apontamento/components/CartaoDistribuicao.tsx:65 · no bloco tipo as variáveis seguem `projetos`/`semProjeto` e `bloco === 'tipo'` se repete; nome neutro e função ao lado de `separarSemProjeto`.
- A5 (recomendado) web/src/features/apontamento/components/CartaoDistribuicao.tsx:1 · o commit `be1a005c` sozinho não fecha (teste sem o componente, que veio em `7fe7360d`); o squash resolve.

## Detalhe dos achados

- A1: o back usa o mesmo literal (`server/src/modulos/apontamento/servico.ts:57`, `TIPO_SEM_ID`, privado). Se o back mudar o id, o Sem tipo volta ao gráfico e à frase de cima sem teste falhar.

## Sondas

- S1 · tipos com participação insuficiente (Sem tipo 50 h/9, Correção 12 h/7) · espera: "O tipo que mais recebeu horas é Correção: 12 h em 7 apontamentos." e Sem tipo sem % · obtido: as duas frases exatas, 7/7
- S2 · 5 mutantes no CartaoDistribuicao.tsx (M1 a M5, Detalhe das sondas) · espera: todos mortos · obtido: mortos, com 3, 1, 1, 2 e 1 falhas

## Detalhe das sondas

Cópia por `git archive 7fe7360d` em pasta própria (`mktemp -d`), `vitest --maxWorkers=2`, carga de 1 minuto abaixo de 4 em cada mutante (3,1 a 3,5). M1 tira Sem tipo do filtro da frase de cima; M2 tira Sem comentário; M3 não renomeia o rótulo; M4 inverte o `status === 'ok'` da frase do Sem tipo; M5 devolve o Sem tipo ao gráfico e à tabela. Todos mortos pelos testes do autor. A S1 também exige ausência de "% do total)" e a frase exata do Sem tipo sem percentual. As duas rodadas da S1 começaram com carga de 4,15 e 4,57, acima do limite de 4 do brief (desvio registrado).

## O que foi conferido e está certo

- Nenhum número, soma ou critério mudou: `segundos`, `apontamentos` e `participacao` vêm prontos do back (`packages/metricas/src/businessmap/apontamento/distribuicao.ts`) e o front só formata. A ordem das linhas de tipo é a do back; a linha Sem tipo é tirada do gráfico e posta no fim da tabela, com o mesmo valor e o mesmo percentual. A soma do total e a base `n` não são recalculadas.
- O id `sem-tipo` é o do back (`servico.ts:57`); `nao-classificado` é o subgrupo Sem comentário (dicionário v3).
- Frase de cima: ignora Sem projeto, Sem tipo e Sem comentário; "mais recebeu" nos três cartões; "(N% do total)" com 20 ou mais apontamentos e "em N apontamentos" abaixo de 20 (S1). Só com a linha Sem tipo, não há frase de cima (teste do autor).
- Frase do Sem tipo no mesmo padrão da de Sem projeto, fora do gráfico, com percentual só quando `status === 'ok'`.
- Eixo: `unidade="horas"` no eixo e na tabela do gráfico dos três cartões; no projeto agrupado, as frases do "Outros" continuam com `agrupar.unidade: 'h'`, como antes.
- Nada de pessoa: o diff não toca pessoa, ranking individual nem comparação entre times; só rótulos de tipo, subgrupo e projeto.
- Testes que procuravam o texto antigo ("reúne a maior parte") foram trocados no mesmo commit (`sem-projeto-fixo.test.tsx`); não há outra ocorrência em `web/src` nem em `e2e/`.

## Parecer

Aprovado. A mudança é só de apresentação, segue o A5 e a decisão Q3, não mexe em cálculo nem em dado de pessoa, e as guardas novas têm teste que mata mutante. Os cinco achados são recomendados e viram cartão depois do merge.

- suíte: não rerrodada (CI do PR; PQ do autor no histórico do pedido, 2026-11-23 21:51: 290 testes, typecheck ok). Rodados aqui, na cópia: `horas-por-tipo.test.tsx` e `sem-projeto-fixo.test.tsx`, 24 passaram mais a sonda S1 (1ª rodada: falha só na asserção mal escrita da sonda, corrigida); `horas-por-tipo.test.tsx` 7/7 na 2ª.
