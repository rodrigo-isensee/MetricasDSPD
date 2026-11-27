---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k663-alertas-amostra
commit: 68e69f932329e8714d3ddb523e91270345edf8e6
parecer: aprovado
revisor: tech-lead
data: 2026-11-27
---

# Code review: alertas da Visão geral contam as classes de 1 a 19 itens (113, K-663 servidor, E18.429)

Head revisado: `fb4f289c`, sobre a `develop` `c41d51b9`. Um commit, 11 arquivos. Produção: `packages/metricas/src/visaoGeral.ts` (+52 −12) e `packages/contratos/src/schemas.ts` (+2). O resto é teste, documentação gerada, fotografia, versões e changelog. Fica dentro do teto H1, com um comportamento só.

## Requisito

Pergunta 61, decisão do dono de 26/11 09:41 ("5a Entram + aviso"): as classes com menos de 20 itens entram no "x de y" dos alertas da Visão geral, com o aviso de amostra pequena. Conferi que o código faz isso, sem mais nem menos:
- `paraAlerta` conta a classe pelo `statusMeta` quando ele é `dentro` ou `fora`. Com `sem-referencia`, usa o veredito de `statusMetaAmostraPequena`, que `core/estatistica.ts:68-75` só preenche com n de 1 a 19 e valor calculado. Com n = 0 ou sem valor, a classe fica fora.
- O S2 tem duas células por prioridade (primeiro atendimento e restauração) e mantém a regra anterior: a classe conta se alguma das células conta e fica fora da meta se alguma está fora.
- Os indicadores dos níveis continuam com `t2Ok`, `t4Ok`, `s1Pub` e `s2Pub`, ou seja, com a regra de 20. O teste "o indicador do nível segue a regra de 20" prova isso no S1.
- O `!s1Omitido` do S1 ficou como estava.
- Regras invioláveis: o orquestrador só compõe resultados já calculados, cada domínio no seu bloco, e não cria amostra nem mistura BusinessMap com Acelerato. Nenhum campo de pessoa entra.

## Contrato (o caso do 115 B3 T4)

O precedente (`docs/architecture/115-b3-t4-aceite.md`, worktree `b3-115-t4`) não se aplica aqui. No 115, a recusa veio da comparação com uma fotografia que **já** tinha sido regravada com o campo obrigatório: passar o campo a opcional caiu em "obrigatório virou opcional". Aqui o campo nasce opcional, e a comparação é com a fotografia da `develop`.
- A fotografia `VISAO_GERAL.json` não tem nenhuma ocorrência de `x-fechado`, e o `alertas[]` é `z.object` sem `.strict()` (`schemas.ts:999-1009`). O objeto é aberto, então vale a 1ª linha do §2 da política: campo opcional novo, compatível, sem aceite.
- Sonda: copiei `docs/` para uma pasta temporária, voltei a fotografia à da `develop` (`git show c41d51b99:…/VISAO_GERAL.json`) e rodei `tsx src/main.ts check <cópia>`. Saída: `resultados/VISAO_GERAL: fotografia desatualizada ($.alertas[].amostraPequena: campo novo opcional); rode pnpm run docs:fotografar`. É a classe compatível, não a incompatível.
- `pnpm run docs:check` no head: `ok (2254 páginas Markdown, 71 métricas, 2 eventos)`. `aceitas.json` é `{"aceitas": []}`.
- Versão: `bash scripts/trava-versao-contratos.sh` dá `trava-versao: ok, 0.8.0 sobe sobre a publicada 0.7.0` (rc 0). A 0.7.0 já foi publicada, então subir para 0.8.0 é o correto.
- O `docs/api/metricas.md` tem 259 linhas de diff, quase todas do Prettier aplicado ao arquivo inteiro (a versão da `develop` não passa no `prettier --check`). A mudança de conteúdo é só o parágrafo do K-663, e o texto dele bate com o código.

## Verificações (saída das ferramentas, sem reler o que elas decidem)

- `vitest run --maxWorkers=1` com 4 GB disponíveis. Em `packages/metricas`: os quatro arquivos `src/visaoGeral*` mais `qa-k592-l6-semaforo.test.ts` passaram, 114 de 114 testes, e `qa011-fase1.test.ts` passou, 40 de 40. Em `packages/mock`: `mock.test.ts` passou, 23 de 23.
- `eslint` nos três arquivos de código tocados: rc 0. `tsc --noEmit -p packages/metricas`: rc 0.
- Os `.pg` (`painel-real-f6.pg`, `metricas.pg`, `alvos-acelerato.pg`) rodam pelo assistente e não foram rodados aqui (regra K-301).
- ci: pendente. A branch ainda não foi enviada (o brief pede o review antes do envio) e não há PR, então nenhum CI verde é afirmado. A suíte inteira fica para o CI do PR.

## Testes

O teste novo cobre S1 e S2 com 19 itens (entra, `amostraPequena: true`), 0 (fora, sem alerta) e 20 (conta, sem a chave). Ele derruba os mutantes óbvios de `contarAlerta`:
- sem o `continue`, o `de` iria a 5 com as prioridades vazias;
- sem a marca, o `true` some;
- sem o ramo `statusMeta`, o caso de 20 itens quebra.

No código antigo ele falharia, porque com 19 itens o S1 fica `sem-referencia` e não gera alerta. Os alertas T2 e T4 não aparecem no teste do autor. O teste do QA, ainda fora do commit (`visaoGeral.qa-k663.test.ts`), já os cobre.

## Parecer

Aprovado no head `fb4f289c`, com o CI do PR pendente.

## Revalidação do merge da develop (pedido 118, E6.384, merge `1f4ddd656`)

- Delta lido: `forge-check parecer delta docs/reviews/113-k663-servidor.md`, intervalo `fb4f289cb..1f4ddd656`, sem o que veio da develop. Depois de `fb4f289c` entraram: o teste do QA (`ad287d480`, `visaoGeral.qa-k663.test.ts`), os pareceres (`f6cc334c0`), o Prettier nesse teste (`efd1e5d43`), o merge da `chore/118-pacotes-0.9.0` (`dfb737caf`, sem conflito; a ferramenta mostra o que ele trouxe igual ao da develop) e o merge da develop `a97fb45d7`.
- `git diff-tree --cc 1f4ddd656` contra os dois pais: `docs/api/metricas.md`, `docs/api/openapi.json`, `docs/contratos/metricas/VISAO_GERAL.md`, a fotografia `VISAO_GERAL.json` e `packages/contratos/src/schemas.ts`. Só `metricas.md` tem hunk combinado: o parágrafo do O1 fica com o texto da develop, e uma linha em branco vem da branch. Os outros quatro somam os dois lados sem hunk combinado. Nenhuma linha que não venha de um dos pais e nenhum marcador de conflito. Nenhum arquivo de código foi resolvido à mão.
- Ferramentas, só no diff: `tsc --noEmit` em `packages/contratos` e `packages/metricas` com rc 0; `eslint` e `prettier --check` em `schemas.ts` sem aviso; `vitest run` de `visaoGeral.amostra-pequena.test.ts` e `visaoGeral.qa-k663.test.ts`: 2 arquivos, 11 testes passaram; `pnpm run docs:check`: `ok (2346 páginas Markdown, 71 métricas, 2 eventos)`; `openapi.ts --verificar`: `openapi.json em dia`.
- A `trava:versao` vermelha é de propósito: a versão sobe no pacote do grupo, não no item (brief E6.384).
- O commit de QA `831396364` (só `docs/qa/113-k663-servidor.md`) veio depois do head pedido e não muda código.
- O A1 está resolvido na branch: o teste do QA, que cobre T2 e T4, entrou em `ad287d480` e está no mesmo PR.
- ci: pendente. A suíte completa fica para o CI do PR.
- **Veredito: aprovado** no head `1f4ddd656`. O merge não muda o sentido dos alertas com amostra pequena.

## Revalidação da develop 014870351, da cadeia e do marcador (pedido 118, E6.456)
- Delta lido: `forge-check parecer delta docs/reviews/113-k663-servidor.md`, intervalo `1f4ddd656..68e69f932`, sem o que veio da develop. A ferramenta avisa que o merge de `89bf0ab5c` (a `fix/118-ba-sustentacao`, a anterior da cadeia) conta inteiro: o que ele traz é o K-706 e o K-712, revisados no parecer `docs/reviews/118-ba-sust.md` da BA, aprovado no mesmo head. Do K-663, nada mudou fora dos merges.
- `git show --cc` dos merges novos:
  - `d1851c29d` (develop 0.11.0, K-731 e K-603): o único hunk combinado é `docs/api/metricas.md`, e ele foi commitado **com o marcador de conflito** (`<<<<<<< ours` / `=======` / `>>>>>>> theirs`) na tabela das O19 a E9: a branch com a tabela formatada pelo Prettier, a develop com a natureza do E7 em `FATIAS_T3`.
  - `7ce02d529` (develop `014870351`) e `2238bc27f` (a BA): vazios, merges sem resolução. No `2238bc27f`, `criterios.ts` soma a `VERSAO_CRITERIO_SISTEMA_INATIVO_JUNTO` sem hunk combinado.
  - `68e69f932` (commit, não merge) só apaga 15 linhas de `docs/api/metricas.md`: o lado `ours` e as três linhas de marcador. Fica a tabela da develop, com `porNatureza[{ natureza (FATIAS_T3), taxa }]`. Nenhuma linha nova; o trecho volta a ser igual ao da develop.
- `git grep` de marcador de conflito no início da linha no head: vazio.
- Ferramentas, leves, no head: `tsc --noEmit` em `packages/contratos` e `packages/metricas` com rc 0; `eslint` e `prettier --check` em `criterios.ts` com rc 0; `vitest run` de `criterios.te-lotes.test.ts`, `visaoGeral.amostra-pequena.test.ts` e `visaoGeral.qa-k663.test.ts`: 3 arquivos, 28 testes passaram; `openapi:verificar`: `openapi.json em dia`; `trava:versao`: `ok, 0.11.0 sobe sobre a publicada 0.10.0`.
- O `prettier --check docs/api/metricas.md` avisa, mas avisa igual na develop `014870351`, e `docs/` fica fora do `format:check`.
- ci: pendente. A branch não tem PR aberto; o CI verde do PR é condição do merge.
- **Veredito: aprovado** no head `68e69f932`. O marcador foi limpo e o merge não muda o sentido dos alertas com amostra pequena.

## Achados

- A1 (recomendado) packages/metricas/src/visaoGeral.amostra-pequena.test.ts:63 · o teste do autor não exercita T2 nem T4 (visaoGeral.ts:188-209). Tirar `...marcaPequena(t2Al.pequena)` deixa esse arquivo verde. A cobertura vem só do teste do QA, que precisa entrar no mesmo PR.
