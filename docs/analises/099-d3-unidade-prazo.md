# 099 · D3: onde guardar a unidade (corrido ou útil) de cada prazo de `ref_alvo_prioridade`

Etapa E3.16 (software-architect), pedido 099. Público: node-backend (D3), tech-lead, qa-engineer, security-engineer. Base lida: worktree `/home/rodrigoisensee/MetricasDSPD-052g` (branch `feature/099-d3-alvo-prioridade`). Nenhuma consulta à base real.

## Contexto (o que o código tem hoje)
- Tabela: `dspd_ac.ref_alvo_prioridade (prioridade, vigente_de, vigente_ate, prazo_pa_horas_uteis numeric(8,2), prazo_r_horas_uteis numeric(8,2))`, chave `(prioridade, vigente_de)`, índice único da vigente (`server/migrations/0009_ac_projecoes_referencia.ts:31-33`, `refVigencia`). **0 linhas na base real** (Q29 do 064; brief do node-backend-2). Seed do modo mock grava linhas (`server/src/plataforma/db/seed.ts:153-156`).
- Leitura: `lerAlvos` lê só a vigente (`server/src/modulos/metricas/repositorio.ts:129, 166-169`); `montarBaseAC` converte para `AlvoPrioridade { prioridade, primeiro_atendimento_horas, restauracao_horas }` (`server/src/modulos/metricas/mapa.ts:180-183`).
- Biblioteca: o índice do Acelerato mede `primeiroAtendimentoHU` e `restauracaoHU` (menos as pendências) só com o calendário de expediente (`packages/metricas/src/acelerato/indice.ts:67-94`); o S1 compara a mediana com `alvoHoras` sem unidade (`packages/metricas/src/acelerato/s1.ts:33-69`). A biblioteca **já tem** o calendário corrido: `calendarioCorrido(cal)` e `horasUteisEntre` em modo `corrido` = `(fim - inicio) / MS_HORA` (`packages/metricas/src/core/calendario.ts:73-75, 245-248`).
- Grants: `dspd_ref` tem `SELECT, INSERT` e só `UPDATE (vigente_ate)` nas `ref_`; `dspd_api` tem `SELECT` na tabela inteira (`server/src/plataforma/db/grants.ts:111-117`). Valor gravado em `ref_` nunca é alterado: mudança = nova vigência.
- Decisões do dono que valem aqui: Q-099-5a (os 10 prazos do PROC 30.000.010 v002 num arquivo versionado) e Q-099-11 (P1 primeiro atendimento e restauração e P2 primeiro atendimento em tempo corrido; os outros sete em tempo útil; o arquivo guarda a unidade por célula; versão de critério T2.6 com `afeta = ['S1']`, exceção à D-3; reabre se a reconciliação com `sla_pa_tempo_min` e `sla_r_tempo_min` mostrar que o Acelerato mede P1 e P2 em tempo útil).

## Alternativas
| | Desenho | Avaliação |
|---|---|---|
| (a) | Migração nova: `unidade_pa` e `unidade_r` com `CHECK IN ('corrido','util')` | **Escolhida, com um ajuste** (renomear as colunas de prazo, abaixo). A unidade fica na mesma linha e na mesma vigência do valor: trocar a unidade é nova vigência, nunca UPDATE (o `dspd_ref` nem tem esse privilégio). Sem GRANT novo. |
| (b) | Prazo em minutos mais unidade, trocando as colunas `*_horas_uteis` | Descartada. Os 10 prazos cabem em `numeric(8,2)` de horas (15 min = 0,25 h e 30 min = 0,50 h, exatos); minutos só mudariam a escala da biblioteca, do contrato (`alvoHoras`) e da web, sem ganho. Troca de tipo e de escala em coluna lida pela API é mais risco do que o problema pede. |
| (c) | Unidade só no arquivo versionado, sem coluna | Descartada. A API lê o alvo da base (`lerAlvos`), não do arquivo; a biblioteca ficaria sem a unidade ou leria o arquivo em tempo de execução (duas fontes para um critério). Uma troca de unidade não deixaria rastro na vigência da base (T2.6 e "nunca sobrescrever histórico" pedem a unidade junto do valor que ela qualifica). |
| (a) sem renomear | Só acrescentar as unidades | Descartada: `prazo_pa_horas_uteis = 4` com `unidade_pa = 'corrido'` é uma coluna que mente sobre o próprio conteúdo; o próximo leitor erra o cálculo. |

## Decisão
**(a) com renomeação**, numa migração nova `server/migrations/0036_ac_alvo_prioridade_unidade.ts`:
1. `ALTER TABLE dspd_ac.ref_alvo_prioridade RENAME COLUMN prazo_pa_horas_uteis TO prazo_pa_horas` e `prazo_r_horas_uteis TO prazo_r_horas` (só metadado; nenhum valor reescrito).
2. `ADD COLUMN unidade_pa text NOT NULL DEFAULT 'util' CHECK (unidade_pa IN ('corrido','util'))`, idem `unidade_r`; em seguida `ALTER COLUMN ... DROP DEFAULT` (linha nova tem de dizer a unidade; o carregador nunca omite). O `'util'` das linhas que já existirem não é inferência: é o que o nome da coluna `*_horas_uteis` declarava sobre elas (na base real são 0 linhas; nas bases de teste são as do seed).
3. `down`: recusa (`RAISE EXCEPTION`, molde da 0035) se houver linha com unidade `corrido`, para não perder a informação em silêncio; senão tira as duas colunas e volta os nomes.
4. Unidade em horas: os prazos em dias úteis vão em horas pelo dia útil de 8 h (P3 2 dias = 16 h; P4 5 dias = 40 h; P5 1 dia = 8 h e 10 dias = 80 h), a mesma convenção de `ALVOS_PADRAO` e do calendário (`horasPorDia` = 8). O arquivo traz o valor já em horas e o texto do PROC ao lado, para conferência; o carregador não converte.
5. Fora deste lote: o `CHECK (prazo > 0)` da auditoria (`docs/architecture/auditoria-banco.md`, I7) fica onde está; o carregador valida `> 0` no esquema do arquivo.

### Carregador (evolui o existente, sem entrada nova)
- Arquivo `docs/architecture/fontes/acelerato-alvos.json`: `versao: 1`, `fonte: "PROC 30.000.010 v002"`, `versao_criterio { descricao, motivo }` (cita Q-099-5a e Q-099-11), e 5 linhas `{ prioridade, primeiro_atendimento: { horas, unidade, texto_proc }, restauracao: { horas, unidade, texto_proc } }`. Conjunto fechado P1 a P5, sem repetição, unidade só `corrido` ou `util`, horas `> 0`; arquivo inválido é recusado inteiro antes de gravar (molde de `calendario.ts`, zod `.strict()`, `textoSeguro`).
- Módulo `server/src/modulos/referencia/alvos-acelerato.ts` (molde de `calendario.ts`: `analisar` → `planejar` puro → `sincronizar` numa transação). Prioridade sem vigente: `INSERT`. Vigente igual (valor e unidade): nada. Vigente diferente: `UPDATE (vigente_ate)` na vigente e `INSERT` da nova, com data posterior à última vigência (senão recusa). Com mudança, registra uma `ref_versao_criterio` (domínio `acelerato`, referência `099:alvos:<sha256>`, idempotente pela referência) e `ref_versao_criterio_metrica` só com `S1`, como a Q-099-11 manda.
- Chamado pelo `ac:ref-sync` existente (`server/src/entradas/ref-sync-ac.ts`), depois do `sincronizarDominio`, com o mesmo papel `dspd_ref` e a mesma saída só de contagens e hash. Sem script novo no `package.json`.

### Efeito na biblioteca (T2.5: o tempo corrido também sai do `core`)
- `packages/metricas/src/acelerato/modelo.ts`: `type UnidadePrazo = 'corrido' | 'util'`; `AlvoPrioridade` ganha `unidade_primeiro_atendimento` e `unidade_restauracao` (obrigatórios). `ALVOS_PADRAO` passa a ter as unidades da Q-099-11 (o mock segue a regra decidida; testes do S1 que mudarem de número mostram o efeito e entram no lote).
- `packages/metricas/src/acelerato/indice.ts`: além de `primeiroAtendimentoHU` e `restauracaoHU`, mede `primeiroAtendimentoHC` e `restauracaoHC` com `horasUteisEntre(..., calendarioCorrido(cal))`. As pendências da restauração corrida são descontadas no mesmo relógio corrido, no mesmo laço das etapas (subtrair pausa útil de duração corrida misturaria unidades). Custo: uma subtração por intervalo, O(n) como hoje; sem efeito no orçamento da ADR 0003.
- `packages/metricas/src/acelerato/s1.ts`: `classe(...)` escolhe o campo pela unidade do alvo daquela célula e devolve a unidade junto (`unidade`), sem cálculo de tempo próprio.
- `packages/contratos/src/schemas.ts:619`: a classe do S1 ganha `unidade: z.enum(['corrido','util'])` ao lado de `alvoHoras` (aditivo). O rótulo da web (`web/src/features/sustentacao/formatar.ts:12`, `fmtTempoPrioridade` escreve "úteis" para P1 a P3) fica para o D4, com `react-frontend` e `ux-designer`: o S1 só publica no mapa real no D4, e até lá só o modo mock mostraria P1 com rótulo errado.

## Arquivos que o node-backend toca (D3)
Novos: `server/migrations/0036_ac_alvo_prioridade_unidade.ts`; `server/src/modulos/referencia/alvos-acelerato.ts` (e o export em `server/src/modulos/referencia/index.ts`); `docs/architecture/fontes/acelerato-alvos.json`; testes do carregador (unitário do `planejar` e `.pg` do `sincronizar`) e da migração (up, down com e sem linha corrida).
Alterados: `server/src/entradas/ref-sync-ac.ts`; `server/src/modulos/metricas/repositorio.ts` (`LinhaAlvo`, `lerAlvos`); `server/src/modulos/metricas/mapa.ts` (`montarBaseAC`); `server/src/plataforma/db/seed.ts` (`refAlvo` com colunas novas); `packages/metricas/src/acelerato/modelo.ts`, `indice.ts`, `s1.ts` e `acelerato.test.ts`; `packages/contratos/src/schemas.ts`; testes `server/tests/pg/esquema.snapshot.json`, `server/tests/base-duble.ts`, `server/tests/metricas.mapa.test.ts`, `server/tests/limpar-seed.pg.test.ts` (INSERT com os nomes novos); `docs/architecture/data-model.md` (linha da `ref_alvo_prioridade`); `docs/especificacao/domain/support/priority-target.md` (P2 primeiro atendimento também corrido). Sem mudança: `grants.ts` (grant por tabela já cobre as colunas), `limpar-seed.ts` (chave igual), `packages/mock` (usa só as horas).

## Segurança
**Gatilho: sim (banco).** Migração em tabela lida pela API e escrita em `ref_` pelo `dspd_ref`. Sem GRANT novo, sem dado de pessoa (arquivo e colunas só com prioridade, horas e unidade), sem dependência nova, sem script novo no `package.json`. Pede o parecer do `security-engineer` no D3.

## ADRs
Nenhuma ADR muda de decisão. A ADR 0027 dizia que o plantão em horas corridas (briefing 4.2) ficava provisório no código até decisão: a Q-099-11 é essa decisão para o S1, e cabe uma linha de leitura nela quando o D3 entrar (sem trocar o calendário por domínio: o relógio corrido deriva do calendário `acelerato/sustentacao`, mesmo fuso). A ADR 0016 segue com a limitação já registrada: a API compara todo chamado com o alvo vigente, não com o da data de abertura; a versão de critério T2.6 marca a quebra no gráfico. Afrouxa alguma regra ou controle: não.

## Por que o existente não basta
As colunas `prazo_*_horas_uteis` só guardam a quantidade, e o nome fixa a unidade em útil (`esquema.snapshot.json:138-139`); não há onde gravar "corrido" por célula, que é o que a Q-099-11 manda. O carregador não é mecanismo novo: entra no `ac:ref-sync` e copia o molde do `calendario.ts`.

## Riscos e pontos abertos (não decididos aqui)
- **VISAO_GERAL** também lê `config.alvos` (`server/src/modulos/metricas/servico.ts:40`). A Q-099-11 marca só o S1; se a Visão geral exibe número do S1, o QA confere se a marca T2.6 chega a ela pelo S1. Se não chegar, volta ao dono (não se acrescenta métrica ao `afeta` por inferência).
- **Jornada provisória (P2):** se o dia útil deixar de ter 8 h, os prazos em dias úteis gravados em horas ficam desatualizados; a correção é nova vigência no arquivo, nunca UPDATE.
- **Reabertura da Q-099-11:** se a reconciliação mostrar o Acelerato medindo P1 e P2 em tempo útil, basta trocar as unidades no arquivo (nova vigência e nova versão de critério), sem migração. É a vantagem do desenho (a) sobre o (c).

## Critério de reversão
Rever este desenho se aparecer prazo numa terceira unidade (por exemplo, dias corridos) ou numa granularidade que `numeric(8,2)` de horas não represente exatamente; o sinal é o esquema do arquivo recusar um prazo do PROC.

## Ordem
D3 (este desenho) → parecer de segurança e QA do D3 → D4 (S1 no mapa real, rótulo da unidade na web com `react-frontend` e `ux-designer`). Merge do D3 depois da release 101, como o pedido já diz.
