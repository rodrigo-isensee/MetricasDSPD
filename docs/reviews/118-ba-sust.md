---
tipo: review
contrato: 1
pedido: 118-varredura-de-sentido
branch: fix/118-ba-sustentacao
commit: 89bf0ab5c6490eec17e9c9c75a3c1d7018a4fae2
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Review: 118-varredura-de-sentido, E6.16 (BA da Sustentação, K-706 e K-712)

Objeto: `95b19bafb..81733699f` na branch `fix/118-ba-sustentacao` (worktree `/home/rodrigoisensee/MetricasDSPD-wt/ba-sust`), com os commits `a5f467c24` (K-706) e `81733699f` (K-712). Regras aplicadas: as decisões do dono P-S3-1 = 1a e P-S3-2 = 2a (pedido 118, `## Decisões`, 2026-11-26 16:25 e 16:26). Review só de leitura: nada foi escrito na branch fora deste parecer, que não está commitado (o brief pede sem commit).

## Parecer
**Aprovado.** Os dois itens fazem o que as decisões pedem, sem mudar os níveis publicados no S4 e sem tocar o BusinessMap. A versão de critério é datada (T2.6), e todo cálculo segue na biblioteca (T2.5).

## O que foi conferido
- **K-706, S4 Sem nível** (`packages/metricas/src/acelerato/s4.ts:69-77`): `nivel_resolucao` é `NivelResolucao | null` (`modelo.ts:69`), então N1 + N2 + N3 + Fornecedor + `semNivel.n` fecha com o `n` da prioridade por construção. Percentual e envelope de amostra pequena usam os mesmos `pctOuNulo` e `pctPequeno` dos níveis, com o mínimo de 20. O schema ganha um campo opcional (`packages/contratos/src/schemas.ts:830-841`), o que é compatível. O contrato `docs/contratos/metricas/S4.md` e a fotografia `S4.json` só mudam no trecho gerado. O texto do Como ler fica com o front, fora deste item.
- **K-712, sistema inativo junto** (`packages/metricas/src/acelerato/comum.ts:67-76`): todo agrupamento por sistema do Acelerato passa por `sistemaAgrupadoAC`. Busquei `categoria_sistema` em `packages`, `server/src` e `web/src`, fora dos testes: o único cálculo está no S12 e no O17. No server, ela só aparece na carga, no DDL e no mapa. Uma categoria escrita só `(inativo)` agora conta como sem sistema, o que é coerente com o nome vazio, e há teste para isso.
- **Versão de critério** (`packages/metricas/src/core/criterios.ts:589-600`): id `criterio-2026-11-26-sistema-inativo-junto`, `afeta: ['S12','O17']`, registrada em `VERSOES_DA_BIBLIOTECA`. O teste do O17 do pedido 099 foi ajustado para incluir a versão nova no mesmo período, e isso está correto.
- **Separação de fontes:** só arquivos de `acelerato/`, mais contrato e criterios. Nada do BusinessMap entra.
- **Pacotes:** os três `package.json` estão em 0.8.0, juntos. O changelog explica o salto.
- **Testes:** cobrem a soma que fecha, o envelope abaixo de 20, a prioridade vazia, a junção na caixa alta com espaço, o sistema que só existe inativo, `(inativo)` sozinho, a validação pelo schema e a marcação da versão que cruza o dia. Mutantes conferidos na leitura, sem editar a branch: trocar `=== null` no S4, voltar `sistemaAgrupadoAC` à identidade ou `semSistemaAC` ao `trim()` derruba pelo menos um dos testes novos.
- **Tamanho:** cerca de 67 linhas de código fora testes e docs, abaixo de 150.

## Saída das ferramentas (citada, não refeita)
- `vitest run --maxWorkers=1` com `acelerato.test.ts`, `sistema-inativo-junto.test.ts` e `complementares.test.ts`: 3 arquivos, 64 testes passaram. `free -g` mostrava 6 GB em available.
- `forge-check classe --base 95b19bafb --head 81733699f`: classe N. Os portões são review, QA e `revisao-seguranca` (o gatilho é o manifesto `packages/*/package.json`). A mesma saída avisa `item: 11 arquivos, teto 10` (META85).
- ci: pendente. A branch não foi enviada (o brief pede sem commit), então não há CI do head para citar. O CI verde do PR é condição do merge, e este parecer não o substitui.

## Revalidação (E6.26, volta E6.24 em ddd1590ae)
- Delta lido: `forge-check parecer delta docs/reviews/118-ba-sust.md`, intervalo `81733699f..ddd1590ae`, 3 arquivos no domínio (`acelerato.test.ts`, `complementares.test.ts`, `core/criterios.ts`; +50 −16). Nada fora dele foi relido.
- **O17 e O8 pelo marco zero** (`complementares.test.ts:254-271` e `538-564`): o setup do pacote (`src/testes-marco-zero.setup.ts`) troca o marco por `0000-01-01`. Os testes agora usam `vi.importActual` para chamar o `marcacoesNoPeriodo` real, cujo padrão é `MARCO_ZERO_CRITERIO = '2026-11-19'` (`criterios.ts:667` e `686`, filtro em `697`). Com o marco real, a versão de 11-12 do O17 e a de 11-14 do O8 não marcam, e só a de 11-26 (K-712) marca o O17. O cruzamento da data continua provado com `SEM_MARCO` explícito. Mutante por leitura: tirar o filtro do marco (`criterios.ts:697`) derruba o `toEqual` do O17 e o `some(...) === false` do O8.
- **S4 com Fornecedor e Sem nível** (`acelerato.test.ts:624-640`): 8 N1, 6 Fornecedor e 9 sem nível dão n = 23, e a soma dos cinco fecha.
- **A1 resolvido:** a descrição da versão (`criterios.ts:598`) agora diz que nomes que só diferem por espaço nas pontas também passam a somar juntos.
- A2 continua recomendado e está fora do delta: entra como `teto: excedido` no PR ou vira cartão.
- Comando rodado de dentro do pacote, pelo config dele (`packages/metricas/vitest.config.ts`, que carrega o setup): `cd packages/metricas && npx vitest run --maxWorkers=1 src/acelerato/acelerato.test.ts src/complementares.test.ts src/acelerato/sistema-inativo-junto.test.ts`. Resultado: 3 arquivos, 65 testes passaram (eram 64, mais o caso novo do S4). `free -g` mostrava 7 GB em available.
- ci: pendente. A branch não foi enviada, então não há CI do head para citar.
- **Veredito da revalidação: aprovado** no head `ddd1590ae`.

## Revalidação do merge da develop (E6.384, merge `977746dee` + regeneração `1a379f81c`)
- Delta lido: `forge-check parecer delta docs/reviews/118-ba-sust.md`, intervalo `ddd1590ae..1a379f81c`, sem o que veio da develop. No domínio: `docs/api/openapi.json`, `packages/contratos/src/schemas.ts`, `packages/metricas/src/core/criterios.ts` e os três `package.json`. Depois de `ddd1590ae` só entraram os pareceres (`d79db859a`), o merge da develop `a97fb45d7` e o openapi regenerado.
- `git diff-tree --cc 977746dee` contra os dois pais: só `schemas.ts` (sem hunk combinado, resolução trivial) e `criterios.ts`. Em `criterios.ts` o resultado soma os dois lados: as versões da develop (apontamento, S11, S12, E6, T7) e a `VERSAO_CRITERIO_SISTEMA_INATIVO_JUNTO` do K-712, as duas listas em `VERSOES_DA_BIBLIOTECA`. Nenhuma linha que não venha de um dos pais (`++` vazio) e nenhum marcador de conflito.
- `1a379f81c` mexe só em `docs/api/openapi.json` (+37). `tsx src/entradas/openapi.ts --verificar` em `server/`: `openapi.json em dia`. O `prettier --check` desse JSON falha, mas falha igual na develop `a97fb45d7`, e `docs/` fica fora do `format:check`.
- Ferramentas, só no diff: `tsc --noEmit` em `packages/contratos` e `packages/metricas` com rc 0; `eslint` em `schemas.ts` e `criterios.ts` com rc 0; `prettier --check` nos dois `.ts` sem aviso; `vitest run` de `sistema-inativo-junto.test.ts`, `criterios.te-lotes.test.ts` e `criterios.habilitador.test.ts`: 3 arquivos, 22 testes passaram.
- A `trava:versao` vermelha é de propósito: a versão sobe no pacote do grupo, não no item (brief E6.384).
- O commit de QA `00ab3484c` (só `docs/qa/118-ba-sust.md`) veio depois do head pedido e não muda código.
- ci: pendente. A suíte completa fica para o CI do PR, e nenhum CI verde é afirmado aqui.
- **Veredito: aprovado** no head `1a379f81c`. O merge não muda o sentido do K-706 nem do K-712. O A2 continua recomendado.

## Revalidação da develop 014870351 e da cadeia (E6.456, merges `25cdd78cc` e `89bf0ab5c`)
- Delta lido: `forge-check parecer delta docs/reviews/118-ba-sust.md`, intervalo `1a379f81c..89bf0ab5c`, sem o que veio da develop. No domínio: `docs/api/openapi.json` (o enum de natureza do E7 passa às fatias do T3, igual à develop) e `packages/metricas/src/core/criterios.ts`. A BA é a primeira da cadeia: não junta outra branch, só a develop.
- `git show --cc 25cdd78cc` (develop 0.11.0, K-731 e K-603): só `criterios.ts` tem hunk combinado. O resultado soma os dois lados: a `VERSAO_CRITERIO_SISTEMA_INATIVO_JUNTO` (id `criterio-2026-11-26-sistema-inativo-junto`, 2026-11-26) da branch e, da develop, a `VERSAO_CRITERIO_PROJETO_TIPO_PROJETO_QUADRO_GERENTE` (`criterio-2026-11-27-projeto-tipo-projeto-quadro-gerente`, 2026-11-27) e a `VERSAO_CRITERIO_E7_NATUREZA_PELAS_FATIAS_T3`, as três em `VERSOES_DA_BIBLIOTECA`. Nenhuma linha que não venha de um dos pais.
- `git show --cc 89bf0ab5c` (develop `014870351`): vazio, merge sem resolução.
- `git grep` de marcador de conflito no início da linha (`<<<<<<< `, `=======`, `>>>>>>> `) no head: vazio.
- Ferramentas, leves, no head: `tsc --noEmit` em `packages/contratos` e `packages/metricas` com rc 0; `eslint` e `prettier --check` em `criterios.ts` com rc 0; `vitest run` de `criterios.te-lotes.test.ts`, `acelerato.test.ts` e `sistema-inativo-junto.test.ts`: 3 arquivos, 52 testes passaram; `complementares.test.ts`: 1 arquivo, 30 testes passaram; `openapi:verificar`: `openapi.json em dia`; `trava:versao`: `ok, 0.11.0 sobe sobre a publicada 0.10.0`.
- `docs/api/metricas.md` igual ao da develop (diff vazio).
- ci: pendente. A branch não tem PR aberto; o CI verde do PR é condição do merge.
- **Veredito: aprovado** no head `89bf0ab5c`. O A2 continua recomendado.

## Achados
- A2 (recomendado) packages/contratos/package.json:3 · O `forge-check classe` acusa 11 arquivos no item (teto 10, META85), e são dois comportamentos (K-706 e K-712). O excesso vem da doc gerada, da fotografia e dos três manifestos em 0.8.0. Justifique com `teto: excedido` no PR ou separe os dois comportamentos em PRs.
