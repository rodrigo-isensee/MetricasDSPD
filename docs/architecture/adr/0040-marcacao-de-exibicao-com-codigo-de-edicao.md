# 0040 - Marcação de exibição para todos, com escrita protegida por código de edição

Estado: proposta. Data: 2026-11-26.
Propósito: registrar a exceção ao "somente leitura" da API decidida pelo dono no pedido 117 (P-117-4 = 4b). Ela altera a tabela de módulos da ADR 0013 e a composição do C4 da ADR 0003, e deixa uma remissão na ADR 0008. Público: `node-backend`, `react-frontend`, `security-engineer`, `devops-engineer`, `tech-lead`, `qa-engineer`. Revisão: depois do primeiro mês com a escrita ligada em produção.

- Pedido: `docs/pedidos/117-preferencias-exibidas.md` (decisões P-117-1, 26/11 12:24, e P-117-4, 26/11 12:42).
- Desenho: `docs/architecture/117-preferencias-exibidas.md`. Modelo de ameaças: `docs/security/ameacas/117-preferencias-exibidas.md`. Parecer de segurança: `docs/security/117-preferencias-exibidas.md` (aprovado, com S1 a S6 ajustados). Review: `docs/reviews/117-preferencias-exibidas.md` (A5).
- Altera: ADR 0013, §2 (tabela de módulos); ADR 0003, "Emenda C4" (composição da C4-fechada). Remissão: ADR 0008 (substituída, mas é a ADR que o dono citou).
- Afrouxa: **sim, o "somente leitura" da API** (ADR 0013 §2, módulo `metricas`, e o Contexto da ADR 0008). Quem decidiu foi o dono, na P-117-4: "4b Codigo de edicao", "exceção à ADR 0008 com proteção de segurança". O limite de 300 ms da C4-fechada **não** afrouxa (DECISÃO DO TIME de 26/11 12:50, no Histórico do pedido).

## Contexto
- O dono pediu uma marcação simples por métrica, válida para todos e guardada no servidor: a métrica aparece no painel (padrão) ou fica dentro de Métricas complementares (P-117-1).
- O painel não tem login (sem SSO, P-110-14; ADR 0009 em proposta). A API só tem `GET`, mais o `POST /webhooks/businessmap` (`server/src/modulos/businessmap/webhook.ts:67`), que usa papel de banco próprio e segredo comparado em tempo constante (`webhook.ts:25-28`).
- Hoje o "somente leitura" está na tabela de módulos da ADR 0013 (§2, módulo `metricas`: "só leitura"). A ADR 0008 está substituída (`0008-framework-da-api.md:2`), mas o Contexto dela diz "API somente leitura" e foi essa a ADR que o dono citou.
- O que um atacante com o código ganha: só o lugar dos cartões, para todos. Não ganha cálculo, payload, alerta, meta (P-117-2 = a), dado de pessoa nem outra tabela (modelo de ameaças, ativo A1).

## Decisão
1. **Módulo novo `exibicao`** (`server/src/modulos/exibicao/`). A tabela de módulos da ADR 0013 §2 ganha esta linha:

   | Módulo | Responsabilidade | Tabelas |
   |---|---|---|
   | `exibicao` | marcação de exibição para todos (lugar de cada cartão: `painel` ou `complementares`); `GET /exibicao` para todos; `PUT /exibicao` só com código de edição (pedido 117, ADR 0040) | `dspd_core.pref_exibicao_versao`: leitura pelo `dspd_api`; inserção só pelo `dspd_exibicao` |

   O módulo `metricas` continua "só leitura". A linha `preferencias` (preferências do próprio usuário, por conta) não muda: é outra coisa, que depende do SSO.
2. **Tabela só de inserção** `dspd_core.pref_exibicao_versao`: `versao_id` (identidade, PK), `revisao_base bigint NOT NULL UNIQUE` (a versão substituída; `0` na primeira), `conteudo jsonb NOT NULL` com `CHECK (jsonb_typeof(conteudo) = 'object' AND pg_column_size(conteudo) <= 16384)`, `origem` (`DEFAULT 'tela'`, `CHECK IN ('tela','time')`) e `registrado_em timestamptz NOT NULL DEFAULT now()`. Ela segue o padrão `appendOnly` (`server/src/plataforma/db/ddl.ts:49`), em que gatilho barra `UPDATE`, `DELETE` e `TRUNCATE`. A cadeia linear por `UNIQUE` segue o padrão do staging (`ddl.ts:54-57`). Sem coluna de pessoa.
3. **Papel novo `dspd_exibicao`**, sem herança: `USAGE` só no schema `dspd_core`, `SELECT` e `INSERT (conteudo, revisao_base)` só nesta tabela. Não tem `UPDATE`, `DELETE`, `TRUNCATE`, `REFERENCES`, `TRIGGER`, outra tabela nem `origem` (M5.1). Fica num pool opcional (`PG_EXIBICAO_URL`), no molde do `dspd_webhook`. O `dspd_api` ganha só `SELECT` nesta tabela. No roteiro de produção (`deploy/sql/00_papeis_e_banco.sql`), o papel nasce `NOLOGIN`, como o webhook. Ligar a escrita em produção é decisão do dono, apresentada no PR de release (convenção do roteiro, linha 7).
4. **Rota `PUT /exibicao`**, registrada só com `PG_EXIBICAO_URL` e `EXIBICAO_CODIGO_EDICAO_SHA256` juntas. Os controles são S1 a S6 do desenho, ajustados pelo parecer de segurança:
   - o código é gerado com 128 bits ou mais, um por ambiente;
   - a comparação do SHA-256 é feita em tempo constante, no `onRequest`, antes de ler o corpo;
   - o cabeçalho é redigido no log e no APM;
   - as duas variáveis vão juntas ou nenhuma, validadas na partida;
   - não há CORS, o `content-type` tem de ser JSON (outro dá 415) e corpo acima de 16 KiB dá 413;
   - limite global de 10 falhas em 15 min e de 60 gravações por hora, acima disso 429;
   - concorrência por `revisao_base UNIQUE` com `ON CONFLICT DO NOTHING`, e conflito dá 409;
   - a escrita só fica ligada atrás de HTTPS ou em loopback;
   - há roteiro de rotação e desligamento;
   - no navegador, o código fica só na memória da aba.
5. **Composição do C4 (alteração da Emenda C4 da ADR 0003).** Texto que entra na Emenda C4, logo depois de "Fonte única dos ids":
   > **Marcação de exibição (pedido 117, ADR 0040, 2026-11-26).** A C4-fechada passa a ser formada pelos ids com lugar efetivo `painel` (`lugarEfetivo` do contrato), por cadência. Com a marcação padrão, é igual à composição acima. O teste de C4 (`packages/mock/src/orcamentoC4.test.ts`) mede a C4-fechada em duas marcações: a **padrão** e a **pior caso**, que leva todas as complementares do painel para `painel`. Toda marcação que o dono pode gravar é um subconjunto da pior caso, por isso a pior caso cobre qualquer marcação real. As duas bloqueiam com o limite da C4-fechada: 900 ms na CI e < 300 ms na pré-entrega do QA, com leitura válida. Se a pior caso passar do limite, o lote para e volta ao arquiteto. O limite não muda. A C4-aberta e a `VISAO_GERAL` ficam como estão.
6. **Remissão na ADR 0008.** Linha que entra logo abaixo de `Estado:`:
   > - Exceção ao "API somente leitura" do Contexto: ADR 0040 (pedido 117, decisão do dono P-117-4 de 2026-11-26: "4b Codigo de edicao", quem tiver o código de edição muda a marcação de exibição na aba Preferências).
7. **Aplicação.** As alterações 1, 5 e 6 entram nas ADRs 0013, 0003 e 0008 no mesmo PR só de documentação que muda esta ADR para `vigente`. Esse PR é escrito pelo arquiteto, revisado pelo `tech-lead` e pelo `security-engineer`, e vem antes do lote B3b-2 (a rota). No mesmo PR, o `data-model.md` ganha a tabela e o papel (§8).

**Posição do `security-engineer`:** aprova o desenho com S1 a S6 ajustados (parecer de 26/11, `aprovado`). Não há divergência registrada. Um ponto fica para o review do B3b-1: o M5.1 dá `USAGE` na sequência. A coluna identidade do PostgreSQL não exige esse privilégio para o `INSERT`, então o desenho propõe não dar o `USAGE` se o teste `.pg` confirmar. Se o `security-engineer` preferir manter, mantém-se: a diferença é só de privilégio a mais.

## Alternativas
- **A. Marcação versionada no repositório** (constante no contrato, mudada por PR): não tem rota de escrita e não afrouxa nada, mas o dono não marca na tela. Recusada pelo dono na P-117-4. É também o estado para onde esta ADR volta se for revertida.
- **C. Escrita aberta na rede interna, sem código:** qualquer pessoa da rede mudaria o painel de todos. Não recomendada; o dono não escolheu.
- **D. Esperar o SSO** (papel de administrador, ADR 0009): parada até a P3 da ADR 0013. Fica como evolução: com o SSO, o código sai e a autorização vira papel, por ADR nova que substitui esta.
- **Limite de taxa por IP** (`@fastify/rate-limit`, previsto na 0008 para webhook e autenticação): com `trustProxy` desligado, `req.ip` é o do nginx e todo cliente tem o mesmo endereço. A resolução por `X-Forwarded-For` existe (`server/src/modulos/apontamento/rede.ts:15-21`), mas não compensa a complexidade com um código de 128 bits. Recusado em favor do limite global em memória (M1.2).
- **Trava por `pg_advisory_xact_lock`** em vez de `revisao_base UNIQUE`: também resolve a corrida, mas depende de toda escrita lembrar de pegar a trava. Com o `UNIQUE`, quem garante é o banco. Recusada.

## Consequências
- **Melhora:** o dono marca na aba Preferências, e a mudança vale para todos na próxima carga. Cada versão fica guardada e reverter é gravar a anterior de novo. A escrita nasce desligada e sem as duas variáveis a rota não existe.
- **Piora:** é a primeira rota de escrita de configuração e a segunda escrita da API, depois do webhook. O código compartilhado não identifica quem mudou (R5, risco aceito pelo dono). Há um segredo a mais para gerar, guardar e trocar, e um papel a mais no roteiro do DBA. Um atacante com tentativas erradas pode travar a edição por 15 min (T7, aceito).
- **A manter:** a pior caso da C4-fechada fica perto do limite. A leitura válida de 2026-10-16 da C4-aberta, que hoje tem a mesma composição da pior caso, chegou a 280 ms no Operacional semanal 12m, contra o limite de 300 ms. Uma complementar nova que passe disso faz o teste bloquear: a complementar entra com remédio, não o limite sobe. Com o SSO, esta ADR é substituída.

## Por que o existente não basta
- `FontePreferencias` com `localStorage` (`web/src/features/preferencias/fonte.ts`): grava no navegador de cada pessoa. O dono pediu "para todos" (P-117-1).
- Campo `grupo` do catálogo (`packages/contratos/src/cartoes.ts:40`): só muda por release do contrato. É a opção A, recusada pelo dono.
- Rotas da API: só `GET`. A busca por `.post/.put/.patch/.delete` em `server/src` acha apenas `webhook.ts:67` (review E1.4, "O que foi conferido"). Não há onde gravar.
- Papéis: o `dspd_webhook` só insere em `stg_webhook_evento` e `outbox` (`server/src/plataforma/db/grants.ts:178-179`). Dar a ele a tabela nova misturaria duas portas de escrita com segredos diferentes num papel só.

## Critério de reversão
Uma versão gravada pela tela (`origem = 'tela'`) que o dono não reconheça como sua nem de quem ele indicou, registrada em `dspd_core.pref_exibicao_versao`. Nesse caso a escrita é desligada (saem as duas variáveis, a rota some) e a marcação passa a ser mudada pelo time (opção A) até o SSO.

## Leituras
| Data | Medida | Veredito (manter, ajustar, reverter) |
|---|---|---|
| 2026-11-26 | Proposta; escrita ainda não implementada; nenhuma versão gravada | pendente (ler um mês depois de ligar a escrita em produção: versões com `origem = 'tela'` conferidas com o dono) |
