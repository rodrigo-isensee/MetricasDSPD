# K-174: plano para o teste de docs-contratos não estourar os 5 s sob carga

Pedido 112, etapa E1.1 (`software-architect`). Plano sem código. Ele continua `docs/analises/092-k174-plano.md` (pedido 092), que segue valendo para os resguardos de exatidão, e `docs/architecture/110-k174-plano-calendario.md` (pedido 110), que ninguém implementou. Aqui ficam o estado atual, os lotes pequenos e a medida de cada lote. Li o código na worktree `arq-112` (branch `docs/112-k174-k274-arquitetura`, a partir da `develop` `b040fb7e`). Não rodei nada, então os números citados vêm do pedido 092 e as estimativas estão marcadas como estimativas.

**Revisão K-474 (pedido 112, E1.83).** Aplica os recomendados A2, A5 e A6 de `docs/reviews/112-k174-plano.md`. A M0a e a M0d passam a ter comando fixo. A divisão de tarefas remete à tabela de mutantes. A condição 1 deixa de ser declarada como mutante equivalente. Nenhuma condição, nenhum critério de parada e nenhum limiar mudou.

**Conferência com as regras invioláveis: conforme.**

- Nenhum resultado muda: horas úteis, percentis, Monte Carlo, base mock, páginas e fotografias de contrato ficam iguais bit a bit.
- Todo cálculo de tempo continua na biblioteca T2.5 (`packages/metricas/src/core/calendario.ts`). Nenhuma métrica ganha cálculo próprio.
- Sem mudança de critério, então sem registro T2.6.

**Afrouxa regra? Não.** Nenhum timeout, retry, `beforeAll` com prazo próprio, texto de `docs/regras/` ou item de `tests/config.json` muda.

**Sem gatilho de segurança** (`gatilhos_seguranca: []`): o plano não toca pessoa, banco, CI, Docker nem dependência.

## Onde estamos (develop `b040fb7e`)

- **Lote 1 do 092 (feriados em número de dia) está na develop** (#316). Pontos no código: a função `feriadosEmDia` com `dias` e `extras` (`calendario.ts:205-220`), a função `ehDiaUtil` (`:222-229`) e o teste `calendario-equivalencia.test.ts`. As medidas do 092 foram -6% no `carregarInsumos` a frio pelo QA (1268 para 1189 ms) e -24% na geração do mock (245 para 187 ms). O estouro sob carga caiu de 4/6 para 2/6, sem sumir.
- **O passo 1 do plano 110 não foi feito.** `carregarInsumos` (`tools/docs-contratos/src/insumos.ts:83-102`) continua lendo o OpenAPI (`:84`) e depois executa, nesta ordem:
  - gera a base (`:85`);
  - monta os três contextos, inclusive os índices BM e AC, que chamam `horasUteisEntre` por segmento (`:86-90`);
  - calcula as métricas que vêm antes da removida;
  - só então percebe que falta o schema (`:97-102`).
- **O passo 2 do plano 110 (lote 2 do 092) não estava feito na `b040fb7e`.** Naquele commit, a função `horasUteisEntre` percorria o intervalo dia a dia. **Atualização K-526:** o lote 2 entrou depois. No head atual, `horasUteisEntre` (`calendario.ts:323-342`) chama primeiro o caminho rápido `msUteisRapido` (`:329`), que soma d0 e d1 pelo laço e conta os dias do meio em forma fechada (`:293-317`). Só quando esse caminho devolve `undefined` a função percorre o intervalo dia a dia (`:331-341`).
- **O commit `e90993ee` (branch `fix/k174-docs-contratos-carga`, anotado pelo K-331) não entra.** Ele põe um cache de leitura do disco em `insumos.test.ts` (10 inserções e 2 remoções; `docs/engineering/110-branches-antigas.md:76-82`). O custo medido não está na leitura do disco, e os casos de `insumos.test.ts` levam de 26 a 67 ms (pedido 092). O cache esconde o sintoma e não toca o caso que estoura. A branch segue para descarte pela decisão 7a do pedido 104.

### Por que o caso estoura

O Vitest dá 5 s a cada caso (`tools/docs-contratos` não tem `testTimeout` próprio). Os dois testes chamam `carregarInsumos` em lugares diferentes:

- `insumos.test.ts:12` chama no topo do módulo, ou seja, na coleta. Esse custo fica fora do prazo do caso.
- `insumos-removida.test.ts:15` chama dentro do `it`. O caso paga a base inteira, os índices e parte das métricas, cerca de 1,2 s de CPU a frio no 092. Sob carga (pronto com workers em paralelo), isso passa de 5 s.

Esse caso só confere uma mensagem de erro, então ele não precisa de nenhum desses cálculos. O plano 110 já tinha identificado essa causa, e ela continua no código.

## Lotes (cada um em branch própria, a partir da `develop`, com a medida antes e depois)

### Lote 0. Medir a linha de base (QA, antes de qualquer código)

**O que muda:** nada no repositório. As medidas vão para o parecer do QA.

**Medidas:**

- **M0a:** duração do caso de `insumos-removida.test.ts`. Tirar a mediana de 10 processos novos, cada um com o comando fixo abaixo, e ler `duration` do caso no arquivo JSON:

  ```
  TZ=UTC pnpm --filter @metricas-dspd/docs-contratos exec vitest run src/insumos-removida.test.ts --reporter=json --outputFile=<arquivo>.json
  ```

  O `--filter` roda o Vitest no diretório do pacote (`tools/docs-contratos/package.json:2`), com o `tools/docs-contratos/vitest.config.ts` dele (sem `testTimeout`, então 5 s por caso) e o mesmo `TZ=UTC` do script `test` do pacote (`package.json:8`). O `vitest` chamado da raiz não usa esse arquivo, porque a raiz não tem configuração de Vitest. A medida do lote 1 (`docs/qa/112-k174-lote1.md:28-30`) rodou pela raiz; as próximas usam este comando, antes e depois.

- **M0b:** `geracaoMs` de `node tools/fronteiras/hash-base-mock.mjs --salvar <arquivo>`, mediana de 10. O mesmo arquivo serve depois de oráculo de igualdade.
- **M0c:** mediana de 10 execuções a frio do `carregarInsumos`, cada uma em processo novo.
- **M0d:** reprodução do estouro, com **N = 6 rodadas**, como no 092 (que registrou 4/6 e depois 2/6). A carga e a rodada medida passam as duas pela fila do `scripts/suite-unica.sh`, que tem 2 vagas por padrão (`suite-unica.sh:32`). Assim, a carga de cada rodada é sempre a mesma: o pronto e a suíte medida, sem uma terceira suíte de outro agente. Cada rodada é assim:
  1. Confere que as duas vagas estão livres (`/tmp/claude-<uid>/metricas-dspd-suite-1.lock` e `-2.lock` sem quem as segure, `suite-unica.sh:5`) e que `METRICAS_DSPD_SUITE_VAGAS` não está definida. Se uma vaga estiver presa por outro, a rodada não é feita e o parecer registra isso, como em `docs/qa/112-k174-lote1.md:41`.
  2. Carga: `pnpm run pronto` em segundo plano. Ele já entra na fila (`package.json:21`) e ocupa uma vaga.
  3. Medida, logo depois: `bash scripts/suite-unica.sh env TZ=UTC pnpm --filter @metricas-dspd/docs-contratos exec vitest run --reporter=json --outputFile=<rodada-n>.json`, que ocupa a outra vaga.
  4. A rodada conta como estouro quando algum caso do JSON falha por timeout de 5 s.

  O resultado é a contagem k/6. Antes e depois do lote, a forma é a mesma.

Todas as medidas são feitas com a máquina sem outros agentes rodando (decisão técnica do Jarvis no 092).

### Lote 1. Conferir os schemas antes de gerar a base (só `tools/docs-contratos`)

**O que muda e onde:** em `insumos.ts`, a conferência de `METRICA_IDS` contra `SCHEMAS_RESULTADO` passa a rodar logo depois da leitura do OpenAPI (`:84`) e antes do `gerarBaseMock()` (`:85`). Ela mantém a mesma mensagem e a mesma ordem de `METRICA_IDS`, então o primeiro id sem schema continua sendo o que aparece. O laço de `:93` usa o schema já conferido. `packages/metricas` e `packages/mock` não mudam. Diff estimado: menos de 30 linhas com o teste.

**Risco:**

- **Nenhum número muda.** Quando todos os schemas existem, o caminho é o mesmo, com a mesma base e a mesma ordem de cálculo.
- **Uma mudança aceita na prioridade de erros em falha dupla.** Hoje, se uma métrica anterior à removida tiver exemplo inválido (`exigirValido`) ou rota ausente do OpenAPI (`parametrosDe`), sai essa mensagem. Depois do lote, sai "contrato removido". Nos dois casos a ferramenta falha com rc diferente de 0 e nada é publicado. Só muda qual mensagem aparece primeiro. O `tech-lead` confere esse ponto no review.

**Teste que prova:**

- **Fecha o achado A5 do review E2.277.** `insumos-removida.test.ts` ganha `vi.mock('@metricas-dspd/mock', ...)`, que embrulha `gerarBaseMock` num `vi.fn` sobre o original, e exige `not.toHaveBeenCalled()` no ramo de falha. O mutante que devolve a conferência para depois do `gerarBaseMock` passa a derrubar o teste, em vez de só aparecer na medida.
- O caso atual da mensagem continua verde.
- `insumos.test.ts` ("as páginas geradas... coincidem" e "as fotografias coincidem") prova que o caminho feliz não mudou.

**Medida:** M0a depois. A expectativa é a duração do caso cair para menos de 10% da linha de base, porque o caso passa a pagar só a leitura do OpenAPI. Também se repete M0d.

### Lote 2. `horasUteisEntre` sem percorrer os dias do meio (biblioteca T2.5)

**O que muda e onde:** na função `horasUteisEntre` (`calendario.ts:323-342`), os dias `d0` e `d1` continuam pelo laço atual. Os dias estritamente entre eles somam `diasUteis(d0+1, d1-1) × msDoDiaCheio`, em que:

- `msDoDiaCheio = Σ max(0, fimMin − inicioMin) × MS_MINUTO`;
- a contagem de dias úteis é feita em forma fechada: dias de semana do intervalo (semanas cheias × 5 mais o resto pela `diaDaSemana`) menos os feriados em dia de semana do intervalo;
- os feriados vêm de um array ordenado derivado de `feriadosEmDia(...).dias`, contado por busca binária e guardado no mesmo `WeakMap`.

`somarHorasUteis` não muda. O mock ganha sem mudar `packages/mock`, porque já chama `horasUteisEntre` (`businessmap/gerador.ts:305,329,342`, `tambem.ts:280`). Os índices BM e AC e as métricas de idade até hoje (`o22`, `e9`, `o2`, `bloqueados`, `o16`) também ganham, e são estas as mais longas.

**Quando o caminho rápido vale.** São as condições do plano 092, endurecidas para inteiro seguro (A1 do review `docs/reviews/112-k174-plano.md`), mais uma condição nova (a quinta) e uma guarda final. Fora delas, a função usa o laço atual sem mudança:

1. `d1 − d0 ≥ 2`;
2. **`Number.isSafeInteger(inicio)` e `Number.isSafeInteger(fim)`, os dois em `[−8,64e15, 8,64e15]`** (o alcance de `Date`). `Number.isInteger` não basta: aceita 2^60 e 1e20, onde `instanteDe` arredonda e o resultado diverge do laço (sondas S1 e S2 do review);
3. todo turno com `inicioMin` e `fimMin` inteiros em `0..1440`;
4. `feriadosEmDia(...).extras` vazio;
5. **`Number.isSafeInteger(cal.offsetMinutos)` e `|cal.offsetMinutos| ≤ 1440`**. Esta condição não estava no plano 092. `instanteDe` (`:165-167`) subtrai `offsetMinutos × MS_MINUTO`. Com offset fracionário, os instantes deixam de ser inteiros; com offset inteiro enorme (1e15, sonda S3), `offsetMinutos × MS_MINUTO` passa de 2^53 e arredonda. Nos dois casos `b − a` pode diferir de `(fimMin − inicioMin) × MS_MINUTO`.

**Guarda final.** O total do caminho rápido, `parcela(d0) + diasUteis × msDoDiaCheio + parcela(d1)`, tem de ser `Number.isSafeInteger`; se não for, a função descarta o cálculo e volta ao laço. Essa guarda substitui a conferência só do produto `diasUteis × msDoDiaCheio` que o plano trazia: conferir a soma cobre o produto, porque as três parcelas são não negativas.

**Por que essas condições bastam.** Com elas:

- todo dia interno tem seus turnos inteiros dentro de `[inicio, fim]`: `instanteDe(d, 0) > inicio` porque `d > diaLocal(inicio)`, e `instanteDe(d, 1440) ≤ instanteDe(d1, 0) ≤ fim`;
- todo instante calculado é inteiro e exato: `|d| ≤ 1e8 + 1`, então `|instanteDe(d, m)| ≤ 8,64e15 + 3 × 8,64e7 < 2^53` (≈ 9,007e15), e cada termo de `instanteDe` (`d × MS_DIA`, `m × MS_MINUTO`, `offsetMinutos × MS_MINUTO`) também fica abaixo de 2^53;
- cada parcela `b − a` é inteira, exata e no máximo 8,64e7;
- se o total exato é inteiro seguro, toda soma parcial, em qualquer ordem, é inteiro não negativo menor ou igual ao total, logo exata. O laço atual e o caminho rápido chegam ao mesmo inteiro e dividem pelo mesmo `MS_HORA`, então o resultado é igual bit a bit;
- se o total exato passa de 2^53 − 1, o valor arredondado também passa (o arredondamento é monótono), a guarda final falha e a função usa o laço. A igualdade com o laço vale então por construção.

O limite de ±8,64e15 em `inicio` e `fim` é necessário, não só margem da prova. `diaLocal` (`calendario.ts:157`) soma `ms + offsetMinutos × MS_MINUTO`, e essa soma arredonda quando passa de 2^53, mesmo com `ms` inteiro seguro. Então `d1` pode vir um dia à frente, o último "dia interno" não cabe em `[inicio, fim]` e o caminho rápido diverge do laço. É a sonda S5 do review: `fim = 9007199222399999` (inteiro seguro, acima de 8,64e15), `inicio = fim − 10 dias`, `offsetMinutos = 1440`, turno de 0 a 1440. O laço dá 191,9999997 h e o caminho rápido sem o limite dá 192 h (`diaLocal(fim) = 104249992`, quando o dia exato é 104249991). Com o limite, `|ms + offsetMinutos × MS_MINUTO| ≤ 8,64e15 + 8,64e7 < 2^53` e a soma é exata. Por isso o mutante que tira só esse limite não é equivalente e cai no caso S5 (ver Mutantes).

**Risco:** baixo. É a função mais usada da biblioteca, por isso a prova de igualdade é bit a bit. A mudança muda a biblioteca publicada (ADR 0034, em proposta), e a versão nova sobe sem mudar contrato. O modo `corrido` não muda.

**Teste que prova:**

- O caso de `horasUteisEntre` em `calendario-equivalencia.test.ts` ganha sorteios com semente fixa, comparados com `horasUteisEntreAntigo` por `Object.is`. Os sorteios cobrem:
  - intervalos de meses e anos, cruzando feriado, fim de semana e virada de ano;
  - `d1 − d0` de 0, 1 e 2;
  - instante fracionário;
  - turno fora de `0..1440` e turno com minuto fracionário;
  - calendário com `extras`;
  - **calendário com `offsetMinutos` fracionário** (novo);
  - **valores extremos** (novo, A1), sempre com intervalo curto (até alguns anos) para o laço antigo caber no prazo do caso: `inicio` em ±8,64e15, ±(2^53 − 1), 2^60, 1e20 e −1e20; `inicio` entre 8,64e15 e 2^53 − 1; `offsetMinutos` em ±1440, ±1441 e 1e15. Os casos das sondas S1 a S5 do review entram como casos fixos. O S5 é `fim = 9007199222399999`, `inicio = fim − 10 dias`, `offsetMinutos = 1440`, turno de 0 a 1440, e o esperado é o valor do laço antigo (191,9999997… h), por `Object.is`.
- **A guarda final tem teste direto.** Fazer a soma passar de 2^53 pelo `horasUteisEntre` exige cerca de 1e8 dias, e o laço antigo não roda isso no prazo do caso. Por isso a combinação das parcelas fica numa função interna pura (`combinarParcelas(p0, dias, msDoDia, p1): number | undefined`), exportada só para teste, e o oráculo é a soma exata em `BigInt`: devolve `undefined` sempre que a soma exata passa de `Number.MAX_SAFE_INTEGER`, e o valor exato nos demais casos, com sorteios em torno de 2^53.
- A cobertura de 100% do `packages/metricas` se mantém.
- **Mutantes, um por condição:**

  | Mutante                                                               | Cai em                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
  | --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
  | tirar a condição 1                                                    | **não equivalente**: sorteios de `d1 − d0 = 0` (`calendario-equivalencia.test.ts:180-191`). É equivalente só com `d1 − d0 = 1`: aí a forma fechada de `msUteisRapido` dá 0 dia (`calendario.ts:307-310`) e sobra `parcela(d0) + parcela(d1)`, a mesma soma do laço. Com `d1 − d0 = 0`, `de = d0 + 1` e `ate = d0 − 1`, e a contagem dá −1 dia quando `d0` é útil. O total fica `2 × parcela(d0) − msDoDiaCheio`: a parcela do dia entra duas vezes, e um dia cheio sai. Esse total difere do laço sempre que o intervalo não cobre todos os turnos do dia útil                   |
  | tirar a condição 2                                                    | **não equivalente; a condição é necessária, não redundante com o limite ±8,64e15**: caso fixo "K-502" do describe do Lote 2 em `calendario-equivalencia.test.ts` (`offsetMinutos = 0`, turno de 0 a 1440, `inicio` fracionário perto de zero, `415778194.30455565` e `129244057.0704639`, e `fim` longe, ≈ 1,7e12). Sem a condição, `parcela(d0) + diasUteis × msDoDiaCheio + parcela(d1)` arredonda em ordem diferente da soma do laço e dá 1 ulp acima; `Object.is` mata o mutante. O sorteio de instante fracionário sozinho não o matava (A1 de `docs/qa/112-k174-lote2.md`) |
  | trocar `isSafeInteger` por `isInteger` na condição 2 e tirar o limite | casos S1 e S2                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
  | tirar só o limite ±8,64e15 da condição 2                              | **não equivalente**: caso fixo S5 (`fim = 9007199222399999`, `offsetMinutos = 1440`). `diaLocal` arredonda a soma acima de 2^53 e o caminho rápido dá 192 h contra 191,9999997 h do laço. É o teste do ramo de falha desse limite                                                                                                                                                                                                                                                                                                                                                |
  | tirar a condição 3                                                    | turno com minuto fracionário e turno fora de `0..1440`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           |
  | tirar a condição 4                                                    | calendário com `extras`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
  | tirar a parte `isSafeInteger` da condição 5                           | `offsetMinutos` fracionário                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
  | tirar o limite ±1440 da condição 5                                    | caso S3 (`offsetMinutos = 1e15`)                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 |
  | tirar a guarda final                                                  | teste direto de `combinarParcelas` contra `BigInt`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |

**Medida:**

- M0b e M0c depois, com mediana de 10 processos novos.
- A duração de `horasUteisEntre` sobre os intervalos das métricas de idade, num script de medida descartável fora do repositório, mediana de 10.
- Repetir M0d.

### Lote 3 (opcional). `diaDeIso` fora dos `filter` em `o9`, `o15`, `o18` e `e2`

Opção C1 do 092. Entra só se o perfil depois do Lote 2 ainda mostrar `diaDeIso` entre os primeiros. Ela não toca a biblioteca e não muda nenhum valor, porque é a mesma função chamada menos vezes. A medida é M0c. A opção C2 (cache em `diaDeIso`) continua não recomendada: a entrada pode vir de filtro da API e o cache cresceria sem limite.

### O que fica de fora, e por quê

- **Aumentar o timeout, usar retry ou mover a geração para um gancho com prazo próprio:** o pedido proíbe, e qualquer um deles equivale a aumentar o prazo.
- **O cache de leitura do `e90993ee`:** ataca a leitura do disco, que não é onde está o custo.
- **Compartilhar a base entre arquivos de teste:** não atravessa workers e esconde o custo que o servidor também paga, no aquecimento de `app.ts` e na C3 a frio da ADR 0003.
- **Pular semanas em `somarHorasUteis`:** tem risco maior (parada no meio do turno e guarda de 100 mil dias), e o mock usa essa função com prazos curtos.

## Como provar que nenhum número muda (vale para todo lote)

1. `calendario-equivalencia.test.ts` verde, com os sorteios do Lote 2.
2. `node tools/fronteiras/hash-base-mock.mjs --comparar <arquivo do Lote 0>` com rc=0 (`hashBase`, `hashBusinessMap` e `hashAcelerato` iguais).
3. Estes testes verdes:
   - `tools/docs-contratos/src/insumos.test.ts`, que compara páginas e fotografias de cada `MetricaId` com o versionado;
   - `server/tests/metricas.paridade.test.ts`;
   - `varredura.test.ts`, `regras.property.test.ts` e `filtros.intensivo.test.ts`.
4. `pnpm run pronto` com rc=0.

## Critério de parada

- bloqueia: nenhum lote entra com qualquer número diferente, nem sem ganho medido contra a linha de base do Lote 0 ("mudança sem efeito medido não entra", pedido 092, 09:22), nem com timeout, retry ou prazo novo.
- igualdade · os itens 1 a 4 de "Como provar" com resultado idêntico · oráculo: `calendario-equivalencia.test.ts` verde, `hash-base-mock.mjs --comparar` rc=0, `insumos.test.ts` verde e `pnpm run pronto` rc=0.
- ganho-lote-1 · a mediana de 10 processos da duração do caso de `insumos-removida.test.ts` cai para menos de 10% da M0a, e o espião prova que `gerarBaseMock` não é chamado · oráculo: o comando fixo da M0a (`TZ=UTC pnpm --filter @metricas-dspd/docs-contratos exec vitest run src/insumos-removida.test.ts --reporter=json --outputFile=<arquivo>.json`), antes e depois, no parecer do QA.
- ganho-lote-2 · a mediana de 10 processos novos cai pelo menos 30% em `horasUteisEntre` sobre os intervalos das métricas de idade, ou o `geracaoMs` cai pelo menos 20% contra a M0b · oráculo: as medidas antes e depois no parecer do QA.
- gatilho · o estouro reproduzido na M0d (6 rodadas, carga e medida pela fila do `scripts/suite-unica.sh`) chega a 0/6 depois do Lote 1 e se mantém 0/6 depois do Lote 2 · oráculo: a contagem k/6 da M0d, antes e depois, no parecer do QA. Se a M0d não reproduzir o estouro, o K-174 fecha pelo ganho medido, com essa constatação escrita, e não como "estouro resolvido".

## Divisão de tarefas

- **`qa-engineer`:** Lote 0 primeiro (linha de base e reprodução). Em paralelo com o Lote 1, prepara os sorteios novos do teste de equivalência. No QA de cada lote, confere "Como provar" e o critério de parada. Os mutantes são o do Lote 1 (conferência depois do `gerarBaseMock`) e, no Lote 2, os da tabela "Mutantes, um por condição": um por condição, de 1 a 5, e a guarda final. A tabela é a referência.
- **`node-backend`:** Lote 1 numa branch curta (é pequeno e é o que resolve o caso que estoura), depois o Lote 2 em outra branch. Cada branch leva as medidas antes e depois. O Lote 3 só entra por decisão do Jarvis, com o perfil depois do Lote 2.
- **`tech-lead`:** review dos dois lotes. No Lote 1, atenção à ordem da conferência e à prioridade de erro em falha dupla. No Lote 2, às cinco condições do caminho rápido e à guarda final, como na tabela de mutantes do Lote 2.
- **`react-frontend` e `security-engineer`:** sem tarefa.

Perguntas ao dono: nenhuma. Nenhuma regra de negócio muda nem fica em dúvida.
