---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-corte-2026
commit: 27169e8c3779a017479b680ff7f16e030d93457b
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-22
---

# Review da ADR 0037 do corte geral de dados (pedido 112, E1.409)

Esta instância não escreveu a ADR. Revisei o diff `f443f5f3..6f0668ff` da branch `docs/112-corte-2026`, na worktree `corte-2026`:

- `docs/architecture/adr/0037-corte-geral-de-dados-2025.md`;
- `docs/architecture/regras-metricas.md` (propriedade 7 e a seção "Corte geral de dados");
- `docs/architecture/112-corte-2026.md`.

Conferi tudo contra as decisões do dono de 22/11 no `## Decisões` do pedido: B 06:04, a troca 06:15, a carga 06:16, 7a, 8a, 9A, 12a, 13a, 14a, 15a e 17a. As afirmações de código foram conferidas na mesma árvore e na ponta de `origin/feature/112-k569-reconciliacao-corte` (`2d8a461f`). O diff é só texto, então não rodei suíte nem mutante.

## Parecer

**Aprovado na volta 1 (`27169e8c`), na seção Revalidação.** A primeira rodada (`6f0668ff`) foi **reprovada**: havia dois achados bloqueantes, ambos de uma linha de texto. São defeitos provados em instruções que a C4 e o K-569 vão seguir à letra. O resto está conforme.

- **Nada foi decidido além do que o dono decidiu: confere.**
  - P1 = 8a, P2 = 9A, P3 = 13a, P4 = 14a, P5 = 12a, P6 = 15a. O conteúdo da 15a é a opção b do inventário, e o `## 9` registra "P6 = b (15a)".
  - A troca para 01/01/2025 (06:15) está aplicada a 7a, 8a e 9A.
  - Carga do passado (06:16) e base-alvo na ordem homologação e depois base real (17a): conferem.
  - "Rodar sem `--projetar`" faz parte da opção a da P4, que o dono escolheu na 14a.
  - O que a ADR acrescenta é derivação técnica, sem regra nova de negócio:
    - a data de referência limitada ao corte, em C5: abaixo de 25/03/2025 a 9A já não deixa a estatística sair, e antes de 01/01/2025 não há dado;
    - o padrão de recarga como o menor entre hoje − 12 meses e o corte;
    - divergência de 2025 antes da carga tratada como pendência.
- **Constante única: confere.**
  - `INICIO_DOS_DADOS` fica em `packages/metricas/src/core/criterios.ts` e é dia civil de Brasília. O instante `2025-01-01T03:00:00Z` sai de uma função derivada, no molde de `DATA_BLOQUEIO_COM_DADO_REAL` (`criterios.ts:148`).
  - O servidor resolve a biblioteca por `workspace:*` e já importa `@metricas-dspd/metricas/core` (`plataforma/db/seed.ts:3`, `apontamento/servico.ts:5`).
  - O oráculo do literal tem defeito: A1.
- **A janela da 9A: confere.**
  - `inicioDaJanela` usa `fim − 84 + 1` (`core/janela.ts:21-23`). A primeira data de referência com janela cheia é 25/03/2025.
  - `janelaDeslocada(janela, 12)` (`e1.ts:43`, `janela.ts:45-48`) leva a comparação anual do E1 a 25/03/2026. As duas datas da ADR estão certas.
- **Efeito no K-569: concordo, com uma correção de premissa (A2).**
  - A constante sai de `referencia/cortes.ts` e de `referencia/index.ts`, e o teste `varredura-businessmap.test.ts:4,389-390` passa a importar da biblioteca.
  - A fronteira passa de `2025-01-01T00:00:00Z` (`filtroDeData`, `varredura.ts:191`) para `03:00Z`.
  - Os casos de borda do teste estão hoje em `2024-12-31T23:59:59Z` e `2025-01-01T00:00:00Z` (`:351-360`). Com o instante novo, o card de `00:00:00Z` sai do recorte. O teste precisa trocar esses valores para `2025-01-01T02:59:59Z` (fora) e `2025-01-01T03:00:00Z` (dentro), como a ADR pede no item 3.
  - O parecer já aprovado do K-569 não cobre essa mudança. Ela muda o patch, e o K-569 volta ao review e ao QA (R-REVIEW).
  - Recomendo que o próprio K-569 crie a constante, como a ADR sugere. Assim o servidor não chega à `develop` com uma segunda data.
- **E1 "insuficiente" com o motivo "carga do passado pendente": concordo que é aplicação, não pergunta ao dono.**
  - Pela 14a, cada dado vale a partir do próprio início, com o motivo. O início real dos arquivados e descartados é o `inicio_carga`.
  - Pela 9A, a estatística não sai quando a janela não está coberta pelo dado.
  - Hoje (22/11/2026), a janela anterior do E1 (30/08 a 22/11/2025) começa antes do `inicio_carga` (cerca de 01/11/2025). Nela faltam os projetos entregues e arquivados antes da carga. Publicar a comparação seria comparar com um ano subcontado.
  - A condição não cria limiar nem regra nova e se desfaz sozinha depois da C2.
  - Ressalva: a mesma condição vale para qualquer estatística cuja janela cruze o `inicio_carga`, não só para o E1. Hoje nenhuma outra janela padrão cruza (inventário, §2.2). A C4 deve tratá-la como regra da 14a, e não como exceção do E1. Fica como recomendação, sem bloquear.
- **Risco r5: o tratamento está certo, mas o alcance está curto (A4).**
  - Levar a dúvida ao dono antes da implementação, sem inferir, está conforme o CLAUDE.md.
  - No código de hoje, o Acelerato não tem retrato. Ele tem métricas cujo evento é o encerramento: S2 conta pelo dia de fechamento (`s2.ts`), O17 conta incidentes encerrados (`o17.ts:16,39`) e S9 conta pendências encerradas (`s9.ts:56`).
  - Para essas métricas, a 8a admite duas leituras: "abertura para chamados" ou "entrega para tempo e vazão". A ADR fixa "abertura" para todo o Acelerato (`:43`; regras `:199`), que é a letra da decisão. Mesmo assim, é o mesmo tipo de dúvida do r5.
  - O impacto é pequeno: só chamado aberto em 2024 e fechado em 2025, e só com período de 2025.
- **Número 0037: confere.** A `develop` termina na 0036 (`0036-campo-novo-em-resposta-fechada.md`), e nenhuma outra branch remota tem 0037. Conferi pelas refs locais; o `fetch` não roda nesta worktree, que é só de leitura.
- **Critério de reversão, leituras e "Por que o existente não basta": presentes.** Não há afrouxamento. Segurança: o gatilho (mais worklog pseudonimizado) vai ao `security-engineer` na C1.

## Detalhe dos bloqueantes

- **A1.** `packages/metricas/src/core/calendario.ts:28` tem `'2025-01-01'` em `FERIADOS_NACIONAIS`, o feriado de Confraternização. Com o oráculo como está, a C4 teria de falhar o próprio oráculo ou tirar o feriado. Sem o feriado, o tempo útil dos itens de 2025 sai errado. Correção: excluir a lista de feriados do oráculo, ou trocá-lo por "nenhuma outra declaração de data de corte (`INICIO_DOS_DADOS` ou equivalente) fora de `criterios.ts`".
- **A2.** A varredura do K-569 não manda `archived_from` nem `discarded_from` à API.
  - `lerQuadro` lê todos os cards dos três estados sem filtro de data (`varredura.ts:116-117`) e aplica o corte no processo (`dentroDoRecorte`, `:75-77,127,147-148`).
  - O conjunto `todos` decide a exclusão (`:220-222`).
  - Se o texto for seguido à letra, a API passa a filtrar em `03:00Z`. Depois da C2 (`--inicio=2025-01-01`, meia-noite UTC), os cards arquivados entre `00:00Z` e `03:00Z` de 01/01/2025 estão na base e não voltam da API. A varredura os marcaria como excluídos, uma exclusão falsa de card arquivado.
  - Correção: "usa o mesmo instante nos dois lados da contagem: o recorte da leitura da API, feito no processo, e a contagem na base. A varredura continua lendo a API sem filtro de data, porque a presença depende da lista inteira."

## Achados

- A1 (bloqueante) docs/architecture/adr/0037-corte-geral-de-dados-2025.md:26 · O oráculo do literal `2025-01-01` já falha na base: `core/calendario.ts:28` o tem em `FERIADOS_NACIONAIS`. Excluir os feriados do oráculo ou conferir só a declaração da data de corte.
- A2 (bloqueante) docs/architecture/adr/0037-corte-geral-de-dados-2025.md:29 · A varredura não manda `archived_from`/`discarded_from` à API: lê tudo e corta no processo (`varredura.ts:116-127`). Filtrar na API tira cards de `todos` e gera exclusão falsa (`:220-222`).
- A3 (recomendado) docs/architecture/adr/0037-corte-geral-de-dados-2025.md:114 · `normalizador.ts:3` importa `/businessmap`, não `/core`. Citar `plataforma/db/seed.ts:3` ou `apontamento/servico.ts:5`.
- A4 (recomendado) docs/architecture/adr/0037-corte-geral-de-dados-2025.md:141 · Estender o r5 às métricas do Acelerato contadas pelo encerramento (S2, O17, S9 e as que a C4 achar) e levá-las ao dono na mesma pergunta.
- A5 (recomendado) docs/architecture/regras-metricas.md:164 · Nos retratos o evento é o estado de hoje, e o caso de 31/12/2024 não se constrói. Declará-los como exceção nominal (`:154`), com o motivo, ou dizer o que o teste afirma.

## Revalidação

Na volta, a revalidação lê só o delta de A1 e A2 (`:26` e `:29` da ADR). Os recomendados viram cartão depois do merge, salvo se o autor os corrigir na mesma volta.

### Volta 1 (`27169e8c`): aprovado

Li só o delta de `forge-check parecer delta docs/reviews/112-corte-adr-0037.md`, intervalo `6f0668ff..27169e8c`, nos três arquivos: a ADR 0037, `regras-metricas.md` e `112-corte-2026.md`. As citações de código foram conferidas na worktree e na ponta de `origin/feature/112-k569-reconciliacao-corte` (`be683281`). O diff é só texto, então não rodei suíte nem mutante.

- **A1, resolvido.** O oráculo agora tem três partes (ADR `:26-29`).
  - Rodei as duas buscas na árvore. A da declaração ainda não acha nada, porque a constante nasce na C4 ou no K-569. A do literal acha só `core/calendario.ts:28`, e esse arquivo fica fora pela exclusão nominal.
  - Na ponta do K-569, o único literal fora de teste é `referencia/cortes.ts:9`. O item 3 da ADR já manda esse arquivo perder a constante.
  - O feriado de Confraternização fica como está.
  - O oráculo ficou mais estrito que o anterior, porque comentário também conta. Um comentário cita a constante pelo nome, sem a data, e isso é coerente.
- **A2, resolvido.** A ADR `:32-33` fala em corte no processo, com o instante de 03:00 UTC nos dois lados, e a API segue sem filtro de data.
  - As citações conferem: a leitura dos cards é `varredura.ts:116-117`, sem `archived_from`; `dentroDoRecorte` está em `:127` e `:148`; o conjunto `todos` decide a exclusão em `:220-222`.
  - O cenário da exclusão falsa entre 00:00 e 03:00 UTC está descrito. O oráculo inclui dois casos: a leitura sem parâmetro de data e o card arquivado às 01:00 UTC, que não pode ser marcado como excluído.
  - As bordas `02:59:59Z` e `03:00:00Z` substituem as de hoje, que conferem em `server/tests/varredura-businessmap.test.ts:351-360`, e o import de `:4` e `:389-390` passa para a biblioteca.
  - A volta do K-569 ao review e ao QA está registrada. `regras-metricas.md` (Reconciliação) diz o mesmo.
- **A3, resolvido.** `plataforma/db/seed.ts:3` e `apontamento/servico.ts:5` são os mesmos que a primeira rodada conferiu.
- **A4, resolvido como pergunta, sem decisão.** A P7 está aberta ao dono, com as opções a e b e a recomendação b do arquiteto, sem escolha no texto.
  - Conferi as citações nos arquivos: `s1.ts:34`, `s4.ts:33`, `s6.ts:25`, `s11.ts:37`, `s12.ts:78`, `o17.ts:29`, `ei.ts:46-47` e `s7.ts:29,33` usam `data_finalizado`; `s9.ts:30` e `s10.ts:31` usam a saída da etapa; `s3`, `s5` e `s8` usam `aberto_em`.
  - O bloqueio fica parcial: só a parte dessas métricas na C4 espera a resposta.
  - A ressalva da C0 é aritmética, não inferência: com o menor `aberto_em` depois do corte, as duas opções dão o mesmo número. A pergunta continua com o dono.
- **A5, resolvido.** A propriedade 7 traz os retratos como exceção nominal, com o motivo e o que o teste afirma (item aberto com a idade inteira). A C4 confere a lista contra o código, e uma exceção órfã falha.
- **Ressalva do "insuficiente", resolvida.** O item 7 da ADR, a C5 do inventário e `regras-metricas.md` tratam o caso como regra da 14a: qualquer estatística cuja janela cruze o menor `inicio_carga` da fonte, e hoje só a comparação anual do E1 cruza. Não é exceção do E1, e nada foi decidido além da 9A e da 14a.

Não há achado novo. Nenhuma decisão de negócio foi tomada por inferência, e o BusinessMap e o Acelerato continuam cortados cada um nos próprios itens.
