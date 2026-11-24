---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-amostra-pequena-l2
commit: a01494f038559e038cba10102df9dec4727b9679
parecer: aprovado
revisor: tech-lead
data: 2026-11-23
---

# Review: K-592 L2, biblioteca calcula de 1 a 19 itens (E10.8)

- Branch `feature/113-amostra-pequena-l2`, base `develop` em `ce224f15` (merge-base igual a `origin/develop`), a partir do L1 `b6a0eeb2`. Commits do lote: `98b46c62` (`feat(metricas): estatistica de 1 a 19 itens com valor e aviso`) e `c5d0bc1a` (`test(contratos): rotulo do pct nao numerico sem String`).
- Código de produção (fora testes): +102 −55 em 7 arquivos, dentro do teto H1. Um comportamento: a biblioteca preenche `valor`/`pct` de `PISO_AMOSTRA` (1) a 19.
- Base: ADR 0039 §2, §3 e §6 (L2), decisões 4a e 11a do dono (pedido 113, 2026-11-23 14:36 e 16:53).

## Conferência

- **Biblioteca** (`packages/metricas/src/core/estatistica.ts:20,26-31,65-68,82-90`): `amostraPequena(n)` (`PISO_AMOSTRA <= n < 20`) entra antes do caminho antigo em `estatistica`, `taxa` e `pctDiasUteis`. `percentis` e `resumoComMedia` passam por `estatistica`, e o Monte Carlo (`montecarlo.ts:99,125`) e a espera (`espera.ts:46`) também, então não há cálculo fora da biblioteca (T2.5). Com n = 0 nada muda. De 20 em diante o ramo `ok` não foi tocado. Isso está provado pela propriedade nova (`regras.property.test.ts`, seed fixa, 200 casos: n < piso sem valor, piso a 19 com `valor` igual ao cálculo direto, n >= 20 igual a antes).
- **Contrato** (`comum.ts:427,477`, `tambem.ts:67`): o `refine` recusa `valor`/`pct` com n (ou `bloqueios`) abaixo do piso. A variante continua `z.object`, e o front fixado na versão anterior descarta o `pct`/`valor` do `insuficiente` sem recusar a resposta (ADR 0039 §2). Na API publicada nada aparece sem aviso.
- **O8** (`businessmap/o8.ts:55-68`): `valorDe` é o mesmo do ramo `ok`. Com `valor`, `es.length >= 1`, então `acimaP85AnteriorPct` não divide por zero.
- **Testes de métrica editados:** todas as trocas de `not.toHaveProperty('valor'|'pct')` para presença ficam em cenários de n entre 1 e 19 (r19, `pouco`, n = 2, 3, 4, 5). Nenhum teste com n >= 20 foi editado, como o oráculo do L2 pede. Item 11 do checklist: o alvo da ausência mudou de propósito (4a/11a), e os testes foram relidos e passaram a afirmar o valor, não apagados.
- **Monte Carlo com n pequeno:** `preverTermino` com vazão total 1 em 12 semanas custa por volta de `itens × 12` sorteios por simulação (10 000 simulações). Fica aceitável na granularidade semanal (E5 e T6), sem achado.

## Os dois pontos do autor

1. **Pesquisa (PV1), participação e contagem por opção com `pct` abaixo de 20.** Não identifica quem respondeu, e não é regra de negócio nova. O `pct` é `k / n × 100` de um `k` e um `n` que a resposta já publica ("k de n", `anonimato.ts:57,78`; `pv1.ts:139-143`), então não sai informação nova sobre ninguém. A proteção de anonimato é a supressão por grupo (`MINIMOS_PESQUISA` 5 e 3 e a A10, `anonimato.ts:63-113`), que roda antes e não mudou. A participação (`respondentes / convidados`) não expõe nenhuma resposta. Conclusão: sem pergunta ao dono. Fica um ajuste de texto (A6).
2. **Apontamento por pessoa com `pct` em n pequeno.** No L2, só o `completos` da qualidade por pessoa (`apontamento/qualidade.ts:24,40-43`) passa a ter `pct` de 1 a 19, e de novo é `k / n` de um "k de n" que já sai. O bloco por pessoa já existia com n >= 20 (pedido 059). Este lote não cria visão individual nem ranking (a ordem segue `ordenarNeutro`) e não dá informação nova. Por isso não fere a regra inviolável e não bloqueia o L2. O ponto sensível está no **L4**: `pctComPiso` (`apontamento/comum.ts:43`) leva participação, **utilização da capacidade por pessoa** e flags por pessoa. Utilização por pessoa com 1 a 19 apontamentos é o que mais se aproxima de "produtividade individual" (briefing 7.1), e a 11a ("todas as métricas") não diz se vale para blocos por pessoa. Isso é regra de negócio e vira pergunta ao dono antes do L4 (A7), com recomendação.

## Verificações

- Carga conferida antes de cada rodada (1 min: 3,90; 4,20; 4,41; 3,98; 3,99; 3,79). Duas rodadas saíram um pouco acima de 4 porque a carga variou entre a leitura e o início do teste.
- `vitest run --maxWorkers=2 src/core src/regras.property.test.ts src/regras.test.ts` (em `packages/metricas`): 12 arquivos, 670 testes, todos passaram.
- `vitest run --maxWorkers=2 src/contratos.test.ts` (em `packages/contratos`): 25 passaram.
- `vitest run --maxWorkers=2` nos 13 testes do `web/` que leem o núcleo mock: 498 passaram.
- `vitest run --maxWorkers=2` nos testes não-banco do `server/` que tratam `insuficiente` (10 arquivos): **3 falharam** (A1 a A3).
- Mutantes numa cópia por `git archive c5d0bc1a` em `mktemp -d` (`/tmp/claude-1000/tmp.qXUwzBVUaM`), nunca na worktree:
  - M1 `amostraPequena` com `n > PISO_AMOSTRA`: morto (`core.test.ts` "n=1 ... carrega o valor", taxa, pctDiasUteis e a varredura por métrica O21, O24, O26, S4, S10).
  - M2 `refine` de `estatisticaSchema` trocado por `true`: morto (`contratos.test.ts` "valor e pct com n = 0 são recusados").
- Suíte inteira, `pronto` e testes de banco não foram rodados (o brief proíbe, e há a regra da prova de banco). A branch não foi enviada, então não há CI a citar.

## Achados

- A1 (bloqueante) server/tests/painel-real-f6.test.ts:252 · resolvido em `0c68fcfd`: o caso de 19 sprints afirma `status: 'insuficiente'` e `valor` `{p50: 6, p85: 6, p95: 6, media: 6}`.
- A2 (bloqueante) server/tests/api.sistemico-intensivo.test.ts:148 · resolvido em `0c68fcfd`: o SIS-INV aceita número só em `insuficiente` com n (ou `bloqueios`) de 1 a 19; n 0 ou sem n segue proibido; `ok` com n < 20 segue achado.
- A3 (bloqueante) server/tests/qa-f6-painel.test.ts:123 · resolvido em `0c68fcfd`: número com n < 20 só vale sob `status: 'insuficiente'` com n >= 1; `minimo` 20 e n < 20 seguem afirmados.
- A4 (bloqueante) server/tests/o25-real-a3.pg.test.ts:84 · resolvido em `0c68fcfd` e `041eb3e5`: O25 afirma `pct` de 1 a 19; o O21 (`o21-real-a1.pg.test.ts:72`) afirma n 0 sem `pct` e procura uma janela com 1 a 19 entregas e afirma o `pct`.
- A5 (recomendado) packages/metricas/src/core/espera.ts:62 · `pontoEsperaAmostraPequena` sem chamador de produção; mover para o L3 ou registrar no PR.
- A6 (recomendado) packages/contratos/src/tambem.ts:7 · docblock vencido ("abaixo de 20 só k de n"); idem `anonimato.ts:11,63`. O `qualidade.ts:12` foi corrigido em `a01494f0`.
- A7 (recomendado) packages/metricas/src/businessmap/apontamento/comum.ts:43 · a pergunta virou a decisão 18b (2026-11-23 21:10): no L4, `pctComPiso` (utilização, participação e `porFlag`, por pessoa e geral) passa à amostra pequena, como o `completos`.
- A8 (recomendado) packages/metricas/src/core/histograma.ts:101 · ADR 0039 §6 põe o histograma no L2 e ele segue `null`; registrar no PR o lote dele.

## Detalhe dos achados

- **A2 e A3:** de `PISO_AMOSTRA` a 19 o `insuficiente` carrega número; com n < piso, nunca; `ok` só com n >= 20 (a mesma regra do `regras.property.test.ts`). Em `api.sistemico-intensivo.test.ts:154-167`, o ramo que proíbe `valor`/`pct` no `insuficiente` e o `guardado` precisam aceitar o número dentro de um `insuficiente` com n >= piso. Em `qa-f6-painel.test.ts:119-122`, número com n < 20 só vale dentro de `status: 'insuficiente'`.
- **A4:** a falha é determinística no job de banco (o teste de banco não roda localmente, pela regra da prova de banco). O O21 (`entregas`, recorte de 1 dia) falha sempre que o dia tiver ao menos 1 entrega.
- **A6:** atualizar só os comentários do que o L2 muda (taxa, estatística). Os de corte próprio ficam para o L3/L4, e os textos de regra para o L8.
- **A7, pergunta:** "Os blocos por pessoa do Apontamento (utilização da capacidade, participação e flags por pessoa) também passam a mostrar o percentual de 1 a 19 apontamentos, com o aviso de amostra pequena? (a) não: por pessoa, abaixo de 20, só 'k de n', como hoje (exceção à 11a, como o anonimato da pesquisa); (b) sim, como em todas as métricas." Recomendação: (a). Por pessoa, um percentual de 1 a 5 apontamentos (0% ou 100%) convida a julgar a pessoa, e a regra inviolável de nenhuma avaliação individual pesa mais. O `completos` por pessoa que o L2 já emite (`qualidade.ts:24`) segue a resposta.
- **A8:** é campo de corte próprio sem variante. Deve entrar como irmão `AmostraPequena` no L3, para não ficar fora do inventário (risco r1 do ADR).

## Revalidação (head `a01494f0`)

- Delta lido: `forge-check parecer delta docs/reviews/113-k592-l2-biblioteca.md`, intervalo `c5d0bc1a..a01494f0`, `revalida: sim`. No domínio: `apontamento.test.ts`, `qualidade.ts`, `api.sistemico-intensivo.test.ts`, `apontamento-rota.test.ts`, `o21-real-a1.pg.test.ts`, `o25-real-a3.pg.test.ts`, `painel-real-f6.test.ts`, `qa-f6-painel.test.ts`. Só reconferi isso.
- **Decisão 18b:** o `0c68fcfd` tinha criado `taxaComPiso` (por pessoa, só k de n abaixo de 20, como a recomendação 18a). O dono decidiu 18b, e o `a01494f0` removeu a função. Com isso `completos` volta a `taxa` da biblioteca (`qualidade.ts:24`). No intervalo, a produção líquida é só o comentário (`qualidade.ts:12-13`) e a ordem dos imports (`ordenar` antes de `estatistica`, sem efeito; o eslint do arquivo passa). Nenhum `taxaComPiso` sobra no repositório.
- **Só o apontamento muda de comportamento:** frente ao parecer anterior, nenhum arquivo de produção fora do `qualidade.ts`. Frente a antes do L2, o que muda é o `completos` por pessoa (e o geral) de 1 a 19 com `pct` e `status: 'insuficiente'`, pela `taxa` (T2.5, sem cálculo próprio). O teste novo (`apontamento.test.ts:468`) cobre os casos de 1 e de 19 apontamentos e o de 20 (`ok`).
- **n 0 segue sem pct:** `taxa(0, 0)` dá `insuficiente` sem `pct` (`core.test.ts:157`). Por pessoa, n 0 não existe: `agrupar` só cria grupo com 1 linha ou mais. No O21, o dia sem entregas afirma sem `pct`.
- **`porFlag.pct` segue em `pctComPiso`** (`qualidade.ts:27`): abaixo de 20, só a contagem. Ele precisa seguir a 18b, por pessoa (pela 18b) e no geral (pela 11a), mas é campo de corte próprio do L4, com a utilização e a participação (A7). Até o L4, o mesmo bloco por pessoa tem o `completos` com `pct` e as flags sem ele. A resposta é válida pelo contrato e não bloqueia o L2. Registrar no PR.
- **Testes do server:** a regra dos dois invariantes é a mesma da propriedade `regras.property.test.ts`: número de 1 a 19 só em `insuficiente`, `ok` só com n >= 20, nada com n 0. O ramo de falha continua vivo (`insuficiente com n>=20`, `ok com n<20`, n 0 com número). No O21, a busca por janela tem um `toBeDefined` explícito, então a ausência de dado na semente falha em vez de passar em silêncio.
- **Verificações** (carga de 1 min abaixo de 4 antes das rodadas da worktree, 3,79; o mutante rodou com a carga em 7,06, 1 worker):
  - `vitest run --maxWorkers=2 src/businessmap/apontamento/apontamento.test.ts` (metricas): 76 passaram.
  - `vitest run --maxWorkers=2` em `painel-real-f6`, `api.sistemico-intensivo`, `qa-f6-painel` e `apontamento-rota` (server): 4 arquivos, 343 testes, todos passaram.
  - Os dois `.pg` (`o25-real-a3`, `o21-real-a1`) não rodam no sandbox (regra da prova de banco). Vale o relato do assistente: rodados fora do sandbox, 6 verdes. O CI do PR confirma.
  - Mutante M3, numa cópia por `git archive a01494f0` em `mktemp -d` (`/tmp/claude-1000/tmp.bFjQIi91Za`): `completos` volta a só k de n abaixo de 20 (a 18a). Morto por 2 testes do `apontamento.test.ts` (o de "por pessoa" e o de 1 e 19). O `apontamento-rota` da cópia não serve de prova, porque o server resolve `@metricas-dspd/metricas` pela worktree via link.
- Resultado: A1 a A4 resolvidos, sem achado bloqueante novo. A5, A6, A7 e A8 seguem recomendados e viram cartão depois do merge. A7 agora traz a direção da 18b para o L4.
