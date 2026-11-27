---
tipo: review
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-b1a-meses-parciais
commit: 7aa32c84b4575b7bfab8727f967196ff51439bfc
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-27
---
# Review: 115-bateria-de-testes-paineis, E2.24 (lote B1a, meses parciais, K-656)

Objeto: commit `37424bb6` do back (worktree `/home/rodrigoisensee/MetricasDSPD-wt/b1a-115`, base develop `ec5090c5`), 31 arquivos, +674/-217. Lido contra a seção 1 de `docs/architecture/115-consertos-calculo.md` (repositório do projeto) e a decisão do dono P-115-6 = 2a.

## Achados
- A1 (recomendado) packages/metricas/src/businessmap/o18.ts:56 · `emApuracaoAte` usa `ultimoDiaDoMes(b.chave)` e não `b.fimDia`. Quando o último balde é parcial, a data "em apuração até" passa do necessário (o último card entregue é de `fimDia`). Não muda número e já era assim antes. Trocar por `b.fimDia` vira cartão.
- A2 (recomendado) packages/metricas/src/complementares.test.ts:278 · O teste legado do O11 compara `base.n` com a mesma soma que o código faz, então quase não prova nada. Não verifica que o retrato sai em 05/10 (fim do período) e não em 09/10 (hoje), nem o novo `semanasDeBacklogPronto`. Ancorar `definicao` e `prontos` numa recontagem em 05/10.
- A3 (recomendado) changelog.d/fix-115-meses-parciais.md:3 · O fragmento não diz que o item leva contratos, metricas e mock a 0.8.0 (o do T12 diz a 0.7.0). O front (F0b do K-658) depende disso para saber em que versão lê os meses parciais. Uma frase no fragmento resolve.

## Parecer
**Aprovado.** O conserto está na biblioteca (T2.5), como o desenho manda. Tem uma versão de critério só (T2.6) com a lista fechada de 21 ids. Os testes novos matam todos os mutantes das guardas mudadas.

O que confere:
- **Corretude de `mesesEntre`** (series.ts:63-80): o laço começa no mês de `inicioDia` e corta cada balde em `max(dia 1, início)` e `min(último dia, fim)`. `parcial` cobre as duas pontas. `emAndamento` olha o mês inteiro, como diz o desenho (§1, Risco). `semanasEntre`, `trimestresEntre` e `mesesFechados` só ganham `parcial: false`, sem outra mudança. Pela propriedade (300 casos, semente fixa), os baldes cobrem o período sem buraco nem sobreposição, e só as pontas podem ser parciais.
- **As 20 chamadas** (grep de `mesesEntre(` fora de testes): S3, S5, S6, S7, S8, S12, O7, O12, O13, O15, O18, O24 e O25 filtram por `b.inicioDia`/`b.fimDia` e passam a somar o período. EI_SUST, EI_FL1-3 e O9 usam `janelaMovelDia(min(b.fimDia, hoje))`: o primeiro mês entra e, em período personalizado, a janela termina no fim do período. O10 (`min(b.fimDia, ref)`), O11 e O16 são fotos em `fimDia`. T11 não muda: o início é o dia 1 e a guarda `b.fimDia < inicioHistorico` (t11.ts:71) não muda de valor, porque as entradas vão só até hoje. A única leitura fora do balde é o A1.
- **O12 com descartado:** o teste com prazo em 20/10, período até 09/10 e hoje em dezembro tira o acordo do mês (1/1, não 2/2). Isso está na descrição da versão.
- **Recontagem própria** (teste descartável numa cópia, campos crus de `gerarBaseMock`, sem as funções da métrica):
  - O7 12s, janela 10/04 a 09/10: 1.632 stories sem subtarefa criadas na janela, das quais 15 têm `excluido_em`, o que dá **1.617** (o O7 tira os excluídos em o7.ts:23). Confere com o autor. O 1.632 do oráculo do QA conta os excluídos.
  - O12 12s, prazo de 18/07 a 09/10: 210 acordos e 44 vencidos antes da regra "descartado antes do prazo sai", com 8 descartados. Os 8 saem, todos vencidos, e sobram 202 acordos e **36** vencidos. Confere com o autor. Antes, entravam 36 prazos de 10/10 a 31/10 (1 vencido) e saía o pedaço de 18 a 31/07.
  - O11 em período personalizado no meio do mês: agora devolve um balde parcial com o retrato em `fimDia`, coerente com "fotos em `fimDia`" do desenho.
- **T2.6:** `VERSAO_CRITERIO_MESES_PARCIAIS` (criterios.ts:582) tem id e data de 2026-11-26 e 21 ids (7 do Acelerato, 14 do BusinessMap, sem T11) e está em `VERSOES_DA_BIBLIOTECA`. Os testes provam três coisas: a marca aparece em série e janela depois da data, some em período anterior, e a calibração fica separada por fonte (14 e 7, 60 dias). A data é posterior ao marco zero.
- **Testes legados sem afrouxar:**
  - core.cobertura.test.ts:179 passa a exigir janeiro parcial, que é o defeito que o A8 do desenho apontava.
  - o24.test.ts ganha a linha de julho, mês inicial antes omitido.
  - criterios.marco-zero.test.ts troca O13 por O20 porque O13 passou a receber a versão real de 26/11 dentro do período do teste. O20 só tem versões de biblioteca anteriores ao marco (criterios.ts:103, 10-16; lista do descarte nativo, 10-15), então os casos seguem provando a regra do marco com a mesma força.
  - O teste do O11 muda o comportamento esperado, que é o que o conserto pede, mas a asserção nova é fraca (A2).
- **Mutantes** (cópia por `git archive` em `/tmp/claude-1000/tmp.e17ljYROvW`, nunca na worktree; vitest dos 3 testes de série e métricas, `--maxWorkers=1`): 8 de 8 mortos. São eles: volta do pulo do mês inicial, sem `Math.max` no início, sem `Math.min` no fim, `parcial` só pelo início, `parcial` só pelo fim, `emAndamento` pelo balde, versão fora de `VERSOES_DA_BIBLIOTECA` e `afeta` sem O10.
- **Testes afetados:** vitest `--maxWorkers=1` em series.meses-parciais, meses-parciais.metricas, core.cobertura, criterios.marco-zero, complementares e o24: 6 arquivos, 205 testes verdes.
- **Teto (H1 e P-115-6 = 2a):** os arquivos à mão são series.ts (+25/-5), criterios.ts (+36) e biblioteca-de-calculo.md (+1). O changelog e os testes ficam fora da conta. São 66 linhas de produção e um comportamento só, dentro das 150. Nas 21 páginas de `docs/contratos/metricas/`, toda mudança está entre `gerado:inicio` e `gerado:fim`, salvo a linha `Revisão:` do cabeçalho, que o próprio `docs:gerar` grava (16 páginas). Dentro da exceção do dono.
- **Regras invioláveis:** BusinessMap e Acelerato não se misturam (a calibração por fonte foi testada). Nenhum cálculo novo fora da biblioteca. Histórico intacto (só leitura).
- **Documentação:** `docs/tecnica/biblioteca-de-calculo.md` §3.8 e o fragmento em `changelog.d/` foram atualizados.
- ci: não há. O commit está só na worktree, sem push, por ordem do brief. O CI do PR fica pendente para o merge.
- Commit: um só, coerente. A mensagem está sem acento ("mes parcial", "series", "versao"); ajustar no squash.

## Revalidação (E2.47, head f8dca778b)
Delta lido (`forge-check parecer delta`, base do parecer 37424bb): 5 arquivos, `packages/{contratos,metricas,mock}/package.json`, `packages/metricas/src/core/criterios.ts` (só o lado da develop) e `packages/metricas/src/businessmap/l3a.n0.qa.test.ts`. Sem nova varredura.
- **Junção feeebb5e8** (develop 5a8ff6b2f, base comum ec5090c5): `git show --remerge-diff` vazio, então nenhum conflito foi resolvido à mão. O único arquivo tocado pelos dois lados é `criterios.ts`. No head estão as duas pontas: `VERSAO_CRITERIO_T12_DADO_REAL` (criterios.ts:509, listada em :663) e `VERSAO_CRITERIO_MESES_PARCIAIS` (:594, listada em :670). `git diff 5a8ff6b2f feeebb5e8 -- criterios.ts` não tem nenhuma linha removida.
- **Versões (4b9ddacfd):** os três pacotes passam de 0.7.0 a 0.8.0 juntos, como a ADR 0034 item 4 manda (versão única; mudança só de `metricas` sobe os três). A 0.7.0 já foi publicada (pedido, E2.29: "pacotes 0.7.0 publicados"). Por isso a seguinte é 0.8.0 e não reaproveita a 0.7.0. É a F0b prevista no plano do K-658. A trava de versão (`versao-unica.test.ts`) passa.
- **Teste novo (f8dca778b):** mira o ramo `ultimo` indefinido de o11.ts:69, 72 e 73. Esse ramo só existe porque `mesesEntre` pode devolver lista vazia (período invertido). O teste exige `meses = []`, então chega mesmo ao ramo. O mutante `: 0` → `: 1` em o11.ts:69, numa cópia por `git archive`, morre (1 falha em 8). No servidor, o período invertido é recusado antes (servico.ts:318). O ramo é defensivo e o teste chama a função direto. A cobertura do autor (`packages/metricas/coverage/coverage-summary.json`, 21:22, depois do commit) dá 2475/2475 ramos, com o11.ts em 27/27.
- **Testes afetados** (cópia, `--maxWorkers=1`, load1 abaixo de 9): l3a.n0.qa, versao-unica, criterios.te-lotes, qa.t12.criterio, meses-parciais.metricas e criterios.marco-zero. São 6 arquivos e 153 testes verdes.
- ci: não há. Os commits estão só na worktree, sem push. O CI do PR fica pendente para o merge.
- Mensagens dos 3 commits sem acento ("periodo", "mes"); ajustar no squash.

## Revalidação (pedido 118, E6.527, head 7aa32c84b)
Delta lido (`forge-check parecer delta`): a junção da develop `3edf930f6` no merge `7aa32c84b` (pais `acaa8dd1c`, B1a, e `3edf930f6`, develop). O delta aponta `docs/contratos/metricas/EI_SUST.md`. Sem nova varredura.
- **`git diff-tree --cc 7aa32c84b`:** só 3 arquivos têm trecho combinado. Nenhum deles traz nada além de juntar os dois lados.
  - `criterios.ts`: as versões da develop (E7, apontamento, S11, S12, E6 x2, O4, sistema inativo, projeto do quadro do Gerente) e `VERSAO_CRITERIO_MESES_PARCIAIS` (criterios.ts:807, listada em :894). Cada uma aparece uma vez: nenhum `id:` nem constante repetida em `VERSOES_DA_BIBLIOTECA`. `git diff 3edf930f6 7aa32c84b -- criterios.ts` dá +36/-0, o mesmo bloco aprovado.
  - `EI_SUST.md`: página gerada. O exemplo mostra só os 2 primeiros meses. Com a B1a, julho (parcial, a janela começa em 18/07) volta a ser o primeiro mês, com os números do lado da B1a e os campos novos da develop (`filaInicial`, `espera`). `docs:check` confirma que a página bate com o gerador.
  - `criterios.marco-zero.test.ts`: o fixture passa de O13 (develop) ou O20 (B1a) a S4. Na develop, O13 já não serve porque recebe a versão de meses parciais dentro do período do teste. O20 também não serve, porque recebe `criterio-2026-11-24-tipos-nome-real`, que veio da develop. Uma sonda descartável chamou `marcacoesNoPeriodo(m, 01/10 a 31/12, [])` com o módulo real e devolveu O20 com tipos-nome-real, O13 com meses-parciais e S4 sem nenhuma versão. Assim, só a versão do próprio teste pode marcar, e os casos isolam a regra do marco com a mesma força. As asserções não mudam.
- **Patch contra a develop:** os mesmos arquivos do patch aprovado (base `5a8ff6b2f` a `acaa8dd1c`), menos os 3 `package.json`. Os 8 arquivos de código e teste fora de `criterios.ts`, do marco zero e de `docs/` têm as linhas +/- idênticas às do patch aprovado. Os 3 `package.json` ficam em 0.11.0, a versão da develop, sem subir (a versão sai no grupo de versão).
- **Provas, rodadas em 27/11 com load1 perto de 7:**
  - `tsc --noEmit` de contratos e metricas: ok.
  - vitest de series.meses-parciais, criterios.te-lotes e criterios.marco-zero: 3 arquivos e 32 testes verdes.
  - `openapi:verificar`: "openapi.json em dia".
  - `docs:check`: "ok (2368 páginas Markdown, 71 métricas, 2 eventos)".
- ci: não há pipeline do head no remoto lido. O CI do MR fica pendente para o merge.
- O A3 da 1.ª rodada perde o objeto: a B1a já não sobe versão, e o fragmento cita só a versão de critério.
