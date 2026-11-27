# 0041 - Bloqueio pela lista de tempos do card (`block_times`), no lugar da comparação entre coletas

Estado: vigente quanto à fonte (decisão do dono de 2026-11-27 10:05, "K-757 = a"); os itens 2 a 8 ficam em proposta até o review do `tech-lead` desta volta (a leitura do `security-engineer` do item 2 aprovou em `docs/security/112-k757-adr-0041.md`, e as três recomendações dela estão nos itens 2 e 8). Data: 2026-11-27; volta do review (A1 a A4 do `tech-lead`, A1 a A3 da segurança) em 2026-11-27, E1.583.
Propósito: trocar a fonte do bloqueio do BusinessMap da comparação de `is_blocked` entre versões do card (via A, ADR 0029) pela lista `block_times` que já vem na mesma consulta de `GET /cards` (via B), sem gasto de cota, com a mudança de critério registrada e marcada (T2.6). Público: dono, tech-lead, node-backend, security-engineer, qa-engineer, devops-engineer. Revisão: 2027-01-27.

- Pedido: `docs/pedidos/112-prontos-e-recomendados.md`, etapa E1.577, cartão K-757. Insumo: E2.71 (K-237), forma de `block_times` lida no quadro real em 2026-11-26 (`docs/integracao/businessmap-api-configuracao.md` §4.4a, na árvore de trabalho do Jarvis; a worktree `k757`, base `045764c26`, ainda tem só a §4.4).
- Decisão do dono: `DECISÃO DO DONO (2026-11-27 10:08)` no `## Decisões` do pedido 112: "ler o bloqueio pela lista block_times da mesma consulta, com nova ADR e data marcada → K-757 = a".
- **Substitui em parte a ADR 0029**: os itens 1 (via A como fonte) e 2 (instante = `coletado_em` da versão). Os itens 3 a 7 da 0029 continuam valendo, com a leitura do item 3 abaixo.
- Toca, sem editar: ADR 0011 (biblioteca única), ADR 0020 4a (já prevê "`transitions`/`block_times` reduzidos a coluna, raia, motivo e instantes, depois do spike"; a lista fechada está no item 2 e vai a 4a depois da leitura de segurança), ADR 0022 item 3 (`stg_bloqueio` segue negado: esta ADR não o cria), ADR 0034 (pacote publicado, back antes do front), ADR 0037 (corte, carga do passado e a 14a).
- Afrouxa regra? Não. Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai. A allow-list ganha uma entrada reduzida e o `comment` continua proibido, com teste.

## Contexto

- **Via A em produção (ADR 0029).** `derivarBloqueios` (`server/src/modulos/businessmap/bloqueios.ts:34-71`) abre e fecha o bloqueio no `coletado_em` da versão do `stg_card` que viu `is_blocked` mudar; o projetor lê `payload -> 'is_blocked'` e `payload -> 'block_reason_id'` (`projetor.ts:156-181`). Limites conhecidos: perde bloqueio que abre e fecha entre duas coletas, não tem o passado anterior à primeira coleta e erra a duração em até um intervalo de coleta (um dia, com a agenda diária). A descrição da versão T2.6 em vigor diz isso ao leitor (`criterios.ts:162-167`).
- **A fonte tem o histórico na mesma chamada.** O spike de 2026-11-26T12:53:54Z (`spike.ts`, 7 quadros, 175 cards abertos, `expand=custom_fields,transitions,block_times,linked_cards`) mostrou `block_times` em todos os 175 cards, com 0 a 2 itens. Cada item tem `reason_id`, `start`, `end` (nulo = em aberto), `column_id`, `lane_id`, `workflow_id`, `board_id`, `section`, `block_type` e `comment` (texto livre, pode ter nome de pessoa). Formato e fuso de `start` e `end` não foram lidos (o relatório só traz tipos).
- **O código não lê a lista.** `EXPAND_COLETA` = `custom_fields,linked_cards,transitions,co_owner_ids,tag_ids` (`coleta.ts:40`), com o comentário "`block_times` fica fora (F3b, negado por padrão)" (`coleta.ts:36`). `registroCard` (`allow-list.ts:206-226`) descarta o array inteiro. O validador de parâmetros do cliente aceita `block_times`, mas no máximo 5 valores de `expand` (`plataforma/http.ts:56`, `{0,4}` depois do primeiro): a coleta já usa 5.
- **Sem cota extra.** A lista vem por `expand` na listagem de `GET /cards` que a coleta já faz (1000 cards por página). Não há chamada por card.

## Decisão

### 1. Fonte (decidida pelo dono)

O bloqueio do BusinessMap passa a ser lido de `block_times`: cada item é um bloqueio, com início em `start`, fim em `end` (nulo = em aberto), motivo em `reason_id` e coluna em `column_id`. A via A deixa de ser a fonte das métricas a partir da troca do item 6.

### 2. Lista fechada na fronteira (ADR 0020 4a; pede leitura do `security-engineer`)

- `block_times` entra no registro do `stg_card` (no `payload`, como `linked_cards` e `custom_fields`), **reduzido** por uma constante única `CAMPOS_TEMPO_BLOQUEIO = ['reason_id', 'start', 'end', 'column_id', 'lane_id']` em `allow-list.ts`, no molde de `CAMPOS_TRANSICAO`. São as chaves da 4a da ADR 0020 (coluna, raia, motivo e instantes). `workflow_id`, `board_id`, `section` e `block_type` ficam fora: a derivação do item 3 não os usa, e o quadro já está no `stg_card`. Se a L6 precisar de algum, ele entra pela revisão da 4a. `lane_id` também não é usado pela derivação; entra porque a 4a o prevê e porque a L6 confere a raia do bloqueio com a raia do card.
- **Forma por chave, na fronteira** (não basta ser escalar): `reason_id`, `column_id` e `lane_id` como inteiro positivo ou texto `^\d{1,10}$`; `start` e `end` como texto de data e hora ISO 8601 (`^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,6})?)?(Z|[+-]\d{2}:?\d{2})?$`), com teto de 40 caracteres; `end` aceita também nulo. Valor fora da forma: a chave não entra no item, e o coletor registra em `ctl_coleta_falha` o código `tempo-bloqueio-forma-invalida` com o id do card, só o nome da chave e nunca o valor. Assim como a transição inválida (A3 do review da F3), isso não torna a coleta parcial. Item que não é objeto: não entra.
- **`comment` nunca entra**, nem em hash nem em trecho. Teste com marcador no `comment`, no padrão de `allow-list.qa.test.ts`, descrito no L1 (item 8): o valor não aparece no registro, na serialização do hash, no log, na mensagem de erro nem no resultado da projeção.
- Itens ordenados por (`start`, `column_id`) antes de gravar: a ordem da resposta não muda o hash de dedupe.
- `block_times` que não é lista: a chave não entra ("não lido"). Lista vazia: lido, sem bloqueio.
- Sem tabela nova de staging. `stg_bloqueio` continua negado (ADR 0022 item 3).

### 3. Derivação (função pura nova, ao lado da via A)

`derivarBloqueiosPorTempos(versoes, marcos, mapaCampos)` em `server/src/modulos/businessmap/bloqueios.ts`, sem banco nem relógio, com o mesmo `EventoBloqueio`:

1. **Identidade do bloqueio:** (`card_id`, instante de `start`), **sem** `column_id`. `id_origem` = sha256 de (`'tempos'`, `card_id`, `start` normalizado), cortado em 32 caracteres. Identidade e hash têm as mesmas partes, então dois eventos com a mesma identidade nunca disputam `uq_fato_bloqueio`. O prefixo impede colisão com o `id_origem` da via A, que é de (`card_id`, `coletado_em`). Por que sem a coluna: um card está numa coluna só a cada instante, então dois itens do mesmo card com o mesmo `start` são o mesmo bloqueio. Se o `column_id` de um item mudar entre versões, pôr a coluna no hash criaria um bloqueio duplicado. `column_id` é atributo do bloqueio, lido da primeira versão que o mostrou (como o motivo, item 3.3). Dois itens com o mesmo `start` na mesma versão: vale o primeiro na ordem do item 2, e conta a nota `inicio_repetido`. Coluna diferente em versão seguinte: conta a nota `coluna_mudou` (medida na L6), sem evento novo.
2. **Instantes:** `start` e `end` lidos por `instanteDoBm` (o mesmo das transições). `start` inválido: o item não gera evento e conta a nota `inicio_invalido` (o item continua no staging). `end` antes de `start`: fim = início, nota `fim_antes_do_inicio` (regra P-075-9 da via A).
3. **Motivo:** `reason_id` pela regra do item 4 da ADR 0029 (`^\d{1,10}$`, notas `motivo_ausente` e `motivo_codigo_invalido`). O mesmo bloqueio com `reason_id` diferente em versões seguintes não gera evento novo e vale o motivo da primeira versão que o mostrou (item 3 da ADR 0029, P-075-3b). Tradução na projeção, sem mudança (item 5 da 0029).
4. **Fim:** o primeiro `end` preenchido visto para o bloqueio. Item em aberto com o card num marco de saída (arquivado, descartado, excluído, entregue) fecha no instante do marco, pela regra já decidida da via A (lote 2b, `MarcosBloqueio`).
5. **Item em aberto que some da lista** sem marco de saída: **não fecha** e conta a nota `bloqueio_sumiu_da_lista`. Fechar seria inferir o instante; se a contagem passar de zero, vira pergunta ao dono (L6).
6. **Fornecedor:** o `custom_fields` da primeira versão que mostrou o bloqueio, como na via A.
7. `is_blocked` verdadeiro sem item em aberto, ou falso com item em aberto: só a nota `is_blocked_diverge`, sem efeito no evento. É a prova de consistência entre os dois campos.

### 4. Gravação: as duas fontes lado a lado, sem sobrescrever

- Migração nova acrescenta `fonte varchar(12) NOT NULL DEFAULT 'comparacao'` com `CHECK (fonte IN ('comparacao', 'tempos'))` a `evt_bloqueio` e `fato_bloqueio`. `ADD COLUMN` com padrão não reescreve linha nem dispara o gatilho de append-only; as linhas da via A ficam como estão, marcadas `comparacao`.
- O projetor grava as duas derivações: a via A continua rodando (é a referência da leitura L6 e do critério de reversão) e a via B grava com `fonte = 'tempos'`. As chaves `uq_evt_bloqueio` e `uq_fato_bloqueio` não mudam (os `id_origem` não colidem).
- `fato_bloqueio` segue a regra de hoje: UPDATE só do que mudou, INSERT do que falta, nunca DELETE (`projetor.ts:201`).
- A coluna entra no GRANT de leitura do `dspd_api` em `fato_bloqueio` (não é pessoa). `evt_bloqueio` continua fora da API.

### 5. Duração e corte

- Horas úteis pela biblioteca, como hoje (`horasUteisEntre`, `projetor.ts:198`). Nenhum cálculo novo de tempo.
- O corte de leitura não muda: a biblioteca ignora bloqueio anterior a `DATA_BLOQUEIO_COM_DADO_REAL` (01/11/2026), pela 14a da ADR 0037. A via B grava o passado no staging e nos fatos (nunca descartar), mas ele só conta depois da resposta à P-K757-1.

### 6. Troca da leitura, por base

`lerBloqueios` (`server/src/modulos/metricas/repositorio.ts:147-152`) lê **uma fonte só por base**, nunca as duas somadas:

- `tempos` quando a base já tem uma carga inicial com sucesso feita pelo coletor que lê `block_times` (`VERSAO_COLETOR` passa de `bm-f3/1` para `bm-f3/2`) e com início no máximo em `INICIO_DOS_DADOS`. Só assim todo card da base tem a lista lida.
- **A condição só vale com a retomada de mesma versão.** Hoje a carga inicial é retomável sem olhar a versão: `coleta.ts:327-332` retoma as páginas já lidas da última carga não concluída, e `coleta.ts:355-358` grava na linha nova o `VERSAO_COLETOR` atual. Uma carga começada em `bm-f3/1` e retomada depois do L1 fecharia com sucesso como `bm-f3/2`, com páginas sem `block_times`, e esses bloqueios sumiriam das métricas. Por isso o L1 (item 8) **exige a mesma `versao_coletor` para retomar**. Carga anterior de outra versão não é retomada: a carga recomeça do início, com páginas vazias e `iniciada_em` novo. Com isso, toda carga `bm-f3/2` com sucesso leu todas as páginas com `bm-f3/2`, e a condição acima basta.
- `comparacao` antes disso. A forma exata da consulta a `ctl_coleta` fica com o `node-backend`.
- Motivo de não trocar card a card: o incremental só relê o card modificado. Uma troca por card misturaria precisão diferente na mesma janela sem marca.

### 7. Mudança de critério (T2.6), com data marcada

- Versão nova em `packages/metricas/src/core/criterios.ts`, na lista `VERSOES_DA_BIBLIOTECA`: id `criterio-<data>-bloqueio-por-tempos`, com a data do dia da implantação (data do PR; a do merge corrige se escorregar, como na `VERSAO_CRITERIO_TENDENCIA_FLUXO_DADO_REAL`). A data é posterior ao `MARCO_ZERO_CRITERIO` (2026-11-19), então marca nos gráficos.
- Descrição: "início, fim e motivo do bloqueio passaram a vir do histórico de bloqueios do card no BusinessMap: instantes reais, inclusive bloqueios mais curtos que o intervalo entre coletas (antes, o instante da coleta que viu a mudança)".
- `afeta`: as métricas que leem `lerBloqueios`. Ponto de partida, a conferir pelo `node-backend` com a busca dos consumidores: `O1`, `O2`, `O5`, `O19`, `BLOQUEADOS`, `T10`, `T12`. Pelo mecanismo existente (`calibracao.ts:40-53`), essas métricas entram em 60 dias de calibração; nenhuma outra (princípio da 15a: versão só onde o valor muda).
- A correção vale para todo o período (regra U-1 da ADR 0016: correção de medição vale para todo o período, com a marca na data). A descrição da `VERSAO_CRITERIO_BLOQUEIO_COM_DADO_REAL` não é editada (histórico).
- Fragmento em `changelog.d/`.

### 8. Lotes de código (`node-backend`) e arquivos

| Lote | O que | Arquivos | Depende de |
|---|---|---|---|
| L1 coletor | `CAMPOS_TEMPO_BLOQUEIO`, a redução e a forma por chave em `registroCard` (item 2); `block_times` em `EXPAND_COLETA`; `VERSAO_COLETOR = 'bm-f3/2'`; validador de `expand` passa de `{0,4}` para `{0,5}`. **Retomada só de mesma versão:** `ultimaCarga` lê também `versao_coletor`, e `retomada` (`coleta.ts:328`) exige `versao_coletor = VERSAO_COLETOR` (item 6). **`fecharInterrompidas`** (`coleta.ts:220-226`) fecha a `em_andamento` de qualquer `versao_coletor`, não só da atual: a trava da fonte garante que nenhuma outra roda. Sem isso, uma execução `bm-f3/1` interrompida (incremental ou carga) ficaria `em_andamento` para sempre depois da troca de versão | `server/src/modulos/businessmap/allow-list.ts`, `coleta.ts` (linhas 21, 34-40, 220-236, 326-335), `server/src/plataforma/http.ts:56`. Testes: em `allow-list.test.ts`, `block_times` sai dos proibidos das linhas 17 e 32, mas **`comment` e `user_id` continuam na lista de PROIBIDOS** (a busca em profundidade das linhas 45-46 já cobre qualquer nível); a fixture traz, em cada item, `comment` com o marcador, `user_id`, uma chave desconhecida e `workflow_id`, mais um item com `comment` em forma de objeto e outro em forma de lista. Também em `allow-list.test.ts`: um caso por forma inválida do item 2 (id com letra, id de 11 dígitos, `start` de 41 caracteres, `start` sem padrão de data); o marcador ausente no registro, na serialização do hash e na mensagem de erro. Em `allow-list.qa.test.ts`: teste do validador de `expand` com 6 valores (aceita) e 7 (recusa). Em teste pg da coleta: carga `bm-f3/1` não concluída e execução `bm-f3/2` (não retoma, começa da página 1, `iniciada_em` novo); carga `bm-f3/2` não concluída e execução `bm-f3/2` (retoma, como hoje); incremental `bm-f3/1` `em_andamento` fechada como falha | leitura do `security-engineer` do item 2 (feita, aprovada com A1 a A3, todas incorporadas) |
| L2 migração | coluna `fonte` em `evt_bloqueio` e `fato_bloqueio`, com `down` | `server/migrations/00NN_bm_fonte_bloqueio.ts`, `server/src/plataforma/db/grants.ts`, `server/tests/pg/esquema.snapshot.json`, `migracoes.estatico.test.ts`, `bloqueio-colunas-grant.test.ts` e `.pg.test.ts`; `docs/architecture/data-model.md` (arquiteto) | nada (paralelo ao L1) |
| L3 derivação | `derivarBloqueiosPorTempos` (item 3); `gravarBloqueios` lê também `payload -> 'block_times'` e grava as duas fontes; `montarFatosBloqueio` leva a `fonte` | `server/src/modulos/businessmap/bloqueios.ts`, `projetor.ts:150-211`; testes da função pura (um caso por regra do item 3, inclusive `inicio_repetido` e `coluna_mudou` com o mesmo `id_origem`) e `server/tests/projetor-bloqueio.pg.test.ts` (o marcador do `comment` ausente nas notas e contadores `bloqueio_<nota>` da projeção) | L1 e L2 |
| L4 leitura e T2.6 | troca por base do item 6; versão do item 7 | `server/src/modulos/metricas/repositorio.ts:147-152`, `servico.ts:173`, `packages/metricas/src/core/criterios.ts`, `changelog.d/` | L3 |

- Em paralelo: o `qa-engineer` prepara os casos (marcador no `comment`, item aberto que some, bloqueio curto entre coletas, card arquivado bloqueado, troca de motivo, ordem dos itens não muda o hash, base sem a carga continua na via A).
- **Operação (dono ou `devops-engineer`, fora do código):** depois de L1 a L4 na `homolog`, a carga inicial `bm:coleta carga-inicial --inicio=2025-01-01` (o mesmo comando e o mesmo roteiro da C2 da ADR 0037, sem `--projetar`, seguida do incremental com `--projetar`), primeiro na homologação, depois na base real. Se a C2 da ADR 0037 ainda não rodou numa base, ela roda depois do L1 e serve aos dois. Uma C2 começada antes do L1 e não concluída não é retomada depois dele: recomeça do início (item 6), e a operação precisa contar com o tempo de uma carga inteira.
- L6 (arquiteto, depois da carga na homologação): leitura da comparação A × B da tabela de Leituras.

## Alternativas

- **Manter a via A (ADR 0029).** Recusada pelo dono (K-757 = a): perde bloqueio curto, erra a duração em até um dia e não tem o passado.
- **Tabela própria `stg_bloqueio`, uma linha por item (como as transições em `stg_revision`).** Recusada: exige a revisão 5 da ADR 0020 e a exceção ao item 3 da ADR 0022, migração e teste estrutural novos, para um array de 0 a 2 itens que já cabe reduzido no `payload` do card.
- **`GET /cards/{id}/blockReason` ou o histórico de revisões por card.** Recusada: uma chamada por card (cota) e, nas revisões, dado de pessoa (a P4 b da ADR 0037 foi recusada pela 14a por isso).
- **Somar as duas fontes ou escolher card a card.** Recusada: conta o mesmo bloqueio duas vezes, ou mistura precisões na mesma janela sem marca (item 6).
- **Apagar ou reescrever as linhas da via A.** Recusada: viola "nunca sobrescrever histórico"; a coluna `fonte` basta para a leitura escolher.
- **Fechar o item que some da lista no `coletado_em`.** Não adotada: seria decidir por inferência; fica a nota e a pergunta, se houver caso.

## Consequências

- **Melhora:** instantes reais de início e fim; bloqueios curtos aparecem; o histórico anterior à primeira coleta fica na base (conta depois da P-K757-1); nenhuma chamada a mais na API.
- **Piora:**
  - Na primeira coleta depois do L1, todo card coletado ganha uma versão nova no `stg_card` (a chave `block_times` muda o hash). Risco: uma `dim_card_versao` nova sem mudança de coluna. Oráculo do L3: teste pg em que a versão que só acrescenta `block_times` não cria linha em `dim_card_versao`, ou, se criar, as métricas que leem versões (E6, O26) dão o mesmo valor.
  - As métricas do `afeta` passam 60 dias em calibração.
  - Uma carga manual por base (a mesma da C2 da ADR 0037, se ainda não rodou).
  - Duas derivações rodando no projetor até a leitura L6 decidir aposentar a via A (cartão futuro).
- **A manter:** ADR 0020 inteira (o `comment` nunca entra), BusinessMap e Acelerato separados, horas úteis e corte pela biblioteca (T2.5), mínimo de amostra e marca da ADR 0039, nunca sobrescrever histórico.
- **Segurança (R-SEGURANCA):** gatilho "dado novo da API com texto livre na resposta" (`comment`). A leitura do `security-engineer` do item 2 foi feita e aprovou (`docs/security/112-k757-adr-0041.md`). Suas recomendações estão incorporadas: forma por chave (A1, item 2), lista reduzida a 5 chaves (A2, item 2) e `comment` e `user_id` mantidos entre os proibidos do teste (A3, L1). Sem coluna de pessoa nova, sem dependência nova.
- **Observabilidade:** as notas do item 3 (`inicio_invalido`, `inicio_repetido`, `coluna_mudou`, `fim_antes_do_inicio`, `motivo_ausente`, `motivo_codigo_invalido`, `bloqueio_sumiu_da_lista`, `is_blocked_diverge`) saem nos contadores `bloqueio_<nota>` do resultado da projeção, como hoje. A forma inválida na fronteira sai em `ctl_coleta_falha` (`tempo-bloqueio-forma-invalida`, item 2).
- **Perguntas ao dono (não se resolvem por inferência):**
  - **P-K757-1.** Com a via B, o histórico de bloqueios passa a contar a partir de `INICIO_DOS_DADOS` (01/01/2025) em vez de 01/11/2026? (a) manter 01/11/2026 (14a como está); (b) recomendado: mover para 01/01/2025 depois da carga na base, com versão T2.6 própria, porque o motivo da recusa da P4 b (pessoa no histórico de revisões) não se aplica à lista reduzida. Até a resposta, vale (a).
  - **P-K757-2** (só se a L6 achar casos): item em aberto que some da lista sem marco de saída fecha quando?

## Por que o existente não basta

Mecanismos novos: um campo reduzido no `stg_card` (`block_times`) e a coluna `fonte` em `evt_bloqueio` e `fato_bloqueio`.

- **`is_blocked` e `block_reason_id` (via A)** são o estado do card no instante da coleta, não o histórico. Por construção, `derivarBloqueios` só vê a mudança entre duas versões (`bloqueios.ts:41-68`); o bloqueio aberto e fechado entre duas coletas diárias não chega a nenhuma versão. A própria versão T2.6 em vigor declara a limitação (`criterios.ts:165`).
- **`block_reason` e `current_block_time`** são do bloqueio atual; não trazem bloqueio encerrado.
- **`stg_revision` (transições)** guarda coluna, não bloqueio.
- **Sem a coluna `fonte`**, a leitura não distingue as duas derivações: somaria o mesmo bloqueio duas vezes, e apagar a via A viola o append-only.
- **Evidência de execução:** relatório de forma do spike F1 de 2026-11-26T12:53:54Z (saída bruta fora do repositório, `~/metricas-dspd-spike-bm/2026-11-26T12-53-54-098Z/`; resumo na §4.4a): `block_times` presente em 175 de 175 cards, 10 itens, cada um com `start`, `end` e `reason_id`. Nesta sessão não houve shell; nada foi reexecutado.

## Critério de reversão

Na leitura L6 (homologação, depois da carga), mais de 5% dos bloqueios da via A com início a partir de 01/11/2026 sem item correspondente em `block_times` (mesmo card, `start` entre a coleta anterior e a coleta que viu a abertura). Isso mostra que a lista não é o histórico completo: a leitura volta para `comparacao` e a decisão volta ao dono.

## Leituras

| Data | Medida | Veredito (manter, ajustar, reverter) |
|---|---|---|
| depois da carga na homologação (L6) | % de bloqueios da via A desde 01/11/2026 sem item em `block_times`; contagens das notas `bloqueio_sumiu_da_lista`, `is_blocked_diverge`, `inicio_repetido` e `coluna_mudou` e das falhas `tempo-bloqueio-forma-invalida`; formato e fuso lidos de `start` e `end` (confirmam ou ajustam o padrão do item 2) | pendente |
| depois da carga na base real | as mesmas medidas | pendente |
| implantação + 60 dias | fim da calibração das métricas do `afeta`; decisão de aposentar a via A no projetor | pendente |
