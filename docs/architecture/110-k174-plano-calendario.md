# K-174: o que falta para baratear `calendario.ts` e o `gerarBaseMock` pela biblioteca T2.5

Pedido 110, etapa E2.265 (`software-architect`), lote 1 de `docs/engineering/110-backlog-lotes.md`. Plano curto, sem código. Continua o plano `docs/analises/092-k174-plano.md` (pedido 092, E3.5), que vale como está para os resguardos de exatidão; aqui fica só o estado depois do PR 316 e os passos que faltam. Código lido na `develop` `d6b64938` (worktree `bl1-dim-sprint`); nada foi rodado.

**Conferência com as regras invioláveis: conforme.** Nenhum resultado muda (horas úteis, percentis, Monte Carlo e base mock iguais bit a bit); todo cálculo continua na biblioteca T2.5; sem mudança de critério, então sem registro T2.6. Afrouxa regra? Não: nenhum timeout, retry, texto de `docs/regras/` ou item de `tests/config.json` muda. Sem gatilho de segurança (não toca pessoa, banco, CI, Docker nem dependência): `gatilhos_seguranca: []`, "sem gatilho de segurança".

## Onde estamos

- **Lote 1 (opção A do plano 092) está na `develop`** (PR 316): `ehDiaUtil` consulta feriados como número de dia (`packages/metricas/src/core/calendario.ts:199-226`), `criarCalendario` copia o `Set` (`:65`), e `calendario-equivalencia.test.ts` guarda as cópias antigas de `ehDiaUtil`, `horasUteisEntre` e `somarHorasUteis` (`:23`, `:28`, `:46`) para comparar com `Object.is`.
- **Medido (pedido 092, Histórico 12:30, 12:43 e 13:00):** autor -34% no `carregarInsumos` a frio; QA -6% (1268 para 1189 ms, máquina com load 2,6) e geração do mock -24% (245 para 187 ms). O limiar de 30% do plano não foi reproduzido pelo QA. O estouro sob carga caiu de 4/6 para 2/6, sem sumir, e o caso que estoura é `tools/docs-contratos/src/insumos-removida.test.ts`.
- **Decisão do tech-lead no PR 316 (13:00):** o lote 2 (opção B) vem; o K-174 não fecha com o lote 1. Decisão técnica do Jarvis: medir o lote 2 com mediana de 10 processos novos, sem outros agentes rodando.

## O que falta, em ordem

**Passo 1. `insumos-removida` sem gerar a base (fora da biblioteca, custo quase zero).**
`carregarInsumos` (`tools/docs-contratos/src/insumos.ts:83-102`) gera a base mock e os três contextos (`:85-90`) **antes** de conferir, métrica a métrica, se o schema existe em `SCHEMAS_RESULTADO` (`:97-102`). O teste `insumos-removida.test.ts:13-17` só espera essa mensagem de erro, mas paga a geração inteira dentro do caso, que é o que estoura o prazo de 5 s sob carga. Mudança: conferir todos os `METRICA_IDS` contra `SCHEMAS_RESULTADO` logo depois de ler o OpenAPI (`:84`) e antes do `gerarBaseMock()`, com a mesma mensagem e a mesma ordem de `METRICA_IDS` (o primeiro id sem schema é o que aparece). Não mexe em `packages/metricas` nem em `packages/mock`; nenhum número muda.

**Passo 2. Lote 2 do plano 092 (opção B): `horasUteisEntre` sem andar os dias do meio.**
`calendario.ts:245-262` anda de `d0` a `d1`. Os dias das pontas seguem pelo laço atual; os dias estritamente entre eles somam `diasUteisEntre × msDoDiaCheio`, com a contagem em forma fechada (dias de semana menos feriados em dia de semana, busca binária num array ordenado derivado do mesmo `feriadosEmDia`). O caminho rápido só vale nas condições de exatidão do plano 092 ("B, quando o caminho rápido vale"): turnos com minutos inteiros em 0..1440, `inicio` e `fim` inteiros e sem `extras` em `feriadosEmDia` (`:195-196`); fora delas, o laço atual. `somarHorasUteis` não muda. O `gerarBaseMock` ganha sem mudar `packages/mock`: ele chama `horasUteisEntre` (`businessmap/gerador.ts:284,305,318`, `tambem.ts:284`, citados no plano 092).

**Passo 3 (opcional, só se o perfil depois do passo 2 ainda mostrar `diaDeIso`).** Opção C1 do plano 092: tirar `diaDeIso` de dentro dos `filter` em `o9`, `o15`, `o18` e `e2`. A C2 (cache em `diaDeIso`) continua não recomendada.

## Como provar

1. `calendario-equivalencia.test.ts`: o caso de `horasUteisEntre` (`:151`) ganha os sorteios que exercitam o caminho rápido e a volta ao laço (intervalos de meses, cruzando feriado, virada de ano, turno fora de 0..1440, instante fracionário, calendário com `extras`), comparando com `horasUteisEntreAntigo` por `Object.is`. Cobertura de 100% do `packages/metricas` mantida.
2. Base mock idêntica: `node e2e/scripts/hash-base-mock.mjs --salvar` antes e `--comparar` depois, rc=0 (o script ainda está nesta árvore; se a divisão de repositórios o levar ao front, roda de lá contra a versão publicada da biblioteca).
3. Resultados iguais: `tools/docs-contratos/src/insumos.test.ts` ("as páginas geradas... coincidem", "as fotografias coincidem"), `server/tests/metricas.paridade.test.ts` e o `pnpm run pronto` com rc=0.
4. Passo 1: `insumos-removida.test.ts` continua verde com a mesma mensagem; mutante (conferência de volta para depois do `gerarBaseMock`) não derruba o teste, mas aparece na medida do passo 1 abaixo.
   Anotado do review E2.277 (A5, recomendado, a decidir quando o passo 1 for escrito): mutante que não derruba o teste não prova a ordem da conferência; acrescentar um teste do ramo de falha que espia `gerarBaseMock` (`vi.mock` de `@metricas-dspd/mock`) e exige que ele não seja chamado quando falta schema.

## Critério de parada

- bloqueia: nenhum passo entra com qualquer número diferente nem sem ganho medido ("mudança sem efeito medido não entra", pedido 092, 09:22).
- igualdade · os itens 1 a 3 de "Como provar" com resultado idêntico · oráculo: `calendario-equivalencia.test.ts` verde, `hash-base-mock.mjs --comparar` rc=0, `insumos.test.ts` verde.
- ganho do passo 1 · o tempo do caso de `insumos-removida.test.ts` cai para menos de 10% do tempo atual · oráculo: `vitest run tools/docs-contratos/src/insumos-removida.test.ts` com a duração do caso, antes e depois, no parecer do QA.
- ganho do passo 2 · a mediana de 10 execuções a frio, cada uma em processo novo e com a máquina sem outros agentes, cai pelo menos 30% em `horasUteisEntre` sobre os intervalos das métricas de idade, ou o `geracaoMs` do `hash-base-mock.mjs` cai pelo menos 20% sobre a `develop` · oráculo: as medidas antes e depois no parecer do QA.
- gatilho · o estouro sob carga reproduzido antes (o 4/6 do pedido 092, mesmas N rodadas e mesma carga) chega a 0/N depois dos passos 1 e 2 · oráculo: a contagem antes e depois no parecer do QA. Se o estouro não for reproduzido antes, o K-174 fecha pelo ganho medido, com essa constatação escrita, e não como "estouro resolvido".

## Divisão de tarefas

- `node-backend`: passo 1 e passo 2 em branches separadas a partir da `develop` (o passo 1 é pequeno e pode ir primeiro); cada uma com as medidas antes e depois. O passo 2 muda a biblioteca publicada (ADR 0034, proposta): a versão nova sobe junto, sem mudar contrato.
- `qa-engineer`: em paralelo, os sorteios novos do teste de equivalência e a reprodução do estouro antes da mudança; no QA, os itens de "Como provar", o critério de parada e mutantes (tirar a condição de minutos inteiros do caminho rápido tem de derrubar a equivalência).
- `tech-lead`: review com atenção às condições do caminho rápido e à ordem da conferência no passo 1.
- Sem tarefa para `react-frontend` nem `security-engineer`. Sem pergunta ao dono: nenhuma regra de negócio muda nem fica em dúvida.
