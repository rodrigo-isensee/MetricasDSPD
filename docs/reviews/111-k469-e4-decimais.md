---
tipo: review
contrato: 1
pedido: 111-taticas-estrategicas-e-telas
branch: fix/111-k469-e4-decimais
commit: 1c862a858446b806c35b48a0145edff2febe99ec
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Code review: front no contrato 0.5.0 com o K-469 (E4.44)

Intervalo `fa17a6a6..a00979a4` do repositório do front (2 commits: `d038f15` E4 com n fracionário e contagem sem entrega concluída; `a00979a` L3 com P85 único e O14 por Origem da demanda). O `Revisar-sha:` do brief (`604fe7f2`) é a `develop` do repositório do produto; o head revisado aqui é o do front, `a00979a4`. Lido com `git diff fa17a6a6...HEAD` e comparado com o web do back em `k468-o14-recom` (`b23a0852`), só leitura.

Ferramentas citadas, sem refazer: a suíte inteira fica para o CI do PR (sem PR aberto para a branch; não afirmo CI verde). Rodado por mim, com `--maxWorkers=2`: os 6 arquivos de teste tocados (`ramos`, `estrategicas`, `espera-invisivel`, `coleta/origem`, `formatar`, `nucleoMock.paridade`), 117 de 117 verdes. Sem e2e, sem cobertura completa e sem pronto, como o brief manda.

## O que conferi

- **Contrato 0.5.0.** `web/package.json` sobe `contratos`, `metricas` e `mock` para `0.5.0`; no `pnpm-lock.yaml` só mudam as três versões e as integridades. Os tipos lidos no `dist` do pacote batem com o uso: `resultadoO14.porOrigem { itens, semCampo }` (sem `demais`), `resultadoE4.trimestres[].iniciadosSemEntregaConcluida` opcional (o `?? 0` de `previsao.tsx` cobre a ausência), E9 com `segmentoPor: 'todos'` e `referenciaP85` única, e o EI com `segmentoPor` aceitando `todos`. Nenhum uso restante de `referenciasP85`, `porArea`/`porSistema` do O14 nem `e9-mostrando` no código.
- **Paridade com a referência.** `estrategicas.tsx`, `CartaoEI.tsx` e o `CartaoO14` de `fluxo.tsx` são idênticos aos do web do back; `fmtUmaCasa` e o trecho do E4 em `previsao.tsx` também. As outras diferenças nos dois arquivos (`termo:` nas colunas e `LegendaPrevisao`) são do front e já estavam na base.
- **Decisões do dono.** Q-13 C: o n por natureza sai com uma casa (`fmtUmaCasa`) e o texto diz que o projeto conta nas duas naturezas na proporção das entregas. Q-13b: a contagem sem entrega concluída aparece à parte e visível, inclusive com zero, e fica fora da conta de manter e evoluir. Q-5 (L3): E9 sem seletor de tipo, uma referência P85 só; EI_FL3 em segmento único, sem aba nem rótulo de tipo, com a leitura avisando que os tipos estão juntos. O14 (decisão de 2026-11-19 20:45): agrupado por Origem da demanda, sem o seletor área/sistema, com as demandas sem origem informada contadas no texto e fora do gráfico, nunca inferidas.
- **Regras invioláveis.** Nenhuma métrica por pessoa (o O14 diz "nunca por pessoa"); E4, E9 e EI_FL3 são só BusinessMap, sem mistura com o Acelerato (o EI_SUST segue com "Fonte: Acelerato"). Regra dos 20 itens intacta: E9 com `insuficiente` mostra "Sem referência (n de 20)" e o EI insuficiente não publica nenhuma das duas visões.
- **Testes sem afrouxar.** O que saiu prova comportamento que deixou de existir por decisão do dono (abas de tipo do E9 e do EI_FL3, troca área/sistema do O14, linha "Demais"); no lugar, os testes afirmam a ausência do `tablist` e a presença da tabela. O ET-06 do e2e perde as asserções de teclado e foco porque o seletor não existe mais (Q-5), e passa a afirmar sem `tablist`, sem `e9-mostrando` e com a tabela. O E4 ganha casos de soma fracionária entre trimestres (1,5 + 1 e 2,25 + 0,5, arredondando 2,75 para 2,8), singular e plural da contagem à parte, e zero. O `origem.test` troca o exemplo de cartão sem dado real do O14 (agora real pelo campo 49) para o O26 e afirma `origemDaMetrica('O14') === 'real'`. O hash da paridade do mock muda só na base (`f7a52f35` para `1e620137`), com Acelerato e extensões iguais e o motivo no comentário.
- **Tamanho.** 66 linhas de código adicionadas e 86 removidas fora de testes e do lock; dentro do teto. Uma observação sem achado: o commit `d038f15` sobe o pacote para 0.5.0 sem ainda ajustar E9 e O14, então não passa no typecheck sozinho; o squash na `develop` resolve.

## Achados

- A1 (recomendado) web/src/features/espera-invisivel/components/CartaoEI.tsx:173 · O ramo `unico ? 'projetos' : 'itens'` da leitura insuficiente não tem teste: nenhum teste procura "de 20 projetos mínimos", e o mutante que troca por 'itens' sobrevive. Afirmar o texto no caso EI_FL3 insuficiente de espera-invisivel.test.tsx.

## Revalidação (E4.57), head `1c862a85`

Delta lido: `git diff a00979a4 1c862a85` (1 commit, `1c862a8`, a volta E4.48), 12 arquivos; o resto do parecer acima vale como estava. Frontmatter movido para `commit: 1c862a858446b806c35b48a0145edff2febe99ec`. Rodado por mim, com `--maxWorkers=2`: vitest de `src/features/estrategico`, `src/features/complementares` e `src/features/espera-invisivel`, 19 arquivos, 439 de 439 verdes; `tsc -b` sem erro. Sem pronto, sem cobertura completa e sem e2e (os dois specs mudados não foram rodados), como o brief manda; a suíte inteira fica para o CI do PR, que ainda não existe (não afirmo CI verde).

- **A1 resolvido.** `espera-invisivel.test.tsx` afirma "de 20 projetos mínimos: nenhuma das duas visões é publicada" e a ausência de "de 20 itens" no EI_FL3 insuficiente; o mutante que troca `'projetos'` por `'itens'` em `CartaoEI.tsx:173` passa a morrer pelas duas asserções.
- **E1 no L3 (Q-5).** `CartaoE1.tsx` perde o `SeletorLocal` e o `useParametroLocal('e1')` e lê `segmentos[0]`, coerente com `resultadoE1.segmentoPor: 'todos'` no contrato 0.5.0. O resto do arquivo é reindentação do mesmo JSX; as mudanças de fato são a descrição da dispersão, o rótulo "Todos os projetos" na barra e as leituras com "todos os tipos juntos". Link antigo com `?e1=` fica ignorado, sem erro.
- **Notas e textos.** E1, E9, EI_FL3, E4 e O14 deixam de prometer separação por tipo ou agrupamento "demais/Sem área" que não existem mais; o E4 explica o n fracionário (Q-13 C) e a contagem à parte (Q-13b), com singular, zero ("Nenhum projeto…") e a soma de N trimestres. O aviso de sem origem do O14 segue sem "N de M" porque o contrato não traz o total: correto, nada inferido. "Todas as origens aparecem" no O14 é compatível com o G-1 (6 origens no contrato, abaixo de 13).
- **Testes não afrouxaram.** O que saiu do E1 (abas e troca para Melhoria) é comportamento retirado pela Q-5 e foi trocado por ausência de `tab`, de "Tipo de projeto" e do texto quebrado "projetos de Todos os projetos". No E4, o zero passa a afirmar o texto novo e a ausência de "ficam fora"; o singular ganha a frase inteira. O O14 passa a conferir cada origem contra `ORIGENS_DEMANDA_CAMPO49`, a origem líder na leitura e a ausência de "Demais". No e2e, COMP-E4-N fica ancorado (`^`) com os três ramos do texto, e ET-06 compara as linhas do `tbody` com o total da leitura (a `TabelaDados` do E9 não tem `limite`, então todas as linhas são desenhadas).
- **Tamanho.** Fora de testes, e2e e notas: 124 linhas adicionadas e 130 removidas, quase tudo reindentação do `CartaoE1`; um comportamento só (front alinhado ao 0.5.0), dentro do teto.

Sem achado novo na volta.
