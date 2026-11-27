---
tipo: plano-tecnico
contrato: 1
pedido: 117-preferencias-exibidas
estado: proposta
ux: docs/ux/117-preferencias-exibidas.md
adrs: [0003, 0007, 0008, 0009, 0013, 0014, 0030, 0034, 0040]
agentes: [node-backend, react-frontend, qa-engineer, tech-lead, ux-designer, security-engineer, devops-engineer]
gatilhos_seguranca: [rota-de-escrita-sem-login, banco-tabela-e-papel-novos, segredo-novo-no-env]
---

# Marcação de exibição para todos: painel ou Métricas complementares (pedido 117, E1.2 e E1.5)

Autor: software-architect · 2026-11-26. A base são as decisões do dono P-117-1 (26/11 12:24) e P-117-4 (26/11 12:42: 4b, com
P-117-3 = a, P-117-2 = a e a Percepção de valor fora), no bloco Decisões do pedido. Especificação de UX ajustada:
`docs/ux/117-preferencias-exibidas.md` (seção 7, CA-1 a CA-12). Código lido: front na develop `a8f62b82`/`683abd0c`; back e
contratos na develop `e2216dd4`. Só documento.

**Volta E1.5 (2026-11-26).** Esta versão responde ao review E1.4 (`docs/reviews/117-preferencias-exibidas.md`, A1 a A12) e ao
parecer de segurança E1.3 (`docs/security/117-preferencias-exibidas.md`, aprovado com S1 a S6 ajustados, modelo
`docs/security/ameacas/117-preferencias-exibidas.md`). A exceção ao "somente leitura" vai na **ADR 0040** (proposta). A tabela
"Resposta ao review" está no fim do documento.

Cobre E1 (desenho da marcação) e E2 (onde fica guardada). O estado continua **proposta** até o re-review do `tech-lead`. B3b-2
(a rota de escrita) só entra com a ADR 0040 vigente.

**Conferência com as regras** (não há `docs/constituicao.md`; conferido contra as regras invioláveis do `CLAUDE.md`):
- Nenhuma avaliação individual: **conforme**. A marcação é por métrica e por painel. Nenhuma visão nova, nenhum dado de pessoa.
- BusinessMap e Acelerato nunca se misturam; story, frente e projeto nunca no mesmo histograma: **conforme**. Só muda o lugar
  onde um cartão que já existe é desenhado. Nenhum cálculo, payload ou histograma muda.
- Biblioteca compartilhada, 20 itens, 12 semanas, T2.6: **conforme**. Nada passa a calcular; a marcação não é critério de cálculo.
- Carga incremental, nunca sobrescrever histórico: **conforme**, e a regra vale também para a marcação (tabela só de inserção, seção 3).
- Dúvida de regra não se resolve por inferência: **conforme**. As perguntas foram ao dono e estão respondidas (seção 7).
- Credenciais só no `.env`: **conforme**. O hash do código de edição e a URL do papel de escrita ficam só no `.env` (seção 4).
- **Exceção decidida:** a API deixa de ser só leitura (ADR 0013 §2; Contexto da ADR 0008). Afrouxa: **sim**, decidido pelo dono
  na P-117-4 e registrado na ADR 0040. O limite de 300 ms da C4 **não** afrouxa (DECISÃO DO TIME de 26/11 12:50, R1).

## 1. O que existe hoje (lido no código)
- **Lugar fixo no catálogo.** `packages/contratos/src/cartoes.ts:40`, campo `grupo: 'nucleo' | 'complementar' | 'percepcao'`.
  O contrato é um pacote publicado (`@metricas-dspd/contratos` 0.6.0 no `web/package.json`, ADR 0034): muda no repositório do
  back e o front sobe a versão.
- **Preferência pessoal no navegador.** `web/src/features/preferencias/fonte.ts` tem a porta `FontePreferencias` com
  `LocalStoragePreferencias` (chave `metricas-dspd:preferencias:v1`, guarda só os ocultos). Fica como está: ligar e desligar
  continua pessoal. A marcação nova é outra coisa e usa outra porta.
- **Núcleo montado à mão em cada página** (`TaticoPage.tsx:69-100`: `SecaoPainel cartoes={['t2','t1','t5']}`, com os
  componentes como filhos, na mesma ordem). As complementares saem de um registro por id (`features/complementares/registro.tsx`),
  e o `MaisMetricas.tsx:44` filtra por `c.grupo === 'complementar'`.
- **Quem lê `grupo` para decidir lugar ou comportamento:** `MaisMetricas.tsx:44,47`; `ProvedorPainelPreferencias.tsx:151-157`
  (hash e "ir para complementar") e `:166-177` (contadores e anúncio); `idsDoC4` em `cartoes.ts:398-417` (orçamento C4, ADR 0003).
- **API somente leitura e sem login.** Só há rotas `GET`, mais o `POST /webhooks/businessmap` (`modulos/businessmap/webhook.ts:67`).
  O webhook tem papel de banco próprio e pool opcional (`entradas/api.ts:15-16`, `PG_WEBHOOK_URL`) e compara o segredo com
  `timingSafeEqual` (`webhook.ts:25-28`). Não há SSO (P-110-14; ADR 0009 em proposta) nem `@fastify/rate-limit` nas dependências.
- **Papéis de banco:** a lista está em `server/src/plataforma/db/grants.ts:7` (`PAPEIS`). O `CREATE ROLE` fica no roteiro gerado
  `deploy/sql/00_papeis_e_banco.sql` (gerador `scripts/gerar-sql-migracoes.mjs`: login × `NOLOGIN`) e no init do docker
  `docker/postgres/init/01-databases-papeis.sh`. Os grants saem gerados em `deploy/sql/9000_grants.sql` e `consolidado.sql`.

## 2. Decisão de desenho (E1)
**D1. Dois conceitos separados, duas fontes.**
- *Ligada/desligada* (já existe): pessoal, no navegador, `FontePreferencias`. Não muda.
- *Lugar* (novo): **para todos**, no servidor, `FonteExibicao`. O valor por métrica é `painel` ou `complementares`.
Uma métrica desligada pela pessoa não aparece em lugar nenhum, como hoje. Ligada, aparece no lugar da marcação.

**D2. Lugar efetivo = a marcação; sem marcação, o catálogo.** Uma função única no contrato:
`lugarEfetivo(painel, id, marcacao) = marcacao.paineis[painel]?.lugar[id] ?? (grupo === 'complementar' ? 'complementares' : 'painel')`.
Ninguém mais lê `grupo` para decidir onde desenhar. `grupo` continua valendo para o que **não** é lugar (rótulo "Dados
fictícios", percepção). Marcação vazia = o painel de hoje, sem nenhuma mudança visível (P-117-3 = a).

**D3. A Percepção de valor (PV1) fica fora da marcação** (P-117-4): o contrato recusa id com `grupo = 'percepcao'`.

**D4. Só a posição muda** (P-117-2 = a). Alertas ("Pede atenção"), metas, avisos e payload continuam pelo catálogo, como hoje.
Um cartão de núcleo levado para Métricas complementares segue contando na faixa "Pede atenção". O link "Ver T2" da faixa abre
Métricas complementares e leva ao cartão. Por isso os textos do `MaisMetricas.tsx:71` ("Não entram em Pede atenção") e do
estado vazio (`:45-53`, "ocultas pelas suas preferências") deixam de ser verdade em dois casos: o núcleo movido e todas levadas
ao painel. Os dois textos vão ao brief do F7a e ao `ux-designer` (A9).

**D5. O painel passa a montar o núcleo por registro, não à mão. Há um registro por painel** (Operacional, Tático, Estratégico,
Sustentação), com núcleo e complementares daquele painel, como o `registro.tsx` já faz para as complementares. O `SecaoPainel`
recebe só os ids e desenha, pelo registro, os que têm lugar efetivo `painel`. O `MaisMetricas` desenha os que têm lugar
`complementares`, de qualquer grupo. Um bloco novo, logo antes de Métricas complementares, desenha as complementares com lugar
`painel`, agrupadas pelo `secaoTitulo` do catálogo.
- Por quê: o cartão de núcleo levado para complementares não pode ser montado no painel, porque montar = consultar dados
  (`useMetrica` roda antes do `CartaoMetrica`). E ele precisa poder ser montado dentro de Métricas complementares, que só recebe `id`.
- Por que um registro por painel e não por fonte (A10): um registro de fluxo único, com imports estáticos, juntaria o núcleo dos
  três painéis num chunk só, e cada rota passaria a carregar os cartões das outras (F7 da ADR 0003, 60 KB por rota). O registro
  de cada painel é importado só pela página dele.
- Alternativas consideradas:
  - (i) Filtrar os filhos do `SecaoPainel` por posição (`Children.toArray` casado com `cartoes`). Mexe em menos arquivos, mas
    acopla a ordem dos filhos à lista e quebra em silêncio quando alguém insere um cartão. Rejeitada.
  - (ii) `CartaoMetrica` devolver `null` fora do lugar. O cartão já teria consultado a API. Rejeitada (C4 e carga sob demanda,
    `MaisMetricas.tsx:7`).
  - (iii) Envolver cada cartão da página num `<NoLugar id>`. Mantém a montagem à mão e ainda não resolve desenhar o núcleo
    dentro de Métricas complementares. Rejeitada.
- Exceções: cartão de núcleo com props além de `filtros` (blocos do Operacional, O23 dentro do O2, Resumo) entra no registro com
  um embrulho de uma linha. O `react-frontend` lista as exceções no lote de cada página.

**D6. Enquanto o `GET /exibicao` não volta (A2).** Regra: o painel não monta nenhum cartão antes de saber o lugar e não desloca
a tela por causa da marcação.
- **Cópia local da marcação, que não é segredo.** O `ProvedorExibicao` guarda a última marcação válida em `localStorage`, na
  chave `metricas-dspd:exibicao:v1` (só lugares; o código de edição nunca vai ali, M2.3). Na carga:
  - se há cópia válida pelo schema (M4.3), o painel desenha **na hora** com ela e consulta o `GET` em segundo plano. Se o
    servidor trouxer outra marcação, a cópia é atualizada e a mudança vale **na próxima carga**: o que já está na tela não troca.
    É a regra que o desenho já tinha ("vale na próxima carga, sem atualização ao vivo"). Quem acabou de gravar recebe a
    marcação nova na resposta do `PUT` e desenha com ela na hora.
  - na primeira visita, sem cópia, a área do núcleo de cada `SecaoPainel` mostra o esqueleto dos cartões da marcação padrão, com
    a altura reservada, e **não monta nenhum cartão** (nenhum `useMetrica`). Quando o `GET` volta, os cartões com lugar `painel`
    são montados. O prazo é de **1,5 s**: se o `GET` não voltar nesse tempo, falhar ou trouxer marcação inválida, vale a
    `MARCACAO_PADRAO`, e essa decisão não volta atrás na mesma carga.
- Deslocamento que sobra: só na primeira visita, e só se a marcação do servidor tirar cartões da área do painel. O teste de CLS
  (F2 da ADR 0003, < 0,1) roda em dois casos: marcação padrão sem cópia e marcação com núcleo movido com cópia. Os dois bloqueiam.
- O Métricas complementares já monta sob demanda, ao abrir. Ele só abre depois que o lugar está resolvido, e não muda.

## 3. Onde fica guardada (E2)
**Tabela `dspd_core.pref_exibicao_versao`, só de inserção.** O prefixo `pref_` é o que a ADR 0013 §2 prevê para preferências
(A8). A tabela usa o `appendOnly` (`server/src/plataforma/db/ddl.ts:49`) como segunda barreira contra `UPDATE`, `DELETE` e
`TRUNCATE`; a primeira é o GRANT.

| Coluna | Tipo | Regra |
|---|---|---|
| `versao_id` | `bigint` identidade, PK | cada gravação é uma versão nova; a vigente é a de maior `versao_id`; vira a `revisao` do contrato |
| `revisao_base` | `bigint NOT NULL`, `UNIQUE` | o `versao_id` substituído (`0` na primeira); cadeia linear, mesmo padrão do staging (`ddl.ts:54-57`) |
| `conteudo` | `jsonb NOT NULL`, `CHECK (jsonb_typeof(conteudo) = 'object' AND pg_column_size(conteudo) <= 16384)` | só `{ versao: 1, paineis }`, validado pelo schema do contrato (seção 5); sem dado de pessoa |
| `origem` | `varchar(20) NOT NULL DEFAULT 'tela'`, `CHECK IN ('tela','time')` | `tela` = rota de escrita; `time` = mudança feita pelo time a pedido do dono, só pelo papel de migração |
| `registrado_em` | `timestamptz NOT NULL DEFAULT now()` | quando; vira o `atualizadoEm` do contrato |

`revisao` e `atualizadoEm` **não** ficam dentro do `conteudo`: saem de `versao_id` e `registrado_em` (A12). Não há autoria, porque
sem login não há quem registrar. Com o SSO entra uma coluna com o `sub` em HMAC (ADR 0009), por migração nova.

**Gravação sem corrida (A1, S6, M5.2).** Numa transação só:
`INSERT INTO pref_exibicao_versao (conteudo, revisao_base) SELECT $1, $2 WHERE $2 = coalesce((SELECT max(versao_id) FROM pref_exibicao_versao), 0) ON CONFLICT (revisao_base) DO NOTHING RETURNING versao_id, registrado_em`.
Se nenhuma linha voltar, a resposta é 409 e nada é gravado. O `UNIQUE` barra as duas gravações simultâneas com a mesma base: uma
grava e a outra cai no `DO NOTHING`. Base velha também é barrada, porque já foi usada pela versão seguinte. O `WHERE` cobre a base
que não existe. Um corpo igual à marcação vigente não cria versão: a resposta é 200 com a vigente, e a gravação não conta no
limite de 60 por hora (M7.1).

**Papéis (GRANT).**
- `dspd_api`: só `SELECT` nesta tabela (linha explícita no `gerarGrants`, porque o prefixo `pref_` não entra pelas regras de
  `ref_`/`pesq_`). Continua sem nenhuma escrita.
- **`dspd_exibicao`** (papel novo): `LOGIN` no ambiente local e na CI, sem herança. Tem `USAGE` só em `dspd_core`, `SELECT` e
  `INSERT (conteudo, revisao_base)` (GRANT por coluna) só nesta tabela, e mais nada (M5.1): `origem` fica fora do alcance dele.
  Não recebe `USAGE` na sequência, porque a coluna identidade não exige. O teste `.pg` do B3b-1 confirma o `INSERT` sem esse
  privilégio; se o `security-engineer` preferir dar o `USAGE`, dá-se (ADR 0040).
- **Onde o papel nasce (A3), sem migração:**
  - `PAPEIS` em `grants.ts:7` e o mapa de `USAGE` (`grants.ts:97-100`);
  - o gerador `scripts/gerar-sql-migracoes.mjs`, com o papel na lista `NOLOGIN` (produção nasce desligada, como o webhook);
  - o `deploy/sql/00_papeis_e_banco.sql` gerado;
  - o init `docker/postgres/init/01-databases-papeis.sh` (`LOGIN` com `DSPD_PWD_EXIBICAO` e `CONNECT` nos dois bancos);
  - o `docker-compose.yml` (`PG_EXIBICAO_URL` condicional, no molde do `PG_WEBHOOK_URL:48`).
  Ligar em produção (`ALTER ROLE dspd_exibicao LOGIN PASSWORD`, `GRANT CONNECT`) é decisão do dono, levada no PR de release
  (convenção do roteiro, `00_papeis_e_banco.sql:7`), com o passo na ficha do `devops-engineer` (R6).

## 4. Quem pode mudar (decidido: P-117-4 = 4b)
O painel não tem login. O dono escolheu a **opção B**: quem tiver o código de edição muda a marcação direto na aba Preferências.
As opções A (versão no repositório), C (aberta na rede) e D (esperar o SSO) ficam registradas na ADR 0040. Com o SSO, o código sai
e a autorização vira papel, por ADR nova.

Requisitos de segurança (S1 a S6 ajustados pelo parecer E1.3, IDs do modelo de ameaças entre parênteses; entram no B3b-1, no B3b-2
e no F8b):
- **S1. Código e comparação** (M1.1, M1.3, M2.1, M2.2).
  - O código é **gerado** com 128 bits ou mais (ex.: `openssl rand -base64 24`), um por ambiente. Código escolhido por pessoa não
    é aceito.
  - No `.env` só fica o SHA-256 (`EXIBICAO_CODIGO_EDICAO_SHA256`). A comparação é
    `timingSafeEqual(sha256(recebido), Buffer.from(hash, 'hex'))`, no molde de `segredoConfere`, no `onRequest`, antes de ler o corpo.
  - Cabeçalho `x-codigo-edicao` ausente, repetido ou acima de 256 caracteres vira texto vazio e falha (403).
  - O cabeçalho entra em `CAMINHOS_REDIGIDOS` (`plataforma/log.ts:5`) e em `CAMPOS_EXTRAS` (`plataforma/apm.ts:36`).
  - O código nunca aparece em URL, query, corpo de resposta, mensagem de erro nem `GET`.
- **S2. Ligar e desligar** (M9.2, A11). As duas variáveis (`PG_EXIBICAO_URL` e `EXIBICAO_CODIGO_EDICAO_SHA256`) vão juntas ou
  nenhuma, validadas na partida no molde de `config.ts:90-91`. Com só uma, a API não sobe. Hash fora de `^[0-9a-f]{64}$`, ou igual
  ao hash da string vazia, também recusa a partida. Sem as duas, a rota não é registrada (404).
- **S3. Navegador e origem** (M3.1 a M3.3).
  - Sem cookie, sem sessão, sem CORS: nenhuma resposta leva `Access-Control-Allow-*`.
  - `content-type` tem de ser `application/json`; outro tipo dá 415.
  - `Origin`, quando vier, é conferido com `origemPermitida` (`modulos/apontamento/hosts.ts:30`) contra os nomes oficiais do
    ambiente. É defesa contra DNS rebinding, recomendada e não portão.
- **S4. Corpo** (M4.1 a M4.3).
  - Schema estrito do contrato: `revisao` inteiro ≥ 0; ids do painel; sem `percepcao`; sem chave desconhecida; valores só
    `painel`/`complementares`.
  - O cliente não envia `origem`, `atualizadoEm` nem `versao_id`.
  - Limite de 16 KiB no parser da rota: acima disso, **413**.
  - O `GET` e o front revalidam a marcação pelo schema.
- **S5. Limites e log** (M1.2, M7.1, M2.4).
  - Limite **global** em memória, no módulo, sem dependência nova: até 10 códigos errados em 15 min; acima disso, 429 para todo
    `PUT /exibicao`, inclusive com o código certo, até a janela passar, com log `warn` da trava.
  - Até 60 gravações bem-sucedidas por hora; acima disso, 429.
  - O limite é global e não por IP porque `req.ip` é o do nginx (`trustProxy` desligado).
  - Atraso fixo em código errado é opcional (≤ 500 ms).
  - Logs `exibicao.gravada` (`versao_id`, revisão base, número de ids mudados) e `exibicao.recusada` (motivo: `codigo`,
    `limite`, `corpo`, `revisao`), sem código e **sem IP**.
- **S6. Concorrência** (M5.2, A1): `revisao_base UNIQUE` com `ON CONFLICT DO NOTHING`, na mesma transação (seção 3). Conflito dá
  409 e nada é gravado.
- **S7 (novo). Papel mínimo e tabela com limite** (M5.1, M5.3): o papel só insere `conteudo` e `revisao_base`; a tabela tem o
  `CHECK` de objeto e de 16 KiB (seção 3).
- **S8 (novo). Só em HTTPS ou loopback** (M8.1). Com a escrita ligada, a partida exige escuta em loopback, ou `0.0.0.0` com a
  publicação em loopback. O predicado é o mesmo de `escutaSegura` (`config.ts:74-76`), e o `node-backend` o extrai para os dois
  usos. Em produção, o HTTPS é do proxy da empresa (`docker-compose.prod.yml:1,89-98`); em homologação, só `127.0.0.1`. Nunca se
  publica a API por HTTP fora do loopback com a escrita ligada.
- **S9 (novo). Rotação e desligamento** (M9.1). A ficha de operação do `devops-engineer` traz os dois roteiros:
  - Rotacionar: gerar o código novo, gravar o hash novo no `.env` e reiniciar a API; o antigo para na hora. Gatilhos: suspeita de
    vazamento, saída de quem conhecia o código, trava do S5 disparada sem explicação.
  - Desligar: tirar as duas variáveis; a rota some (404).
- **S10 (novo). Código só na memória da aba** (M2.3).
  - No front, o código vive no estado React do F8b, em campo `type="password"`.
  - Nunca vai a `localStorage`, `sessionStorage`, URL nem `console`.
  - É esquecido ao sair da aba Preferências e depois de um 403.

## 5. Contrato (alto nível; o detalhe é do `node-backend`)
No pacote de contratos, arquivo novo `exibicao.ts`:
- `LUGARES = ['painel', 'complementares']`.
- `marcacaoExibicaoSchema`: `{ versao: 1, revisao: number, paineis: partialRecord(PainelComCartoes, { lugar: record(CartaoId, Lugar) }), atualizadoEm: string | null }`,
  com refinamento: o id existe no painel e não é `percepcao`. `revisao` = `versao_id` e `atualizadoEm` = `registrado_em`, ambos
  montados pela rota a partir das colunas (A12).
- Leitura tolerante (A12): na leitura, id retirado do catálogo é mapeado (como `ocultosValidos` faz com `CARTOES_RETIRADOS`), e
  id desconhecido (back com contrato mais novo) **descarta só a entrada dele**, não a marcação inteira. Valor de lugar
  desconhecido também descarta só a entrada. Estrutura inválida (não objeto, `versao` diferente de 1) vira `MARCACAO_PADRAO`. A
  escrita continua estrita (S4).
- `MARCACAO_PADRAO` (vazia, `revisao: 0`, `atualizadoEm: null`) e `lugarEfetivo(painel, id, marcacao)`.
- `idsDoC4` ganha o parâmetro opcional `marcacao` (padrão `MARCACAO_PADRAO`): a C4-fechada passa a ser "lugar efetivo `painel`".

Rotas:
- `GET /exibicao` → `200 marcacaoExibicao`; sem linha na tabela, `MARCACAO_PADRAO`. `cache-control: no-cache`.
- `PUT /exibicao` → corpo `{ revisao, paineis }`; o cabeçalho `x-codigo-edicao` é obrigatório. Respostas:
  - `200`: a marcação nova (revisão nova), ou a vigente se o corpo for igual a ela;
  - `400`: corpo fora do contrato;
  - `403`: código ausente ou errado;
  - `404`: escrita desligada;
  - `409`: revisão desatualizada;
  - `413`: corpo acima de 16 KiB;
  - `415`: `content-type` diferente de JSON;
  - `429`: limite do S5 atingido.

Front, porta nova em `web/src/features/exibicao/`:
- `FonteExibicao { obter(): Promise<MarcacaoExibicao>; salvar?(m, codigo): Promise<MarcacaoExibicao> }`, com `HttpFonteExibicao` e
  `MockFonteExibicao` (em memória, só para testes, E2E e `VITE_FONTE=mock`, ADR 0030).
- `ProvedorExibicao`, com estado `resolvida | aguardando`, a cópia local e o prazo de 1,5 s (D6), e o hook `useLugar(painel)`.
- Falha de leitura vira `MARCACAO_PADRAO`: a marcação nunca quebra o painel.

## 6. Riscos e dependências
- **R1. Orçamento C4 (ADR 0003, Emenda C4). DECISÃO DO TIME (26/11 12:50): o limite de 300 ms fica, e a CI passa a medir o
  painel com a marcação.** A marcação real fica no banco de produção, que a CI não lê. Por isso o teste de C4
  (`packages/mock/src/orcamentoC4.test.ts:126-158`, A7) mede a C4-fechada em duas marcações:
  - a **padrão**, que tem de ser igual byte a byte à de hoje;
  - a **pior caso**, com todas as complementares do painel em `painel`.
  Toda marcação que o dono pode gravar é um subconjunto da pior caso, então a pior caso cobre qualquer marcação real. As duas
  bloqueiam com o limite da C4-fechada: 900 ms na CI e < 300 ms na pré-entrega do QA, com leitura válida (fator ≤ 1,2).
  **Se passar do limite, o lote B2 para e volta ao arquiteto**; o limite não muda. Folga hoje: a C4-aberta, que tem a mesma
  composição da pior caso, mediu no máximo 280 ms (Operacional semanal 12m, leitura válida de 2026-10-16 da ADR 0003). O texto
  da alteração da Emenda C4 está na ADR 0040 (Decisão 5) e entra na ADR 0003 no PR de documentação.
- **R2. A montagem por registro (D5) mexe em toda página.** É um lote por página. O teste de cada lote compara o painel com a
  marcação padrão antes e depois (mesmos ids, mesma ordem).
- **R3. Links que assumem o lugar pelo `grupo`**: hash `#o5`, "Leia junto", "Ir para complementar", "Ver T2" da faixa e
  contadores. Passam a usar `lugarEfetivo` (lote F7b).
- **R4. Pacote publicado.** O front só começa o F1 depois que a versão nova do contrato estiver publicada (ADR 0034).
- **R5. Escrita sem identidade:** quem tem o código muda para todos. O histórico guarda o quê e quando, não quem. Risco aceito
  pelo dono na P-117-4.
- **R6. Papel novo num banco que já existe.** O `00_papeis_e_banco.sql` roda uma vez. Na VM de produção, o `dspd_exibicao` tem de
  existir (`NOLOGIN`) antes da migração que gera o GRANT para ele, senão o `9000_grants.sql` falha. O `devops-engineer` põe o passo
  na ficha do release do B3b-1 e confere como foi feito para o `dspd_api_apontamento`. O portão de homologação, com migração a
  partir da main, pega a falta.
- **R7. Primeira visita com marcação diferente da padrão** (D6): um deslocamento possível, medido pelo teste de CLS do F3.
- Dependências: a ADR 0040 vigente antes do B3b-2. O `devops-engineer` cuida de `PG_EXIBICAO_URL`, do papel e do segredo nos
  ambientes (homologação primeiro), e da ficha (S9, R6). O review do `security-engineer` vem no head final do B3b-2 e do F8b.

## 7. Perguntas ao dono
- P-117-4: **respondida**, 4b (código de edição), 26/11 12:42.
- P-117-3: **respondida**, a (a marcação começa igual ao painel de hoje).
- P-117-2: **respondida**, a (só a posição muda; a Percepção de valor fica fora).
- P-117-5 (o que fazer com o protótipo anterior: fica na pasta marcado como não aprovado, recomendado, ou é apagado): sem
  resposta no bloco Decisões. Não bloqueia nenhum lote; o Jarvis pergunta quando couber.

## 8. Lotes (um comportamento por lote, até 10 arquivos)
Repositório do back (`node-backend`), em série, exceto B2 ∥ B3a. Classes conforme o review E1.4:

| Lote | Comportamento | Arquivos (até 10) | Teste e oráculo | Depende |
|---|---|---|---|---|
| B1 | Contrato da marcação e `lugarEfetivo` | `packages/contratos/src/exibicao.ts` (novo), `index.ts`, `exibicao.test.ts` (novo), `package.json` (versão) | casos: vazio = catálogo; id de outro painel, `percepcao` e chave desconhecida recusados na escrita; na leitura, id desconhecido descarta só a entrada e retirado é mapeado. Oráculo: `pnpm --filter @metricas-dspd/contratos test` | — |
| B2 | C4 pela marcação | `packages/contratos/src/cartoes.ts` (`idsDoC4`), `cartoes.test.ts`, `packages/mock/src/orcamentoC4.test.ts` | padrão = ids de hoje (igual byte a byte); pior caso = todas as complementares em `painel`, medida como C4-fechada e bloqueando no limite dela (R1). Oráculo: teste de C4 verde, com o valor das duas marcações impresso | B1 |
| B3a | Leitura `GET /exibicao` | migração nova (tabela, `appendOnly`, `CHECK`, `UNIQUE`), `migrations/checksums.json`, `grants.ts` (`SELECT` a `dspd_api`), `deploy/sql/*` gerados, `modulos/exibicao/{rotas,servico,repositorio,index}.ts`, registro no app, teste `.pg` | sem linha = padrão; maior `versao_id` vence; `revisao`/`atualizadoEm` das colunas; `dspd_api` sem `INSERT/UPDATE/DELETE`; `UPDATE`/`DELETE`/`TRUNCATE` barrados pelo gatilho. Oráculo: `pnpm --filter server test` com Postgres | B1 |
| B3b-1 | Papel `dspd_exibicao` | `grants.ts` (`PAPEIS`, `USAGE`, grants do papel), `scripts/gerar-sql-migracoes.mjs`, `deploy/sql/00_papeis_e_banco.sql`, `deploy/sql/9000_grants.sql` e `consolidado.sql` (gerados), `docker/postgres/init/01-databases-papeis.sh`, `docker-compose.yml`, `.env.example` (`DSPD_PWD_EXIBICAO`, instrução de geração do código), teste `.pg` dos grants | CA-S8: o papel não faz `UPDATE`, `DELETE`, `TRUNCATE`, `INSERT` com `origem` nem `SELECT` em outra tabela; `INSERT (conteudo, revisao_base)` passa. Oráculo: `pnpm --filter server test` com Postgres e `pnpm run db:sql` sem diferença | B3a |
| B3b-2 | Escrita `PUT /exibicao` | `modulos/exibicao/{rotas,servico,repositorio,limite}.ts`, `plataforma/config.ts` (S2, S8), `plataforma/log.ts` e `apm.ts` (S1), `entradas/api.ts` (pool), teste de rota e teste `.pg` | CA-S1 a CA-S10 e o critério de parada abaixo. Oráculo: testes de rota e `.pg` verdes | B3b-1, ADR 0040 vigente |

Repositório do front (`react-frontend`), um cartão por vez, F2 a F6 em série (mesmo agente, arquivos vizinhos):

| Lote | Comportamento | Arquivos (até 10) | Teste e oráculo | Depende |
|---|---|---|---|---|
| F1 | Ler a marcação (porta, HTTP, mock, provedor, cópia local, prazo) | `features/exibicao/{fonte,ProvedorExibicao,index}.ts(x)` (novos), `app/App.tsx`, `web/package.json` e lockfile (contrato novo), `exibicao.test.tsx` | falha, prazo de 1,5 s ou marcação inválida = padrão; cópia válida usada na hora e trocada só na próxima carga; mock devolve padrão. Oráculo: `pnpm --filter web test` | B1 publicado |
| F2 | Registro do núcleo e das complementares, um por painel | `features/painel/registro/{operacional,tatico,estrategico,sustentacao}.tsx`, teste | todo id de núcleo e complementar do catálogo tem entrada no registro do seu painel (teste varre `CATALOGO_CARTOES`); nenhum registro importa cartão de outro painel. Oráculo: `pnpm --filter web test` | F1 |
| F3 | `SecaoPainel` pelo registro e pelo lugar efetivo, com a espera do D6; Tático como piloto | `SecaoPainel.tsx`, `TaticoPage.tsx`, teste | com a marcação padrão, mesmos ids na mesma ordem de antes; aguardando = esqueleto com altura reservada e nenhum `useMetrica`; núcleo marcado `complementares` não é montado no painel. Oráculo: teste, `e2e/tests/complementares.spec.ts` e CLS < 0,1 nos dois casos do D6 | F2 |
| F4 | Idem, Estratégico | `EstrategicoPage.tsx`, teste | idem F3 | F3 |
| F5 | Idem, Operacional (diária e semanal; exceções listadas) | `OperacionalPage.tsx` e o que montar núcleo nele, teste | idem F3, nas duas cadências | F3 |
| F6 | Idem, Sustentação | `VisaoSustentacao.tsx`, teste | idem F3 | F3 |
| F7a | Métricas complementares e o bloco "no painel" desenhados pelo lugar | `MaisMetricas.tsx`, componente novo do bloco, testes | CA-1, CA-2 e CA-5; textos do `MaisMetricas.tsx:71` e do estado vazio (`:45-53`) pela UX (A9). Oráculo: `pnpm --filter web test` | F3 a F6 |
| F7b | Links e contadores pelo lugar | `ProvedorPainelPreferencias.tsx`, `PreferenciasPainel.ts`, `FaixaAtencao.tsx`, `LeiaJunto.tsx`, testes | CA-6 e CA-7; "Ver T2" abre a seção e foca o cartão; hash `#o5` e "Ir para complementar" pelo `lugarEfetivo`. Oráculo: `pnpm --filter web test` e E2E novo | F7a |
| F8a | Aba Preferências: caixa por métrica, só leitura | `PreferenciasPage.tsx`, componente da linha, testes | CA-3 e CA-4: a caixa mostra o lugar vigente e fica bloqueada. Oráculo: `pnpm --filter web test` e `e2e/tests/preferencias.spec.ts` | F7b |
| F8b | Desbloqueio com o código e gravação | componente de desbloqueio, componente da linha, `features/exibicao/fonte.ts` (`salvar`), testes | CA-8 a CA-12 e CA-S11; código só em estado React (`type="password"`), ausente de `localStorage`, `sessionStorage` e URL, esquecido ao sair e após 403; mensagens de 409, 413 e 429. Oráculo: testes e `e2e/tests/preferencias.spec.ts` | F8a, B3b-2 na `develop` |

Fora dos repositórios de código: `devops-engineer`, ficha de operação (S9 e R6) e segredos de homologação, antes de ligar a
escrita em homologação. Pode correr em paralelo ao B3b-1.

O `qa-engineer` prepara em paralelo, desde o B1:
- os casos dos CA;
- o E2E "marcar no Preferências, ver no painel em outra aba depois de recarregar";
- a varredura de que nenhum payload muda com a marcação (D4);
- os casos de abuso CA-S1 a CA-S11 do modelo de ameaças.

Paralelo possível: B2 com B3a; F1 com B3a (o front usa o mock até a rota existir). O `tech-lead` revisa cada lote, o
`ux-designer` revisa F7a, F7b, F8a e F8b, e o `security-engineer` revisa B3b-1, B3b-2 e F8b.

## Critério de parada (rota de escrita)
- bloqueia: gravação da marcação sem o código de edição correto, com a escrita desligada, com o limite estourado, com corpo fora do contrato ou acima de 16 KiB, ou por cima de revisão mais nova
- sem-codigo · cabeçalho ausente, errado, repetido ou acima de 256 caracteres · oráculo: teste de rota do B3b-2 (403, nenhuma linha nova; CA-S1, CA-S2)
- desligada · `PG_EXIBICAO_URL` e `EXIBICAO_CODIGO_EDICAO_SHA256` ausentes (404); só uma ou hash malformado (a API não sobe) · oráculo: teste de config e de rota do B3b-2 (CA-S4)
- limite · 11.º código errado em 15 min, ou 61.ª gravação na hora · oráculo: teste de rota do B3b-2 (429, inclusive com o código certo; CA-S3)
- corpo-invalido · id de outro painel, `percepcao`, chave desconhecida, `origem`, `revisao` negativa · oráculo: teste de rota do B3b-2 (400, nenhuma linha nova; CA-S5)
- corpo-grande-ou-tipo · corpo acima de 16 KiB; `content-type` diferente de JSON · oráculo: teste de rota do B3b-2 (413; 415; nenhuma linha nova; CA-S6)
- revisao-velha · `revisao` diferente da vigente, e duas gravações simultâneas com a mesma `revisao` · oráculo: teste `.pg` do B3b-2 (409; no caso concorrente, uma 200 e uma 409, uma linha nova só; CA-S7)
- sem-sobrescrever · papel `dspd_exibicao` tenta `UPDATE`, `DELETE`, `TRUNCATE`, `INSERT` com `origem` · oráculo: teste `.pg` do B3b-1 (erro de permissão; CA-S8)
- vazamento · código ou IP em log; `Access-Control-Allow-*` em resposta · oráculo: teste de rota do B3b-2 (CA-S9, CA-S10)
- gatilho · oráculo: `pnpm --filter server test` (os casos acima) e o parecer do `security-engineer` em `docs/qa/` antes do PR do B3b-2

## ADR
**ADR 0040** (`docs/architecture/adr/0040-marcacao-de-exibicao-com-codigo-de-edicao.md`, proposta). Ela altera a tabela de
módulos da ADR 0013 (módulo `exibicao`), traz o texto da alteração da Emenda C4 da ADR 0003 (R1) e a remissão na ADR 0008, com
as palavras do dono. Traz também a posição do `security-engineer` (sem divergência) e o critério de reversão: uma versão gravada
pela tela que o dono não reconheça. As alterações nas ADRs 0013, 0003 e 0008 e o `data-model.md` (tabela e papel) entram num PR
só de documentação, escrito pelo arquiteto e revisado pelo `tech-lead` e pelo `security-engineer`, antes do B3b-2.

### Por que o existente não basta (mecanismo novo: tabela, rota, papel, porta)
- `FontePreferencias` com `localStorage` (`fonte.ts:24-32`, `:96-105`): grava no navegador de cada pessoa. O dono pediu "para
  todos", e a porta HTTP prevista (`/me/preferencias-metricas`) é por conta, depende do SSO e continua pessoal.
- Campo `grupo` do catálogo (`cartoes.ts:40`): só muda por release do contrato. É a opção A, recusada pelo dono na P-117-4.
- Rotas da API: só `GET`. A busca por `.post/.put/.patch/.delete` em `server/src` acha apenas `webhook.ts:67`. Não há onde gravar.
- Papel `dspd_webhook`: só insere em `stg_webhook_evento` e `outbox` (`grants.ts:178-179`). Reaproveitá-lo misturaria duas portas
  de escrita com segredos diferentes num papel só.

## Resposta ao review E1.4 e ao parecer E1.3
| Item | Resposta |
|---|---|
| A1 (bloq.) e S6/A4 seg. | aplicado: `revisao_base UNIQUE` com `ON CONFLICT DO NOTHING` na mesma transação, conflito 409, caso concorrente no oráculo (seção 3, S6, critério de parada) |
| A2 (bloq.) | aplicado: D6, com cópia local da marcação, esqueleto com altura reservada, nenhum cartão montado, prazo de 1,5 s e CLS medido em dois casos |
| A3 (bloq.) | aplicado: o papel nasce em `grants.ts`, no gerador, em `00_papeis_e_banco.sql`, no init do docker e no Compose; B3b cortado em B3b-1 (papel) e B3b-2 (rota); R6 para o banco que já existe |
| A4 (bloq.) | aplicado pela DECISÃO DO TIME: limite de 300 ms mantido; o teste de C4 mede a padrão e a pior caso, que cobre qualquer marcação real; se passar do limite, o lote para e volta (R1, B2, ADR 0040 Decisão 5) |
| A5 (bloq.) | aplicado: ADR 0040 (proposta), que altera a tabela de módulos da 0013 e deixa remissão na 0008 |
| A6 (bloq.) | aplicado: F7a/F7b e F8a/F8b |
| A7 | aplicado: B2 aponta `packages/mock/src/orcamentoC4.test.ts` |
| A8 | aplicado: `dspd_core.pref_exibicao_versao` com `appendOnly` (nota: existe `cfg_pessoa_eliminada` em `grants.ts:135`, mas `pref_` é o que a ADR 0013 prevê para preferências) |
| A9 | aplicado: os textos do `MaisMetricas.tsx:71` e `:45-53` vão ao brief do F7a e à UX (D4, F7a) |
| A10 | aplicado: um registro por painel (D5, F2) |
| A11 | aplicado: as duas variáveis juntas ou nenhuma; 404 só com as duas ausentes (S2) |
| A12 | aplicado: `revisao` e `atualizadoEm` saem das colunas; na leitura, id desconhecido descarta só a entrada (seções 3 e 5) |
| Seg. A1 a A3, A5 a A7 | aplicados em S1, S2, S5, S7, S4 e S3; requisitos novos M8.1 (S8), M9.1 (S9) e M2.3 (S10) |
