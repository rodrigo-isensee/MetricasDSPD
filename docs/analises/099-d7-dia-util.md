# 099 · Etapas sintéticas D-7 e o dia útil de 8 h 48 (A5 do QA do D3b)

Data: 2026-11-13. Autor: software-architect (E3.102). Código lido em `/tmp/claude-1000/wt-d3b` (branch `feature/099-d3b-dia-528`, head 079a492d), só leitura.
Origem: achado A5 de `docs/qa/099-d3b-dia-528.md` (na branch); pendência do item 6 da ADR 0027; Decisão 13 do dono (dia útil da Sustentação = 528 min).
Afrouxa regra, item de `tests/config.json` ou controle? Não.

## 1. O que acontece hoje (fatos do código)
- As etapas do chamado (Pendente, Aguardando atribuição, Em atendimento...) chegam do Acelerato só como **total por etapa** (`tempoSla`, em segundos), sem hora de entrada e de saída. O D-7 inventa um intervalo de representação: a etapa termina na data de finalização do chamado e começa no instante em que as horas úteis até o fim somam exatamente o total da ferramenta (`server/src/modulos/acelerato/etapas-sinteticas.ts:4-11, 22-37`).
- Esse instante de início é calculado com o **calendário de 8 h** (`CALENDARIO_PADRAO`, expediente 08-12 e 13-17), fixo no código (`etapas-sinteticas.ts:22, 45`; chamado sem calendário em `projetor.ts:102`). Só a entrada e a saída são gravadas em `fato_etapa_chamado` (`projetor.ts:104`); o total da ferramenta não é guardado.
- As métricas **recalculam** as horas desse intervalo com o calendário da Sustentação, que desde o D3b é o de **8 h 48** (08-12 e 13-17:48; `packages/metricas/src/acelerato/modelo.ts:117-122`; `server/src/modulos/metricas/servico.ts:53-58`). Quem lê os intervalos: S4 (`s4.ts:54`, horas por nível), S9 (`s9.ts:35`, tempo em Pendente), S10 (`s10.ts:34, 48`, fila de atribuição e "aceitos em 15 min"), o tempo de atendimento do EI (`ei.ts:41`) e o desconto de pausa da restauração do S1 (`indice.ts:82-104`: o tempo em Pendente é subtraído da restauração).
- Resultado: o intervalo é cortado num relógio de 8 h e medido num relógio de 8 h 48. Toda vez que ele cobre o trecho 17:00-17:48 de um dia útil, a métrica soma até 48 min que a ferramenta não registrou. A promessa do próprio D-7 ("a biblioteca devolve exatamente o total da ferramenta", `etapas-sinteticas.ts:6-8`) deixou de valer com a Decisão 13.
- A projeção só refaz chamados com versão nova no staging (`projetor.ts:47-59`); não há comando que reprojete os chamados já projetados.

## 2. Efeito nos números (exemplos com o código atual)
| Caso | Total na ferramenta | Hoje (corta em 8 h, mede em 8 h 48) | Com a opção A |
|---|---|---|---|
| Pendente de 16 h, chamado finalizado quarta 15:00 | 16 h | 17,6 h (+10%) | 16 h |
| Aguardando atribuição de 12 min, finalizado às 18:30 | 0,2 h | 1,0 h; sai de "aceitos em 15 min" | 0,2 h |
| Aguardando atribuição de 12 min, finalizado às 10:00 | 0,2 h | 0,2 h (sem efeito) | 0,2 h |

- Etapas longas: inflam cerca de 0,8 h por dia útil atravessado (tende a +10%). Etapas curtas: só mudam se o chamado foi finalizado depois das 17:00 ou antes das 08:00, mas aí mudam muito (até +0,8 h).
- Efeito em cadeia: S9 e S4 sobem; S10 sobe e o "% aceitos em 15 min" cai; a pausa em Pendente cresce, então a **restauração do S1 cai** (em horas úteis); a parte "time" do EI sobe.
- O tamanho real depende de quantos chamados são finalizados fora do expediente de 8 h; isso é medível por consulta só de leitura, se o dono quiser o número antes de decidir (não muda a recomendação).

## 3. A pergunta ao dono (texto para o Jarvis levar)
"Os tempos por etapa da Sustentação (Pendente, fila de atribuição e atendimento, usados no S1, S4, S9, S10 e EI) vêm do Acelerato só como total. Para a conta, o sistema transforma cada total num período de horário de expediente. Esse período ainda é montado com o dia de 8 h, mas desde a Decisão 13 é medido com o dia de 8 h 48. Com isso, os tempos aparecem maiores do que o Acelerato registrou (cerca de 10% nas etapas longas; até 48 min a mais nas curtas encerradas depois das 17 h), e o 'aceitos em 15 min' do S10 cai.
- **A) Montar o período com o mesmo dia de 8 h 48 usado na medição** [recomendada] [reversível]: o tempo de cada etapa volta a ser exatamente o total do Acelerato. Os painéis S1, S4, S9, S10 e EI ganham a marca de mudança de critério (T2.6) na data da troca. Custo: uma mudança pequena no código e uma reprojeção das etapas dos chamados já encerrados (dado derivado; o histórico coletado não é tocado).
- **B) Deixar como está** [reversível]: nenhum trabalho, mas os tempos por etapa ficam acima do Acelerato e a restauração do S1 abaixo, sem aviso no painel.
- **C) Medir as etapas com o dia de 8 h e o resto da Sustentação com 8 h 48** [reversível]: também devolve o total do Acelerato, mas o mesmo painel passa a usar dois relógios (a restauração do S1 desconta uma pausa medida em outro dia útil), o que complica a conta e a explicação.
Afrouxa alguma regra? Não."

## 4. Por que A
- É a única opção em que o número exibido coincide com o que o Acelerato registrou, com um calendário só por domínio (ADR 0027, item 1). B mantém um erro sem marca; C mistura dois calendários dentro do mesmo domínio e da mesma métrica (S1).
- Reversível: `fato_etapa_chamado` é projeção refeita por chamado (`projetor.ts:96-97`); a origem (staging e `dim_chamado_versao`) não muda. Voltar é reprojetar com o calendário anterior e fechar a versão de critério. Nada contraria "nunca sobrescrever histórico", que vale para o staging e as versões.
- Muda número publicado: entra como versão nova do critério D-7 em `ref_versao_criterio`, com marca nos gráficos (T2.6), na data da reprojeção.

## 5. Se o dono escolher A (insumo para o plano, sem decidir o detalhe agora)
- Projeção: `intervalosDasEtapas` recebe o calendário da Sustentação em vez do padrão. Forma mais simples: `acelerato.CALENDARIO_SUSTENTACAO_PADRAO`, que o teste de paridade do D3b já amarra aos turnos gravados de `dspd-acelerato` (`modelo.ts:113-115`). Ler o calendário vigente da referência no projetor seria mais fiel a feriados futuros, mas pede leitura das `ref_calendario*` pelo papel do coletor: gatilho de banco para o `security-engineer`. Recomendo a forma simples agora e anotar o risco.
- Reprojeção: falta entrada para reprojetar as etapas dos chamados já encerrados; precisa de uma (apaga e regrava só `fato_etapa_chamado`, como a projeção já faz por chamado), com a nova versão de critério D-7 na mesma transação.
- Risco que fica: se o calendário da Sustentação mudar de novo (outra janela pela Q-099-32, feriados de 2027), as etapas precisam de nova reprojeção. Uma forma de não esquecer: o comando de reprojeção falha ou avisa quando a versão de calendário usada na projeção difere da vigente (decidir no plano).
- Testes (QA): um chamado finalizado às 18:30 com 12 min em Aguardando atribuição dá 0,2 h no S10; um com 16 h em Pendente dá 16 h no S9; paridade dos turnos da projeção com os da referência.
- ADR 0027: linha de revisão no item 6 e em "A manter" com a decisão do dono e a data, feita pelo software-architect depois da resposta.
