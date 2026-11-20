---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k342-setores-fechados
commit: e7944a8dc752269c39eb8b867c45244a9827d305
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-20
---

# Review de segurança: plano das táticas e estratégicas, emenda da ADR 0020 (4i e 4d) e comando da Q-1 (110, E2.661)

Objeto: `docs/architecture/110-plano-taticas-estrategicas.md` na branch `docs/110-plano-taticas-estrategicas`, commit `960cbd8c6c10c4fd35faea39bf94f0cb728cf810` (a branch do frontmatter é só o carimbo do brief). É revisão de desenho: nenhum código mudou. Lidos como base: ADR 0020 itens 4a, 4c, 4d e 4i (`docs/architecture/adr/0020-protecao-de-pessoa-no-coletor.md:30-40`), `server/src/modulos/businessmap/allow-list.ts`, `server/src/plataforma/db/grants.ts`, `server/src/plataforma/db/lgpd.ts`, `server/src/modulos/businessmap/diagnostico.ts`, `server/src/plataforma/http.ts:15-33` e `server/tests/grants-api-colunas.pg.test.ts`. O `.env` não foi lido e nada foi executado contra o BusinessMap.

Parecer: **aprovado como desenho**, com as condições da seção "O que a emenda da ADR 0020 precisa levar ao dono". Não vale como parecer dos lotes L7, L8, L11, L12 e L13: cada um tem parecer próprio sobre o diff, com os oráculos do critério de parada do plano (`:341-347`).

## Gatilhos

Gatilhos: fronteira de fonte externa (allow-list do BusinessMap: etiquetas e campos de número e data), dado pessoal indireto (rótulos escritos por pessoas; responsáveis no projetor para E8 e T14), banco e GRANTs do `dspd_api`, credencial em comando manual (Q-1) (`R-SEGURANCA`).

## Resumo

- **Etiquetas como sistema (4i):** o desenho repete o molde já aprovado do 4i: catálogo de `GET /tags` só em memória, casamento do rótulo com lista fechada versionada em `businessmap-dominio.json`, ao staging só códigos (`sistemas_tag`), etiqueta fora da lista descartada sem id nem rótulo (plano `:150-153`). Nenhum rótulo nem id de etiqueta chega à base. O único texto de pessoa possível é o rótulo de etiqueta `SISTEMA - <nome>`; ele só passa pela tela do dono na Q-1 e não entra na lista fechada (plano `:284`).
- **Campos 41 e 50:** já estão em `COLUNAS_LISTA` (`allow-list.ts:105-108`) e entram pelo `value_id` com `desconhecido` fora do domínio (`allow-list.ts:133-149`). Nenhuma mudança de fronteira; só dados de domínio novos. O 41 é área (exceção LGPD já registrada em `lgpd.ts:28-29`).
- **Ficha do E3 (4d):** dois campos de lista (indicador e unidade) seguem o 4d atual. Os três novos (Ganho previsto e medido, número; Data da medição, data) são a única abertura real da fronteira: o valor recebido passa a ser gravado como valor, não como código de domínio. Número e data não carregam texto livre nem pessoa desde que o redutor valide o tipo de forma estrita e por `field_id` (condições 4d-1 a 4d-5).
- **Comando da Q-1:** só GET (o curl sem `-d`, `-X` ou `-T` faz GET), três rotas (`/customFields/{id}`, `/customFields/{id}/allowedValues`, `/tags`), nenhuma de card nem de usuário; a chave vai por `-K -` na entrada padrão, sem aparecer no argv, na linha de comando nem no histórico; a saída é filtrada por `jq` a id, nome, tipo e opções dos campos pedidos, rótulos `SISTEMA - ` e só a contagem das demais etiquetas. Sem `-L`, o cabeçalho com a chave não segue redirecionamento para outro host. Faltam a trava de protocolo (A1) e uma ressalva de carga do `.env` (detalhe).
- **GRANTs:** o modelo é de exclusão (`grants.ts:83-90`: a API lê tudo da tabela em `paraApi` menos `COLUNAS_PESSOA` e `COLUNAS_FORA_DA_API`). As colunas novas (`sistemas`, `ficha_*`) e `fato_vinculo` não têm pessoa e podem ser legíveis. Duas lacunas do plano: `fato_vinculo` e as tabelas agregadas não casam `PROJECAO` nem `IMUTAVEL` (A3), e o booleano do T14 não tem tabela definida (A2).

## Achados

- A1 (recomendado) docs/architecture/110-plano-taticas-estrategicas.md:267 · o curl da Q-1 não trava o protocolo: com `BUSINESSMAP_URL_BASE` em http por engano a chave vai em claro; o coletor e o diagnóstico recusam http fora de loopback (diagnostico.ts:47-52). Acrescentar `--proto =https` ao `get()`.
- A2 (recomendado) docs/architecture/110-plano-taticas-estrategicas.md:216 · o booleano `outrosPublicavel` do T14 vem dos responsáveis, mas o plano não diz onde o projetor o grava; sem tabela própria, o server teria de ler `dim_card.responsaveis`, que o `dspd_api` não lê. Definir tabela agregada sem coluna de pessoa no L12.
- A3 (recomendado) docs/architecture/110-plano-taticas-estrategicas.md:135 · `fato_vinculo` e `agg_conhecimento_sistema` não casam `PROJECAO` nem `IMUTAVEL` (grants.ts:57-58): o coletor fica sem escrita e o GRANT ao `dspd_api` precisa entrar em `paraApi` (grants.ts:113). Citar as duas regex no plano dos lotes L7 e L11.
- A4 (recomendado) docs/architecture/110-plano-taticas-estrategicas.md:228 · "número finito e data AAAA-MM-DD" valida a forma do valor e não o tipo do campo: texto "123" de campo de texto passaria. O tipo esperado tem de vir do `type` da entrada em `businessmap-dominio.json`, por `field_id`, e o redutor não converte texto.

## Sondas

## Detalhe dos achados

**A1.** Evidência: plano `:267` (`curl -sS --fail -K - "$U$1"`); a validação equivalente do código está em `server/src/modulos/businessmap/diagnostico.ts:47-52` (`urlSegura`: https sempre, http só em loopback). Caminho: o dono roda o comando com um `.env` de outra máquina ou de teste que aponta para `http://`; a chave da API do BusinessMap trafega em claro na rede corporativa. Severidade: baixa (exige erro de configuração). Correção mínima: `get() { curl -sS --fail --proto =https -K - "$U$1" <<<...; }`. Manter sem `-L`. Esforço: P. Dono: `software-architect` (texto do plano).

**A2.** Evidência: plano `:216` ("calculado pelo projetor a partir dos responsáveis ... e entregue em `servico.ts:343`"); `grants.ts:85-89` exclui `dspd_bm.dim_card.responsaveis` da API (`lgpd.ts:12`); hoje só o mock gera o booleano (`packages/mock/src/businessmap/extensaoTambemFase2.ts:373-403`). Caminho: na implementação do L12, quem não achar onde gravar pode pedir GRANT da coluna de pessoa ao `dspd_api` ou calcular no server com credencial do coletor, rompendo a regra "a API não lê coluna de pessoa". Severidade: média se acontecer; hoje é lacuna de desenho. Correção mínima: o plano do L12 nomeia a tabela (por exemplo `agg_t14_outros_publicavel`, chave projeto, time e granularidade, coluna booleana), escrita só pelo `dspd_coletor`, sem coluna de pessoa nem contagem de pessoas, em `paraApi`; o teste K-236 a cobre sozinho. Esforço: P. Dono: `software-architect`, depois `node-backend`.

**A3.** Evidência: `grants.ts:57` (`PROJECAO = /^(dim_card|dim_chamado|dim_sprint|fato_bloqueio|fato_etapa_chamado)$/`), `grants.ts:58` (`IMUTAVEL = /^(stg_|evt_|rec_|fato_transicao$|fato_sprint_filho$)|_versao$/`), `grants.ts:113` (`paraApi` inclui `agg_conhecimento_sistema` por nome, não `fato_vinculo`). Caminho: não é ataque; é o risco de a correção apressada alargar uma regex (por exemplo `^fato_`) e, com isso, dar ao `dspd_api` leitura de tabela futura com pessoa (`fato_apontamento` tem `pessoa_ref`, hoje fora de `paraApi` justamente por não casar). Severidade: baixa. Correção mínima: entrada por nome, como `agg_conhecimento_sistema` já é, nunca prefixo novo; `fato_vinculo` imutável (append-only, `removido_em` como fato novo) ou projeção, escolha do `node-backend`, registrada no plano. Esforço: P. Dono: `node-backend`.

**A4.** Evidência: plano `:228`; `allow-list.ts:117-131` aceita `value` string ou número como chave, o que é seguro só porque a chave é traduzida por domínio fechado; número e data não terão domínio. Caminho: alguém troca, no BusinessMap, o tipo do campo "Ganho previsto" para texto (ou cria outro campo com o mesmo nome); um valor "123 Fulano" falharia a forma, mas "123" passaria, e a fronteira passaria a depender do conteúdo e não do contrato. Severidade: baixa. Correção mínima: condições 4d-1 a 4d-5 abaixo. Esforço: P. Dono: `node-backend`.

**Comando da Q-1, pontos sem achado.**

- `set -a; . ./.env; set +a` exporta todas as variáveis do `.env` (inclusive credenciais do Acelerato e do banco) ao ambiente do `curl` e do `jq`, que rodam na máquina do dono e não as transmitem. É o mesmo padrão de `scripts/bm-diagnostico.sh:5`. Sem caminho de ataque; se quiser apertar, ler só as duas variáveis.
- Em bash anterior a 5.1, a here-string vira arquivo temporário (permissão 0600, apagado na hora). Exposição local mínima, aceitável.
- Placeholder `<id-indicador>` não trocado é erro de sintaxe do shell: falha fechada, nada é enviado.
- Erro do `curl --fail` imprime o código HTTP, não a URL com chave (a chave não está na URL).
- As rotas `/customFields/{id}` e `/customFields/{id}/allowedValues` estão fora de `CAMINHOS_PERMITIDOS` (`http.ts:15-33`, `diagnostico.ts:7-14`). Correto para um comando manual de uso único; a coleta não precisa delas (lê os `value_id` do arquivo de domínio). Automatizá-las seria decisão revista.

## O que a emenda da ADR 0020 precisa levar ao dono

Lista do que a emenda tem de conter para ir ao dono com este parecer (`R-DECISAO`). Cada condição vira teste de fronteira escrito à mão, no molde de `classe-servico-etiquetas.test.ts`.

**Item 4i (etiquetas também como sistema):**

- 4i-1. Lista fechada `sistema_etiqueta` em `businessmap-dominio.json`: rótulo normalizado (mesma `formaDoRotulo`, `allow-list.ts:158`) para código do domínio `sistema` de `ref_dominio`. O prefixo `SISTEMA - ` sozinho nunca basta: etiqueta com o prefixo e fora da lista é descartada.
- 4i-2. Catálogo de `GET /tags` e `tag_ids` só em memória; ao staging vai só `sistemas_tag`, lista ordenada e sem repetição de códigos. Nunca entram rótulo, `tag_id` (nem fora do mapa), contagem por etiqueta, cor.
- 4i-3. Nenhum rótulo com nome de pessoa entra na lista fechada; a conferência é do dono na saída da Q-1 e do revisor do L8 no diff do JSON.
- 4i-4. Chave ausente ("não lido") e lista vazia ("lido, sem etiqueta de sistema") são distintas; falha do `GET /tags` segue a regra atual do 4i (a coleta não lê cards e registra só o código `tags`).
- 4i-5. Uma fonte por coluna: `sistemas` (etiquetas) é coluna nova; `sistema` (campo customizado) não passa a aceitar etiqueta, nem o contrário.
- 4i-6. Teto de tamanho: rótulo acima de 120 caracteres é descartado (como em `classeDoRotuloDeTag`, `allow-list.ts:163`); `sistemas_tag` limitado ao tamanho da lista fechada.
- 4i-7. Oráculo do L8: catálogo injetado com rótulo `SISTEMA - <nome de pessoa>` fora da lista, rótulo fora da lista sem prefixo, objeto com chave desconhecida e etiqueta de classe; o registro do card só traz códigos da lista.

**Item 4d (campos de número e data, ficha do E3):**

- 4d-1. Só os `field_id` listados em `businessmap-dominio.json`, cada um com `type` declarado (`number` ou `date`) igual ao que o `bm:diagnostico` mostrar; nenhum deles em `CAMPOS_CUSTOMIZADOS_FORA` (`allow-list.ts:95`) e nenhum de tipo usuário, contribuinte ou texto. Se o diagnóstico mostrar outro tipo, o cartão para e volta ao dono.
- 4d-2. Número: só `typeof number`, finito, com teto de magnitude definido no plano (por exemplo valor absoluto até 1e12); texto não é convertido. Data: só texto `AAAA-MM-DD` (ou o prefixo de data de um instante ISO) que seja data de calendário válida. Fora disso, o campo sai sem valor (nulo), nunca o texto recebido e nunca `desconhecido` numa coluna numérica.
- 4d-3. Saída com forma própria (por exemplo `{ field_id, numero }` e `{ field_id, data }`), separada do `{ field_id, valor }` de código de domínio, para o normalizador nunca tratar número como código nem código como número.
- 4d-4. Os dois campos de lista da ficha (indicador e unidade) seguem o 4d atual, pelo `value_id`; o "resultado esperado" exibido é o `rotulo` do arquivo de domínio revisado, nunca o texto vindo do card. Opção com nome de pessoa não entra.
- 4d-5. Oráculo do L13: `reduzirCamposCustomizados` com número, texto numérico, data válida, data inválida, texto livre, usuário e `field_id` fora da lista injetados; só os dois primeiros tipos válidos dos campos listados saem, e nada de texto.

**Comando da Q-1:**

- Q1-1. Só GET, nas três rotas do plano, sem card, usuário, comentário nem revisão; acrescentar `--proto =https` (A1) e manter sem `-L`.
- Q1-2. A chave só pela entrada padrão (`-K -`); nunca em argumento, URL ou variável impressa.
- Q1-3. A saída colada ao time traz só id, nome e tipo dos campos, `value_id` e texto das opções, `tag_id` e rótulo das etiquetas `SISTEMA - ` e a contagem das demais; linha com nome de pessoa é apagada antes de colar.

**GRANTs do `dspd_api`:**

- G-1. `dim_card.sistemas`, `dim_card_versao.sistemas` e `ficha_*`: legíveis pela API pelo modelo atual (nenhuma casa `SEGMENTO_PESSOA`, `lgpd.ts:8`); `dim_card.responsaveis` continua fora. `*_versao` segue sem GRANT à API.
- G-2. `fato_vinculo` (só ids de card, `link_type` e instantes) entra em `paraApi` por nome (A3).
- G-3. `agg_conhecimento_sistema`: a API lê a faixa e `tem_entrega`, nunca `entregas` (`grants.ts:41`, data-model §8); sem coluna de id ou nome de pessoa; a linha de `AINDA_SEM_TABELA` sai do teste K-236 quando a tabela chegar (`grants-api-colunas.pg.test.ts:12`).
- G-4. Booleano do T14 em tabela agregada sem pessoa, escrita só pelo coletor (A2).
- G-5. Nenhuma regex de `grants.ts` é alargada por prefixo; tabela nova entra por nome. O teste K-236 roda no CI de cada lote.

## Riscos aceitos e ferramentas

Nenhum risco aceito. Ferramentas: leitura estática do plano, da ADR 0020 e do código citado. Nada rodou contra o BusinessMap nem contra o banco; o `.env` não foi lido; o gerenciador de pacotes não foi usado (vedado pelo brief). Não há suíte a citar: o objeto é documento; os oráculos acima rodam no CI de cada lote. Lacunas: o varredor de segredos e o de dependências não estão no PATH (`R-CUSTO`, não instalados); o diff não muda dependência nem traz credencial.
