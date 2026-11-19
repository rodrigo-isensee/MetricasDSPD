---
contrato: 0
---
# 110 E2.310: contrato da Visão geral com Equipe por fonte (E8 restante do 097)

Desenho do `software-architect` para o pedido 110, em 2026-11-19. Público: Jarvis, `node-backend`, `react-frontend`, `qa-engineer`, `ux-designer`, `tech-lead` e o dono (seção 1).

Entrada: especificação de UX `docs/ux/110-e8-equipe-visao-geral-apontamento.md` (E2.309, seção 4 "O que precisa do back"). Decisão do dono que este texto segue: **P-110-37** (2026-11-19 08:56, "A"): Estratégico sem filtro Equipe, com a exceção declarada na tela; Catálogo, Dados, Preferências, Ajuda e 404 sem o filtro; o Apontamento recebe e devolve a equipe.

Código lido na worktree `~/MetricasDSPD-wt/105-k412-porte`, com o conteúdo da `develop` em `d6b64938b`. Esta sessão não tem shell: nada foi executado nem medido, nenhum `.env` foi lido e nenhum commit foi feito. Toda afirmação sobre o código abaixo é `lido`, com arquivo e linha.

**Afrouxa?** Não. Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai ou muda. BusinessMap e Acelerato continuam em cálculos separados, sem número por equipe e com o piso de 20 itens. O filtro é um **recorte**, não uma segmentação: `segmentacao` da `VISAO_GERAL` em `packages/metricas/src/core/regras.ts:890` continua `[]`. Não é mudança de critério de cálculo (T2.6): sem filtro, o resultado de cada indicador fica igual ao de hoje. Por isso não há versão de critério nova.

**Mecanismo novo?** Não. Nenhum hook, regra, ferramenta, agente ou coluna de banco. Entram dois parâmetros de consulta numa rota que já existe, com o mesmo validador do `equipe` de hoje.

## 1. O que o dono precisa saber antes do código

**A Visão geral não tem dado real hoje.** `VISAO_GERAL` não está em `METRICAS_ORIGEM_REAL` (`packages/contratos/src/origem.ts:12-99`). O teste `origem.test.ts:156-160` fixa que ela "segue mock". Assim, a API real responde "sem dado real" com o motivo `MOTIVO_FONTE_REAL_NAO_DEFINIDA` (`server/src/modulos/metricas/servico.ts:283-284`), sem ler a base. Consequência: depois desta entrega, o filtro por fonte funciona no modo mock (homologação com base fictícia, testes, e2e) e na tela. Na produção ele só mostra número quando a Visão geral entrar no mapa real. Essa é outra decisão, a "V-1" citada em `servico.ts:40`, e fica fora deste contrato.

Recomendação: seguir com esta entrega. O custo é pequeno, o contrato fica pronto para a V-1 e a decisão P-110-37 já está tomada. O Jarvis leva o fato ao dono junto com o aviso de entrega, para ninguém esperar ver o filtro com dado real em produção. Não é pergunta que bloqueia o código.

## 2. Contrato da rota

`GET /api/v1/metricas/VISAO_GERAL`. Mesma rota, mesmo cabeçalho de cache (`private, max-age=60`) e mesmo corpo "sem dado real" fora do mapa real.

### 2.1 Parâmetros

| Parâmetro | Tipo | Obrigatório | Regra |
|---|---|---|---|
| `dataReferencia` | data ISO | não | Como hoje. |
| `equipeFluxo` | CSV de slugs | não | Equipes do **BusinessMap** (ids de `GET /api/v1/referencia/opcoes/businessmap`, campo `equipes[].id`). Validador `idSlug` de `server/src/modulos/metricas/schemas.ts:10`. No máximo 50 itens. Ausente ou vazio = todas. |
| `equipeSustentacao` | CSV de slugs | não | Equipes do **Acelerato** (ids de `.../opcoes/acelerato`). Mesmo validador. No máximo 50 itens. Ausente ou vazio = todas. |

- O esquema continua `.strict()`. `equipe`, `sust_equipe`, `setor`, `tipo`, `sistema`, `prioridade`, `periodo`, `de` e `ate` reprovam com 400, como qualquer parâmetro desconhecido. A Visão geral não tem um `equipe` sem fonte: um nome único deixaria a fonte implícita e abriria caminho para misturar as duas listas.
- Os nomes da API são diferentes dos da URL da web (`equipe` e `sust_equipe`, CA-110-E8-9). A página faz a tradução (seção 5). A URL da web segue a convenção dos painéis; a API diz a fonte no próprio nome.
- O limite de 50 por lista é o mesmo do `equipe` do Apontamento (`packages/contratos/src/apontamento.ts:149`). Ele limita o tamanho da chave de cache. Não afrouxa nada: hoje a rota não aceita lista alguma.
- Slug válido que não existe na base não dá erro. O recorte fica vazio e cada indicador sai como hoje sai com amostra zero ("insuficiente" ou 0 de 0). A web só manda slugs presentes nas opções (CA-110-E8-16).

### 2.2 Tipo de filtro no pacote `contratos`

```ts
/** Visão geral (110 E8, P-110-37): uma lista por fonte, nunca somadas; ausente ou vazia = todas. */
export type FiltrosVisaoGeral = { equipeFluxo?: string[]; equipeSustentacao?: string[] }
// ContratoMetricas: VISAO_GERAL: Par<FiltrosVisaoGeral, ResultadoVisaoGeral>
```

Os dois campos são opcionais, então `useMetrica('VISAO_GERAL', {})` continua compilando. Do lado do tipo de filtro, a mudança é aditiva.

### 2.3 Onde cada lista atua

| Parte da resposta | Fonte | Recorte por equipe | Janela (sem mudança) |
|---|---|---|---|
| Nível `operacional` (O2, O1, BLOQUEADOS) e os alertas O2, O1, O10, O12 | BusinessMap | `equipeFluxo` | 12 semanas |
| Nível `tatico` (T2, T4, T9) e os alertas T2, T4, T9 | BusinessMap | `equipeFluxo` | 12 semanas |
| `esperaInvisivel` FL1 e FL2 | BusinessMap | `equipeFluxo` | 12 semanas |
| Nível `estrategico` (E2, E3), alertas E2 e E3, `esperaInvisivel` FL3 | BusinessMap | **nunca** (exceção declarada, P-110-37 P1) | 12 meses |
| Nível `sustentacao` (S2, S1, S2_P1), alertas S2 e S1, `esperaInvisivel` SUST | Acelerato | `equipeSustentacao` | 6 meses |

Na biblioteca, `calcularVisaoGeral(bm, ac, f)` monta `FiltrosFluxo` com `equipe: f.equipeFluxo ?? []` só para o filtro de 12 semanas (`f12s`, `packages/metricas/src/visaoGeral.ts:44`). O filtro de 12 meses (`f12m`) continua com `equipe: []`. `FiltrosSustentacao` recebe `equipe: f.equipeSustentacao ?? []`. `equipeFluxo` nunca chega ao contexto do Acelerato, e `equipeSustentacao` nunca chega ao do BusinessMap. O despacho em `packages/metricas/src/calcular.ts:101` passa a entregar `f`. Todo cálculo continua nas funções que já existem (T2.5). A Visão geral não ganha conta própria.

**Correção da janela da Sustentação:** o protótipo em texto da UX diz "Sustentação: todas as equipes · últimas 12 semanas". O código usa 6 meses (`visaoGeral.ts:30`, `periodo: { tipo: '6m' }`), e o exemplo do contrato mostra 2026-04-10 a 2026-10-09 (`docs/contratos/metricas/VISAO_GERAL.md:320`). O contrato não muda a janela. A web monta o texto de recorte com `recortes.*.inicio/fim` da resposta, nunca com "12 semanas" fixo.

### 2.4 Resposta: o que muda

Só entra um campo novo, `recortes.equipes`, que diz qual equipe foi aplicada em cada fonte (CA-110-E8-7):

```ts
recortes: {
  fluxo: Intervalo, estrategico: Intervalo, sustentacao: Intervalo,   // como hoje
  /** 110 E8: slugs aplicados, sem repetição e em ordem; [] = todas as equipes (sem recorte). Só id, nunca nome de pessoa. */
  equipes: { fluxo: string[]; sustentacao: string[] },
}
```

- O Estratégico não tem lista de equipes de propósito: ele nunca é recortado. A nota "Não recortado por equipe: projetos envolvem várias equipes." é texto fixo da web, não vem da resposta.
- A resposta distingue os dois casos que a UX pediu:
  - **Sem recorte:** `recortes.equipes.<fonte>` vazio.
  - **Recorte com amostra insuficiente:** lista preenchida e indicador com `status: 'insuficiente'` (e `amostra: { n, minimo: 20 }` quando o indicador é estatística), ou segmento da espera invisível com `estatistica.status: 'insuficiente'`.
  - As duas informações já existem. Nenhum estado novo foi criado.
- A resposta devolve o slug, não o nome. O nome vem das opções que a web já carregou (`FiltroEquipeBloco`). Assim a resposta não ganha texto vindo da base.

### 2.5 Ajuste obrigatório na biblioteca (risco já presente, agravado pelo recorte)

`visaoGeral.ts:112` faz `status: o1.statusMeta as 'dentro' | 'fora'`. O O1 devolve `'sem-referencia'` quando a soma dos limites das equipes do recorte é 0 (`packages/metricas/src/businessmap/o1.ts:100-105`, H-12: coluna sem limite). Sem filtro isso quase não acontece, porque a soma cobre todas as equipes. Com uma equipe sem limite de WIP, o valor `'sem-referencia'` vaza para um enum que não o aceita (`dentro|fora|insuficiente|sem-meta`). Contrato: `'sem-referencia'` do O1 vira `status: 'sem-meta'` ("Sem meta numérica"), e o alerta `O1_WIP_ACIMA_LIMITE` não dispara. As outras duas asserções de tipo continuam válidas com recorte:
- `diasNoLimite` (`:92`): 12 semanas sempre têm mais de 20 dias úteis, porque a conta é de dias, não de itens.
- `p1` (`:270`): `prioridadesAlvo` devolve as cinco prioridades sem filtro de prioridade (`acelerato/s2.ts:42`).

### 2.6 Comportamento herdado dos painéis (não é defeito deste contrato)

Com `equipeFluxo`, a Visão geral mostra o mesmo que o Tático e o Operacional mostram com a mesma equipe:
- **EI FL2:** `calcularEIBM` recorta frentes por equipe (`businessmap/ei.ts:67-71`, `semEquipe` só no FL3).
- **T9:** recorta as frentes filhas (`businessmap/t9.ts:40`), mas não os projetos (`:35-36`).
- Na base real, frente e projeto não têm time (`server/src/modulos/businessmap/normalizador.ts:347`). Com equipe marcada, o FL2 tende a "Amostra insuficiente" e o T9 a "0 de n".
- Na Visão geral real isso não aparece hoje (seção 1). É a mesma leitura do painel Tático. Se a UX ou o dono quiserem FL2 e T9 sem recorte, como o Estratégico, isso é uma decisão nova (pergunta Q-E8-3), não um ajuste deste contrato.

## 3. Cache e desempenho

- **Chave de cache por combinação.** `normalizar` (`server/src/modulos/metricas/servico.ts:82-86`) só conhece `equipe`, `tipo`, `sistema`, `prioridade`, `periodo` e `setor`. Com os campos novos, todas as combinações cairiam na mesma chave, e uma pessoa veria o recorte de outra. Contrato: `normalizar` inclui `equipeFluxo` e `equipeSustentacao` (cada uma sem repetição e em ordem) **nas duas posições, sempre**. A chave fica `VISAO_GERAL|<versão BM>|<versão AC>|<critério>|<data>|[...,fluxo,sust]`. A ordem dos slugs na URL não cria chave nova.
- **Quem descarta o cache.** O mapa `ambos` continua sendo descartado quando a carga de qualquer uma das duas fontes muda (`servico.ts:207-208`). O limite de 500 resultados por mapa, com descarte do mais antigo (`MAX_RESULTADOS`, `:37`), limita o número de combinações guardadas. Não há cache novo.
- **Aquecimento.** A consulta sem parâmetros precisa gerar `{ equipeFluxo: [], equipeSustentacao: [] }` (ou os dois ausentes, desde que `normalizar` produza a mesma chave). Assim o aquecimento (`servico.ts:252-267`, filtros de `rotas.ts:23`) continua acertando a mesma chave da primeira consulta real. Um teste prova isso.
- **Desempenho (ADR 0003):** parecer de leitura, nada medido.
  - Cada combinação nova custa o mesmo que a Visão geral a frio de hoje (C4, `< 300 ms` como painel; A1 `< 300 ms` na API). O recorte só reduz o conjunto que cada métrica percorre.
  - O contexto é montado a cada consulta (`servico.ts:333-340`), então o memo de `selecionar` (`businessmap/comum.ts:62-69`) não cresce com as combinações.
  - Troca de filtro na tela: F5 `< 500 ms`. A primeira troca por combinação é um cálculo a frio da Visão geral. Na volta para uma combinação já vista, o cache acerta (A2 `< 50 ms`).
  - Prova pedida: o teste de tempo do C4 (`packages/metricas`) mede também a Visão geral com uma equipe em cada fonte. O `server/tests/pg/desempenho.ts:54` ganha uma URL com `equipeFluxo` e `equipeSustentacao`.

## 4. Pacotes (`packages/contratos`, `metricas`, `mock`)

- **Versão: entra na 0.5.0, não na 0.4.0.** A 0.3.0 é só a correção das equipes e já tem ordem de publicação própria. A composição da 0.4.0 está fixada no registro de 2026-11-19 12:05 do pedido: K-215 do back, 098 A2 e lote 3 do backlog, com o front do K-215 fixado em 0.4.0. Pôr a E8 na 0.4.0 faria o front do K-215 esperar o back da E8. A versão continua única nos três pacotes (ADR 0034), então `mock` também passa a 0.5.0, mesmo sem mudança de código.
- **Ordem de publicação:** a mesma da 0.3.0. O back da E8 entra na `develop`, a promoção para a `homolog` publica a 0.5.0, e só então o front fixa a 0.5.0.
- **Compatibilidade:**
  - O filtro é aditivo (campos opcionais).
  - A resposta ganha `recortes.equipes`. O schema Zod de `recortes` não é `.strict()` (`packages/contratos/src/schemas.ts:891-895`), então a web ainda em 0.4.0 descarta o campo ao validar.
  - O `node-backend` prova isso com um teste: a resposta nova passa no schema da versão anterior.
  - A fotografia `docs/contratos/snapshots/resultados/VISAO_GERAL.json` muda só pelo campo novo.
- **Documentação gerada:** `pnpm run docs:gerar` (tabela de parâmetros e "Filtros: atuam" de `docs/contratos/metricas/VISAO_GERAL.md`), `docs/api/openapi.json` (`openapi:verificar` em dia), `docs/api/metricas.md` e o changelog dos pacotes.

## 5. A1: o slug de equipe do Apontamento é o do BusinessMap

**Confirmado por leitura: é o mesmo slug, da mesma coluna e da mesma função. O back do A1 não muda.**

| Ponto | Fluxo (BusinessMap) | Apontamento |
|---|---|---|
| Coluna de origem | `dim_card.equipe`. O normalizador grava o `ref_time.nome` vigente no dia do evento (`server/src/modulos/businessmap/normalizador.ts:342`). | A mesma `dim_card.equipe`, do card ou do pai (`server/src/modulos/apontamento/repositorio.ts:38`). |
| Id da opção | `slug(nome)` de `ref_time` vigente e ativo na base real (`referencia/servico.ts:26`, `referencia/repositorio.ts:17-21`, `app.ts:121` `times: !modoMock`); `ref_quadro.equipe` no modo mock. | `slug(dim_card.equipe)` (`apontamento/servico.ts:25-26`). |
| Função `slug` | `@metricas-dspd/metricas/core` (`referencia/servico.ts:4`). | A mesma (`apontamento/servico.ts:5`). |
| Comparação no filtro | `slugEquipe = slug(card.equipe)` (`packages/metricas/src/businessmap/indice.ts:178`, `comum.ts:74`). | Slugs levados aos nomes de `DISTINCT dim_card.equipe` (`apontamento/repositorio.ts:157-160`, `servico.ts:29-34`). |
| Pessoa | Nenhuma coluna de pessoa (`ref_time.nome` é nome de time). | Nenhuma ("coluna de time, nunca de pessoa", `repositorio.ts:157`). |

Diferenças de borda (tratadas na web, sem mudança no back):
1. **`sem-time`** só existe no Apontamento (`apontamento/servico.ts:24`). No fluxo não é opção.
2. **Time inativo ou renomeado.** O Apontamento lista os nomes históricos de `dim_card.equipe`. O fluxo real lista só os times vigentes e ativos de `ref_time`. Um slug histórico vindo do Apontamento não existe no fluxo.
3. Nos dois casos, ao voltar para Resumo, Diária, Semanal ou Tático, a validação da URL do fluxo descarta o valor. Fica a decisão de UX da Q-E8-1 (seção 7).

Modo mock: li só o `ref_quadro.equipe = e.nome` da semente (`server/src/plataforma/db/seed.ts:96`). Não conferi o `dim_card.equipe` da semente. O teste do RF-4 prova a ida e a volta com a base fictícia.

## 6. Segurança, dados pessoais e observabilidade

- Nenhuma coluna nova é lida. `dim_card.equipe` e `dim_chamado.equipe` já são lidas por `lerCards` e `lerChamados` (`server/src/modulos/metricas/repositorio.ts:57-65` e `:123-132`). Nenhum GRANT muda, e o papel `dspd_api` continua sem coluna de pessoa.
- A entrada é validada pelo `idSlug` (`^[a-z0-9][a-z0-9-]{0,59}$`), com no máximo 50 itens por lista. A resposta devolve só os slugs recebidos (normalizados), nunca nome nem texto da base.
- Nenhum número por equipe e nenhuma comparação: com duas ou mais equipes, o resultado é um único conjunto (o recorte é a união), como no Resumo.
- Log: o registro estruturado do serviço continua só com códigos e números. Os slugs do filtro não entram no log, porque a chave de cache não é registrada.
- Gatilhos de segurança: não percorri a lista `R-SEGURANCA` com o `security-engineer` nesta sessão. A leitura é de "sem gatilho novo": o parâmetro é do mesmo tipo de um que já existe, e não há dado pessoal, coluna, dependência nem infraestrutura nova. O `tech-lead` confirma no review ou aciona o `security-engineer`.

## 7. Perguntas e pontos em aberto

| Id | Para | Pergunta | Recomendação | Bloqueia |
|---|---|---|---|---|
| Q-E8-1 | `ux-designer` | Ao gravar a equipe do Apontamento na memória do fluxo (CA-110-E8-20), o que fazer com `sem-time` e com slug que não existe nas opções do fluxo? | Gravar só os slugs presentes nas opções do BusinessMap e descartar os outros sem aviso. Assim a volta para o Resumo não mostra "Valor inválido ignorado" por uma escolha válida no Apontamento. | Só o RF-4 |
| Q-E8-2 | `ux-designer` | O CA-110-E8-15 fala em "nível com menos de 20 itens, sem número". O contrato aplica o piso de 20 **por indicador estatístico**, como hoje: contagens e censos (BLOQUEADOS, T9, O2 "k de n") continuam publicados. Ler o CA assim? | Sim. É a regra do briefing ("abaixo de 20 itens não publicar **estatística**") e o que os painéis fazem. | Não (o back segue a regra de hoje) |
| Q-E8-3 | `ux-designer`, depois o dono se mudar escopo | FL2 e T9 com equipe tendem a "insuficiente" ou "0 de n" na base real (seção 2.6). Aceitar como no Tático? | Aceitar. É o mesmo que o painel Tático mostra, e mudar exigiria decisão do dono. | Não |
| Q-E8-4 | `ux-designer` | O Exportar da Visão geral pede `VISAO_GERAL` sem filtros (`web/src/features/exportar/gerar.ts:88`). Com equipe marcada, o arquivo mostraria todas as equipes. | Fora deste corte. Registrar o risco e decidir na revisão de UX (exportar com o recorte ou dizer na nota "todas as equipes"). | Não |
| Fato | Jarvis, depois o dono | A Visão geral não tem dado real (seção 1). | Seguir e avisar. | Não |

## 8. Divisão do trabalho

Cada tarefa tem até 150 linhas de mudança (código e teste). A ordem e o paralelismo estão no fim.

### Back (`node-backend`)

**NB-1. Contrato (`packages/contratos`) e versão 0.5.0**
- Tipo `FiltrosVisaoGeral` (2.2) e `ContratoMetricas['VISAO_GERAL']` com ele.
- `recortes.equipes` em `resultadoVisaoGeral` (`schemas.ts:889`).
- Os três `package.json` em 0.5.0 e o changelog.
- Fotografia `VISAO_GERAL.json` regenerada.
- Teste: a resposta nova passa no schema e um objeto sem `recortes.equipes` reprova.
- Teste de compatibilidade: resposta nova contra o schema da 0.4.0.

**NB-2. Biblioteca (`packages/metricas`)**
- `calcularVisaoGeral(bm, ac, f)` com o mapa da 2.3.
- Despacho em `calcular.ts:101`.
- Correção do status do O1 (2.5).
- `recortes.equipes` preenchido sem repetição e em ordem.

Testes:
1. Sem filtro: `niveis`, `alertas` e `esperaInvisivel` iguais aos de hoje na base fictícia padrão.
2. Só `equipeFluxo`: `estrategico`, `sustentacao`, FL3 e SUST iguais, byte a byte, aos de sem filtro.
3. Só `equipeSustentacao`: os três níveis do fluxo e FL1, FL2 e FL3 iguais aos de sem filtro.
4. Equipe sem limite de WIP: O1 com `sem-meta` e sem alerta.
5. Duas equipes = a união, sem campo por equipe.
6. Slug inexistente = recorte vazio, sem exceção.
7. O teste de tempo do C4 também mede a Visão geral com uma equipe em cada fonte.

**NB-3. Rota e serviço (`server/`)**
- `queryVisaoGeralSchema` com `equipeFluxo` e `equipeSustentacao` (CSV, `idSlug`, no máximo 50, strict).
- `normalizar` com as duas listas (3).
- O aquecimento com a mesma chave da consulta sem parâmetros.
- `openapi.json` regenerado, `docs:gerar` e `docs/api/metricas.md`.
- URL com filtros em `server/tests/pg/desempenho.ts`.

Testes:
1. 400 para `equipe`, `sust_equipe`, slug fora da forma e lista com 51 itens.
2. Duas combinações diferentes geram duas chaves.
3. A mesma lista em outra ordem gera a mesma chave.
4. A primeira consulta sem parâmetros depois do aquecimento acerta o cache.
5. No modo real, a resposta "sem dado real" continua igual com e sem filtros.

### Front (`react-frontend`)

**RF-1. Dados e estado da URL (sem memória de sessão)**
- `filtrosParaQuery` serializa `equipeFluxo` e `equipeSustentacao` (`web/src/data/http/filtrosParaQuery.ts`). Lista vazia é omitida, então a chave de cache fica igual à de hoje.
- A fonte mock repassa os filtros ao cálculo.
- Leitura de `equipe` e `sust_equipe` da URL da Visão geral, sem gravar a memória de sessão (CA-110-E8-10; nota da UX sobre `useFiltros('operacional')`).
- Validação contra as opções de cada fonte, com o aviso existente "Valor inválido ignorado em: equipe." (CA-110-E8-16).
- Interface mínima para o `FiltroEquipeBloco` aceitar esse estado sem `useFiltros`. É uma adaptação de tipo, não um componente novo.

**RF-2. Página: filtros, recorte e cabeçalho**
- Dois `FiltroEquipeBloco` com as legendas da UX, `ChipsFiltros` e "Limpar filtros" por fonte, e o aviso consolidado por fonte (CA-110-E8-1 a 6 e 11 a 14).
- O `useMetrica('VISAO_GERAL', { equipeFluxo, equipeSustentacao })`.
- O texto de recorte e o `publico` montados com `recortes.equipes` e os intervalos da resposta (CA-110-E8-7; janela da Sustentação pela 2.3).

**RF-3. Página: cartões, links e exceção do Estratégico**
- Links "Abrir Operacional", "Abrir Tático" e "Abrir Operacional · Sustentação" levam `equipe` ou `sust_equipe` da fonte do cartão. O link do Estratégico e o do FL3 não levam equipe (CA-110-E8-9).
- Nota "Não recortado por equipe: projetos envolvem várias equipes." no cartão Estratégico e na linha FL3 (CA-110-E8-4).
- Navegação global sem filtros (CA-110-E8-10).
- Os links de alerta seguem a mesma regra dos cartões.

**RF-4. A1: continuidade no Apontamento**
- Seletor de visões do Operacional para o Apontamento com `equipe` (`OperacionalPage.tsx:138`), e do Apontamento para Resumo, Diária e Semanal só com `equipe` (`ApontamentoPage.tsx:71`).
- Gravação na memória de sessão do fluxo ao mudar ou limpar a equipe na aba, segundo a Q-E8-1.
- Para a Sustentação, nenhuma equipe.
- CA-110-E8-17 a 24.
- Não depende do back nem da 0.5.0.

### QA (`qa-engineer`)
- Roteiro dos CA-110-E8-1 a 26 em paralelo com o desenvolvimento.
- Mutantes que o roteiro precisa matar:
  - `equipeFluxo` aplicado ao Estratégico, ao FL3 ou à Sustentação;
  - `equipeSustentacao` aplicado ao fluxo;
  - `normalizar` sem as listas novas;
  - `'sem-referencia'` do O1 sem conversão.
- Prova de não mistura: a mesma resposta para os níveis da fonte não filtrada, com e sem filtro na outra fonte.

### Ordem e paralelismo
1. Já podem começar: **RF-4** e o roteiro de QA, que não dependem de nada aqui. **NB-1**, que é a base do resto.
2. Depois do NB-1, em paralelo: **NB-2** e **NB-3** (o NB-3 testa a rota com dublê da biblioteca até o NB-2 entrar) e **RF-1** (tipos da 0.5.0 pelo workspace do monorepo).
3. Depois do RF-1: **RF-2** e **RF-3**, em paralelo.
4. Portões de sempre: review do `tech-lead`, QA e revisão de UX.
5. O back entra na `develop` e a `homolog` publica a 0.5.0. Só então o front fixa a 0.5.0 e vai para a `homolog`.
