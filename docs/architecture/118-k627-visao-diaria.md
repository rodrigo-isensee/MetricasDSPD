---
tipo: plano-tecnico
contrato: 1
pedido: 118-varredura-de-sentido
estado: proposta
ux: pendente; E6.501 (ux-designer) especifica o cartão AP-DIARIO sob a exceção, sobre o contrato atual (seção 3)
adrs: [0020, 0003, 0039, 0027]
agentes: [software-architect, security-engineer, node-backend, react-frontend, ux-designer, qa-engineer, tech-lead]
gatilhos_seguranca: [dados-pessoais]
---

# 118 - K-627: visão diária por pessoa na aba Apontamento (E6.500)

Estado: proposta. Data: 2026-11-27. Autor: software-architect. Sem código. Esta sessão não tem shell: nenhum teste, `git` ou `forge-check` foi rodado. O código foi lido na worktree `~/MetricasDSPD-wt/k754` (base `develop` recente, já com a linha 16 do `CLAUDE.md` com a exceção do K-627). O checkout desta sessão (`docs/jarvis-2026-10-23`) ainda não tem esse texto. Nenhum nome nem dado de pessoa foi lido.

Decisão que este desenho segue: dono, 2026-11-27 12:30 (pedido 113, registrada às 16:02): "pode fazer e ignorar a regra, eu quero ver as pessoas". Texto da exceção na `develop` (`CLAUDE.md`, linha 16, `3edf930f6`): "A visão diária por pessoa (horas apontadas por dia de cada pessoa) também está dentro da exceção (decisão do dono de 2026-11-27, K-627): só na aba Apontamento, para a gestão, com as mesmas travas: sem ranking, sem meta por pessoa e sem comparação entre pessoas."

**Afrouxa?** Não além do texto que o dono já mesclou. Este desenho não cria papel, tabela, rota nem coluna. `docs/regras/` e `tests/config.json` não mudam. O `dspd_api` continua sem ler coluna de pessoa.

**Conferência com as regras invioláveis.** Conforme. Só o worklog do BusinessMap entra, sem Acelerato. O cálculo fica na biblioteca (`calcularDiario`). Nada é sobrescrito. A única mudança de critério possível é a D-1 (seção 7), que leva marca T2.6 se for escolhida.

## 0. Achado principal: a visão diária por pessoa já existe

A aba já entrega a visão pedida no cartão **AP-DIARIO, "Mapa de calor pessoa × dia"**:
- contrato: bloco `diario` da resposta de `GET /api/apontamento` (`packages/contratos/src/apontamento.ts`, `diarioApontamentoSchema`). Por pessoa (`pessoaRef`), a soma do período e uma célula por dia com `data`, `segundos`, `faixa` (`zero`, `ate-4h`, `4h-a-8h`, `mais-de-8h`) e `atipico` (16 h por pessoa e dia);
- cálculo: `calcularDiario` em `packages/metricas/src/businessmap/apontamento/diario.ts`. Gera célula em todos os dias da janela (dia sem hora = `zero`), marca `util` e `feriado` pelo calendário da classe `apontamento` e exclui "Outra área";
- janela própria: `diarioDe` e `diarioAte`, padrão 4 semanas e máximo 62 dias (`JANELA_DIARIO_MAXIMA_DIAS`);
- tela: `web/src/features/apontamento/components/CartaoDiario.tsx`, com modo mapa e modo tabela (horas por pessoa e dia).

Até agora, o cartão estava coberto pela leitura genérica "visão por pessoa (horas ...)" da exceção da aba (decisão "C" de 2026-11-01, ADR 0020 R4). Com a linha 16, a cobertura passa a ser nominal. **O K-627 não precisa de dado, papel nem rota novos.** O trabalho que sobra é de conformidade com as travas nomeadas, de texto do cartão e de uma decisão de critério (D-1).

## 1. De onde vem o dado diário

| Pergunta | Resposta | Onde |
|---|---|---|
| A base guarda o apontamento por dia e por pessoa? | Sim. Uma linha por apontamento, com a pessoa e o dia civil | `dspd_bm.fato_apontamento`: `pessoa_ref` (bigint, pseudônimo, em `COLUNAS_PESSOA`), `data_apontamento` (date), `segundos` (1 a 86400), `excluido_em` (migração `0028_bm_fato_apontamento`) |
| Índice | `ix_fato_apontamento_pessoa (pessoa_ref, data_apontamento)`, parcial com `excluido_em IS NULL` | mesma migração |
| Nome da pessoa | `dspd_bm.dim_responsavel.responsavel_nome`, por `pessoa_ref`. Só é lido com `APONTAMENTO_NOMES` ligado (`lerNomes`). Desligado, a tela mostra "Pessoa n" | `server/src/modulos/apontamento/repositorio.ts` |
| Comentário | Nunca chega à base. É classificado na fronteira do coletor (subgrupo e flags) e descartado (ADR 0020 R4-2) | `packages/metricas/src/coletor/classificarApontamento.ts` |
| Excluídos e eliminados | O apontamento com `excluido_em` sai da soma sem ser apagado. A pessoa eliminada a pedido fica com `pessoa_ref` nulo e não ganha linha (R4-6) | `lerLinhas`, `calcularDiario` |

A leitura é `lerLinhas(db, S, de, ate)`: soma no servidor sobre a janela `menor(periodo.de, diario.de)` a `maior(periodo.ate, diario.ate)`, depois `calcularApontamento` recorta o diário (`server/src/modulos/apontamento/servico.ts:169-207`).

## 2. Rota e papel que servem a aba hoje (ADR 0020)

- **Rota única** `GET /api/apontamento` (R4-5), no módulo `server/src/modulos/apontamento/`. Consulta `strict` (chave desconhecida = 400 sem eco), `Cache-Control: no-store`, CORS fechado, sem log de consulta nem de corpo (`serializadorDaAba`), `Host` e `Origin` em lista fechada (421 sem corpo; R4-5, R7, R8).
- **Papel** `dspd_api_apontamento`, com pool próprio aberto só em `modulos/apontamento/pool.ts` (lint impede outro módulo de importar). O GRANT é por coluna, `COLUNAS_API_APONTAMENTO` em `server/src/plataforma/db/grants.ts:14-20`: em `fato_apontamento`, inclusive `pessoa_ref`, `data_apontamento` e `segundos`; em `dim_responsavel`, só `pessoa_ref` e `responsavel_nome`, nunca `responsavel_id`.
- **O `dspd_api` não lê** `fato_apontamento` nem `pessoa_ref` (`COLUNAS_PESSOA`, teste de grants do job `db`). O K-627 não muda isso.
- **Nome real por ambiente** (R8-4): ligado na homologação, só para a rede interna, e na máquina do dono. Na produção e na CI, `"0"` literal. O K-627 não muda isso (suposição S-2). **Superado em 2026-11-27 16:21 (K-627 nomes = b):** o nome real liga também na produção, com as mesmas travas da R8; a CI segue `"0"` (ADR 0020 R11-4; parecer `docs/security/118-k627-nomes.md`).
- Na `develop`, a ADR 0020 vai até a revisão 9. A revisão 10 (regularidade) está na branch `docs/113-regularidade-apontamento`.

## 3. Contrato: sem campo obrigatório novo; extensão opcional e compatível

**Decisão de arquitetura: o K-627 usa o bloco `diario` como está.** `versaoContrato` continua 1, e nenhum campo novo é obrigatório. As travas nomeadas já estão no contrato:
- nada de ranking, meta, média ou comparação: o `diarioApontamentoSchema` é `strict` e não tem campo desses (R4-8);
- ordem neutra: a biblioteca devolve as linhas em `ordenarNeutro` por `pessoa_ref` e depois em `ordenarPorPessoa` (alfabética com nome, "Pessoa n" sem nome) (`index.ts:78-110`). Ordenar por total é escolha de quem lê, na tela, como a exceção 1 e a P-S4-1 (2026-11-26) permitem;
- sem semáforo: as faixas são uma escala fixa de quantidade (M-6 do UX). Não dizem "bom" ou "ruim" (seção 5, F-1).

**Extensão permitida, só se a UX (E6.501) ou a D-1 pedirem.** Um campo aditivo e opcional, `diario.jornadaSegundos?: segundos`, lido da versão de critério da jornada (`packages/metricas/src/core/criterios.ts`, a mesma da capacidade, 31.680 s desde 2026-11-25). Serve para a legenda dizer a jornada sem constante no front. É aditivo: o front antigo ignora o campo, o front novo trata a ausência como "não informado", como no `registroIncompleto` (pedido 063). **Fica fora do contrato do diário:** classe do dia contra a jornada (`sem`, `abaixo`, `completo`, `acima`), percentual por pessoa, média, posição ou meta. A classificação contra a jornada é da tela Regularidade (exceção 2, só naquela tela). Levá-la ao mapa diário estenderia a exceção 2 a outra tela, e só o dono decide isso (D-1, opção c).

## 4. Cálculo pela biblioteca (T2.5)

- Já está na biblioteca: `calcularDiario` (`diario.ts`), `faixaDoDia` e `diasAtipicos`. A rota não calcula nada.
- Se a D-1 for (b), muda só `faixaDoDia`: o corte de cima passa a vir da jornada da versão de critério, nunca de constante. Isso é versão de critério nova com data e marca T2.6 no cartão (família `calendario`, que o cartão já usa em `familiaCriterio`). Na homologação, a marca fica oculta (decisão 42a).
- Piso de amostra: o diário mostra horas e contagens, sem percentual por pessoa. A o3/18b (percentual com aviso abaixo de 20) não se aplica, e nada muda.

## 5. Segurança (gatilho `dados-pessoais`; parecer do `security-engineer` antes do lote B1)

| Id | Ponto | Controle hoje | O que o K-627 pede |
|---|---|---|---|
| SG-1 | Dado de pessoa fora do perímetro | `dspd_api` sem `fato_apontamento` e sem `pessoa_ref` (GRANT por coluna); `dspd_api_apontamento` só nas colunas listadas | nada novo; o teste de grants existente é o oráculo |
| SG-2 | Comentário na base | descartado na fronteira (R4-2, teste com marcador) | nada novo |
| SG-3 | Exportação | aba fora da exportação (o4) | oráculo de que o modelo de exportação não tem o `diario` |
| SG-4 | Cache e navegador | `no-store`, pessoa fora do `localStorage` (CA-AP-7) | nada novo |
| SG-5 | "Para a gestão" sem login | não há login (ADR 0009 `proposta`); o público é quem acessa a aba na rede interna, como em toda a aba (38c, R8) | registrar o limite: o sistema não sabe quem é gestor; "para a gestão" é a finalidade, não um controle (S-1) |
| SG-6 | Inferência de ausência de saúde | dias com hora de Ausência aparecem como horas no mapa (51b, L-11 aceito pelo dono) | nada novo; o cartão não mostra o subgrupo |
| SG-7 | Uso proibido (ranking, meta, avaliação) | só por texto e pelo contrato sem campo desses | texto do cartão (F1) com "não é ponto, não é meta, não compara pessoas" |
| F-1 | Escala de cor lida como semáforo | faixas fixas | a escala do mapa é de uma cor só, em intensidade, sem verde, amarelo ou vermelho. A UX confere, e o QA confere no F1 |

Qualquer alteração da ADR 0020 pede nova leitura do `security-engineer` (ADR 0020, "A manter"). Por isso a revisão 11 (lote L0) vai a ele antes do merge.

## 6. Lotes (pequenos, 1 a 3 cartões)

| Ordem | Lote | Dono | O quê | Depende de | Paralelo com |
|---|---|---|---|---|---|
| 0 | L0 ADR 0020, revisão 11 (1 cartão, docs) | software-architect, com leitura do security-engineer | registra que a visão diária por pessoa (AP-DIARIO) está dentro da exceção 1 pela linha 16. Mesmo perímetro da R4-5, sem papel, tabela ou rota novos, com as travas da R4-8 nominais para o diário. Critério de reversão: (i) número por pessoa e dia em outra rota, aba, exportação ou cache; (ii) campo de classe, meta, média ou posição no `diario` sem decisão do dono | nada | E6.501, B1 |
| 1 | B1 trava do diário (1 cartão) | node-backend | só testes, sem mudar comportamento: contrato do `diario` recusa chave a mais (`meta`, `media`, `posicao`, `classe`, `ranking`); linhas em ordem neutra; `dspd_api` sem leitura do bloco (teste de grants existente); a rota não loga a consulta `diarioDe` e `diarioAte`. Se a D-1 for (b): `faixaDoDia` lê a jornada da versão de critério, com a versão nova datada (2º cartão). Se a UX pedir: `jornadaSegundos` opcional (3º cartão) | L0 lido pela segurança; D-1 só para os cartões 2 e 3 | E6.501, F1 |
| 2 | F1 cartão AP-DIARIO (1 a 2 cartões) | react-frontend, depois da E6.501 | texto do cartão e do Como ler com a finalidade (gestão do apontamento; não é ponto, meta nem avaliação; não compara pessoas); legenda que separa "corte da faixa" de "jornada"; escala de uma cor (F-1); continua fora da exportação | E6.501; contrato de `contratos` publicado, se B1 cartão 3 entrar | B1 |
| 3 | QA e review | qa-engineer, tech-lead, security-engineer | oráculos da seção "Critério de parada"; review de segurança do B1 e do F1 | B1, F1 | — |

Total: de 3 a 6 cartões. O caminho mínimo, sem a D-1 e sem o campo opcional, é L0, B1 (1 cartão), F1 (1 cartão) e QA.

## 7. O que precisa de decisão do dono (só o que não está na exceção)

- **D-1 (critério da faixa do mapa diário).** As faixas do mapa usam os cortes 4 h e 8 h (M-6, de 2026-11-01). Desde 2026-11-25, a jornada da aba é de 8 h 48 min (46c). Por isso, um dia completo de 8 h 48 aparece hoje na faixa "mais de 8 h", e isso pode ser lido como hora a mais.
  - (a) **recomendada, reversível, sem número novo:** as faixas ficam como estão, e a legenda diz que 8 h é só o corte da faixa, não a jornada.
  - (b) reversível: a faixa de cima passa a "acima de 8 h 48 min" (corte pela jornada da versão de critério). Muda a cor de células já mostradas, com versão de critério datada (T2.6).
  - (c) a célula ganha a classe da Regularidade (`sem`, `abaixo`, `completo`, `acima`). Leva a exceção 2 para o mapa diário; não recomendada, porque a classificação por pessoa e dia contra a jornada fica perto de controle de ponto (L-3 da regularidade).
  - Não segura L0, B1 (cartão 1) nem F1.

Fora daqui, sem pergunta. A janela de 62 dias é escolha de leitura da UX. Os 12 meses mês a mês ficam na tela Regularidade (exceção 2, lotes B3 e F1 do plano 113, ainda não na `develop`).

## 8. Suposições e riscos

- **S-1.** "Para a gestão" é a finalidade, não um controle de acesso. Sem login, quem acessa a aba vê o mapa, como já acontece hoje e como a 38c decidiu para a regularidade. Se o dono quiser restringir, isso depende do login (ADR 0009) e vira pergunta nova.
- **S-2.** "Quero ver as pessoas" não liga o nome na produção. A R8-4 continua: nome real na homologação (rede interna) e na máquina do dono. Ligar na produção é mudança da ADR 0020 e exige decisão própria do dono com parecer. **Superada:** o dono decidiu ligar na produção (2026-11-27 16:21, K-627 nomes = b), com parecer aprovado (`docs/security/118-k627-nomes.md`); registro na ADR 0020 R11-4.
- **R-1.** O dado já está exposto hoje. O risco do K-627 é de uso (ranking e avaliação), não de vazamento. O controle é o texto e o contrato fechado (SG-7).
- **R-2. Desempenho.** O mapa vai a 62 dias × pessoas do recorte. Não medi o p95 nesta sessão (sem shell). Se a UX aumentar a janela, o QA mede contra a ADR 0003 antes; se não couber, a janela não sobe.
- **R-3.** Se as revisões da ADR 0020 na `develop` estiverem divergentes (a R10 está fora da `develop`), a R11 do L0 se encaixa depois da última revisão mesclada, sem renumerar.

## Critério de parada

- bloqueia: nenhum número por pessoa e dia sai da aba Apontamento (outra rota, aba, exportação, cache ou tabela); o `dspd_api` não ganha leitura de pessoa; o bloco `diario` não ganha campo de ranking, meta, média, posição ou classe sem decisão do dono.
- perimetro · `dspd_api` negado em `fato_apontamento` e `pessoa_ref`, e `dspd_api_apontamento` sem coluna nova · oráculo: `server/tests/grants-api-colunas.pg.test.ts` e o teste do catálogo LGPD (`lgpd.ts`), sem mudança
- contrato-fechado · `diarioApontamentoSchema` recusa `meta`, `media`, `posicao`, `classe` e `ranking`; o campo opcional `jornadaSegundos`, se entrar, é o único aditivo · oráculo: `pnpm --filter @metricas-dspd/contratos exec vitest run src/apontamento.test.ts`
- ordem-neutra · as linhas do `diario` saem em ordem neutra (alfabética com nome, "Pessoa n" sem nome); só a tela ordena por total, a pedido de quem lê · oráculo: `pnpm --filter @metricas-dspd/metricas exec vitest run src/businessmap/apontamento/apontamento.test.ts`
- faixa (só com D-1 = b) · 31.680 s cai na faixa de baixo e 31.681 s na de cima, a partir da data da versão de critério; antes dela, o corte é 8 h · oráculo: o mesmo vitest de `src/businessmap/apontamento`
- exportacao · o modelo de exportação do painel não tem o `diario` nem a aba · oráculo: teste do modelo de exportação em `web/src/features/exportar/` (front)
- sem-semaforo · a escala do mapa é de uma cor, em intensidade · oráculo: teste do `CartaoDiario` (front) conferindo as classes de cor da legenda
- gatilho · a branch toca `server/src/modulos/apontamento/`, `packages/contratos/src/apontamento.ts`, `grants.ts`, `lgpd.ts` ou a ADR 0020 · oráculo: `forge-check` do portão de segurança (R-SEGURANCA) com `gatilhos_seguranca` deste plano

## Critério de reversão

Rever este desenho se: (i) um teste ou auditoria achar número por pessoa e dia fora da aba; (ii) o mapa diário for usado como ranking, meta ou prova em avaliação (volta ao dono); (iii) o login (ADR 0009) ficar vigente (S-1 pode virar controle); ou (iv) o p95 da rota passar do orçamento da ADR 0003 com a janela do diário.

## Leituras

| Data | Medida | Veredito (manter, ajustar, reverter) |
|---|---|---|
| 2026-11-27 | Proposta. Lido na `develop` (worktree `k754`): `fato_apontamento` (`pessoa_ref`, `data_apontamento`, `segundos`), rota única e papel `dspd_api_apontamento`, bloco `diario` e `calcularDiario` já entregues; faixas de 4 h e 8 h contra a jornada de 8 h 48 min. Sem shell: nada medido nem rodado | pendente; leitura do security-engineer no L0; D-1 ao dono |
