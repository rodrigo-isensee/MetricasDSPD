# K-545: contrato do O22 (`foraDoCalculo`) e proteção contra o O22 com 0 tocados antes da carga B7c

Pedido 112, etapa E1.217 (`software-architect`). Só desenho, sem código. Worktree `o22-b7c` (branch `feature/105-o22-b7c-b8`, ponta `003592ea`). Li com Read e Grep (sem `git grep`: o sandbox desta etapa não tem shell):

- `docs/contratos/politica-de-mudanca.md` (§1, §2, "Como o gate funciona", §5);
- `packages/contratos/src/tambem.ts:25` e `:281-299`, `packages/contratos/src/origem.ts`, `packages/contratos/src/cartoes.ts:54-60`;
- `docs/contratos/snapshots/aceitas.json` e `snapshots/resultados/O22.json`;
- `tools/docs-contratos/src/fotografias.ts:35-60`;
- `server/src/modulos/metricas/servico.ts:168-187`, `:276-310`, `server/src/modulos/metricas/repositorio.ts:257-263`;
- `server/src/modulos/businessmap/toque-coleta.ts:286-349`, `server/src/modulos/businessmap/apontamento/coleta.ts:293-350`, `deploy/sql/9000_grants.sql:87-91`, `:147`;
- `docs/architecture/server.md:243-245`, `docs/architecture/features/105-o22-primeiro-toque.md:80-105`;
- `docs/reviews/110-o22-primeiro-toque.md` (inteiro), pedido 110 `:1709-1716`, pedido 112 (Escopo, Etapas, Decisões, Histórico `:1028-1045`), `KANBAN.md:26` (K-485);
- ADR 0030 (`:24`), ADR 0034 (`:3`, `:34`, `:58`);
- no front, a árvore de trabalho `/home/rodrigoisensee/MetricasDSPD-wt/front-e2e-develop` (só leitura, por Grep; não confirmei por git que a ponta dela é a `develop` atual do front, que o Histórico de 01:17 dá como `84a4fccf`).

## Resumo

| #   | Decisão                                                                                                                                                                                                                             | Classe                                                            | Quem executa   |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | -------------- |
| 1   | `foraDoCalculo` passa a **opcional** no schema (molde aditivo); o servidor continua enviando sempre. Sem entrada em `aceitas.json`. Sai na **0.6.0** (K-485), ou na 0.7.0 se a 0.6.0 for cortada antes de o B8 entrar na `develop`. | técnica (política de contratos, §2)                               | `node-backend` |
| 2   | O O22 responde "Sem dado real" com motivo próprio enquanto a carga do passado (B7c) não tiver terminado, por um marcador lido de `ctl_coleta`.                                                                                      | técnica (faz valer a ordem B7c antes do B8, já decidida no plano) | `node-backend` |

Nenhuma das duas afrouxa regra: não tira nem troca texto de `docs/regras/`, de `tests/config.json` nem de controle. Afrouxa: **não**.

## 1. Contrato do `foraDoCalculo`

### O fato

- O B8 pôs `foraDoCalculo: fechado({ leituraIncompleta, origemPendente })` **obrigatório** em `resultadoO22` (`tambem.ts:298`).
- A fotografia `snapshots/resultados/O22.json` não tem o campo, e `aceitas.json` está vazio (`aceitas.json:2`). O `docs:check` acusa "campo novo obrigatório" (Histórico do 112, `:1043`).
- O review do B8 decidiu "contrato na 0.5.0" (`docs/reviews/110-o22-primeiro-toque.md:30`, pedido 110 `:1712`). A 0.5.0 já saiu sem o campo (`packages/contratos/package.json:3`, `origem.ts:119`), então essa decisão foi ultrapassada pelo fato, não revogada.

### O que a política manda

- A linha "Campo obrigatório novo na resposta" (`politica-de-mudanca.md:24`) só admite aceite na v1 em schema que não é `.strict()`. Os resultados são `.strict()` (`tambem.ts:25`), "o consumidor antigo recusa a chave nova, a A1 falha e o caso vai ao `/api/v2`". Portanto **registrar o aceite em `aceitas.json` não é permitido**: a A1 (`:38`) falha por construção.
- O `/api/v2` de uma métrica nem tem suporte no gerador (lacuna `:68`), e seria desproporcional para duas contagens.
- "Prefira o molde aditivo. Quando a mesma necessidade cabe num campo opcional novo, ele vence o aceite e o `/api/v2`" (`:47`). A necessidade cabe: o servidor sempre envia o campo; o opcional só serve ao schema publicado. O classificador trata campo novo opcional como compatível (`fotografias.ts:48-53`; política `:58`): o `docs:check` passa a dizer "fotografia desatualizada" e o `docs:fotografar` grava.

**Caminho: campo opcional (código, volta ao `node-backend`).** Aprovação: `tech-lead` no review (`:85`), porque é compatível.

### O que o `node-backend` muda (escopo do K-545)

- `tambem.ts:298`: `foraDoCalculo: fechado({...}).optional()`; o comentário de `:284-285` diz "sempre enviado pelo servidor; opcional só para o schema publicado".
- `calcularO22` (`packages/metricas/src/businessmap/o22.ts:60`, `:122`) continua emitindo sempre; os testes atuais (`o22.test.ts:233-237`, `server/tests/primeiro-toque-servico.test.ts:48-50`) continuam afirmando o campo presente.
- `pnpm run docs:fotografar`, `openapi.json` regenerado, `docs/contratos/metricas/O22.md` regenerado (`:215` perde o `foraDoCalculo` do `required`), `docs/api/metricas.md:269` e `:282`, `docs/architecture/features/105-o22-primeiro-toque.md:66` e o fragmento `changelog.d/feature-105-o22-b7c-b8.md:7`: trocar "obrigatório" por "opcional no schema, sempre enviado".
- `aceitas.json` fica vazio. Descrição do PR: `contrato: compatível (campo novo opcional, 112-k545-o22-contrato.md)`.

### Versão dos pacotes

- **0.6.0** (o _minor_; a 0.6.0 ainda não saiu: K-485 aberto, `KANBAN.md:26`). Campo novo e O22 em `METRICAS_ORIGEM_REAL` mudam o contrato publicado; patch não serve (ADR 0034, política `:41`). Se o K-485 cortar a 0.6.0 antes de o B8 entrar na `develop`, o B8 vai na **0.7.0**, sem outra mudança. A troca de versão não entra nesta branch (review `:30`): é do K-485.

### O que o front precisa

O front valida cada resposta com o schema da versão fixada: `semDadoRealSchema.or(schema)` e `safeParse`, fora do schema vira `RESPOSTA_INVALIDA` (`web/src/data/http/HttpFonteMetricas.ts:88-92`, `:113`). A árvore lida fixa `@metricas-dspd/contratos` em `0.3.0` (`web/package.json:25`), e o cartão do O22 não lê `foraDoCalculo` (`web/src/features/complementares/operacionais.tsx:499-578`; os testes de `operacionais.test.tsx:335-339` montam o bloco sem o campo).

Consequência importante: **opcional não basta sozinho para o front antigo.** Como o `resultadoO22` publicado é `.strict()`, qualquer resposta real do O22 com a chave `foraDoCalculo`, opcional ou não, é recusada pelo front fixado em versão anterior. Hoje isso não acontece porque o O22 está fora do mapa real na 0.5.0 e a API responde `sem-dado-real`, que o front antigo aceita. A decisão 2 mantém esse estado até a carga terminar e dá a janela para o front fixar a versão nova. Ordem (ADR 0034 `:34`, prova da A4 neste caso):

1. back com a 0.6.0 em produção (O22 ainda "Sem dado real" pela decisão 2);
2. front fixa a 0.6.0 e sobe. Sem mudança obrigatória de código: o campo é opcional e o cartão continua igual;
3. só então a carga B7c roda e o O22 passa a real.

Se a carga terminar antes do passo 2, só o cartão do O22 mostra erro (`RESPOSTA_INVALIDA`), nunca número errado. Isso é um risco de operação, não de dado, e entra no roteiro do B7c.

Nota do roteiro do B7c (K-553): a `carga_toque` não renova o cache do contexto do BusinessMap (`operacao/repositorio.ts`, `lerMarcaDagua`, que só olha `coleta_incremental`, `varredura` e `projecao`). Depois de conferir `pendentes = 0`, o O22 só sai de "Sem dado real" na coleta incremental seguinte; não adianta recarregar a tela nem repetir a carga.

Fora do K-545 e sem bloquear: o cartão do front com a nota "fora do cálculo" (UX), já pendente (pedido 110 `:1716`).

### Critério de reversão

O `/api/v2` passa a valer se aparecer consumidor do `resultadoO22` fora do `web` do monorepo e do front separado (busca em `docs/api/` não vazia, A2), ou se o O22 precisar enviar a resposta **sem** `foraDoCalculo` para algum filtro (aí "opcional" deixa de ser só forma e vira semântica, e a UX decide o que o cartão mostra).

## 2. Risco A7: O22 com 0 tocados antes da carga B7c

### O fato

- O plano manda o B8 depois do B7c, e o B7c depois do B7b na `main` (`105-o22-primeiro-toque.md:90-91`). A carga é manual, em 1 ou 2 noites depois da `main` (`server.md:245`, P3 = A do dono).
- O B8 põe `O22` em `METRICAS_ORIGEM_REAL` (`origem.ts:34`). O serviço lê `primeiroToque` e `toqueFora` de `dim_card` (`servico.ts:185-186`, `repositorio.ts:74-82`). Antes da carga, quase nenhum card está `com_toque` ou `sem_toque`, então o O22 sairia real com 0 tocados e "sem toque" 0 (review A7, `110-o22-primeiro-toque.md:45`).
- A ADR 0030 (`:24`): "um cartão mostra número calculado sobre a base real ou mostra 'Sem dado real' com o motivo. Nada entre os dois." Um O22 com 0 tocados porque a carga não rodou é um número que não descreve a base real.

### Proteção proposta

**Portão de execução no serviço, pelo molde que já existe.** O O22 continua no mapa real. Enquanto não houver carga do passado concluída, `calcular('O22')` responde `sem-dado-real` com o motivo próprio, sem ler nem calcular, como já fazem:

- a `TENDENCIA_FLUXO` sem carga inicial com sucesso (`servico.ts:297`, marcador lido de `ctl_coleta.parametros` em `repositorio.ts:257-263`);
- o S1 sem alvos ou sem escala e o S5 a S7 sem a lista do PROC (`servico.ts:298-310`).

Marcador: a carga de toque que esvaziou a fila. Hoje `ctl_coleta` não distingue uma carga que terminou de uma que parou pela janela de 60 minutos: as duas fecham com `status = 'sucesso'` quando não há falha (`toque-coleta.ts:335`; retomável por janela, `server.md:243`). Por isso:

- **coletor:** ao fechar uma execução `tarefa = 'carga_toque'` com `parametros.tipo = 'carga'`, grava em `parametros` o número de `pendentes` (`toque-coleta.ts:334` já o calcula) com `jsonb_set`, como o apontamento faz com `lotes_concluidos` (`apontamento/coleta.ts:350`). O `dspd_coletor` já tem `UPDATE (parametros)` (`9000_grants.sql:91`). Sem migração.
- **API:** `cargaToqueConcluida = existe ctl_coleta com tarefa 'carga_toque', parametros->>'tipo' = 'carga', status 'sucesso' e (parametros->>'pendentes')::int = 0`. O `dspd_api` já lê `dspd_bm.ctl_coleta` (`9000_grants.sql:147`). Lido uma vez por carga do contexto BM (junto de `lerHistoricoDesdeBM`, `servico.ts:179`), não por requisição.
- **contrato:** constante `MOTIVO_O22_AGUARDANDO_CARGA` em `origem.ts`, no molde de `MOTIVO_O27_AGUARDANDO_CARGA` (`origem.ts:192-197`). Texto provisório, revisado pela UX, por exemplo "aguardando a carga do histórico do primeiro toque dos cards". É constante nova exportada, compatível, e vai na mesma 0.6.0.
- **modo mock:** o portão não vale com `modoMock === true` (como `servico.ts:297` e `:300`); os e2e `*-api` do front e a homologação em mock seguem como hoje.

Uma vez concluída, a carga não "desconclui": o incremental depois disso não muda o marcador, e cards novos entram pelo incremental (`toque-coleta.ts:310`). O portão só protege a primeira publicação.

### Por que o existente não basta

O marcador `pendentes` em `parametros` é um campo novo; o portão em si segue o padrão do serviço.

- **`status = 'sucesso'` de `carga_toque`:** não basta. Uma execução que parou pela janela fecha `sucesso` com fila restante (`toque-coleta.ts:317-321` e `:335`). Publicar no primeiro `sucesso` repõe o A7 em escala menor (12 semanas lidas pela metade).
- **Tirar o O22 do mapa real nesta release e religar numa release seguinte** (molde do O27, `origem.ts:192-205`): funciona, mas exige outra versão dos pacotes, outro pin no front e outra release para a `main` só para ligar uma métrica que o código já calcula. E o "quando ligar" vira lembrança humana, sem fato na base.
- **Derivar de `dim_card` (nenhum card `nao_lido` na janela):** o incremental põe cards novos como `nao_lido` todo dia (`toque-coleta.ts:310`). O O22 alternaria entre real e "Sem dado real".

Evidência: leitura do código citado, não execução (esta etapa não tem shell). O QA prova pelo oráculo do critério de parada abaixo.

### Técnica ou do dono?

**Técnica.** A ordem "B7c antes do B8" já foi decidida e está no plano (`105-o22-primeiro-toque.md:90-91`). A rotina da carga é decisão do dono (P3 = A, `server.md:245`). A ADR 0030 já diz o que mostrar quando não há dado real. A proteção só faz o código obedecer a essas três decisões. Não há regra de negócio nova e não há pergunta ao dono. O texto do motivo é microcopy: a UX revisa antes do PR do B8.

### Critério de reversão

O portão sai, e o O22 fica só no mapa, se o B7c rodar em produção e o marcador estiver presente antes de qualquer release com o B8 chegar à `main` (então o portão nunca dispara). Volta a valer se aparecer outra carga de passado retomável por janela (uma segunda métrica com o mesmo risco); aí o marcador vira função comum do controle, não do O22.

## Critério de parada

- bloqueia: O22 publicado com número (real) sem a carga do passado concluída na base, ou resposta do O22 fora do `resultadoO22` da versão anterior quando a API ainda responde ao front antigo
- carga-incompleta · `ctl_coleta` sem `carga_toque` tipo `carga` em `sucesso` com `pendentes = 0` e o O22 com número · oráculo: teste do serviço do O22 com três bases (sem carga; carga parada pela janela, `pendentes > 0`; carga concluída) e só a última publica
- contrato-obrigatorio · `foraDoCalculo` obrigatório no schema ou entrada em `aceitas.json` para o O22 · oráculo: `pnpm run docs:check` verde com `aceitas.json` vazio
- mock-bloqueado · portão disparando com `modoMock === true` · oráculo: teste do serviço em modo mock com a base sem carga, O22 com número
- gatilho · oráculo: `pnpm run pronto` e parecer do QA em `docs/qa/`

## Divisão

| Ordem        | Agente                   | O quê                                                                                                                                                                 |
| ------------ | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1            | `node-backend`           | decisão 1 (schema opcional, fotografias, docs) e decisão 2 (marcador no coletor, portão no serviço, `MOTIVO_O22_AGUARDANDO_CARGA`) na branch `feature/105-o22-b7c-b8` |
| 1 (paralelo) | `ux-designer`            | texto do motivo                                                                                                                                                       |
| 2            | `qa-engineer`            | oráculos do critério de parada                                                                                                                                        |
| 3            | `tech-lead`              | review e PR: riscos do PR com a ordem 1-2-3 da decisão 1 e o roteiro do B7c (portão `--amostra`, carga, conferir `pendentes = 0`)                                     |
| depois       | `tech-lead` (K-485)      | 0.6.0 (ou 0.7.0)                                                                                                                                                      |
| depois       | `react-frontend` (front) | fixar a versão nova depois da API dela em produção e antes da carga B7c terminar; nota "fora do cálculo" é outro cartão, com UX                                       |

## Leituras

| Fonte                                                                                | Para quê                                                        |
| ------------------------------------------------------------------------------------ | --------------------------------------------------------------- |
| `politica-de-mudanca.md:24`, `:38`, `:41`, `:47`, `:58`, `:68`, `:85`                | aceite proibido em `.strict()`, molde aditivo, minor, aprovação |
| `tambem.ts:25`, `:298`                                                               | resultado fechado; campo obrigatório                            |
| `HttpFonteMetricas.ts:88-92`, `:113` (front)                                         | front recusa chave desconhecida                                 |
| `servico.ts:297-310`, `repositorio.ts:257-263`                                       | molde do portão por marcador                                    |
| `toque-coleta.ts:317-335`, `apontamento/coleta.ts:350`, `9000_grants.sql:91`, `:147` | marcador sem migração e sem GRANT novo                          |
| `105-o22-primeiro-toque.md:90-91`, `server.md:245`, ADR 0030 `:24`                   | a ordem e o princípio já decididos                              |
