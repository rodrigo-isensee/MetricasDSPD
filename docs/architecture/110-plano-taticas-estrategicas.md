# 110 E2.658: plano das 14 métricas táticas e estratégicas com as decisões do dono

Pedido 110, etapa E2.658 (`software-architect`). Parte do diagnóstico da E2.624 e aplica as decisões do dono de 20/11, das 10:04 às 10:31: Q-1 a Q-12 (`docs/pedidos/110-ship-to-production.md:780-794`). É só documento: nada foi rodado, `.env` não foi lido e nenhuma consulta foi feita à base. Código lido na worktree `plano-taticas-estrategicas` (base `develop` `7cc672f1`).

**Volta única E2.675:** corrige os achados do review (`docs/reviews/110-plano-taticas-estrategicas.md`, A1 a A5) e do parecer de segurança (`docs/security/110-plano-taticas-estrategicas.md`, A1 a A4), e traz na seção 6 as condições da emenda da ADR 0020 que o parecer pede.

Valem as versões finais das decisões que o dono refez:

- **Q-1 refeita (781):** o dono roda a consulta, e o time não amplia o `bm:diagnostico`.
- **Q-10 refeita (791):** a data do compromisso é a entrada do card do projeto na coluna Comprometido do board do Gerente.
- **Q-11:** vale com as duas partes, 792 e 793.

A decisão K-446 A2 (795) trata do cartão oculto na interface e fica fora deste plano.

**Conferência com as regras invioláveis: conforme** (detalhe na seção 5).

**Afrouxa regra? Sim, ADR 0020:**

- item 4i: as etiquetas deixam de entrar só como classe e passam a entrar também como sistema, só as `SISTEMA - ` de uma lista fechada;
- item 4d: os campos customizados de tipo número e data entram, para a ficha do E3.

As decisões já autorizam o conteúdo: 105, 16/11 08:29 (sistema pelas etiquetas), e Q-2 e Q-7 deste pedido. A emenda da ADR 0020 vai ao dono com o parecer do `security-engineer` antes do merge dos lotes L8 e L13 (`R-DECISAO`), levando as condições da seção 6. Nenhum texto de `docs/regras/` nem item de `tests/config.json` muda.

**Gatilhos de segurança (`R-SEGURANCA`):**

- dados pessoais: E8 e T14 leem os responsáveis no projetor;
- banco: migrações de T13, E8, T14, E3 e dos sistemas por etiqueta;
- fronteira da allow-list: etiquetas e campos de número e data.

Os lotes L7, L8, L11, L12 e L13 passam pelo `security-engineer`. Os outros não têm gatilho de segurança.

## 1. Lotes, na ordem de ataque

Legenda da dependência:

- **código:** só código, com review e QA;
- **quadro:** o dono ou quem administra o BusinessMap cria campo ou opção;
- **recoleta:** recoleta completa fora do horário, primeiro na homologação e depois na produção (Q-2, o mesmo caminho da P-110-48);
- **segurança:** parecer do `security-engineer` antes do merge.

| Lote | Métricas                                                       | Dependência                                                        | Decisão aplicada           | Bloqueio que resta                                          |
| ---- | -------------------------------------------------------------- | ------------------------------------------------------------------ | -------------------------- | ----------------------------------------------------------- |
| L1   | T7 (+ EI_FL2)                                                  | código                                                             | D-T7 (já na develop)       | nenhum                                                      |
| L2   | E5                                                             | código                                                             | —                          | nenhum (melhor depois do L1, mesma população de frentes)    |
| L3   | E1, E9 (+ EI_FL3)                                              | código                                                             | Q-5                        | nenhum                                                      |
| L4   | T12 (regra)                                                    | código                                                             | Q-4                        | só publica com dado real depois do L8                       |
| L5   | E4                                                             | código                                                             | Q-9                        | Q-13 (seção 4)                                              |
| L6   | E6                                                             | código                                                             | Q-10 refeita               | Q-16 (seção 4)                                              |
| L7   | T13                                                            | código + migração + segurança (banco)                              | Q-12                       | nenhum                                                      |
| L8   | L-campos: Gerência (41), Objetivo (50), etiquetas `SISTEMA - ` | quadro (Q-6) + consulta do dono (Q-1) + segurança + recoleta (Q-2) | Q-1, Q-2, Q-3, Q-6         | o dono rodar a consulta da seção 3                          |
| L9   | T5, E7 e o T12 com dado real                                   | código                                                             | Q-3                        | L8 e 20 por recorte (preenchimento pelos times)             |
| L10  | E2                                                             | código                                                             | Q-6                        | L8 e Q-14                                                   |
| L11  | E8                                                             | código + migração + segurança (pessoa)                             | Q-11 (as duas partes), Q-3 | L8 e Q-17                                                   |
| L12  | T14                                                            | código + migração + segurança (pessoa)                             | Q-8, Q-3                   | L8 (só a parte "projetos ligados a um sistema do meu time") |
| L13  | E3                                                             | quadro (Q-7) + segurança + recoleta                                | Q-7                        | o dono criar os campos (seção 3) e Q-15                     |

O que pode rodar em paralelo, com limite de 1 cartão por agente:

- **Depois da promoção da 0.4.0 na `homolog`:** L1 a L7, que dependem só de código e das perguntas novas. A 0.4.0 mexe em `origem.ts` (`VISAO_GERAL`), um dos pontos de conflito abaixo; nenhum lote abre branch antes de ela estar na `homolog`.
- **Já, em paralelo:** a ação do dono da seção 3, que destrava o L8 e não toca o código.
- **Pontos de conflito no merge:** `packages/contratos/src/origem.ts` (mapa real) e `packages/metricas/src/core/criterios.ts` (versões T2.6). Os lotes entram em fila na `develop`, um rebase por vez, a fila começando depois da 0.4.0.

Agentes: `node-backend` (biblioteca e server), `react-frontend` (contrato de E1, E9, T14, E2, T5 e E7), `ux-designer` (texto das notas novas), `security-engineer` (L7, L8, L11, L12 e L13), `qa-engineer` (todos) e `tech-lead` (review).

Cada lote que leva uma métrica ao mapa real faz, antes do merge, a conferência de amostra só leitura na base atual, como nos lotes do pedido 105. A métrica entra em `METRICAS_ORIGEM_REAL` (`packages/contratos/src/origem.ts:12-99`) com o comentário do pedido e da decisão, no padrão das linhas 31-60.

## 2. O que cada decisão muda no cálculo, onde mexer e a versão de critério (T2.6)

A versão de critério de cada lote é uma constante nova em `packages/metricas/src/core/criterios.ts`, depois da `:423`, e entra em `VERSOES_DA_BIBLIOTECA` (`:426-458`). A data é a do merge, sempre depois do marco zero de 19/11 (`:476`), então todas marcam nos gráficos. A versão do L8 é de domínio e vai no bloco `versao_criterio` de `docs/architecture/fontes/businessmap-dominio.json:3-18`, como a do pedido 105. Os ids abaixo usam `AAAA-MM-DD` no lugar da data do merge.

### L1. T7 Fluxo de frentes (+ EI_FL2)

- **Muda:** nada no cálculo (`t7.ts:23` já usa só frente). Entra no mapa real.
- **Onde:** `origem.ts:12-99`, onde entram `'T7'` e `'EI_FL2'`. O server já calcula as duas pela base: elas não estão em `COM_EXTENSAO_TAMBEM` (`server/src/modulos/metricas/servico.ts:92`).
- **Versão:** `criterio-AAAA-MM-DD-t7-dado-real`, com `afeta: ['T7', 'EI_FL2']`.

### L2. E5 Previsão de término

- **Muda:** nada no cálculo (`e5.ts:21` usa `frenteAdicionadaAposInicio`, K-376). Entra no mapa real.
- **Onde:** `origem.ts:12-99`.
- **Versão:** `criterio-AAAA-MM-DD-e5-dado-real`, com `afeta: ['E5']`.

### L3. E1 e E9 com segmento único (Q-5)

- **Muda:** sai a separação Iniciativa × Melhoria. Fica um segmento só com todos os projetos, até haver 20 concluídos em 12 semanas (aí a Q-5 é revista). Abaixo de 20 o percentil sai "insuficiente" e os pontos de cada projeto (censo) saem sempre.
- **Onde:**
  - `packages/metricas/src/businessmap/e1.ts:21-22` (`TIPOS_PROJETO`) vira um segmento único, com chave `todos` e rótulo "Todos os projetos";
  - `e1.ts:47-48`: sai o filtro `i.m.card.tipo === tipo`;
  - `e1.ts:98` (`segmentoPor: 'tipo'`) passa a um valor novo no contrato (`resultadoE1` em `packages/contratos/src/schemas.ts`);
  - `e9.ts:8` e `e9.ts:56-74`: uma referência P85 só, sem filtro de tipo;
  - o contrato do E9 está em `packages/contratos/src/tambem.ts:252`.
  - `react-frontend`: o cartão do E1 e o do E9 deixam de rotular por tipo.
- **Versão:** `criterio-AAAA-MM-DD-e1-e9-segmento-unico`, com `afeta: ['E1', 'E9', 'EI_FL3']`. `'E1'`, `'E9'` e `'EI_FL3'` entram em `origem.ts`.

### L4. T12, ida e volta pelo retorno a coluna antes do compromisso (Q-4)

- **Muda:**
  - Critério (a): nenhum dos 11 motivos de bloqueio vale. `MOTIVOS_IDA_E_VOLTA` fica vazio, agora por decisão e não mais como pergunta aberta.
  - Critério (b): passa a contar o card que sai de uma coluna de papel `compromisso` para **qualquer** coluna anterior ao compromisso do mesmo quadro, e não só para a de papel `backlog`. "Anterior" é a coluna que não é de descarte e cuja `ordem` (`DimColuna.ordem`, `modelo.ts:91`) é menor que a menor `ordem` de coluna `compromisso` do quadro.
  - A leitura é literal ("volta do compromisso"): o retorno de coluna de trabalho para o backlog não conta.
  - A área vem do campo 41 (L8). O card sem área vai para "Área não informada", contado à parte, e nunca para uma área inferida.
- **Onde:**
  - `t12.ts:7-12`: o comentário vira "decisão Q-4, 20/11 10:10";
  - `t12.ts:32-37`: troca o teste `papel === 'backlog'` pela regra da ordem acima;
  - `t12.ts:55`: o card com `area_solicitante` vazia vai para "não informada".
- **Versão:** `criterio-AAAA-MM-DD-t12-retorno-antes-do-compromisso`, com `afeta: ['T12']`.
- **Mapa real:** o T12 entra no mapa real só no L9, quando a área (L8) tiver dado. Sem ela, as demandas cairiam todas em "não informada".

### L5. E4 com manter × evoluir pelas fatias do T3 (Q-9)

- **Muda:**
  - Iniciados, concluídos e acumulado em aberto já vêm da base.
  - A natureza do projeto passa a vir das entregas filhas: as demandas com `projetoId` igual ao projeto, classificadas pela fatia do T3 (`fatiaT3De`, `t3.ts:25`, que olha só o tipo do card). Não usar `naturezaDe` (`t3.ts:28`): ela é a natureza do E7 e devolve 'Projetos' para todo card com `projetoId`, isto é, para toda filha, e o E4 ficaria sem Manter nem Evoluir.
  - Correção em produção e Saúde técnica e de processo = Manter; Produto e Habilitador = Evoluir (os quatro valores de `FatiaT3`, `t3.ts:14-24`).
  - Já sai na primeira publicação. O mapeamento fatia → Manter/Evoluir é constante única na biblioteca.
- **Onde:**
  - `e4.ts:9-10`: sai a assinatura com `ext?: ExtensaoBM`;
  - `e4.ts:28-35`: a natureza é derivada no próprio cálculo, pela biblioteca (`fatiaT3De` sobre cada filha), e não pela extensão;
  - `extensao.ts:45` (`naturezaProjeto`) fica só para o mock, ou sai;
  - `e4.ts:45` (`campoDisponivel`) passa a ser verdadeiro na base real.
- **Bloqueio:** Q-13 (projeto com filhas das duas naturezas, ou sem filha).
- **Versão:** `criterio-AAAA-MM-DD-e4-natureza-pelas-fatias-t3`, com `afeta: ['E4']`.

### L6. E6, data do compromisso pela coluna Comprometido (Q-10 refeita)

- **Muda (pela leitura (a) da Q-16, a recomendada):**
  - O instante do compromisso é **só** a primeira entrada do card do projeto na coluna de papel `compromisso` do quadro do Gerente (a coluna Comprometido): uma transição real, não a primeira data vista.
  - **Sem fallback.** Não se usa `MarcosCard.compromisso` (`comprometido_em`): `marcos.ts:52` cai na primeira coluna de trabalho da seção 3 quando o card não passou pela de compromisso, e a Q-10 refeita não autoriza esse substituto.
  - A data comprometida é o prazo (`data_acordada`) da versão de `dim_card_versao` vigente nesse instante.
  - `replanejamentos` é o número de mudanças do prazo entre o compromisso e a entrega.
  - Três casos sem data, cada um contado à parte e fora de toda conta:
    - o projeto que **nunca passou** pela coluna Comprometido (contagem própria, `semEntradaNoCompromisso`);
    - o projeto sem versão naquele instante (compromisso anterior ao início do versionamento);
    - o projeto sem prazo na versão vigente.
  - Nada é inferido.
- **Onde:**
  - biblioteca: `marcos.ts` ganha um marco novo ao lado de `comprometido_em`, `entrada_compromisso_em` = só a regra da `:51` (primeira entrada em coluna de papel `compromisso`, não descarte), sem a `:52`; `MarcosCard` o expõe. `comprometido_em` fica como está para as outras métricas;
  - server: nova leitura em `server/src/modulos/metricas/repositorio.ts` (histórico do prazo por versão dos cards de projeto, `vigente_desde` e `data_acordada`; `data_acordada` já está em `COLUNAS_VERSAO`, `server/src/modulos/businessmap/responsaveis.ts:17`), entregue ao E6 na base real em `servico.ts:343-347`, no padrão do T11 (`:347`). O server só lê; não escolhe instante nem versão;
  - biblioteca: `e6.ts` passa a escolher, pelo `entrada_compromisso_em` do projeto, a versão vigente e o prazo, e a contar os replanejamentos depois dele (`DatasProjeto`, `extensao.ts:97-103`, vira o histórico do prazo); o comentário de `:18-26` passa a citar a Q-10 refeita e a ausência de fallback;
  - contrato: `ResultadoE6` ganha `semEntradaNoCompromisso` ao lado de `semData` (`e6.ts:64`); o `react-frontend` mostra os dois, e o `ux-designer` revisa o texto.
- **Pré-condição:** conferir, na consulta de amostra, que a coluna Comprometido do quadro do Gerente tem papel `compromisso` em `ref_coluna`. Se não tiver, o lote para e volta ao dono (não se escolhe outra coluna por inferência).
- **Bloqueio:** Q-16.
- **Versão:** `criterio-AAAA-MM-DD-e6-compromisso-coluna-comprometido`, com `afeta: ['E6']`.

### L7. T13, vínculo anterior à primeira coleta conta (Q-12)

- **Muda:**
  - O vínculo `predecessor` com card de outro quadro que já existia na primeira coleta do card conta como "dependeu" para qualquer entrega, mesmo anterior (decisão do dono contra a D-T13).
  - O vínculo que aparece depois conta a partir do dia em que foi visto (R-4).
  - O vínculo removido antes da primeira coleta é invisível e não conta. A nota do cartão diz isso.
- **Onde:**
  - migração nova `fato_vinculo` com as colunas do desenho vigente (`docs/architecture/features/metricas-tambem-disponiveis.md:277`), que valem sobre os nomes da versão anterior deste plano: `card_id`, `card_relacionado_id`, `tipo_vinculo` (só `predecessor`, D-14' = A), `quadro_relacionado_id` (nulo se o relacionado não está na base), `outro_quadro boolean` (nulo = desconhecido), `criado_em` (instante em que o vínculo foi visto pela primeira vez, o mesmo `VinculoPredecessor.criado_em` de `extensao.ts:91`) e `removido_em NULL`;
  - acréscimo ao desenho vigente, pela Q-12: `anterior_a_coleta boolean not null`, verdadeiro quando o vínculo já estava na primeira versão do card no staging. Nesse caso `criado_em` é o instante dessa primeira coleta, e não a criação real, que a API não informa;
  - chave única de idempotência: `(card_id, card_relacionado_id, tipo_vinculo, criado_em)`. Reprojetar a mesma staging não duplica linha; o vínculo removido e recriado é uma linha nova, com `criado_em` novo;
  - o projetor deriva a tabela do `linked_cards` que o staging já guarda reduzido a `(card_id, link_type)` (`server/src/modulos/businessmap/allow-list.ts:88-92`). Não precisa de recoleta: a primeira versão de cada card no staging é a "primeira coleta";
  - GRANTs por nome, nunca por prefixo novo (segurança A3 e G-5): no desenho, `fato_vinculo` não casava `PROJECAO` nem `IMUTAVEL` (então `grants.ts:57-58`). Recomendado: projeção (o projetor preenche `removido_em` na linha existente), entrando por nome na regex `PROJECAO`, o que dá ao coletor `SELECT, INSERT, UPDATE, DELETE` e à API leitura pela regra de `paraApi`. Alternativa considerada: imutável (append-only, só `SELECT, INSERT` ao coletor), por nome em `IMUTAVEL` e em `paraApi`. Nela a remoção não cabe como linha nova com a chave acima: a linha da remoção repete `(card_id, card_relacionado_id, tipo_vinculo, criado_em)` da linha do vínculo visto e cai no `ON CONFLICT`. A alternativa só funciona com outra chave, que distinga o evento (por exemplo `(card_id, card_relacionado_id, tipo_vinculo, criado_em, evento)`, com `evento` em `visto` ou `removido`), e com a leitura do T13 juntando as duas linhas para montar o intervalo;
  - **adotada no L7: projeção.** `fato_vinculo` entra por nome na regex `PROJECAO` (`server/src/plataforma/db/grants.ts:75`), mas fica fora do grant da `PROJECAO` com `DELETE` (`grants.ts:114`, `n !== 'fato_vinculo'`): desde o K-473 o coletor recebe só `SELECT, INSERT, UPDATE` (`server/src/plataforma/db/grants.ts:116`), sem `DELETE`, e a API só leitura por `paraApi` (`grants.ts:133`; prova em `server/tests/vinculos.test.ts:84-87`). O projetor não apaga. O `UPDATE` na linha existente (`server/src/modulos/businessmap/projetor.ts:356-361`) regrava quatro colunas: `removido_em` (`COALESCE`, preenchido uma vez), `quadro_relacionado_id` e `outro_quadro` (dependem de o relacionado já estar na base) e `atualizado_por_coleta_id` (a coleta que mudou a linha) (`projetor.ts:357`), e só toca a linha em que `removido_em`, `quadro_relacionado_id` ou `outro_quadro` muda (`IS DISTINCT FROM`, `projetor.ts:360`). Depois vem o `INSERT ... ON CONFLICT ON CONSTRAINT uq_fato_vinculo DO NOTHING` (`projetor.ts:362-364`). O grant de `UPDATE` é da tabela inteira, não por coluna (`grants.ts:116`): o limite às quatro colunas está no código do projetor, não no banco; a chave única é a desta seção (`server/migrations/0046_bm_fato_vinculo.ts:29`). O teste `server/tests/projetor-businessmap.test.ts:217-232` prova que não há `DELETE` em `fato_vinculo`;
  - leitura no `repositorio.ts` e entrega em `servico.ts:343`;
  - biblioteca: `VinculoPredecessor` ganha `anterior_a_coleta` (`extensao.ts:85-94`), e `situacaoDe` (`t13.ts:35-43`) deixa de pular o vínculo com `anterior_a_coleta` em `:38`.
- **Versão:** `criterio-AAAA-MM-DD-t13-vinculo-anterior-conta`, com `afeta: ['T13']`.

### L8. L-campos: Gerência (41), Objetivo Estratégico (50) e etiquetas `SISTEMA - ` (Q-1, Q-2, Q-3, Q-6)

- **Muda:** três dimensões passam a ter dado real:
  - a área solicitante, pelo campo 41;
  - o objetivo do projeto, pelo campo 50, com as opções Manutenção, Obrigação legal e Sem objetivo estratégico (Q-6);
  - os sistemas do card, por **várias** etiquetas `SISTEMA - ` (Q-3).
- **Onde (campos 41 e 50):**
  - entram em `businessmap-dominio.json` (`campos`, depois da `:126`), com `coluna: area_solicitante` e `coluna: objetivo_estrategico` e os `value_id` que a consulta da seção 3 devolver;
  - as duas colunas já estão em `COLUNAS_LISTA` (`allow-list.ts:105-108`), então não há código novo na fronteira;
  - depois roda o `bm:ref-sync`.
- **Onde (etiquetas de sistema):**
  - redutor novo ao lado do de classe (`allow-list.ts:151-197`): mapa `tag_id` → código do sistema, só para os rótulos da lista fechada de `businessmap-dominio.json` (campo novo `sistema_etiqueta`);
  - etiqueta fora da lista é descartada sem guardar id nem rótulo, como no 4i;
  - ao staging vai a chave `sistemas_tag` (lista de códigos);
  - o normalizador (`normalizador.ts:115-128`) projeta uma coluna nova `sistemas text[]` em `dim_card` e em `dim_card_versao` (migração);
  - a coluna `sistema` atual fica como está;
  - na biblioteca, `DimCard` ganha `sistemas: string[]` (`modelo.ts:26`), e o índice ganha `slugsSistemas` ao lado de `slugSistema` (`indice.ts:25`, `:179`);
  - o filtro de sistema de `selecionar` (`comum.ts:59`, `:76`) passa a casar se **algum** sistema do card estiver no filtro;
  - `mapa.ts:46` e `repositorio.ts:59` leem a coluna nova.
- **Ordem obrigatória:**
  1. o dono cria as opções do campo 50 (seção 3);
  2. o dono roda a consulta da Q-1 e entrega a saída;
  3. o `node-backend` grava o domínio, com o parecer de segurança;
  4. merge, `bm:ref-sync`, recoleta na homologação, conferência de amostra e recoleta na produção (Q-2).
- **Versão, em duas partes** (o bloco `versao_criterio` de `businessmap-dominio.json:3-18` é JSON literal e não deriva lista do catálogo):
  - **domínio**, no JSON: `criterio-AAAA-MM-DD-campos-41-50-sistema-por-etiqueta`, com `afeta` escrito por extenso: `["T5", "T12", "E2", "E7", "E8", "T14"]`, as métricas cujo dado muda com os campos 41 e 50 e as etiquetas;
  - **biblioteca**, em `criterios.ts`: `criterio-AAAA-MM-DD-filtro-varios-sistemas`, para a mudança do filtro de sistema de `selecionar` (casar se algum sistema do card estiver no filtro). O `afeta` dessa constante é derivado do catálogo (as métricas do BusinessMap que aceitam o filtro de sistema), no padrão de `METRICAS_DO_DESCARTE_NATIVO` (`criterios.ts:48-51`), e entra em `VERSOES_DA_BIBLIOTECA`.
  - As duas têm a mesma data, a do merge do L8.

### L9. T5, E7 e o T12 com dado real (Q-3)

- **Muda:**
  - O card com várias etiquetas conta inteiro em cada sistema. Ao lado sai o total de cards únicos e a nota "a soma passa de 100%".
  - O card sem sistema ou sem área fica em "não informado", contado à parte.
  - Abaixo de 20 por sistema ou área sai só a contagem.
- **Onde:**
  - T5: `t5.ts:12-45` (`grupos` por uma chave) passa a aceitar várias chaves por card, `t5.ts:61` agrupa por `sistemas` e `t5.ts:75` faz a variação por sistema com a mesma regra;
  - E7: `e7.ts:28-33` passa a um card em cada sistema, e `e7.ts:39` mede a `participacao` sobre o total de cards únicos (`total`, `:27`), com a nota de que a soma passa de 100%;
  - contrato: `total` de cards únicos e o id da nota (UX revisa o texto);
  - `'T5'`, `'E7'` e `'T12'` entram em `origem.ts`, cada um quando o seu recorte passar de 20 na conferência de amostra.
- **Versão:** `criterio-AAAA-MM-DD-t5-e7-varios-sistemas`, com `afeta: ['T5', 'E7']`. O T12 já levou a sua versão no L4.

### L10. E2 Capacidade por objetivo (Q-6)

- **Muda:** a categoria do item vem do campo 50 do projeto de origem:
  - objetivo do ciclo = objetivo;
  - "Obrigação legal" = obrigação legal;
  - "Manutenção" = manutenção;
  - "Sem objetivo estratégico" = fora de objetivo.

  Hoje "Manutenção" só sai para item sem projeto.

- **Onde:**
  - `e2.ts:16-22`: entram os ramos de "Manutenção" e "Sem objetivo estratégico";
  - `e2.ts:35`: as três opções especiais saem da lista `objetivos` lida do domínio (`servico.ts:164`), para não aparecerem duas vezes;
  - os três rótulos viram constantes em `packages/contratos`.
- **Bloqueio:** Q-14, sobre o projeto com o campo 50 vazio (hoje `e2.ts:19` o põe em "Fora de objetivo") e o conjunto "evolução" (`e2.ts:13`).
- **Versão:** `criterio-AAAA-MM-DD-e2-categorias-campo-50`, com `afeta: ['E2']`.

### L11. E8 Concentração de conhecimento (Q-11, as duas partes; Q-3)

- **Muda:**
  - Por sistema, a faixa (1, 2 ou 3 ou mais) de pessoas distintas que são o **responsável atual** dos cards da menor granularidade entregues nos 12 meses até hoje.
  - Usa a foto atual da coleta (Q-11 parte 2), sem esperar o histórico que começou em 09/11.
  - O card com vários sistemas conta em cada um (Q-3).
  - A nota do cartão diz que é o responsável de hoje, não necessariamente quem entregou.
  - A biblioteca segue sem ler pessoas: `e8.ts` não muda o cálculo, só o comentário `:12-20`.
- **Onde:**
  - o projetor, no papel `dspd_coletor`, grava `agg_conhecimento_sistema` a partir de `dim_card.responsaveis` (`server/src/modulos/businessmap/projetor.ts:290-305`);
  - migração da tabela, sem coluna de id nem de nome de pessoa (G-3): `sistema`, `faixa`, `tem_entrega` e `entregas` (data-model §8; tipos e índices na revisão de modelagem com o `node-backend`);
  - GRANTs por nome (segurança A3, G-3 e G-5): a leitura da API já está por nome em `paraApi` (`grants.ts:133`), e `entregas` fica fora dela (`COLUNAS_FORA_DA_API`, `grants.ts:41`); a API lê `faixa` e `tem_entrega`. A escrita do coletor não existe hoje, porque o nome não casa `PROJECAO` nem `IMUTAVEL` (`grants.ts:75-76`): entra por nome, como `agg_conhecimento_sistema` na regex `PROJECAO` ou numa linha própria no padrão de `dim_responsavel` (`grants.ts:126`), nunca por um prefixo `agg_`;
  - o teste K-236 espera a tabela (`server/tests/grants-api-colunas.pg.test.ts:12`, `AINDA_SEM_TABELA`, cuja linha sai);
  - leitura no `repositorio.ts` e entrega de `conhecimentoSistema` em `servico.ts:343-347`.
- **Bloqueio:** Q-17 (quais cards são "a menor granularidade").
- **Versão:** `criterio-AAAA-MM-DD-e8-responsavel-atual`, com `afeta: ['E8']`.

### L12. T14 só por story, time pelo quadro (Q-8)

- **Muda:**
  - Sai o bloco de frentes.
  - O time do card é `dim_card.equipe`, que vem do quadro do time pelo `ref_time_workflow` e já está no `DimCard` (`mapa.ts:50`). Não existe campo "Time responsável".
  - "Outros times" segue como inteiro sem nome, oculto quando somar menos de 2 pessoas (R-1 = B).
- **Onde:**
  - `t14.ts:13`: `GRANULARIDADES_T14 = ['story']`;
  - `t14.ts:78` e `:92`: na base real o time vem de `c.card.equipe`, e não de `ext.equipeResponsavel`;
  - `t14.ts:134-139`: sai o complemento de frentes da `base`, com mudança de contrato;
  - `t14.ts:61` e `:99`: o projeto entra se algum dos seus sistemas (L8) for do meu time;
  - o booleano `outrosPublicavel` é calculado pelo projetor a partir dos responsáveis (pessoa, ADR 0020) e gravado numa tabela agregada nova, `agg_t14_outros_publicavel` (segurança A2 e G-4):
    - chave `(projeto_id, time_slug, granularidade)`, a mesma de `chaveOutrosPublicavel` (`extensao.ts:171`), com `granularidade` só `story` depois da Q-8; coluna `outros_publicavel boolean not null`;
    - nenhuma coluna de pessoa nem contagem de pessoas;
    - escrita só pelo `dspd_coletor`, com GRANT por nome (como na regex `PROJECAO` ou numa linha própria, no padrão de `grants.ts:126`), e leitura da API por nome em `paraApi` (`grants.ts:133`); nunca prefixo `agg_` (G-5);
    - o server lê a tabela no `repositorio.ts` e entrega o mapa em `servico.ts:343`. Em nenhum momento o `dspd_api` lê `dim_card.responsaveis`, e o server não calcula o booleano. Chave ausente segue não publicável (`extensao.ts:147`);
    - o teste K-236 (`grants-api-colunas.pg.test.ts`) cobre a tabela sem exceção;
  - o plano 011 §9 e o contrato `docs/contratos/metricas/T14.md` são revistos para a fonte "quadro".
- **Dependência:** a parte "projetos ligados a um sistema do meu time" espera o L8 e a configuração equipe → sistemas (`extensao.ts:150-155`). Até lá o T14 mostra só os projetos com card do meu time.
- **Versão:** `criterio-AAAA-MM-DD-t14-story-time-pelo-quadro`, com `afeta: ['T14']`.

### L13. E3 Entrega × resultado, ficha no card do projeto (Q-7)

- **Muda:** a ficha deixa de ser `ref_ficha_resultado` do seed (`server/src/plataforma/db/seed.ts:125`) e passa a vir dos campos novos do card de projeto (seção 3):
  - o resultado esperado é o rótulo da opção do campo "Indicador de resultado", de lista fechada e nunca texto livre;
  - "declarado antes do início" é verdadeiro se a primeira versão de `dim_card_versao` com "Ganho previsto" preenchido for anterior a `iniciado_em`;
  - o projeto iniciado antes de haver versão com o campo sai como "sem dado", e não como falso.
- **Onde:**
  - `businessmap-dominio.json`: os dois campos de lista (indicador e unidade), pelo `value_id`, e os três campos novos (Ganho previsto, Ganho medido, Data da medição), cada um pelo `field_id` com o `type` declarado (`number` ou `date`), igual ao que o `bm:diagnostico` mostrar (4d-1). Se o diagnóstico mostrar outro tipo, o lote para e volta ao dono;
  - `allow-list.ts:115-149` (`reduzirCamposCustomizados`), emenda do 4d da ADR 0020 (segurança A4): o tipo esperado vem do `type` da entrada do arquivo de domínio, por `field_id`, e não da forma do valor recebido. Para o campo `number`, só `typeof number` finito, com teto de magnitude (valor absoluto até 1e12); texto nunca é convertido em número, nem "123". Para o campo `date`, só texto `AAAA-MM-DD` (ou o prefixo de data de um instante ISO) que seja data de calendário válida. Fora disso o campo sai nulo, nunca com o texto recebido nem com `desconhecido`. A saída tem forma própria (`{ field_id, numero }` e `{ field_id, data }`), separada do `{ field_id, valor }` dos códigos de domínio (4d-2, 4d-3);
  - migração: colunas `ficha_*` em `dim_card` e `dim_card_versao`;
  - leitura em `repositorio.ts:189` (sai o `ref_ficha_resultado` na base real) e montagem de `FichaResultado` (`modelo.ts:97-106`) em `mapa.ts`;
  - `e3.ts:14`: o filtro `tipo === 'Iniciativa'` depende da Q-15.
- **Ordem:** o dono cria os campos; o dono roda o `bm:diagnostico` e a consulta da seção 3 com os ids novos; código e parecer; `bm:ref-sync`; recoleta (Q-2).
- **Versão:** `criterio-AAAA-MM-DD-e3-ficha-no-card`, com `afeta: ['E3']`.

## 3. O que o dono, ou quem administra o BusinessMap, precisa fazer

Na ordem:

1. **Campo 50 "Objetivo Estratégico" (Q-6):**
   - acrescentar as opções **Manutenção**, **Obrigação legal** e **Sem objetivo estratégico**, além dos objetivos do ciclo;
   - o campo deve estar no card de projeto (e no de iniciativa, se houver);
   - deve ser preenchido na aprovação (fonte 9 de 9).
2. **Ficha de resultado no card de projeto (Q-7):** criar os cinco campos abaixo, todos estruturados. Texto livre não entra na base (ADR 0020).

   | Campo                  | Tipo no BusinessMap                                        | Uso                                                                  |
   | ---------------------- | ---------------------------------------------------------- | -------------------------------------------------------------------- |
   | Indicador de resultado | lista de escolha única (opções definidas pelo dono)        | o que se espera melhorar; o rótulo da opção é o "resultado esperado" |
   | Unidade do indicador   | lista de escolha única (por exemplo: %, horas, quantidade) | unidade do previsto e do medido                                      |
   | Ganho previsto         | número                                                     | preenchido **antes do início** do projeto                            |
   | Ganho medido           | número                                                     | preenchido depois da entrega                                         |
   | Data da medição        | data                                                       | quando o ganho foi medido                                            |

   Nenhum dos campos pode ser de tipo pessoa ou usuário (como o 42). Se a opção de um campo de lista trouxer nome de pessoa, ela não entra.

3. **Rodar a consulta da Q-1** e me entregar a saída. Ela lista só as opções dos campos 41 e 50, as dos dois campos de lista da ficha e o catálogo das etiquetas `SISTEMA - `. Para os ids dos campos novos, rode antes o `pnpm run bm:diagnostico`, que já existe, só lê e não lê card: a seção "Campos customizados" mostra id, nome e tipo.

### Consulta da Q-1 (só leitura, sem credencial no texto)

Rode na raiz do repositório, na sua máquina:

- a chave e o endereço vêm do mesmo `.env` que a coleta usa (`BUSINESSMAP_APIKEY` e `BUSINESSMAP_URL_BASE`), e a chave vai ao `curl` pela entrada padrão, sem aparecer na linha de comando nem no histórico;
- só há GET, sem card, sem pessoa e sem título;
- `--proto =https` recusa endereço `http://` (a chave nunca trafega em claro, como no `urlSegura` de `diagnostico.ts:47-52`), e o comando não usa `-L`, então o cabeçalho com a chave não segue redirecionamento;
- troque `<id-indicador>` e `<id-unidade>` pelos ids do passo 3, ou apague os dois se os campos ainda não existirem.

```bash
(
  set -a; . ./.env; set +a
  U="${BUSINESSMAP_URL_BASE%/}"
  get() { curl -sS --fail --proto =https -K - "$U$1" <<<"header = \"apikey: $BUSINESSMAP_APIKEY\""; }
  for f in 41 50 <id-indicador> <id-unidade>; do
    echo "== campo $f: id, nome e tipo"
    get "/customFields/$f" | jq -r '(.data.data // .data) | [.field_id, .name, .type] | @tsv'
    echo "== campo $f: opções (value_id e texto)"
    get "/customFields/$f" | jq -r '(.data.data // .data) | (.allowed_values // .allowedValues // [])[] | [.value_id, .value] | @tsv'
    get "/customFields/$f/allowedValues" | jq -r '(.data.data // .data)[]? | [.value_id, .value] | @tsv' 2>/dev/null
  done
  echo "== etiquetas SISTEMA - (tag_id e rótulo)"
  get "/tags" | jq -r '(.data.data // .data)[]? | select((.label // "") | test("^\\s*SISTEMA\\s*-"; "i")) | [.tag_id, .label] | @tsv'
  echo "== demais etiquetas: só a quantidade"
  get "/tags" | jq -r '[(.data.data // .data)[]? | select((.label // "") | test("^\\s*SISTEMA\\s*-"; "i") | not)] | length'
)
```

Sobre a saída:

- As opções aparecem por um dos dois caminhos de `customFields`, conforme a forma da resposta da API. O caminho que não se aplica sai vazio [INF: forma não confirmada na resposta real; o spike de 16/11 trouxe `allowedValues`].
- Se alguma opção da Gerência (41) ou algum rótulo de etiqueta trouxer nome de pessoa, apague a linha antes de colar e me avise: ela fica fora do mapa, como no 099.
- Se a API paginar `/tags`, a saída diz isso pelo número menor que o esperado, e eu acrescento a página.

## 4. Perguntas novas ao dono (as decisões abriram estas; nenhuma é resolvida por inferência)

- **Q-13 (E4, L5):** projeto com entregas filhas das duas naturezas, ou sem filha.
  - A: a natureza da maioria das filhas entregues, com empate = "misto" à parte, e sem filha = "sem natureza", contado;
  - B: só conta como Evoluir se **todas** forem Produto ou Habilitador;
  - C: o projeto aparece nas duas, proporcional às filhas.

  A natureza é a de hoje, não a da data de início. Recomendo A.

- **Q-14 (E2, L10):** duas partes.
  - (a) Projeto com o campo 50 vazio: A, "não informado", fora do denominador e contado; B, "Fora de objetivo", como hoje (`e2.ts:19`). Recomendo A: depois da Q-6, "Sem objetivo estratégico" é uma opção explícita, e vazio não é a mesma coisa.
  - (b) "Evolução" é Melhoria, Iniciativa e Dívida técnica (Q5 do 011, `e2.ts:13`). Iniciativa não existe nos cards reais, e Trabalho de produto e Habilitador ficam fora. Mantém (A) ou passa a seguir as fatias do T3, como na Q-9, com Evoluir = Produto e Habilitador (B)? Recomendo B, pela coerência com o E4.
- **Q-15 (E3, L13):** o E3 conta hoje só cards de tipo "Iniciativa" (`e3.ts:14`), e esse tipo não existe nos cards reais (a Q-5 tirou-o do E1 e do E9).
  - A: todos os projetos;
  - B: só os projetos com "Ganho previsto" preenchido.

  Recomendo A: a meta é 100% das iniciativas com resultado declarado, e com B ela seria sempre 100%.

- **Q-16 (E6, L6):** como ler a Q-10 refeita.
  - A: a entrada na coluna Comprometido é o **momento** do compromisso, e a data comprometida é o prazo do card nesse momento; o deslize é conclusão − prazo;
  - B: a própria data de entrada na coluna é a data comprometida; o deslize vira conclusão − compromisso, que é o tempo depois do compromisso e muda o que o E6 mede (D-7).

  Recomendo A.

- **Q-17 (E8, L11):** "menor granularidade" são os cards de granularidade story (User Story, Dívida técnica, Habilitador, Trabalho de produto e equivalentes).
  - (a) Entram as subtarefas (`eh_subtarefa`)? A: não; B: sim. Recomendo A, porque a subtarefa não é entrega no restante do painel.
  - (b) Entram os bugs internos? A: não, como em `ehDemanda`; B: sim. Recomendo A.

## 5. Regras invioláveis conferidas

- **Avaliação individual:** nenhuma das 14 sai por pessoa.
  - O E8 mostra só a **contagem** de sistemas por faixa (1, 2 ou 3 ou mais pessoas). Nunca sai nome de pessoa nem de sistema (R-1 = B), e com menos de 5 sistemas as faixas não abrem (CA-10, `e8.ts:10`).
  - Os responsáveis são lidos só no projetor, no papel `dspd_coletor`. A API não lê coluna de pessoa (GRANT por coluna, `grants.ts`).
  - O T14 mostra "outros times" como um inteiro sem nome, oculto com menos de 2 pessoas; o booleano vem do projetor.
- **Comparação entre times:**
  - o T14 conta só meu × outro × sem valor e nunca devolve o nome de outra equipe;
  - o T12 é por área solicitante (Gerência), nunca por equipe do DSPD;
  - o T5 e o E7 são por sistema, em ordem de volume, nunca de "pior".
- **BusinessMap e Acelerato sem mistura:**
  - as 14 leem só o BusinessMap;
  - a ficha do E3 passa a ser do próprio BusinessMap (Q-7);
  - o sistema do BusinessMap vem das etiquetas e nunca da `categoria_sistema` do Acelerato (O17);
  - nenhum lote cruza as duas bases.
- **Abaixo de 20 não publica:**
  - E1, E6, E9, T13, T5, T12, E7 e T14 mantêm "insuficiente" ou "k de n" pela biblioteca (`publicavel`, `estatistica`, `taxa`);
  - o segmento único do E1 e do E9 continua com o mínimo de 20;
  - o E3, o E4 e o E8 são censo, sem percentil.
- **Story, frente e projeto:**
  - T7 e E5 são só frente;
  - E1, E4, E6, E9 e E3 são só projeto;
  - T13 tem um bloco por granularidade;
  - o T14 passa a só story (Q-8);
  - no E4, a natureza vem das stories, mas o que se conta é o projeto, sem histograma misto.
- **Biblioteca única (T2.5):** todo cálculo fica em `packages/metricas` (inclusive o instante do compromisso do E6 e a escolha da versão do prazo). O server só lê e monta extensões, e o projetor só agrega a faixa do E8 e o booleano do T14, que são as exceções de pessoa da ADR 0020.
- **T2.6:** cada lote registra a sua versão (seção 2), com data depois do marco zero.
- **Histórico:** `fato_vinculo`, `agg_t14_outros_publicavel` e as colunas novas não sobrescrevem a história: são derivadas do staging imutável, `dim_card_versao` guarda a história, e a recoleta só acrescenta versões.

## 6. O que a emenda da ADR 0020 leva ao dono (condições do parecer de segurança)

Lista do parecer `docs/security/110-plano-taticas-estrategicas.md` (E2.661), que a emenda dos itens 4i e 4d tem de conter para ir ao dono (`R-DECISAO`). Cada condição vira teste de fronteira escrito à mão, no molde de `classe-servico-etiquetas.test.ts`. O parecer de cada lote (L7, L8, L11, L12 e L13) confere as condições do seu diff.

**Item 4i, etiquetas também como sistema (L8):**

- 4i-1. Lista fechada `sistema_etiqueta` em `businessmap-dominio.json`: rótulo normalizado (a mesma `formaDoRotulo`, `allow-list.ts:158`) para código do domínio `sistema` de `ref_dominio`. O prefixo `SISTEMA - ` sozinho nunca basta: etiqueta com o prefixo e fora da lista é descartada.
- 4i-2. Catálogo de `GET /tags` e `tag_ids` só em memória; ao staging vai só `sistemas_tag`, lista ordenada e sem repetição de códigos. Nunca entram rótulo, `tag_id` (nem fora do mapa), contagem por etiqueta nem cor.
- 4i-3. Nenhum rótulo com nome de pessoa entra na lista fechada; a conferência é do dono na saída da Q-1 e do revisor do L8 no diff do JSON.
- 4i-4. Chave ausente ("não lido") e lista vazia ("lido, sem etiqueta de sistema") são distintas; a falha do `GET /tags` segue a regra atual do 4i (a coleta não lê cards e registra só o código `tags`).
- 4i-5. Uma fonte por coluna: `sistemas` (etiquetas) é coluna nova; `sistema` (campo customizado) não passa a aceitar etiqueta, nem o contrário.
- 4i-6. Teto de tamanho: rótulo acima de 120 caracteres é descartado (como em `classeDoRotuloDeTag`, `allow-list.ts:163`); `sistemas_tag` limitado ao tamanho da lista fechada.
- 4i-7. Oráculo do L8: catálogo injetado com rótulo `SISTEMA - <nome de pessoa>` fora da lista, rótulo fora da lista sem prefixo, objeto com chave desconhecida e etiqueta de classe; o registro do card só traz códigos da lista.

**Item 4d, campos de número e data da ficha do E3 (L13):**

- 4d-1. Só os `field_id` listados em `businessmap-dominio.json`, cada um com `type` declarado (`number` ou `date`) igual ao que o `bm:diagnostico` mostrar; nenhum deles em `CAMPOS_CUSTOMIZADOS_FORA` (`allow-list.ts:95`) e nenhum de tipo usuário, contribuinte ou texto. Se o diagnóstico mostrar outro tipo, o cartão para e volta ao dono.
- 4d-2. Número: só `typeof number`, finito, com valor absoluto até 1e12; texto não é convertido. Data: só texto `AAAA-MM-DD` (ou o prefixo de data de um instante ISO) que seja data de calendário válida. Fora disso, o campo sai sem valor (nulo), nunca com o texto recebido e nunca `desconhecido` numa coluna numérica.
- 4d-3. Saída com forma própria (`{ field_id, numero }` e `{ field_id, data }`), separada do `{ field_id, valor }` de código de domínio, para o normalizador nunca tratar número como código nem código como número.
- 4d-4. Os dois campos de lista da ficha (indicador e unidade) seguem o 4d atual, pelo `value_id`; o "resultado esperado" exibido é o `rotulo` do arquivo de domínio revisado, nunca o texto vindo do card. Opção com nome de pessoa não entra.
- 4d-5. Oráculo do L13: `reduzirCamposCustomizados` com número, texto numérico, data válida, data inválida, texto livre, usuário e `field_id` fora da lista injetados; só os dois primeiros tipos válidos dos campos listados saem (número de verdade e data válida), e nada de texto.

**Comando da Q-1 (seção 3):**

- Q1-1. Só GET, nas três rotas da seção 3, sem card, usuário, comentário nem revisão; com `--proto =https` e sem `-L`.
- Q1-2. A chave só pela entrada padrão (`-K -`); nunca em argumento, URL ou variável impressa.
- Q1-3. A saída colada ao time traz só id, nome e tipo dos campos, `value_id` e texto das opções, `tag_id` e rótulo das etiquetas `SISTEMA - ` e a contagem das demais; linha com nome de pessoa é apagada antes de colar.

**GRANTs do `dspd_api`:**

- G-1. `dim_card.sistemas`, `dim_card_versao.sistemas` e `ficha_*`: legíveis pela API pelo modelo atual (nenhuma casa `SEGMENTO_PESSOA`, `lgpd.ts:8`); `dim_card.responsaveis` continua fora. `*_versao` segue sem GRANT à API.
- G-2. `fato_vinculo` (só ids de card, `tipo_vinculo`, quadro e instantes) entra em `paraApi` por nome (L7).
- G-3. `agg_conhecimento_sistema`: a API lê a faixa e `tem_entrega`, nunca `entregas` (`grants.ts:41`, data-model §8); sem coluna de id ou nome de pessoa; a linha de `AINDA_SEM_TABELA` sai do teste K-236 quando a tabela chegar (`grants-api-colunas.pg.test.ts:12`) (L11).
- G-4. Booleano do T14 em tabela agregada sem pessoa, `agg_t14_outros_publicavel`, escrita só pelo coletor (L12).
- G-5. Nenhuma regex de `grants.ts` é alargada por prefixo; tabela nova entra por nome. O teste K-236 roda no CI de cada lote.

## Critério de parada (parecer de segurança dos lotes L7, L8, L11, L12 e L13)

- bloqueia: dado de pessoa (nome, e-mail, id de usuário) ou texto livre do BusinessMap chega ao staging, a outra tabela ou é legível pela API
- etiqueta-fora-da-lista · id ou rótulo de etiqueta que não é `SISTEMA - ` da lista fechada é gravado no staging · oráculo: teste do redutor de etiquetas de sistema com catálogo injetado (rótulo com nome de pessoa, rótulo fora da lista; 4i-7)
- campo-tipo-aberto · campo customizado de tipo texto, pessoa ou fora dos `field_id` listados é gravado, ou texto numérico vira número · oráculo: teste de `reduzirCamposCustomizados` com número, texto numérico, data válida e inválida, texto livre e usuário injetados (4d-5)
- pessoa-na-api · `dspd_api` lê `responsaveis` ou uma coluna nova de pessoa, ou uma regex de `grants.ts` é alargada por prefixo · oráculo: `server/tests/grants-api-colunas.pg.test.ts` e `server/tests/guarda-api.pg.test.ts`
- gatilho · oráculo: o diff toca `allow-list.ts`, `grants.ts`, `projetor.ts` ou `server/migrations/`
