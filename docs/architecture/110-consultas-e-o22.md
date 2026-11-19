---
contrato: 0
---
# 110 E2.290: colunas do Acelerato (P-110-46), campos do BusinessMap (P-110-47) e fontes do O22 (P-110-49)

Desenho do `software-architect` para o pedido 110, em 2026-11-19. Público: Jarvis, `node-backend`, `security-engineer`, `tech-lead`, `qa-engineer` e o dono (seção 4).

Código lido na worktree `~/MetricasDSPD-wt/105-k412-porte`, com o conteúdo da `develop` em `d6b64938b`. Esta sessão não tem shell: nada foi executado, nenhum `.env` foi lido e nenhum commit foi feito.

Decisões do dono que este texto segue (pedido 110, `## Decisões`):
- **P-110-46 (09:36):** consulta só leitura dos nomes das colunas da tabela do Acelerato. O time roda, pelo comando do projeto que lê a credencial do `.env` por dentro. A saída traz só nomes de colunas.
- **P-110-47 (09:37):** os campos já foram criados no BusinessMap. O time confere pela leitura de estrutura (só leitura, sem nome de pessoa) e liga os que existirem. O roteiro cobre só o que faltar.
- **P-110-49 (09:38):** o arquiteto desenha as opções de fonte do O22 e o dono escolhe antes do código.
- ADRs: 0023 (Acelerato pela tabela MySQL, só leitura, TLS fixado) e 0020 (proteção de pessoa no coletor, revisão 6 do O22).

**Afrouxa?**
- Seção 1, parte 1 (colunas): não. A consulta lê metadado (`INFORMATION_SCHEMA`), nenhuma linha da tabela, e fica fora das consultas da coleta.
- Seção 1, parte 2 (nomes de campos personalizados): não afrouxa a allow-list da coleta, mas vai além de "só nomes de colunas". Por isso vira a pergunta Q-46b.
- Seção 2: usar o `bm:diagnostico` como está, não. Ler as opções das listas (`allowed_values`) seria "sim, allow-list de saída do `bm:diagnostico` (parecer de segurança do 052)". Vira a pergunta Q-47a.
- Seção 3: nada muda até o dono responder.

## 1. P-110-46: colunas da tabela do Acelerato

### 1.1 O que existe hoje
- **Não há comando que liste colunas.** Em `server/src/entradas/` o único apoio do Acelerato é o `ac:apoio-l9c` (`apoio-l9c.ts`), que imprime só contagens dos campos de etapa.
- A coleta lê uma lista fechada de 36 colunas (`listas-fechadas.ts`, `COLUNAS_DA_LINHA`; ADR 0023 §4).
- O plano 056 §2 registrou 50 colunas em 2026-10-30 (`docs/architecture/fontes/acelerato-listas.md` §1). A consulta nova mostra se a tabela ganhou colunas desde então.
- Molde de entrada: o `ac:apoio-l9c` usa `carregarConfigAcelerato`, `prepararTlsDaConfig` e `comSessaoMysql`. Ele não carrega o `.env`; o `bm:coleta` carrega (`coleta-businessmap.ts:20`, `process.loadEnvFile`).

### 1.2 O que o `node-backend` escreve
| Peça | Conteúdo |
|---|---|
| `server/src/apoio/apoio-colunas-ac.ts` | A consulta constante abaixo, o esquema zod de cada linha e a classificação de cada coluna. |
| `server/src/entradas/apoio-colunas-ac.ts` | `process.loadEnvFile` da raiz (nada impresso), depois `carregarConfigAcelerato`, `prepararTlsDaConfig` e `comSessaoMysql`. |
| `server/package.json` | Script `ac:apoio-colunas`. |
| Teste | Fixture com as 50 colunas, uma nova e uma linha com nome fora da forma. |

Consulta da parte 1 (o nome da tabela é literal, como em `sql.ts`):

```sql
SELECT COLUMN_NAME AS nome, DATA_TYPE AS tipo, ORDINAL_POSITION AS posicao
  FROM INFORMATION_SCHEMA.COLUMNS
 WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'ACELERATO_CHAMADOS'
 ORDER BY ORDINAL_POSITION
```

Regras:
- **Sessão:** a mesma da coleta (`READ ONLY`, `ROLLBACK` no fim, TLS com a impressão fixada, ADR 0023 §1 e §3). O apoio usa a sessão, não importa o driver.
- **Fronteira:** zod `strict` por linha. `nome` casa `^[A-Za-z0-9_]{1,64}$`, `tipo` casa `^[a-z]{1,20}$`, `posicao` é inteiro de 1 a 500. Linha fora da forma falha fechado com só o código, como o `falhar` do `apoio-l9c.ts`.
- **Zero linhas:** falha com código `sem-colunas`, nunca sucesso vazio (pode ser falta de privilégio sobre o metadado).
- **Saída (JSON):** `total`, `colunas` (`posicao`, `nome`, `tipo`, `uso`) e `ausentes` (as do plano que sumiram).
- **`uso`:** `lida`, `reconciliacao`, `derivada`, `json`, `barrada` ou `nova`. Vem de uma constante com os 50 nomes de `acelerato-listas.md` §1; `nova` é o nome fora dela.
- **Erro:** só `ErroColeta.paraLog()` ou `erro-interno`, como no `apoio-l9c`.
- **Fora das `CONSULTAS`:** não entra no hash do SQL versionado; nada é escrito em base alguma.

Quem roda: o assistente, na estação onde o `.env` já tem as variáveis `ACELERATO_MYSQL_*` (a mesma do `ac:apoio-l9c`). Ninguém abre nem copia o `.env`; a senha não vai para outro lugar (ADR 0023 §8). A saída tem só nomes e tipos e pode ir para o pedido.

### 1.3 O que procurar, por item do S2, S12 e K-207
| Item | Hoje | Procurar na saída | Se achar |
|---|---|---|---|
| Exceção de SLA por registro posterior (S1, S2, S12) | `dim_chamado.excecao_sla_registro_posterior` existe (`ddl.ts:123`, padrão `false`), mas o Acelerato nunca a preenche. Não está nas 50 colunas nem nas 44 etapas. | coluna `nova` com `sla`, `excec`, `posterior`, `retroativ` ou `registro` | Pergunta ao dono sobre o significado. Sem coluna, a fonte provável é campo personalizado (parte 2). |
| Reincidência (S12) | O S8 lê "Este problema já ocorreu nos últimos 90 dias?". O texto do S12 fala em "ticket anterior informado", campo fora da coleta até a D-15. | coluna `nova` com `reincid`, `reabert` ou `anterior` | Não é só coluna: a definição é do dono (Q-46c). |
| Ajuste manual de prioridade (S3, S7) | Já tem fonte: campo de etapa "Prioridade ajustada manualmente?", projetado no pedido 105 (`origem.ts:160`). Só "Sim" conta. | coluna `nova` com `prioridade` e `ajust` ou `manual` | Nada a fazer se não houver. Coluna nativa nova vira pergunta de troca de fonte. |
| Primeiro atendimento | Já lido (`data_primeiro_comentario`, `sla_pa_*`). | nada | — |
| Motivos (escalação, encerramento, pendência) | Já lidos (campos de etapa da F3). | nada | — |
| Impacto e urgência | Colunas em `dim_chamado` (`mapa.ts:183`) sem preenchimento pelo Acelerato. | coluna `nova` com `impacto` ou `urgenc` | Pergunta ao dono sobre o domínio. |
| Incidente crítico coordenado | `dim_chamado.incidente_critico_coordenado`, também sem preenchimento. | coluna `nova` com `critic` ou `coorden` | Pergunta ao dono sobre o significado. |

O nome sozinho não decide nada: cada candidata vira pergunta ao dono antes da projeção (regra de não inferir). Projetar uma coluna nova muda o SQL versionado (novo hash, `ref_versao_criterio`, T2.6) e a allow-list, com parecer de segurança (ADR 0023 §4).

### 1.4 Parte 2, opcional: nomes dos campos personalizados (Q-46b)
A exceção de SLA provavelmente não é coluna: o PROC a trata como sub status, e o 099 a dava como campo ainda por criar (`docs/analises/099-proc-sla-incidentes.md`, linha 71). Se ela existir hoje, deve estar em `campos_personalizados` ou em `campos_personalizados_etapa`.

```sql
SELECT f.nome, COUNT(DISTINCT c.ticket_key) AS chamados
  FROM ACELERATO_CHAMADOS c,
       JSON_TABLE(c.campos_personalizados_etapa, '$[*]' COLUMNS (nome VARCHAR(255) PATH '$.nome')) f
 WHERE c.tipo_ticket_key = ? AND c.organizacao_key IN (<organizacoes>) AND c.equipe_key IN (<equipes>)
 GROUP BY f.nome
```

- A segunda consulta é igual sobre `campos_personalizados`, com o caminho `'$.nomeCampo'`.
- Sai só o nome e a contagem, nunca o `valor`. O recorte é o do `RECORTE_APOIO` (`apoio-l9c.ts:15`), ampliado quando o A2 do 098 (20 equipes) entrar.
- Fronteira: nome com até 120 caracteres, sem controle nem `@` (mesma regra do `textoSeguro`); fora disso, falha fechado.
- Nome de campo é configuração, não dado de pessoa. Mesmo assim, a saída passa pelo dono antes de ir para o pedido, porque a P-110-46 falou só em colunas.

## 2. P-110-47: conferir e ligar os campos do BusinessMap

### 2.1 Como conferir com o `bm:diagnostico`
- O comando (`scripts/bm-diagnostico.sh`) carrega o `.env` pelo shell e roda `diagnostico-businessmap.ts`. Faz só GET, numa lista fechada de caminhos.
- A seção "Campos customizados (id, nome e tipo)" traz só `field_id`, `name` e `type` (`diagnostico.ts:22`). Não lê card, pessoa nem `allowed_values` (parecer de segurança do 052).
- **Cuidado:** as outras seções trazem nomes de quadro, coluna e raia, e o nome do quadro pode levar o sobrenome do responsável (regra de setores em `businessmap-dominio.json`).
- Por isso o assistente roda só a última seção: `pnpm run bm:diagnostico | sed -n '/^## Campos customizados/,$p'`. Ela é a última do relatório (`diagnostico.ts:307`), então o filtro pega até o fim.

### 2.2 Estado e ligação de cada item
| Item | Fonte | Ligado na `develop`? | Como conferir | O que falta |
|---|---|---|---|---|
| O14 Origem da demanda | Campo 49, `dropdown`, 6 opções (`value_id` 126 a 131) | Sim, desde a E7.203 (`businessmap-dominio.json`); vai para `dim_card.origem_demanda` | Na seção, o 49 com o mesmo tipo. Na base, quantos cards têm `origem_demanda` preenchida. | O O14 continua em `MOTIVO_ORIGEM_MOCK` (`origem.ts:184`), fora do mapa real. O `node-backend` passa o O14 para o mapa real; a versão de critério do 105 já tem `afeta` O14. |
| O12, parte de responsabilidade | Campo 51, `dropdown`, 3 opções | Sim (`RESPONSABILIDADE_ATRASO_COM_FONTE`, `origem.ts:122`) | Na seção, o 51 com o mesmo tipo. Na base, cards vencidos com o campo preenchido. | Nada a ligar. Falta preenchimento pelos times (WS1): 0 cards vencidos em 16/11. |
| O8 por tamanho | `size` nativo do card e a régua `tamanho_regua` (63 linhas, 7 times) | Sim, no arquivo de domínio (E7.102) | Não aparece no diagnóstico. Na base: régua vigente em `ref_dominio` e quantos cards têm `tamanho_declarado`. | Se a régua não estiver carregada no ambiente, rodar o `bm:ref-sync`. Se estiver e nenhum card tiver tamanho, faltam os `size` nos cards (WS1). |
| Filtros Sistema, Objetivo e Área (K-212) | Campos a achar na seção | Não. As colunas `sistema`, `objetivo_estrategico` e `area_solicitante` existem (`allow-list.ts:105`), mas nenhum campo está ligado. | Na seção, os campos com esses nomes. O dono confirma qual campo é qual: nome parecido não basta. | Precisa das opções (2.3) e da recoleta para o passado (2.4). |

Requisitos para ligar um campo (`dominio-businessmap.ts`):
- tipo `dropdown`, a única seleção única aceita (`TIPOS_SELECAO_UNICA`). Outro tipo para e volta ao dono, com parecer de segurança.
- nunca os campos 36 e 42, nunca campo de pessoa (ADR 0020, 4d).
- entrada no arquivo com `field_id`, `type`, `coluna` e `valores` (`codigo`, `rotulo`, `value_id`), versão de critério com `afeta`, `bm:ref-sync` e parecer de segurança, como nos campos 48 e 51.

### 2.3 O que falta para os filtros: as opções das listas (Q-47a)
- O cartão manda só o `value_id` (E7.203). Então ligar exige as opções de cada campo: `value_id` e texto.
- O `bm:diagnostico` não lê `allowed_values`, por decisão de segurança do 052. Nos campos 48 e 49, o catálogo veio de um spike (`docs/security/105-campos-value-id.md`). O roteiro do 099 (`docs/analises/099-revisao-campos.md`, §3.4) usa um `curl` rodado pelo dono.
- Como o dono quer que o time rode, a saída é o `node-backend` acrescentar ao diagnóstico uma seção para os `field_id` passados como argumento. Ela leria `GET /customFields/{id}` e imprimiria só `value_id` e `value` de `allowed_values`, com parecer de segurança antes do merge.

### 2.4 O passado dos campos ligados agora (Q-47b)
- O coletor descarta na fronteira o campo sem ligação (`allow-list.ts:111-112`). O staging não tem o valor desses campos para os cards coletados antes da ligação.
- Card que muda volta pela coleta incremental; card parado não volta.
- Para o passado, é preciso uma recoleta completa dos cards, como a P-110-48 autorizou para os bugs do O27. Ela roda fora do horário da coleta, primeiro na homologação e depois na produção.

## 3. P-110-49: fontes do O22 (primeiro toque)

### 3.1 O que já está decidido e construído
- **Decisão do dono de 2026-11-16 05:54 (pedido 105):** toque é a primeira atualização de qualquer tipo no card depois da chegada (movimento, comentário ou edição), feita por pessoa. A coleta guarda só o horário e se foi pessoa.
- Complementos do dono: às 07:05, regra sob conta de pessoa conta e não há contas de automação. Às 07:07, comentário externo não conta e o passado de 12 semanas é carregado.
- **Construído (B7a e B7b, na `develop`):** `toque.ts`, `toque-gravacao.ts`, `bm:carga-toque`, `stg_toque_instante`, `ctl_toque_leitura`, `dim_card.primeiro_toque_em` e `toque_situacao`. Plano: `docs/architecture/features/105-o22-primeiro-toque.md`; regras: ADR 0020, revisão 6.
- **Falta:** o B7c (carga do passado, depois da `main`, decisão de 2026-11-16 12:48) e o B8 (biblioteca, serviço, versão de critério e cartão). Por isso o O22 segue com o motivo genérico (`origem.ts:180` e `:189`).
- A Q7 da E2.288 tratou o O22 como "sem fonte definida", mas a fonte está definida. Escolher outra opção é mudar a decisão de 16/11.
- O Jarvis confere se o B7b já está na `main`, se a carga B7c rodou e se as P1 a P4 do plano do O22 (fora do repositório) foram respondidas.

### 3.2 As opções
| Opção | O que mede | De onde vem o dado | Custo | Riscos |
|---|---|---|---|---|
| U. Primeira atualização de qualquer tipo (vigente) | Quando alguém mexeu no card pela primeira vez: movimento, edição ou comentário | Revisões do card (só `replaced_at`, `revision` e `user_id`) e `/cards/comments` | Já construída. Carga de cerca de 3.450 a 3.750 chamadas (cerca de 7 h, 1 ou 2 noites); incremental de 50 a 150 por dia | A revisão não diz o que mudou, então qualquer edição conta. Card fechado com uma atualização só fica fora, contado na nota (P2). |
| M. Primeiro movimento de coluna | Quando o card saiu da coluna em que entrou | Transições já coletadas, as mesmas do lead time | Nenhuma chamada nova; reprojeção e cálculo | Card trabalhado sem mover parece não tocado. Não separa pessoa de automação. Sobrepõe o tempo até o compromisso que outras métricas já mostram. |
| C. Primeiro comentário | Quando alguém respondeu por escrito pela primeira vez | `/cards/comments` (já na lista fechada pelo B7a) | Cerca de 20 a 60 chamadas na carga | Time que não comenta fica "sem toque" mesmo trabalhando. A nota de fora do cálculo fica grande. |
| R. Atribuição depois da criação | Quando o card ganhou responsável | Troca de responsável entre versões da coleta (`dim_card_versao`, desde 2026-11-09, a fonte do O26) | Sem chamada nova, mas dado real só a partir de 01/02/2027 | O instante é o da coleta, não o da troca. A fonte é dado de pessoa: risco de leitura individual e modelo de ameaças novo. Não recomendada. |

### 3.3 Pergunta ao dono
**P-110-49b (O22, primeiro toque):** "Sua decisão de 16/11 às 05:54 já conta como toque a primeira atualização de qualquer tipo feita por pessoa (movimento, edição ou comentário). A coleta e a base estão na develop; faltam a carga do passado e o cartão.
A: manter essa definição e terminar: carga de 12 semanas em 1 ou 2 noites, depois o cartão (recomendado).
B: trocar por uma fonte só. B1 é o primeiro movimento de coluna, sem chamada nova; B2 é o primeiro comentário. A atribuição fica fora porque depende de dado de pessoa e só tem histórico desde 09/11."

Por que A:
- Só ela mede o que a definição do O22 pede (alguém olhou o card), e já passou por segurança, review e QA.
- M e C medem só uma parte do toque e deixam de fora o trabalho que não move o card ou não comenta.
- A troca para B1 ou B2 é mudança de critério (T2.6) e pede reprojetar, mas a base de eventos permite isso sem reler a API. A decisão é reversível.

## 4. Perguntas ao dono (resumo)
- **Q-46b (parte 2 da seção 1):** "Além dos nomes das colunas, o comando pode listar os nomes dos campos personalizados dos chamados do DSPD, com quantos chamados têm cada um (nunca o valor)? É onde a exceção de SLA provavelmente está. A: sim (recomendado). B: só colunas."
- **Q-46c (reincidência do S12):** "O S8 marca a reincidência pelo campo 'Este problema já ocorreu nos últimos 90 dias?'. O S12 fala em 'ticket anterior informado'. A: o S12 usa o mesmo campo do S8, já coletado, uma só definição (recomendado). B: o S12 usa 'Número do ticket anterior', o que reabre a D-15 do pedido 056."
- **Q-47a (opções das listas):** "Para ligar Sistema, Objetivo e Área, o time precisa das opções de cada lista (id e texto). A: o node-backend amplia o diagnóstico do BusinessMap para ler só as opções dos campos indicados, com parecer de segurança; afrouxa a lista de saída do diagnóstico do 052 (recomendado, o time roda). B: você roda o curl do roteiro do 099."
- **Q-47b (passado dos campos novos):** "Os cards antigos não têm o valor dos campos ligados agora. A: recoleta completa dos cards, fora do horário da coleta, primeiro na homologação e depois na produção (recomendado). B: só daqui para frente; os filtros ficam incompletos para o passado."
- **P-110-49b:** seção 3.3.

## 5. Divisão de tarefas
| # | Quem | O quê | Depende de | Em paralelo com |
|---|---|---|---|---|
| 1 | `node-backend` | `ac:apoio-colunas` (parte 1; parte 2 se Q-46b = A) | nada (parte 2: Q-46b) | 3 |
| 2 | `security-engineer`, `tech-lead`, `qa-engineer` | Leitura por delta (credencial externa), review e QA do item 1 | 1 | 3 |
| 3 | assistente | `bm:diagnostico` filtrado à seção de campos (2.1); saída ao Jarvis e ao dono | nada | 1 e 2 |
| 4 | assistente | `ac:apoio-colunas` na estação com o `.env`; saída ao pedido | 2 mesclado | — |
| 5 | `software-architect` | Ler a saída do item 4 e propor a projeção com as perguntas de significado | 4 | 6 |
| 6 | `node-backend` | O14 no mapa real, se o item 3 mostrar o campo 49 igual | 3 | 5 |
| 7 | `node-backend` | Opções das listas e ligação de Sistema, Objetivo e Área | Q-47a, 3 e confirmação do dono | — |
| 8 | Jarvis e assistente | O22: B7c depois da `main`, depois o B8 (se A); outra fonte (se B) | P-110-49b | 1 a 7 |

Todo item com código passa por review do `tech-lead` e QA (`docs/qa/`).

## Critério de parada
- bloqueia: o `ac:apoio-colunas` imprime ou grava qualquer coisa além de nome, tipo, posição, uso e contagem; lê linha de `ACELERATO_CHAMADOS` na parte 1; ou lê `valor` na parte 2
- valor-na-saida · a saída traz valor de campo, nome de pessoa, título ou descrição · oráculo: teste do apoio com fixture que injeta valor e chave desconhecida e confere a falha fechada
- nome-fora-da-forma · nome de coluna ou de campo fora da regex passa · oráculo: teste do esquema zod com o nome fora da forma
- vazio-como-sucesso · zero colunas sai como sucesso · oráculo: teste com sessão que devolve zero linhas (código `sem-colunas`)
- sessao-escrita · o apoio abre sessão sem `READ ONLY` ou sem `ROLLBACK` · oráculo: teste com a sessão falsa de `comSessaoMysql`
- gatilho · oráculo: parecer do `security-engineer` em `docs/security/`, `pnpm run pronto` e parecer do QA em `docs/qa/`
