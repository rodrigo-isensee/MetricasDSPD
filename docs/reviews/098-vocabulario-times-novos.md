---
tipo: review
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: fix/098-vocabulario-times-novos
commit: 409cca1b047602c9e2a76ed664178d366a66ca70
parecer: reprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: 098, vocabulário dos times novos do Acelerato, partes 1 e 2 (E1.32, review da E1.30 e da E1.31)

Escopo: `origin/develop...409cca1b`, dois commits (`f8aec2d4` parte 1, `409cca1b` parte 2), 10 arquivos (208 linhas a mais e 17 a menos). O código fora de testes, documentação e dados soma cerca de 27 linhas (`totalizadores.ts` 12, `normalizador.ts` 3, `criterios-acelerato.ts` 12), mais 63 linhas de dado em `acelerato-dominio.json`. Está dentro do teto H1. As duas partes formam um comportamento só: o vocabulário dos times novos.

A referência são as decisões do dono de 2026-11-19 no pedido 098 (P-098-3 A; P-098-V1 A, PADRÃO = P4; Q1 A; Q2 A; Q3 A; etapas parecidas A; a regra de incidente das 17:23) e os desenhos `docs/architecture/098-d3-vocabulario.md` e `098-de-para-categorias-etapas.md`.

**Ferramentas (citadas, sem rerrodar):** o brief proíbe pnpm, então não rodei vitest, tsc nem eslint. O autor registra o pronto verde (metricas 1525 e server 2801 testes, rc 0). Ainda não há PR, então a suíte inteira e o lint ficam para o CI do PR.

## O que confere

| Ponto | Situação |
|---|---|
| 29 categorias (§1.1 do de-para) | Comparei por script, byte a byte, as 29 linhas novas de `categoria` com o bloco do §1.1: chave e nome batem, na mesma ordem. Nenhuma tem espaço no início ou no fim, e não há chave repetida no arquivo (164 linhas). TESTADEV444 (1664) fica fora, como manda a regra de 31/10. O teste `dominio-acelerato-real.test.ts:222-269` prende as 29 pela chave e pelo nome. Ele também prova que cada uma passa pela allow-list sem contagem e que TESTADEV444 cai em `fora_dominio_categoria`. |
| Natureza intocada (Q3 A) | `natureza_prefixo` e `naturezaDaCategoria` não mudam. Nenhuma das 29 começa com `SSSC-I-` ou `SSSC-I `, então S8 e O17 não ganham chamado. `SSSC-DEV-INCIDENTE-PROTHEUS` (3394) fica sem natureza, como as outras de desenvolvimento. "SSSC-R - Carga de Dados" e "SSSC-R - Análise de Processos" viram requisição pelo prefixo `SSSC-R ` que já existe, sem efeito em painel. |
| Workflow intocado | `descricao_workflow` e `fluxo_proc` não mudam (19 e 5 linhas). |
| Etapas (§1.4 e §2.2 do de-para; Q1, Q2 e parecidas) | São 25 nomes novos em `etapa` (69 ao todo), sem repetição. Nenhum tem espaço no início ou no fim. Os 16 que já estavam em `etapa_fluxo` batem byte a byte com o nome dali. Isso fecha o A1 do de-para: hoje nenhum nome de `etapa_fluxo` falta em `etapa`. Os 9 que não estão em `etapa_fluxo` (Em Preparação, Projeto em Execução, Validação DSPD SSVO, Em Preparação HML, Em Preparação Produção, Em Testes HML, Projeto Concluído, Não Aprovado / Cancelado, Aguardando Atualização) dependem da conferência por byte da fila692, citada só no comentário do teste (veja o A3). As sete etapas parecidas da Q1 entram como trabalho, pela decisão do dono das 17:22, e não por inferência. |
| Classes (`totalizadores.ts:106-140`) | `final` ganha Projeto Concluído e Não Aprovado / Cancelado. `fila-inicial` ganha Nova GMUD e To-Do. `nao-decidida` ganha Aguardando Atualização, RDM, Teste e Execução. Nada entra em `ESPERAS`/`pausaOSla`, então nenhum prazo pausa (Q2 A). Os demais nomes caem em `time` por padrão. A comparação continua sem caixa e sem espaço. `ei-sust.test.ts:161-171` prova cada classe, a ausência de pausa e `motivoDaPendencia` nulo para as quatro esperas. |
| Prioridade PADRÃO (V1) | As três grafias seguem a fila688: `SSSC - PADRAO` sem til e as outras duas com `Ã`. Entram no domínio e em `PRIORIDADE_D12` com P4, por nome exato. Os testes `acelerato-normalizador.test.ts:74-84` e `dominio-acelerato-real.test.ts:271-280` provam a grafia exata, e as variantes com til, sem til, com caixa baixa e com espaço final ficam nulas e são contadas. Mas a escala que o S1 lê está em conflito com a decisão (A1). |
| T2.6 | Há duas entradas novas em `CRITERIOS_ACELERATO` (`098:vocabulario-times-novos` e `098:vocabulario-etapas-times-novos`), cada uma com descrição, motivo com a data e as métricas. O teste `criterios-acelerato.test.ts:10-19` prende a ordem, a data passada ao comando e as métricas (13 e 14). A marca nos gráficos sai de `ref_versao_criterio_metrica`, como as anteriores. Ela só é gravada pelo `ac:criterios`, e não pelo `ac:ref-sync` (veja o runbook). |
| Changelog | `changelog.d/fix-098-vocabulario-times-novos.md` traz as duas partes, com data, decisão e referência da marca. |
| Regras do CLAUDE.md | Os valores são nomes de domínio (sistema, processo ou produto), sem pessoa nem cliente; a conferência CP-pessoa é da segurança. Nenhuma coluna nova passa pela allow-list. Nada é escrito no Acelerato. Acelerato e BusinessMap não se misturam. O cálculo segue na biblioteca (`packages/metricas`). |
| Commits | São dois commits em Conventional Commits em português, um por parte, e cada um cita a etapa. |

## Achados
- A1 (bloqueante) server/src/modulos/acelerato/normalizador.ts:52 · Requisito: a P-098-V1 diz "P4, com o prazo da matriz do DSPD" (d3 §3.1: matriz no S1). Aqui PADRÃO dá `escala_p` falso e o S1 (s1.ts:38-46) põe os 1030 em "outras escalas". Pergunta ao dono antes; o teste da :82 prende o falso.
- A2 (recomendado) docs/architecture/fontes/acelerato-dominio.json:6 · O `motivo` da versão de critério não cita o vocabulário de 19/11 (29 categorias, 25 etapas, 3 PADRÃO). A versão T2.6 do `ac:ref-sync` sairá com o texto do A2. Classe repetida: é o mesmo A1 do `098-rotulos-origem.md`.
- A3 (recomendado) docs/architecture/fontes/acelerato-listas.md:92 · O §7 ainda diz 44 nomes, e o §8 (:107) ainda diz que CONTABILIDADE e PROJETO NOVA ERA ficam sem prioridade. Atualize §7, §8, §10 e §12 (de-para §5) com a conferência por byte (fila692) dos 9 nomes fora do `etapa_fluxo`.
- A4 (recomendado) packages/metricas/src/acelerato/ei-sust.test.ts:161 · Faltam no teste as 7 etapas parecidas da decisão das 17:22 (Em Preparação HML e Produção, Em Testes HML, Enviar Comunicação, Anexar Evidências de Testes, Preparar RDM, Em Elaboração). São `time` só por padrão; se entrarem numa lista por engano, nada reprova.
- A5 (recomendado) docs/architecture/fontes/acelerato-dominio.json:311 · As 5 chaves do §1.2 do de-para (344, 348, 323, 4210, 4208) não entraram. O de-para pede a linha para valer a regra "nomes iguais com chaves diferentes ficam como linhas distintas". Nenhuma contagem muda.

## Fora do diff, para o Jarvis
A regra de incidente do dono (17:23) diz que só é incidente o chamado da organização DSPD Sustentação com a subcategoria INCIDENTE. Hoje a natureza sai só do prefixo da categoria (`normalizador.ts:36-41`), sem olhar a organização. Um `SSSC-I-*` da organização 13 contaria como incidente, e a categoria de um time novo com a subcategoria INCIDENTE não será reconhecida se o prefixo não for `SSSC-I-`. Este diff não muda isso (nenhuma categoria nova é `SSSC-I-`), mas a regra pede um item próprio.

## Runbook da homologação, depois do merge
Os comandos ficam com o dono ou o assistente, na máquina de homologação, com o `.env` de lá.
1. `pnpm --filter @metricas-dspd/server run ac:ref-sync 2026-11-19`: abre a vigência das 29 categorias, das 25 etapas e das 3 prioridades e grava a versão `056:ref-dominio:<sha>:2026-11-19`. Só há inserções, sem fechamento, então a recusa "vigência já aberta hoje" (`dominio-acelerato.ts:139-141`) não dispara, mesmo com o ref-sync da 103 de hoje. Se rodar depois de 19/11, mantenha a data 2026-11-19 explícita, porque o motivo das marcas diz "vigente desde 2026-11-19".
2. `pnpm --filter @metricas-dspd/server run ac:criterios 2026-11-19`: grava as marcas `098:vocabulario-times-novos` e `098:vocabulario-etapas-times-novos` (T2.6), que o `ac:ref-sync` não grava. As outras já existem e não são regravadas (idempotente pela referência).
3. `pnpm coleta ac --releitura --reconhecer-mudanca`: sem o `--reconhecer-mudanca`, a CA-8 recusa a coleta (`parametros-mudaram`), porque o vocabulário mudou. A releitura relê o recorte inteiro, e quem mudou ganha versão nova no staging (só acréscimo, nada sobrescrito).

## Efeito esperado nas contagens (coleta 10 como base: 6343 chamados)
- `fora_dominio_categoria`: de 716 para cerca de 2 (só TESTADEV444).
- `fora_dominio_status`: de 195 para perto de 0 (os 201 nomes da fila689 entram; sobra o que surgiu depois da consulta).
- `fora_dominio_prioridade`: as 1030 linhas PADRÃO (1028 + 1 + 1) saem e o valor vai para perto de 0. Os 31 nulos seguem nulos, sem entrar nessa contagem. Se as 1028 continuarem fora, a grafia de `SSSC - PADRAO` na origem não é a do arquivo: pare e confira por byte.
- `prioridade_fora_da_escala_p`: cai cerca de 1030.
- `fora_dominio_etapa`: cai bem abaixo de 3614. Sobram as etapas só do histórico sem família decidida, que ficam nulas e contadas.
- `natureza_sem_prefixo`: sobe cerca de 708 (as 628 das famílias C1, C3, C4 e C5, mais as 80 da 3394 pela Q3 A). Incidentes (S8, O17) não mudam; requisição ganha cerca de 7.
- Fora do recorte segue 0, os 628 SSSC fora das organizações 3 e 13 seguem fora (P-098-3), e o total de chamados não cai (nada é apagado).
- S1: com o código deste head, os PADRÃO aumentam "outras escalas" e não entram nas classes P4 (A1). A espera invisível passa a incluí-los e ganha o tempo das etapas novas, separado por classe.
