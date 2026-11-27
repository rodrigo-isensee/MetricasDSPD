# Pacotes da noite (E6.75, pedido 118): meta do dono, metade do backlog na homolog até 08:00

Autor: agile-coach. Gerado em 2026-11-26 (noite) do `docs/agile/plano-backlog-total.md`, do `KANBAN.md` do working tree e dos lotes em `~/pedidos-assistente/*-ASSISTENTE-23*.txt`. Só leitura: nenhum cartão movido, nada commitado. Marca (R-DECISAO): tamanhos e horas são `estimado` (base: coluna "Previsão" do plano, 1 dia do plano ≈ 1 a 1,5 h de agente para teste e texto de um arquivo; sem amostra de 20 por tamanho, então `não medido` por tamanho); o resto veio do texto dos cartões.

Acordo da noite: antes de teste pesado (vitest, pronto, test-pg, playwright, tsc do projeto) rode `test -f /tmp/lote-integrado-rodando`; se existir, escreva código e espere sumir.

Regras do pacote: uma branch, um autor, um commit por cartão, cartões em arquivos distintos ou no mesmo arquivo em sequência; base = `develop` do repositório indicado (back = este repositório; front = repositório do front, não está nesta máquina: os caminhos abaixo vêm do texto dos cartões e o autor confere com `grep` antes de editar). Lotes em curso nos dois repositórios (conflito se o mesmo arquivo): back = K-621/K-670/K-737 (o1.ts), K-679, K-728 (séries, O4), K-738, K-695 (t7/t9/ei_fl2), K-656, K-657 (t4.ts), K-668 B1/B2, K-663, BA/K-706/K-712 (s4, s12, o17), K-711 (s12); front = FA, FB, FD, FE, FF, K-680, K-684, K-662, TEXTOS-TAT, K-659 (fila do ciclo do front).

## Ordem de disparo (rendimento = cartões por risco de conflito)
| # | Pacote | Autor | Repo base | Cartões | Conflito | Estimativa |
|---|---|---|---|---|---|---|
| 1 | PN-1 testes-do-server | node-backend | develop do back | 5 | baixo | 2,5 a 3 h |
| 2 | PN-2 metricas-testes-e-contratos | node-backend | develop do back | 5 | baixo a médio | 4 a 5 h |
| 3 | PF-1 testes-e-css-isolados | react-frontend | develop do front | 4 | baixo | 2,5 a 3 h |
| 4 | PN-3 coleta-e-toque | node-backend | develop do back | 5 | baixo | 3 a 4 h |

(PF-2 a PN-5 abaixo, depois destes quatro.)

---

## 1. PN-1 testes-do-server (node-backend, base develop do back)
Branch sugerida: `test/118-pn1-testes-do-server`. Todos são teste de um arquivo cada; nenhum depende de cartão fora da develop (K-517, K-544, K-530, K-563 estão fechados ou em Pronto, pelo plano).
| Cartão | Fazer | Arquivo |
|---|---|---|
| K-555 | Em `hashesFixados.test.ts` cobrir a guarda "linha que já traz hash fica como está" (:89 e :92): adicionar o caso `toBe('aaaaaaaa') // H` na mesma linha (hoje daria 2 hashes), para matar o mutante que troca a guarda por `true` | `hashesFixados.test.ts` (achar com `git ls-files | grep hashesFixados`) |
| K-556 | Guarda da lista de testes de processo filho (K-544): tornar a detecção robusta (seguir o helper, ex. `tests/fixtures/job-sinal.ts`) ou declarar o limite no comentário do teste | teste da lista FILHO (`git grep -l "FILHO" server/tests`) |
| K-559 | Cobrir no pg o filtro SQL `status = 'em_andamento'` da varredura (mutante B1 sobrevive no banco simulado) | `varredura-businessmap.pg.test.ts` (roda um arquivo só; pesado, ver acordo) |
| K-702 | CT-5 instável: `vigente_de` esperado 2025-11-02 e recebido 2026-11-02 (tipo 9103); trocar a data relativa por data fixa ou relativa ao relógio do teste | `referencia-businessmap.pg` CT-5 (pesado) |
| K-580 | Teste de rota do O17 (`server/tests/metricas.test.ts:281`): afirmar `semSistema` maior que 0 e `porSistema` + `semSistema` = `base.n` sobre o JSON bruto | `server/tests/metricas.test.ts` |
Risco de conflito: baixo. Só K-580 toca teste do O17, que o BA (K-712) também mexe na rota: se o BA mexer em `metricas.test.ts`, conflito de linha pequeno. Os dois `.pg` são pesados: rodar um arquivo por vez.
Estimativa: 5 cartões, 2,5 a 3 h (`estimado`).

## 2. PN-2 metricas-testes-e-contratos (node-backend, base develop do back)
Branch: `fix/118-pn2-metricas-testes`. Biblioteca de cálculo (T2.5): nenhuma métrica com cálculo próprio.
| Cartão | Fazer | Arquivo |
|---|---|---|
| K-633 | O27: `pct` pela taxa da biblioteca e guarda por `publicavel` (`o27.ts:36-39`); teste unitário do esquema do irmão `causasAmostraPequena` (hoje só o openapi guarda) | `o27.ts` e teste |
| K-635 | Testes de relógios: card sem compromisso, compromisso depois de uma entrega, reaberto várias vezes (mata D6), entregue e reaberto antes do compromisso (mata D8), caso S2 e `if (!def) continue` | testes de relógios |
| K-667 | Teste do §5 do contrato dos tipos contra o pacote 0.6.0 publicado: com `BM_TIPOS_NOME_REAL` desligada as respostas passam no schema 0.6.0 (o pacote está no store local do pnpm; trava a release à main dos tipos) | teste de contratos (novo) |
| K-609 | Só a parte do back: teste SIS-INV da regra dos 20 sem mínimo de respostas (linha 148); guarda inalcançável em `o3.ts:140` com teste ligando cada linha ao percentil; comentário do `as FaixaDias` (`histograma.ts:176`); `z.object` estrito nos campos novos do O3. A parte do Barras (front) fica fora | `o3.ts`, `histograma.ts`, testes SIS-INV |
| K-618 | Conferir a data real das duas marcas do pedido 098 (`vocabulario-times-novos`, `vocabulario-etapas-times-novos`, gravadas com 24/11); se igual, anotar no cartão e fechar; se diferente, NÃO gravar: virar proposta de marca de correção ao dono (histórico não se sobrescreve) | consulta; sem código |
Risco de conflito: baixo a médio. K-609 toca `o3.ts` e `histograma.ts`, que o K-684 (front, histograma) não edita, mas o K-679/K-728 (séries, O4) podem tocar a biblioteca de histograma: conferir `git diff develop..fix/118-k679-data-entrega -- packages/metricas/src` antes. K-667 é contrato publicado: não republicar pacote.
Estimativa: 5 cartões, 4 a 5 h (`estimado`; K-609 é o maior).

## 3. PF-1 testes-e-css-isolados (react-frontend, base develop do front)
Branch: `test/118-pf1-testes-front`. Só teste e um arquivo de estilo; nenhuma tela nova.
| Cartão | Fazer | Arquivo |
|---|---|---|
| K-673 | Teste do texto acessível do KPI de possível erro com n = 1 no Apontamento | `CartaoKpis.tsx:53` (teste ao lado) |
| K-676 | Testes do texto do T5 e do chip de meta do T7 (resto do A4 do review E2.35); só teste, sem tocar `CartaoT7.tsx` | testes do Tático |
| K-575 | e2e: EST-02 (`b12-fluxo.spec.ts:451`) fixar 3 de 20 com comentário da Q-5 em vez de qualquer número; SIS-ROB-03 (`intensivo-sistemico.spec.ts:662`) aceitar exatamente 5 destinos | os dois `.spec.ts` (playwright, pesado) |
| K-690 | Aviso de calibração quebra em 375 px (746 px de largura): corrigir o CSS (quebra de linha, `min-width: 0`, `overflow-wrap`), conferir em 375 px | um arquivo de estilo (`git grep -l "calibra" web/src`) |
Risco de conflito: baixo (arquivos de teste novos ou de e2e). K-676 e K-673 não colidem com FF (Apontamento) se só adicionarem teste, mas o FF edita `CartaoKpis.tsx`? Se o teste de K-673 depender de texto que o FF muda, esperar o FF. K-575 e K-690: e2e é pesado, rodar só os dois arquivos.
Estimativa: 4 cartões, 2,5 a 3 h (`estimado`).

## 4. PN-3 coleta-e-toque (node-backend, base develop do back)
Branch: `fix/118-pn3-coleta`. Cartões no mesmo trecho de coleta, em sequência, um commit por cartão. Depende de K-274 B2 e K-593 L1 estarem na develop (plano: sim); confirmar com `git log develop --oneline | grep -E "K-274|K-593"`.
| Cartão | Fazer | Arquivo |
|---|---|---|
| K-607 | Teste que prove o repasse de `criteriosDoCodigo` da entrada da coleta ao coletor (`coleta.ts:33`, mutante M5); e `carregarAmbienteColeta` devolver `AmbienteColeta` ou `undefined`, sem try/catch nem cast (`config.ts:134`), sem trocar a mensagem de erro | `coleta.ts`, `config.ts` e testes |
| K-650 | `coleta-comando.ts:48`: `--motivo-chave` aceita chave sem mudança pendente e termina rc=0 sem aviso; avisar ou recusar quando sobra chave sem pendência (`referencia.ts:256`); aperta a regra: marca T2.6 não, pois é só validação de comando; teste do caso da coleta 62 | `coleta-comando.ts`, `referencia.ts` |
| K-570 | Um só tipo para as entradas de critério do código, hoje repetido à mão entre `criterios-acelerato.ts` e `acelerato/controle.ts`; exportar pelo index do acelerato | os dois arquivos |
| K-553 | Fixar o `WHERE coleta_id` do UPDATE do marcador pendentes (`toque-coleta.test.ts:120`, mutante M9) ou cobrir no pg; exemplos do O22 sem `foraDoCalculo` e com campo incompleto em `tambem2.test.ts:52`; pôr a nota do cache do contexto BM (`operacao/repositorio.ts:73`) no roteiro do B7c | testes + doc do roteiro |
| K-554 | Runbook da coleta diária: só documento | `runbook-coleta-diaria.md` |
Risco de conflito: baixo a médio. K-615 e K-573 (mesmos arquivos de coleta) esperam o K-234 L4 e ficam de fora. `coleta.ts` pode ter lote do K-234 L3 na fila do back: conferir antes.
Estimativa: 5 cartões, 3 a 4 h (`estimado`).

---

Lote integrado do back agora (`ciclo-back-ASSISTENTE-231448.txt`): K-695, K-738, 117-B1, 117-B2, K600-L4a, K600-L4b, L10, 116-B1. Fila do ciclo do front: K-684 e FA (em curso), depois K662, TEXTOS-TAT, K659, FB; FD espera; heads novos de K-680, FE e FF pendentes (`assistente-ASSISTENTE-231808.txt`, `-232450.txt`). Sinal de carga: `/tmp/lote-integrado-rodando` existe agora (22:56).

## 5. PF-2 frase-do-motivo (react-frontend, base develop do front)
Branch: `fix/118-pf2-frase-do-motivo`. Mesmo arquivo, em sequência.
| Cartão | Fazer | Arquivo |
|---|---|---|
| K-649 | `dataEmDiaMesAno` (`fraseDoMotivo.ts:22`): validar faixa de dia e mês (2026-13-45 hoje vira 45/13/2026) ou devolver como veio; teste da âncora da regex | `fraseDoMotivo.ts` |
| K-632 | `fraseDoMotivo.ts:42`: usar a constante `O12_INICIO_RESPONSABILIDADE` do contrato em vez da data escrita (conferir que a versão do pacote de contratos no front já exporta a constante; se não, deixar a data e anotar); teste commitado do S10 com todas as prioridades vazias e troca por teclado | `fraseDoMotivo.ts` e teste |
| K-685 | Regra de sem dado real inconsistente entre cartões (N7): alinhar ao `FRASE_SEM_DADO_GENERICA`; conferir o diagnóstico do QA exploratório S1 antes; se exigir escolha de regra de negócio, parar e perguntar | `fraseDoMotivo.ts` e cartões |
Risco de conflito: médio. FE (sustentação front) e K-584 usam `fraseDoMotivo`; K-628 (na develop do front, pela Obs) é pré-requisito do K-649. Pacote de 3, 3 a 4 h (`estimado`).

## 6. PN-4 sustentação-s6-s7 (node-backend, base develop do back)
Branch: `fix/118-pn4-sust-bases`. Diagnóstico BD (E6.35) pronto; mesmo agente.
| Cartão | Fazer | Arquivo |
|---|---|---|
| K-601 | Recomendados do K-597: filtro de natureza de S5, S9 e S10 com prova; fronteira de 19 incidentes com requisições somando 20 ou mais; título do teste de `criterios-acelerato` com a marca 113; teste do `foraDoFluxo` do S7 com requisição fora do fluxo; tipo `ChamadoCalc[]` em `s7.ts` | `packages/metricas/src/acelerato/s7.ts` e testes |
| K-707 | S7: 864 ficaram fora num recorte de 426, ajustes diferentes do S3 (N23): alinhar ao diagnóstico BD | `s7.ts` |
| K-733 | S6: grupo PROC a conferir (decisão do time SU5, `docs/agile/118-simulacao-avaliacao.md`) | S6 |
| K-708 | Bases de S2 e S4 não fecham em 12 meses (N24); só o back, o front vai em cartão separado | S2 e S4 (BA/K-706 mexe em s4) |
Risco: médio. K-708 colide com `fix/118-ba-sustentacao` em `s4`; deixar por último e só depois do BA mesclado. Marca T2.6 se mudar critério de cálculo (data e marca nos gráficos). Pacote de 4, 6 a 8 h (`estimado`): cartões de média, maiores que pequenos.

## 7. PF-3 textos-notas (react-frontend, base develop do front), só depois de FA e FD mesclados
Branch: `fix/118-pf3-textos-notas`.
| Cartão | Fazer | Arquivo |
|---|---|---|
| K-638 | Teste do seletor de histograma e da descrição nova; confirmar com a UX o selo "Tempo típico (P50)" | testes e `notas.ts` |
| K-640 | Teste de uma só medida no gráfico do O5; `notas.ts:71` com faixas PP a XG e card sem régua; `termos.ts:123` e cabeçalhos Mediana e P85 do O8 em palavras; exemplo com número no O5 | `notas.ts`, `termos.ts` |
| K-641 | Título da seção EI-FL1 no pacote de contratos ainda antigo; teste de D com 2 casas; dica de termo ao lado do (P50); exemplo 1,4 dia útil contra a regra do singular | `notas.ts`, contratos |
| K-688 | Rótulos cortados e com código interno (N10) | rótulos dos gráficos |
Risco: ALTO com FA (Operacional), FD (Tático e Estratégico) e TEXTOS-TAT, que editam `notas.ts` e `catalogo-metricas.ts`. Disparar só quando entrarem na develop do front (aviso do assistente). K-602 e K-660 saem (seção 12). Estimativa: 4 cartões, 5 a 6 h (`estimado`).

## 8. PF-4 filtro-setor (react-frontend, base develop do front)
| Cartão | Fazer | Arquivo |
|---|---|---|
| K-591 | Alta, urgente (dono 23/11): ao escolher um setor, a lista de times mostra só os times do setor (hoje mostra todos); "talvez API": se faltar o campo na API, parar e abrir cartão de back | filtros do front (`FiltroMulti`, seletor de times) |
| K-566 | `FiltroMulti.tsx:339` ainda usa `VALIDADE_MS` (3 s de relógio de parede) no guarda da prop emitida; trocar por validade ligada à navegação (mesmo defeito do K-565) | `FiltroMulti.tsx` |
Risco: médio, K-680 (`ChipsFiltros.tsx`) e FB (filtros) em lote. Dois cartões, 3 h; o K-591 vale pela urgência, não pelo número.

## 9. PN-5 estratégico-e1-e5 (node-backend, base develop do back)
| Cartão | Fazer | Arquivo |
|---|---|---|
| K-735 | E1 depois da execução, junto do K-619 (simulação 118, `118-simulacao-avaliacao.md`) | `e1.ts` |
| K-741 | E5 mostra só a previsão do portfólio (frentes restantes e quando terminam) e deixa de publicar data por projeto (decisão P-118-D); versão de critério datada (T2.6) | `e5.ts` (front em cartão à parte) |
Risco: médio (PE com K-731 e K-740, que esperam o K-668 B1). Pacote de 2, 3,5 a 4 h (`estimado`); K-741 muda critério: marca de data obrigatória.

## 10. Cartões já em andamento ou em lote (não recontar)
Em curso (plano, onda 0): K-621, K-670, K-737, K-656, K-732 (junta), K-657, K-668, K-679, K-728, K-738, K-671, K-695, K-706, K-712, K-711, K-663, K-567, K-675, K-680, K-681, K-682, K-684, K-687, K-689, K-691, K-692, K-697, K-698, K-703, K-709, K-710, K-715, K-716, K-717, K-721, K-723, K-724, K-725, K-726, K-727, K-729, K-730, K-736. Lote integrado do back e fila do front acima.
Já feitos ou superados (fechar, não contam como trabalho novo): K-274, K-517, K-564, K-565, K-569, K-571, K-611, K-613, K-614, K-625, K-628, K-631, K-661, K-683, K-718, K-747.

## 11. Outros autores (fora de "react-frontend ou node-backend", mas rendem cartões pequenos)
O Jarvis pode disparar em paralelo, sem conflito de arquivo com os pacotes acima:
- devops-engineer (um pacote, `docs/devops` e CI): K-700 (repassar argumentos em `scripts/test-pg.sh`, reduz a carga de todos), K-745 (cache do eslint no pre-push), K-744 (.gitignore), K-612 (backoffLimit 0 no CronJob), K-699 (`105-implantacao-vm.md`), K-610 (docs/devops), K-557.
- software-architect: K-678 (ADR 0003 linha 134), K-581 (ADR 0038), K-617 (regex do centro de custo `^[1-9]\d{0,9}$` e doc de governança), K-237, K-620.
- qa-engineer: K-608 (comentário e2e), K-585 (docs/qa e package.json), K-525 (e2e GraficoBase).
- ux-designer: K-583 (alta: texto do O26 sem pessoa, regra inviolável), K-642, K-748, K-582.
- tech-lead: K-578 (publicar 0.7.0, conferir se já saiu), K-560.

## 12. Não cabem na noite (e por quê)
- Decisão do dono em aberto (classe e): K-659, K-713, K-705 (parte da P-705-5), K-728 (P-K728-1 do O11 e T6, em lote), K-213, K-510, K-603, K-626, K-750, K-627 (regra inviolável: apontamento por pessoa; nada de código), K-660 (D10 do T5 é regra de negócio), K-598 (a "decisão 27" não localizada).
- Ambiente ou DevOps (classe f): K-211, K-471, K-529, K-531, K-427.
- Dependem de cartão fora da develop (classe d): K-693, K-694 (K-657 e K-679), K-742, K-743, K-731, K-740 (K-668), K-622, K-751, K-634, K-752 (K-621), K-674, K-696, K-704, K-746 (K-695, K-738, K-728), K-637, K-629 (K-684, F3), K-639 (K-592 L7), K-658, K-719, K-753, K-672, K-677, K-645 a K-648, K-714, K-739, K-630, K-636, K-615, K-573, K-579, K-561, K-623.
- Grande ou pesado demais: K-533, K-537, K-539 (fatias MOB, 2 a 5 dias), K-549 (8 dias, dezembro), K-643 e K-722 (e2e pesado, nunca juntos), K-686 e K-734 (Visão geral, back e front: duas branches em dois repositórios), K-720 (capacidade, colide com K-668), K-584, K-562 e K-749 (sustentação front, esperam o FE), K-655 (colide com FF), K-602 (conjunto grande de textos), K-593 (afrouxa regra: parecer de segurança e volta ao dono), K-234 (L3 e L4 na fila do back), K-701 (a confirmar se é instável ou defeito), K-609 parte do Barras (front).
- Depois da produção: K-146, K-183, K-577, K-549.

## 13. Conta contra a meta de 99
Pacotes novos: 5 + 5 + 4 + 5 + 3 + 4 + 4 + 2 + 2 = 34 cartões de código (soma das seções 1 a 9). Outros autores: 24 cartões (seção 11, contagem à mão). Em curso: 43 (seção 10, contagem à mão). Total possível cerca de 101, mas só se tudo chegar à homolog até 08:00. O gargalo é a fila de merge e a carga (8 núcleos, `/tmp/lote-integrado-rodando`), não o número de autores (`estimado`, como o plano já apontava). Realista para 08:00: os 4 primeiros pacotes mais o lote em curso; PF-3 só depois de FA e FD; PN-4 e PN-5 são o primeiro corte se faltar tempo.
