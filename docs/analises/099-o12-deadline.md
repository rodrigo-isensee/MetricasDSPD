# 099: O12 pelo prazo nativo do card (deadline), lote C2 (E3.21)

- **Propósito:** desenhar, antes do código, o lote C2 do O12 (Acordos e vencidos) pela decisão B do dono para a Q-099-10: de onde vem o `deadline` na coleta e onde ele precisa chegar, a versão de critério (T2.6), o texto do cartão, o que fica sem dado real e a divisão em lotes com gatilho de segurança e dependência da consulta Q-RO-6b.
- **Origem:** pedido 099, DECISÃO DO DONO de 2026-11-12 10:14: "B" para a Q-099-10 ("a data acordada do O12 é o prazo nativo do card do BusinessMap (deadline), que a coleta já traz; contra a recomendação A do Jarvis. Efeitos (plano 099): o campo data_acordada sai do roteiro da WS1 (nota B de 099-campos-para-configurar.md); a escolha entra como versão de critério (T2.6, afeta O12) e o cartão diz que a data é o prazo do card, que pode mudar depois do compromisso; a consulta Q-RO-6b mostra a cobertura do deadline antes do lote"). Também valem a Q-099-4 = A (07:55: parte sem fonte sai nula com o motivo, nunca 0) e as linhas OP-1, C2, C3 e Q-RO-6b de `docs/analises/099-dado-real-operacional.md`.
- **Base lida:** a árvore principal está na branch de documentos `docs/jarvis-2026-10-23`, com o `server/` atrasado em relação à `develop` (lá não existem `normalizador.ts` nem `projetor.ts`). Li o código, **só leitura**, na worktree `/home/rodrigoisensee/Metricas/MetricasDSPD-041b` (branch `feature/099-o17-sistema`, saída da `develop`; o O17 não toca nos arquivos do BusinessMap): `server/src/modulos/businessmap/{allow-list,normalizador,projetor,responsaveis,staging,referencia,dominio-businessmap}.ts`, `server/src/modulos/metricas/{mapa,repositorio}.ts`, `server/src/modulos/referencia/{criterios-acelerato,criterios-apontamento}.ts`, `server/src/plataforma/db/pool.ts`, `packages/metricas/src/businessmap/{o12,e6}.ts`, `packages/metricas/src/visaoGeral.ts`, `packages/metricas/src/core/regras.ts`, `packages/contratos/src/{origem,schemas,comum}.ts`, `web/src/features/operacional/{notas,atencao}.ts`, `web/src/features/operacional/components/CartaoO12.tsx`, `web/src/features/operacional/resumo/modelo.ts`, `web/src/content/catalogo-metricas.ts`; e `docs/security/k084-coletor-allow-list.md` (B-K1), briefing §4.4 (linhas 127 e 128) e §6 (linha 358). **Não li a base real nem `.env`, não chamei a API e não rodei nada.** Os números de linha abaixo são dessa worktree.
- **Estado:** proposta. Nenhuma linha de código muda por este desenho. Substitui a linha C2 do §3 de `099-dado-real-operacional.md` e detalha a C3.
- **Afrouxa?** Não. Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai. O gatilho de segurança que o plano pôs no C2 (allow-list) cai porque a decisão B não muda a allow-list (§5); a queda é confirmada pelo security-engineer antes do código, não decidida aqui.

## 0. Resumo para o dono

1. **O prazo já está na base, só não chega ao cálculo.** A coleta grava o `deadline` de cada card no staging desde o início (é campo da allow-list aprovada na ADR 0020, item 4a). Falta o projetor copiá-lo para a coluna `data_acordada`, que já existe e que a API e o cálculo do O12 já leem. Nenhuma tabela nova, nenhuma migração, nenhuma chamada nova ao BusinessMap.
2. **O histórico do prazo fica guardado.** Cada mudança do prazo vista pela coleta já gera uma versão nova no staging (append-only), e a projeção passa a gravar a data também no histórico de versões do card. Nada é sobrescrito.
3. **A parte "de quem foi o atraso" fica sem dado real.** O campo de responsabilidade do atraso (Interno, Solicitante, Terceiro) continua no roteiro da WS1 e ainda não existe no quadro. Até lá, acordos, vencidos e % de vencidos são publicados; a divisão por responsabilidade e o número "vencidos por causa interna" saem como "sem dado real" com o motivo, **nunca como 0** (hoje o cálculo devolveria 0 e marcaria a meta "zero vencidos por causa interna" como cumprida, o que seria falso).
4. **Três pontos de regra voltam ao senhor (Q-099-23, §7):** qual valor do prazo vale quando ele muda; se o prazo de um card que ainda não foi comprometido conta como acordo; e como contar o card descartado.
5. **A consulta Q-RO-6b ganha duas linhas** (§6): a cobertura passa a ser medida só nas stories e na versão mais recente de cada card, e a forma do valor (só data ou data e hora) é contada, sem mostrar valor nenhum.

## 1. Onde o deadline chega hoje e onde precisa chegar

| Etapa | Hoje | Precisa | Arquivo |
|---|---|---|---|
| API do BusinessMap → staging | `deadline` está em `CAMPOS_CARD` e é copiado como escalar para `stg_card.payload` (`allow-list.ts:16-21`, `copiarEscalares` em `:50-52`). Só o tipo é conferido, não a forma (achado B-K1 do K-084, `docs/security/k084-coletor-allow-list.md:48-51`) | Nada muda na fronteira | `server/src/modulos/businessmap/allow-list.ts` |
| Staging (versões) | `stg_card` é append-only com dedupe pelo hash do registro filtrado (`staging.ts:10`, `:40`): mudança do `deadline` vista entre duas coletas gera versão nova | Nada muda | `server/src/modulos/businessmap/staging.ts` |
| Revisões | `CAMPOS_REVISAO` não tem `deadline` (`allow-list.ts:24`): o histórico do prazo **não** vem das revisões, só das versões do `stg_card` | Nada muda (ver Q-099-23 a) | — |
| Normalizador | `projetarCard` não lê `deadline`; `LinhaDimCard` não tem `data_acordada` (`normalizador.ts:100-107`, retorno em `:224-233`) | Ler `e.card.deadline` e devolver `data_acordada: 'AAAA-MM-DD' \| null` (§2) | `server/src/modulos/businessmap/normalizador.ts` |
| Projetor → `dim_card` | `COLUNAS_DIM` não tem `data_acordada` (`projetor.ts:258-259`): a coluna fica nula | Acrescentar `data_acordada` a `COLUNAS_DIM` | `server/src/modulos/businessmap/projetor.ts` |
| Projetor → `dim_card_versao` | `COLUNAS_VERSAO` já tem `data_acordada` (`responsaveis.ts:15-19`); a versão nova sai quando algum atributo muda (`projetor.ts:247`) | Nada muda: com o normalizador preenchendo, a versão passa a levar a data | `server/src/modulos/businessmap/responsaveis.ts` |
| Repositório e mapa da API | `repositorio.ts:20, :57` já lê `data_acordada`; `mapa.ts:18-20, :47` converte o dia civil em fim do expediente (calendário padrão) | Nada muda | `server/src/modulos/metricas/{repositorio,mapa}.ts` |
| Cálculo | `calcularO12` usa só cards com `data_acordada` não nula; vencido = data < entrega (ou hoje) (`o12.ts:11-13`, `:18-20`) | Regras da Q-099-23 (b, c) e parte de responsabilidade nula (§3) | `packages/metricas/src/businessmap/o12.ts` |
| Mapa de origem | O12 em `MOTIVO_ORIGEM_MOCK` com "aguardando campo no quadro" (`origem.ts:78`) | Sai do mapa de motivos e entra em `METRICAS_ORIGEM_REAL` só no lote de portão (C3), depois da Q-RO-6b | `packages/contratos/src/origem.ts` |

**Conferências que o node-backend faz no C2a, sem inferir:**
- `pool.ts:19-25` devolve `date` como texto `'AAAA-MM-DD'`. O normalizador deve emitir a data no mesmo formato, senão a comparação `IGUAIS` do projetor (`projetor.ts:113`, `:247`) vê diferença a cada execução e cria versão nova em toda projeção. O teste `.pg` prova que a segunda projeção sem mudança não cria versão.
- Na primeira projeção depois do lote, todo card com prazo ganha uma versão nova em `dim_card_versao` (atributo mudou de nulo para data), com `vigente_de` = instante da coleta da versão do staging (`projetor.ts:248-251`). É esperado e é append-only; o node-backend registra a contagem no PR.
- Prazo removido no BusinessMap (versão nova do staging sem `deadline` ou com `null`): `dim_card.data_acordada` volta a nulo e a versão anterior com a data continua em `dim_card_versao`. Nada é apagado.

## 2. Forma da data (sem inferência)

O teste do coletor usa `deadline: '2026-10-30'` (`server/tests/allow-list.test.ts:24`), mas a forma real não foi conferida, e o achado B-K1 diz que a allow-list aceita qualquer texto nessa chave. Regra do normalizador:
- Aceita **só** `^\d{4}-\d{2}-\d{2}$` com mês e dia válidos; grava o dia como está (é data civil, sem fuso).
- Qualquer outra forma (data e hora, texto, número) vira `null` com a nota `deadline_fora_da_forma`, contada em `ctl_coleta_contagem` como as outras notas (`projetor.ts:310-311`); o valor nunca vai a log nem a tabela.
- **Data e hora não é convertida:** se a Q-RO-6c (§6) mostrar valores com hora, o lote para e volta ao arquiteto, porque a conversão de `2026-10-30T00:00:00Z` para o fuso de -03:00 cairia no dia 29 e qual dia vale é regra, não código.

Isso também fecha o B-K1 para o `deadline` no ponto em que ele passa a ser lido: só uma data válida chega à coluna `date` que a API lê.

## 3. O que fica sem dado real e o contrato

**`responsabilidade_atraso`** é coluna de lista (`COLUNAS_LISTA`, `allow-list.ts:64-67`), preenchida pelo mapa de campos customizados (`normalizador.ts:115-129`), que está vazio até o C0 (campo no quadro, WS1) e o C1 (domínio). O campo 8 do roteiro (`099-campos-para-configurar.md:31`) continua; só o campo 7 (data acordada) sai.

Sem o campo, `calcularO12` hoje põe todo vencido em `naoClassificado`, devolve `vencidosCausaInterna = 0` e `statusMeta = 'dentro'` (`o12.ts:33-35`, `:54-55`). Isso é o zero falso da classe C2 do critério de parada do plano. Consumidores que publicariam o zero:
- o cartão (`CartaoO12.tsx:16`, `:27-32`: o número grande é "vencidos por causa interna");
- o Resumo do Operacional (`resumo/modelo.ts:124-137`, "Meta: zero" com status);
- "Pede atenção na semana" (`atencao.ts:69-75`, que some com 0, e isso também diria que não há vencido interno);
- a Visão geral (`visaoGeral.ts:54`, `:83-91`, alerta `O12_VENCIDOS_INTERNOS`).

**Desenho (Q-099-4 = A):**
- Biblioteca: interruptor `RESPONSABILIDADE_ATRASO_COM_FONTE = false` em `packages/contratos/src/origem.ts`, no mesmo molde de `AJUSTE_PRIORIDADE_COM_FONTE` (`origem.ts:63-67`), que vira `true` num PR próprio com versão de critério quando a Q-RO-6 mostrar o campo preenchido. Desligado: `porResponsabilidade` (por mês e no total) e `vencidosCausaInterna` saem `null`, `statusMeta = 'sem-referencia'` (valor que já existe, `comum.ts:287`), e o DTO traz o motivo da parte (texto num lugar só, em `origem.ts`, como `MOTIVO_O17_CAUSA_RAIZ_SEM_DADO_REAL`). Acordos, vencidos e `pctVencidos` seguem com dado e com o mínimo de 20.
- Contrato: `resultadoO12` (`schemas.ts:273-299`) com esses campos anuláveis e o campo do motivo; o desenho exato do campo (nome, enum ou texto) é do node-backend, com o OpenAPI e `docs/api/metricas.md` atualizados.
- Consumidores: `visaoGeral.ts` não gera o alerta com `null`; a web trata `null` no cartão, no Resumo e no "Pede atenção" (texto do UX).
- Por que um interruptor e não "detectar campo vazio": o cálculo não sabe se o campo existe no quadro (o mapa de campos fica no servidor), e "nenhum vencido classificado" não distingue campo inexistente de campo não preenchido no vencimento, que o cartão mostra como "Não classificado" e é a cobrança do processo. O interruptor é o mecanismo que já existe para esse caso (L9-a do 069); nenhum mecanismo novo.

**Outra lacuna, sem fonte:** o BusinessMap não diz **quando** o prazo foi acordado; a base só sabe quando a coleta viu cada valor (a partir do início da coleta). Isso entra no texto do cartão (§4), não no número.

## 4. Texto do cartão (para o ux-designer)

Fatos que o texto precisa dizer, sem número inventado (redação do UX):
1. A data acordada é o **prazo do card no BusinessMap** (o campo de prazo nativo).
2. O prazo **pode ser mudado depois do compromisso**; o cartão usa o valor da regra da Q-099-23 (a).
3. A divisão por responsabilidade do atraso e "vencidos por causa interna" estão **sem dado real** até o campo de responsabilidade existir no quadro, com o motivo na parte (como no S3 e no O17).
4. A meta "zero vencidos por causa interna" não é avaliada enquanto a parte estiver sem dado (sem selo de status).

Onde mudam textos: `web/src/features/operacional/notas.ts:84-94` (O12: "Data acordada no mês contra a entrega" passa a falar do prazo do card), o catálogo (`web/src/content/catalogo-metricas.ts:106-115`), a leitura e o número grande do `CartaoO12.tsx`, o rótulo do Resumo e o item do "Pede atenção". A marca da versão de critério no gráfico vem pelo `criterios` do DTO (§5), sem texto novo.

## 5. Versão de critério (T2.6) e gatilhos de segurança

**Versão de critério**
- Referência `099:o12-deadline`, domínio `businessmap`, `afeta = ['O12', 'VISAO_GERAL']`. A Visão geral entra porque chama `calcularO12` (`visaoGeral.ts:54`) e o alerta muda; é a mesma lição do A1 do QA do D3 (11:02), que marcou `VISAO_GERAL` junto do S1.
- Descrição: "O12 usa como data acordada o prazo nativo (deadline) do card do BusinessMap, que pode mudar depois do compromisso; a responsabilidade do atraso segue sem dado real". Motivo: a linha de 10:14 do dono, mais as respostas da Q-099-23.
- Vigência: a data da primeira projeção real com o prazo (o dono informa ao rodar a entrada), como na `089:sem-vinculo-so-sem-comentario` (`criterios-apontamento.ts:31-37`), nunca a data da decisão. A série inteira passa a ser calculada pelo critério novo; a marca mostra desde quando.
- Onde registrar: lista constante e registro idempotente por `referencia`, no molde de `criterios-acelerato.ts` (`CRITERIOS_ACELERATO`, entrada `criterios-ac`). Os registradores que existem são presos a um domínio ou aba (`criterios-acelerato.ts:52` grava `'acelerato'` fixo; `criterios-apontamento.ts` é da aba Apontamento; `registrarVersao` em `referencia.ts:278-297` é privado da sincronização de referência). O node-backend escolhe, com o tech-lead, entre uma lista `CRITERIOS_FLUXO` nova no mesmo molde ou generalizar `criterios-apontamento` para o domínio `businessmap`; é a mesma tabela e o mesmo padrão, não um mecanismo novo.
- Quando o interruptor `RESPONSABILIDADE_ATRASO_COM_FONTE` virar `true`, nova versão `afeta = ['O12', 'VISAO_GERAL']`.

**Gatilhos (`R-SEGURANCA`), percorridos para C2a, C2b e C3:** autenticação (não), dados pessoais (não: o prazo é uma data do card, sem pessoa), webhook (não), banco (não: sem migração nem GRANT; a coluna `data_acordada` já existe e a API já a lê, `repositorio.ts:57`), CI (não), Docker (não), dependência nova (não), fronteira de fonte externa (não: a allow-list não muda; o `deadline` está no item 4a da ADR 0020 desde o início). **Sem gatilho de segurança** nos três lotes. O plano pôs gatilho no C2 porque a opção A pedia campo customizado de data na allow-list; a decisão B tira essa parte. **Pedido ao security-engineer antes do C2a:** confirmar em uma linha que o gatilho cai e que a validação de forma do §2 basta para o B-K1 no `deadline`. Se ele discordar, o C2a espera o parecer.

## 6. Consultas para o dono (Q-RO-6b revista e Q-RO-6c)

Só contagens, nenhum valor de prazo, nenhuma coluna de pessoa. O node-backend confere os nomes de coluna e se o comando de consultas do E3.1 aceita `WITH` e o operador `~` antes de o dono rodar. Substituem a Q-RO-6b do §5 do plano, que contava cards de qualquer nível e qualquer versão.

```sql
-- Q-RO-6b (O12, Q-099-10) revista: cobertura do deadline nas stories, pela versão mais recente de cada card no staging
-- Q-RO-6c (O12): forma do valor, só contagens (decide se o §2 basta)
WITH ultima AS (
  SELECT DISTINCT ON (id_origem) id_origem, payload->>'deadline' AS d
    FROM dspd_bm.stg_card
   ORDER BY id_origem, stg_sk DESC)
SELECT COUNT(*) AS stories,
       COUNT(u.d) AS com_deadline,
       COUNT(*) FILTER (WHERE u.d ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$') AS so_data,
       COUNT(*) FILTER (WHERE u.d ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}[T ]') AS data_e_hora,
       COUNT(*) FILTER (WHERE u.d IS NOT NULL AND u.d !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}') AS outra_forma,
       COUNT(*) FILTER (WHERE u.d IS NOT NULL AND c.comprometido_em IS NOT NULL) AS com_deadline_comprometidas,
       COUNT(*) FILTER (WHERE u.d IS NOT NULL AND c.comprometido_em IS NULL) AS com_deadline_sem_compromisso,
       COUNT(*) FILTER (WHERE u.d IS NOT NULL AND c.concluido_em >= now() - interval '84 days') AS com_deadline_entregues_84d
  FROM dspd_bm.dim_card c
  JOIN ultima u ON u.id_origem = c.card_id
 WHERE c.granularidade = 'story' AND c.excluido_em IS NULL;

-- Q-RO-6d (O12, Q-099-23 a): cards cujo deadline mudou entre versões do staging (só a contagem)
SELECT COUNT(*) AS cards_com_deadline_alterado
  FROM (SELECT id_origem FROM dspd_bm.stg_card
         WHERE payload->>'deadline' IS NOT NULL
         GROUP BY id_origem HAVING COUNT(DISTINCT payload->>'deadline') > 1) x;
```

Leitura: `com_deadline_entregues_84d` perto ou abaixo de 20 por mês diz que o % sai "insuficiente" na maior parte dos meses (regra do briefing, sem mudança); `data_e_hora` ou `outra_forma` acima de 0 para o C2a no §2; `com_deadline_sem_compromisso` e Q-RO-6d dão o tamanho das partes (b) e (a) da Q-099-23.

## 7. Pergunta ao dono (Q-099-23)

> **Q-099-23. O12 com o prazo do card: três regras que o prazo nativo abriu.**
> (a) **Prazo que mudou.** Quando o prazo de um card muda, qual vale? (A) O valor atual do card (para o entregue, o da última leitura). (B) O valor que o card tinha quando passou pelo compromisso (a base só sabe isso para mudanças vistas depois do início da coleta).
> (b) **Card sem compromisso.** Um card ainda no backlog, com prazo preenchido, conta como acordo? (A) Não: só conta o card que passou pelo ponto de compromisso. (B) Sim: todo card com prazo conta.
> (c) **Card descartado.** (A) Descartado antes do prazo sai da conta; descartado depois do prazo conta como vencido (venceu sem entrega). (B) Todo descartado sai da conta (contado à parte na base declarada).
>
> **Recomendação:** (a) **A**, porque é a leitura direta da decisão de 10:14 ("o cartão diz que a data é o prazo do card, que pode mudar depois do compromisso"), não pede código novo no projetor e o histórico fica guardado para trocar depois, se o senhor quiser; B pede ler as versões do staging em torno do compromisso e não vale para cards comprometidos antes da coleta. (b) **A**, porque o briefing define a data acordada "no compromisso" (§4.4); um prazo de backlog não é acordo e viraria vencido sem nunca ter sido assumido. (c) **A**, porque o prazo venceu sem entrega antes do descarte; B esconderia vencidos encerrados por descarte.

Até a resposta, o C2a pode correr (só projeta a data). O C2b e o C3 esperam (b) e (c); a resposta (a) = B mudaria o C2a (projeção pela versão do compromisso) e voltaria ao arquiteto.

## 8. Lotes

| Lote | Agente | Conteúdo e arquivos | Depende de | Em paralelo com | Gatilho de segurança |
|---|---|---|---|---|---|
| C2a | node-backend | Projeção do prazo: `normalizador.ts` (`data_acordada` em `LinhaDimCard` e em `projetarCard`, parse estrito do §2, nota `deadline_fora_da_forma`), `projetor.ts` (`COLUNAS_DIM`); testes do normalizador (forma válida, data e hora, texto, ausente) e `.pg` da projeção (preenche `dim_card` e `dim_card_versao`; segunda projeção sem versão nova; prazo mudado gera versão; prazo removido volta a nulo sem apagar versão); `docs/architecture/data-model.md` (a coluna `data_acordada` passa a vir do `deadline` nativo, decisão B); `docs/runbooks` ou o README da coleta, se citam a coluna | Confirmação do security-engineer (§5); Q-RO-6c sem `data_e_hora` nem `outra_forma` (senão, para) | C2b | não (confirmar, §5) |
| C2b | node-backend, react-frontend (depois do UX) | Biblioteca e contrato: interruptor `RESPONSABILIDADE_ATRASO_COM_FONTE` e motivo em `packages/contratos/src/origem.ts`; `resultadoO12` com a parte anulável (`schemas.ts`); `o12.ts` com as regras da Q-099-23 (b, c) e a parte nula; `visaoGeral.ts`; OpenAPI e `docs/api/metricas.md`; versão de critério `099:o12-deadline` (§5); web: `CartaoO12.tsx`, `notas.ts`, `catalogo-metricas.ts`, `resumo/modelo.ts`, `atencao.ts`, Exportar, com os textos do UX; testes da biblioteca (parte nula, nunca 0; `statusMeta` `sem-referencia`) e da web | Q-099-23 (b, c); texto do UX | C2a | não |
| C2c | ux-designer | Texto do §4 (nota, catálogo, leitura, número grande, Resumo, "Pede atenção") | Q-099-23 (a) | C2a | não é código |
| C3 | node-backend, qa | Portão do O12 (molde do §3 do plano): O12 em `METRICAS_ORIGEM_REAL`, fora de `MOTIVO_ORIGEM_MOCK`; teste `.pg` com base no formato real que prova número com dado, `insuficiente` abaixo de 20, parte de responsabilidade nula com motivo e nenhum campo de pessoa; entrada da versão de critério rodada pelo dono com a data da primeira projeção | C2a e C2b na `develop`; a Q-RO-6b revista rodada pelo dono **depois** da primeira projeção com o C2a, mostrando prazo nas stories entregues | — | não |

Cada lote passa por review do tech-lead e parecer do QA; o C2b e o C3 também pela revisão de interface do UX. A ordem respeita o CLAUDE.md: não há configuração a esperar para o prazo (o campo nativo já existe nos quadros); coleta e projeção (C2a) antes do painel (C2b na web e C3).

## 9. Critério de parada deste desenho (soma ao §7 do plano)

- bloqueia: o O12 publicar "vencidos por causa interna" como número sem o campo de responsabilidade, ou um valor do `deadline` que não seja data válida chegar a `dim_card`.
- C5-o12-zero-falso · `vencidosCausaInterna` ou `porResponsabilidade` com 0 e `statusMeta` diferente de `sem-referencia` com o interruptor desligado · oráculo: teste da biblioteca no C2b que espera `null` e `sem-referencia` numa base com vencidos e sem responsabilidade
- C6-deadline-fora-da-forma · texto, data e hora ou número no `deadline` gravado em `data_acordada` · oráculo: teste do normalizador no C2a com essas formas, que espera `null` e a nota
- C7-versao-a-cada-projecao · versão nova em `dim_card_versao` sem mudança do prazo · oráculo: teste `.pg` do C2a que projeta duas vezes e conta as versões
- gatilho · oráculo: os três testes acima falham antes do código do lote e passam depois.
