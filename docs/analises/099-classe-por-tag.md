# 099: classe de serviço pelas tags do card do BusinessMap (E3.17)

- **Propósito:** desenhar, antes do código, como a coleta do BusinessMap passa a ler a classe de serviço (Urgente, Prazo fixo, Padrão, Intangível) das tags de cada card: de onde vem a tag na API, o que atravessa a fronteira (allow-list, ADR 0020), onde a classe fica na base sem sobrescrever histórico, o dicionário tag para classe, card sem tag ou com duas, versão de critério (T2.6), lotes com gatilho de segurança e a pergunta que falta ao dono.
- **Origem:** pedido 099, decisões do dono de 2026-11-12 10:23 ("A Classe de valor vem por tag.") e 10:26 ("as tags sao um campo de cada card"); Q-099-9 = A de 10:09 ("nenhum card é tratado como Padrão por padrão"). Destrava O24 e, fora do Operacional, a nota "sem classe" do O6 e a divisão por classe de T1, T2, T4 e T6.
- **Base lida:** na worktree `/home/rodrigoisensee/MetricasDSPD-052g`: `server/src/modulos/businessmap/{allow-list,coleta,normalizador,projetor,dominio-businessmap,referencia,diagnostico}.ts`, `server/migrations/0005_bm_historico.ts`, `docs/architecture/fontes/businessmap-dominio.json`, `docs/integracao/businessmap-api-configuracao.md` §4.2, ADR 0020 (itens 4a a 4h), `packages/contratos/src/comum.ts:79` (`CLASSES_SERVICO`) e os consumidores de `classe_servico` em `packages/metricas/src/businessmap/` (`o6`, `o24`, `t1`, `t2`, `t4`, `t6`); e as análises `099-campos-para-configurar.md` (campo 1, nota A), `099-dado-real-operacional.md` (OP-7) e `099-revisao-campos.md` (§3.1, §5, lote C1a, §9). **Não li a base real nem `.env`, não chamei a API e não rodei nada.** Marcas: [DOC] = documentação da API já registrada no projeto; [INF] = suposição não conferida na resposta real, que o lote T1 confere.
- **Estado:** proposta. Nenhuma linha de código muda por este desenho. Ele detalha e, onde conflitar, substitui o lote C1a e o §5 de `099-revisao-campos.md`.
- **Afrouxa?** Não. Nenhum texto de `docs/regras/`, item de `tests/config.json` ou controle sai. A fronteira ganha um campo novo (tags), o que exige revisão da ADR 0020 (`allow-list.ts:7`: "Campo novo exige alterar a ADR 0020") e parecer do security-engineer antes do código.

## 0. Resumo para o dono

1. **A tag entra só como classe, nunca como texto.** A coleta pede as tags de cada card (ids), compara cada id com um dicionário fechado aprovado pelo senhor (tag para classe) e grava no staging apenas a classe resultante (uma das quatro). Tag fora do dicionário é descartada na memória da coleta: nem id, nem nome, nem contagem por tag chegam à base.
2. **Nenhuma tabela nova nem migração.** A classe vai para as colunas `classe_servico` que já existem em `dim_card` e em `dim_card_versao` (histórico SCD2, append-only).
3. **Card sem tag de classe fica sem classe** (nunca Padrão por omissão, Q-099-9 = A). **Card com tags de duas classes diferentes fica sem classe**, contado, sem o sistema escolher.
4. **Falta ao senhor uma resposta** (§9): a grafia exata de cada tag de classe e se os quatro valores são esses; e, junto, qual versão do card decide a classe quando a tag muda.

## 1. Decisão de desenho

| Ponto | Escolha | Por quê |
|---|---|---|
| Fonte da tag no card | `expand=tag_ids` na listagem de `/cards` que a coleta já faz (`coleta.ts:38`, `EXPAND_COLETA`) [DOC: `businessmap-api-configuracao.md` §4.2] | Mesma chamada, sem requisição por card; o card traz só ids, nunca o nome da tag [INF] |
| Fonte do nome da tag | `GET /tags` (id e rótulo) [DOC, não chamado pelo time], **só no diagnóstico**, nunca na coleta | O nome é texto escrito por pessoas (pode ter nome de pessoa); a coleta não precisa dele se o dicionário for por id |
| Chave do dicionário | `tag_id` (só dígitos), com a `grafia` aprovada ao lado para conferência | Igual ao mapa `motivo_bloqueio` (`reason_id` para um dos 7 motivos, `dominio-businessmap.ts:47`). O id não muda se alguém renomear a tag; a grafia no arquivo permite conferir que o id ainda tem o nome aprovado |
| O que atravessa a fronteira | Chave nova `classes_tag` no registro do card: lista ordenada e sem repetição das classes (códigos de `CLASSES_SERVICO`) das tags do card que estão no dicionário | Mesmo princípio de `reduzirCamposCustomizados` (grava o código do domínio, nunca o valor recebido) |
| Onde a classe fica | `stg_card.payload.classes_tag` (fato bruto reduzido, append-only) → `dim_card.classe_servico` e `dim_card_versao.classe_servico` (colunas que já existem, migração 0005 e 0006) | Sem migração; o histórico já é guardado pelo staging e pelo SCD2 |
| Uma fonte por coluna | Com a tag como fonte, `classe_servico` deixa de poder vir de campo customizado: o esquema do arquivo recusa `coluna: "classe_servico"` em `campos` | Escolha do dono de 10:23 (o campo sai do roteiro); duas fontes para a mesma coluna seriam escolha implícita |

## 2. De onde vem a tag na API

- **No card:** `GET /cards?...&expand=...,tag_ids` [DOC]. Forma esperada: `tag_ids: number[]` no objeto do card [INF]. O lote T1 confere a forma real (número ou texto, vazio como `[]` ou ausente) antes do T2.
- **Catálogo de tags:** `GET /tags` [DOC], com `tag_id` e `label` [INF]. Serve para o dono e o node-backend acharem o id de cada grafia aprovada e para conferir, depois, que o id ainda tem aquela grafia. Entra na lista fechada de caminhos do `bm:diagnostico` (`diagnostico.ts:7`, `CAMINHOS_PERMITIDOS`), só GET, saída no terminal de quem roda, nada gravado.
- **Mudança de tag e coleta incremental:** a coleta incremental pede os cards por `last_modified_from` (ADR 0022). **Não se sabe se pôr ou tirar tag atualiza `last_modified`** [INF]. Se não atualizar, a troca de tag num card parado só é vista na próxima releitura completa. O T1 confere (um card de teste do dono: tirar e pôr uma tag e ver o `last_modified` pelo diagnóstico). O webhook grava só `card_moved` (`TIPOS_WEBHOOK_BM_GRAVADOS`) e não muda neste desenho.
- **Tags por quadro ou por conta:** se a mesma grafia existir com ids diferentes em quadros diferentes [INF], cada id entra no dicionário com a mesma classe (vários ids podem levar à mesma classe).

## 3. A fronteira (allow-list, ADR 0020)

**Item novo da ADR 0020, 4i "Tags do card" (revisão do arquiteto com o security-engineer, antes do T2):**

1. `tag_ids` entra no `expand` da coleta e é lido **só em memória** pelo coletor, como `owner_user_id` hoje.
2. Função pura nova em `allow-list.ts`, no molde de `reduzirCamposCustomizados`: `reduzirTagsDeClasse(tagIds: unknown, mapa: ReadonlyMap<string, ClasseServico>): ClasseServico[] | undefined`.
   - `tagIds` que não é lista → `undefined` (a chave `classes_tag` não entra no registro: "não lido").
   - Cada elemento que não é número nem texto de dígitos é descartado.
   - Id sem entrada no mapa é descartado, **sem** guardar o id, o nome nem a quantidade.
   - Saída: classes do mapa, sem repetição, em ordem fixa (a de `CLASSES_SERVICO`), para o hash de dedupe ficar estável (`serializar`).
3. `registroCard(card, dominios, mapaTags)` acrescenta `classes_tag` quando a função devolve lista (inclusive vazia: "lido, sem tag de classe"). **A ausência da chave e a lista vazia significam coisas diferentes** e o normalizador as trata à parte (§6).
4. **Mapa vazio = leitura desligada:** com o dicionário sem entradas, `registroCard` não acrescenta a chave (nada muda no hash de nenhum card) e a classe continua nula. Isso deixa o código entrar na `develop` antes da resposta do dono sem efeito na base.
5. **Nunca entram:** rótulo de tag, id de tag fora do mapa, contagem de tags por card, cor ou qualquer outro atributo da tag. Log e `ctl_coleta_falha` levam só código de erro e `id_origem` (item 6 da ADR).
6. **Teste obrigatório (item 7 da ADR, estendido):** fixture de card com tags do mapa, tag fora do mapa, tag com rótulo na própria fixture (`{ tag_id, label }` em vez de id, caso a API mande objeto) e chave desconhecida; espera só `classes_tag` com as classes do mapa e nenhum marcador do rótulo no registro, no log nem em `ctl_coleta_falha`. A lista de proibidos do teste ganha `label` e `tag_ids` (independente das constantes).

**Por que não guardar todos os ids de tag (sem nome)?** Reduziria releitura quando o dicionário crescer, mas o id aponta para um nome escrito por pessoas que pode ser nome de pessoa (R3 de `099-revisao-campos.md`); a ADR 0020 só aceita na `stg_` lista fechada. Fica fora. Consequência aceita: tag acrescentada ao dicionário depois só vale dali em diante ou depois de uma releitura (§7).

## 4. O dicionário tag para classe

- **Arquivo:** `docs/architecture/fontes/businessmap-dominio.json`, seção nova `classe_servico_tag` (no mesmo arquivo e no mesmo `bm:ref-sync` do pedido 069, com o mesmo modelo de ameaças, `docs/security/069-modelo-ameacas.md`).
- **Forma de cada entrada:** `{ "tag_id": "<só dígitos>", "grafia": "<nome exato da tag no BusinessMap>", "classe": "Urgente" | "Prazo fixo" | "Padrão" | "Intangível" }`.
- **Validação (zod, `criarEsquemaDominioBm`):** `tag_id` com `/^\d{1,10}$/`, sem repetição (normalizado por `Number`, como `reason_id`); `classe` em `z.enum(CLASSES_SERVICO)`, nunca texto livre; `grafia` com `textoSeguro(120)`; várias entradas podem levar à mesma classe; `coluna: "classe_servico"` em `campos` é recusada (§1).
- **Gravação em `ref_dominio`:** `campo = 'classe_servico_tag'`, `codigo = tag_id`, `rotulo = classe` (a grafia fica só no arquivo versionado; o banco não precisa dela). Vigência por `vigente_de`/`vigente_ate`, como as outras listas.
- **Lado do coletor:** monta `tag_id → classe` do `ref_dominio` vigente com a mesma desconfiança do banco que o mapa de campos já tem (A4 do modelo de ameaças: ignora código que não é só dígitos e rótulo fora de `CLASSES_SERVICO`).
- **Grafia exata:** o dono escreve o nome de cada tag exatamente como aparece no BusinessMap. O nome serve para achar o id no diagnóstico; a comparação de nome com a lista do `GET /tags` é letra por letra (acento, maiúscula e espaço contam), depois só da normalização Unicode NFC, sem ignorar maiúscula nem acento. Nome sem id correspondente, ou id cuja grafia atual difere da aprovada, aparece no diagnóstico como "divergente" e o dono decide; nada é casado por aproximação (as equivalências "Expedite", "Standard" etc. do §5 de `099-revisao-campos.md` deixam de ser proposta automática: entram só se o dono as escrever na resposta).
- **Nasce vazio.** O preenchimento é um PR próprio (lote T3), depois da resposta do dono e do diagnóstico.

## 5. Onde a classe fica na base e o histórico

- **Staging (`stg_card`, append-only, dedupe por hash):** cada versão lida do card leva `classes_tag`. Como a chave entra no registro, **o primeiro registro de cada card depois do T3 tem hash novo e vira uma versão nova** (nada é sobrescrito; é crescimento de uma linha por card lido, uma vez). O node-backend mede o volume no T4.
- **`dim_card_versao` (SCD2):** o projetor já compara as colunas da versão e só grava versão nova quando alguma muda (`projetor.ts:247`). Trocar a tag de Urgente para Padrão gera uma versão nova com `vigente_de` = instante da coleta que a viu. A precisão do instante é a da frequência da coleta (e depende do `last_modified`, §2).
- **`dim_card` (projeção refeita por card):** `classe_servico` vem da versão de staging mais recente do card, como todas as colunas de lista hoje (`normalizador.ts:230`). Para o card entregue, é a classe da última leitura (em geral, a da entrega); para o card em andamento, a atual. Se o dono escolher outra referência (§9, parte b), o projetor passa a ler a versão vigente no instante escolhido em `dim_card_versao`, sem coluna nova.
- **Nada apaga histórico:** o mapa novo não reescreve versões antigas do staging; reprocessar a projeção com outro dicionário só muda o que vier de versões com `classes_tag` gravado (que já é classe, não id). Mudar a classe de uma tag no dicionário vale para as leituras seguintes e é versão de critério (§8).
- **API e GRANT:** `dim_card.classe_servico` já é lida pelo `dspd_api` (`repositorio.ts:55`); não é coluna de pessoa; nenhum GRANT muda.

## 6. Card sem tag de classe ou com duas

Regras no normalizador (`projetarCard`), pela versão de staging usada:

| Situação no registro | `classe_servico` | Nota (contagem em `acc.notas`, nunca o valor) |
|---|---|---|
| Sem a chave `classes_tag` (versão lida antes do T3, ou mapa vazio) | nula | `classe_nao_lida` |
| `classes_tag = []` (lido, nenhuma tag do dicionário) | nula | `classe_sem_tag` |
| Uma classe (uma ou várias tags da mesma classe) | essa classe | — |
| Duas ou mais classes diferentes | nula | `classe_tag_empate` |

- **Sem tag nunca é Padrão.** É a Q-099-9 = A ("nenhum card é tratado como Padrão por padrão"). A Q-099-12 de `099-revisao-campos.md` (card sem tag = Padrão nos quadros que usam tag) fica **prejudicada** por essa decisão; reabre só se o dono disser que nos times a classe é marcada por exceção (só Urgente e Prazo fixo têm tag) e quiser outro tratamento.
- **Empate sem escolha:** o sistema não decide qual classe "vence"; o card sai da divisão por classe e entra na contagem.
- **No painel:** O24 só olha a classe Padrão (`o24.ts:44`); cards sem classe ficam fora da base e a base amostral declarada mostra quantos ficaram de fora (nota do cartão, com o UX no T5). Abaixo de 20 itens na janela de 12 semanas, "insuficiente" (regra do briefing, sem mudança).

## 7. Releitura dos cards já coletados

A coleta incremental não relê card parado nem arquivado. Sem releitura, só os cards mexidos depois do T3 teriam classe (R1 de `099-revisao-campos.md`). O T4 é uma releitura única por estado (ativo, arquivado, descartado) pelo mesmo caminho de coleta e pela mesma allow-list, só acrescentando versões. Roda o dono, no terminal dele, por comando que já existe ou por opção nova do comando de coleta (o node-backend escolhe no T2 e documenta no runbook); o time não roda nada contra a base real.

## 8. Versão de critério (T2.6)

- **Quando:** na primeira carga do dicionário com entradas e em toda mudança da seção `classe_servico_tag` (entrada nova, classe trocada, entrada fechada).
- **Como:** hoje `sincronizarDominioBm` registra a versão do arquivo **sem marcar métrica** (`dominio-businessmap.ts:131-132`: "quais métricas a mudança afeta ... registrada quando o arquivo ganhar campos"). O T2 passa a registrar, quando a seção `classe_servico_tag` mudar, a versão com as métricas que leem `classe_servico`: **O6, O24, T1, T2, T4 e T6** (consumidores em `packages/metricas/src/businessmap/`; o T2 confere por busca no código e a lista vai no PR). Mesma forma de `registrarVersao(..., metricas)` de `referencia.ts`.
- **Gráfico:** a marca de quebra aparece na data de vigência, como nas outras versões.
- **Fonte não muda de lado:** tudo é BusinessMap; nada do Acelerato entra.

## 9. Pergunta ao dono (Q-099-22)

> **Q-099-22. Tags de classe de serviço.** (a) Escreva o nome exato de cada tag que indica classe de serviço, como aparece no BusinessMap (acento, maiúscula e espaço contam), e a classe de cada uma entre Urgente, Prazo fixo, Padrão e Intangível; diga se essas quatro classes são as que os times usam ou quais são. Se houver tag só para algumas classes (por exemplo, só Urgente e Prazo fixo), diga também. (b) Quando a tag de um card muda no meio do caminho, qual classe vale para as métricas? (A) A da última leitura do card (para o entregue, a da entrega). (B) A que o card tinha quando entrou em execução.
>
> **Recomendação:** em (a), escrever a lista a partir da tela de administração de tags do BusinessMap (B1-a de `099-revisao-campos.md` §3.1), sem nome de pessoa; nós achamos os ids pelo diagnóstico e trazemos de volta só "id, nome, classe" para o senhor conferir. Em (b), **A**: é como o sistema já trata todas as colunas de lista, não pede código novo no projetor e, para o card entregue, coincide com a classe da entrega; B só se os times costumam reclassificar cards já em execução (então o SLE por classe seria distorcido por A).

Se a resposta de (a) disser que só existem tags para parte das classes, o O24 continua dependendo de haver tag de Padrão (sem ela, nenhum card é Padrão e o cartão fica "insuficiente"); isso volta ao dono como reabertura da Q-099-12, com os números do diagnóstico.

## 10. Lotes

| Lote | Agente | Conteúdo | Depende de | Paralelo com | Gatilho de segurança |
|---|---|---|---|---|---|
| T0 | dono | Responder a Q-099-22 | — | T1, T2 | não é código |
| T1 | node-backend (código); dono (roda) | `bm:diagnostico` ganha `/tags` na lista fechada de caminhos (só `tag_id` e `label`, saída no terminal, nada gravado) e uma seção que, para um quadro dado, conta cards por id de tag e cards sem tag (só números); o dono roda e confere a forma de `tag_ids` e se tag mexe em `last_modified` (§2) | — | T0, T2 | **sim:** integração externa (caminho novo de API) e texto escrito por pessoas na saída (rótulos); o security-engineer confere que nada vai a arquivo, log nem base |
| T2 | software-architect + security-engineer, depois node-backend | Revisão da ADR 0020 (item 4i, §3) com o modelo de ameaças; depois o código: `expand` com `tag_ids`, `reduzirTagsDeClasse`, chave `classes_tag`, seção `classe_servico_tag` no esquema do arquivo (vazia), recusa de `classe_servico` em `campos`, normalizador (§6), versão de critério com métricas (§8), testes de fronteira e do normalizador | ADR revista e parecer; forma confirmada no T1 | T0 | **sim:** fronteira de fonte externa, ADR 0020, dados pessoais indiretos (rótulo de tag) |
| T3 | node-backend | PR que preenche `classe_servico_tag` com os ids do T1 e as grafias e classes do T0; `bm:ref-sync` pelo dono | T0, T1, T2 | — | **sim:** vocabulário de fonte externa (A1 e A2 do modelo do 069); o dono confere que nenhuma grafia tem nome de pessoa |
| T4 | dono (roda), node-backend (mede) | Releitura única (§7) e contagem das notas `classe_*` | T3 | — | não (caminho e allow-list do T2, sem mudança) |
| T5 | node-backend, react-frontend, qa | Portão do O24 (C6 do plano), depois da consulta mostrar classe preenchida; nota do O6 "sem classe" revista; T1, T2, T4, T6 deixam de ter todos os cards sem classe. UX revisa a nota de base declarada | T4 e consulta abaixo | — | não |

Cada lote passa por review do tech-lead e parecer do QA; T1, T2 e T3 também por parecer de segurança. A ordem respeita o CLAUDE.md: a configuração (tags) já existe nos quadros, segundo o dono; coleta (T1 a T4) antes do painel (T5).

**Consulta só de leitura para o dono, antes do T5** (só contagens; o node-backend confere o nome das colunas antes):

```sql
-- CT-1: stories com classe, sem classe e por classe, entre as ativas
SELECT COUNT(*) AS stories,
       COUNT(classe_servico) AS com_classe,
       COUNT(*) FILTER (WHERE classe_servico = 'Padrão') AS padrao,
       COUNT(*) FILTER (WHERE classe_servico = 'Urgente') AS urgente,
       COUNT(*) FILTER (WHERE classe_servico = 'Prazo fixo') AS prazo_fixo,
       COUNT(*) FILTER (WHERE classe_servico = 'Intangível') AS intangivel
  FROM dspd_bm.dim_card
 WHERE granularidade = 'story' AND excluido_em IS NULL;
```

As notas `classe_nao_lida`, `classe_sem_tag` e `classe_tag_empate` saem no resumo da projeção (contagens), sem consulta à parte.

## 11. Gatilhos de segurança (`R-SEGURANCA`)

Percorridos: autenticação (não); dados pessoais (**sim, indireto**: rótulo de tag é texto escrito por pessoas, T1 e T2); webhook (não, continua só `card_moved`); banco (não: sem migração, sem GRANT; escrita em `ref_dominio` pelo caminho que já existe, T3); CI (não); Docker (não); dependência nova (não); fronteira de fonte externa (**sim**: T1, T2, T3).

`gatilhos_seguranca: [dados-pessoais, fronteira-de-fonte-externa]`. O security-engineer dá o modelo de ameaças antes do T2 (com a revisão da ADR 0020) e confere o T1 e o T3.

## 12. Critério de parada (PAR-P2)

- bloqueia: rótulo de tag, id de tag fora do dicionário ou contagem por tag chegar ao staging, ao log ou a `ctl_coleta_falha`; card sem tag, com tags de duas classes ou lido antes do T3 sair com classe; `classe_servico` vir de duas fontes.
- C5-tag-fora-do-mapa · tag sem entrada no dicionário, ou rótulo de tag, gravado no registro do card · oráculo: teste de fronteira de `registroCard` (T2) com fixture que traz tag fora do mapa, objeto com `label` e chave desconhecida, esperando só `classes_tag` com classes do mapa e a lista de proibidos (`label`, `tag_ids`) ausente
- C6-classe-por-omissao · card sem a chave, com lista vazia ou com classes diferentes saindo com classe · oráculo: teste do normalizador (T2) com os quatro casos do §6, esperando nulo e as notas `classe_nao_lida`, `classe_sem_tag` e `classe_tag_empate`
- C8-duas-fontes · `classe_servico` alimentada por campo customizado e por tag · oráculo: teste do esquema do arquivo (T2) que espera recusa de `coluna: "classe_servico"` em `campos`
- C9-mapa-vazio-muda-hash · com o dicionário vazio, o registro do card muda · oráculo: teste de `registroCard` (T2) que compara o registro e o hash com e sem `tag_ids` no card, com mapa vazio, e espera iguais
- gatilho · oráculo: os quatro testes falham contra a `develop` de hoje (C5 e C6 com o mapa carregado e sem a redução; C8 com o esquema atual, que aceita a coluna; C9 quando a chave entra sempre) e passam depois do T2.

## 13. Riscos

- **R1. Tag não mexe em `last_modified`** [INF]: troca de tag em card parado só aparece na próxima releitura. Se o T1 confirmar, o runbook ganha uma releitura periódica (frequência decidida com o devops-engineer, medida no orçamento da ADR 0003) e o cartão diz a precisão.
- **R2. Crescimento único do staging:** uma versão nova por card lido depois do T3 (hash muda). Medido no T4.
- **R3. Tag renomeada ou recriada no BusinessMap:** o id não muda com renomeação (a classe continua certa); tag recriada tem id novo e fica fora até entrar no dicionário. O diagnóstico do T1 mostra "divergente" e "ausente" para o dono.
- **R4. Times sem tag de classe:** os cards desses times ficam sem classe; O24 e a divisão por classe do Tático ficam com base menor, declarada. Não se contorna (Q-099-9 = A).

## 14. Critério de reversão

Este desenho deixa de valer, no todo ou em parte, se: (1) o T1 mostrar que a listagem de `/cards` não devolve `tag_ids` (o desenho passa a usar outro caminho da API, com nova avaliação de custo e de fronteira); (2) o diagnóstico mostrar que os times não usam tag para classe de serviço, ou usam só para parte das classes sem tag de Padrão (volta ao dono como Q-099-9 ou Q-099-12); (3) o dono responder B na parte (b) da Q-099-22 (o §5 passa a ler a versão vigente no início da execução em `dim_card_versao`).
