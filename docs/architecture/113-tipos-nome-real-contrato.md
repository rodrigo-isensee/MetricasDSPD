# Tipos com o nome real: `tipo` de enum para texto nas listas do O10 e do O12 e no `porTipo[].tipo` do O14 (A12 do review)

Pedido 113, etapa E18.395 (`software-architect`). Este documento atende à "Forma da decisão" do §2 de `docs/contratos/politica-de-mudanca.md`, no molde de `docs/architecture/115-b3-t4-aceite.md` e do L13 do 113. Só desenho. O código é o da branch `feature/113-tipos-nome-real` (head `2ef0a78a6`, merge da `develop` `ec5090c5`).

**Estado escolhido (26/11 11:47, P-113-TIPOS = 2a): saída (b), guarda `BM_TIPOS_NOME_REAL` implementada (E18.397), desligada por padrão. A emenda do §2 é do arquiteto.** Linha do PR: `contrato: incompatível para o gate (aceite na v1 com guarda BM_TIPOS_NOME_REAL e emenda do §2 pela DECISÃO DO DONO de 2026-11-26, docs/architecture/113-tipos-nome-real-contrato.md)`. O texto abaixo é a proposta original.

**Estado anterior: proposta, dependia de DECISÃO DO DONO (§6).** Pela letra do §2, o caso não cabe no aceite na v1. Este documento não aprova o aceite. Ele registra a classificação, as provas, o que falta e as saídas, para o dono decidir (`R-CONFORMIDADE`, `R-DECISAO`).

Li com Read e Grep, sem shell (não rodei `forge-check` nem git):
- a política: §1, §2 (tabela, condições A1 a A4, "A4 enquanto a ADR 0034 é proposta", "Forma da decisão", "Prefira o molde aditivo", "Precedentes"), "Como o gate funciona" e §5;
- o review `docs/reviews/113-tipos-nome-real.md`, seções "Depois da subida" (`:49-53`), "Revalidação: merge da develop" (`:66-80`) e os achados A5 e A12 (`:88`, `:94`);
- `packages/contratos/src/lista-cards.ts:19-55`, `schemas.ts:53` e `:1221-1239`, `tambem.ts:26-32` e `:157-160`;
- `docs/contratos/snapshots/aceitas.json` (`{"aceitas": []}`);
- `server/src/modulos/businessmap/normalizador.ts:417-419`, `projetor.ts:427-454` e `:477-491`, `coleta-comando.ts:134-137`;
- `deploy/systemd/metricas-coleta-businessmap.service:14`, `docker-compose.prod.yml:72`, `docker-compose.yml:85`, `docs/devops/runbook-coleta-diaria.md:13`, `docs/devops/061-coleta-diaria.md:25`, `docs/engineering/fluxo-homologacao.md:61`;
- `changelog.d/feature-113-tipos-nome-real.md:9-11`;
- `web/src` desta worktree e, no front separado, a worktree `front-k548-6a` (só leitura): `web/package.json:25`, `web/src/data/http/HttpFonteMetricas.ts:86`, `:98-102`, `web/src/features/complementares/fluxo.tsx:396`, `:420`. Não confirmei por git que a ponta dela é a `develop` do front (hoje `a8f62b82`);
- do pedido 113: as decisões do dono de 24/11 19:56, 19:58 e 20:27 (31a e complemento), a ordem do dono de 26/11 11:01 (K-630) e, do Histórico, as linhas de 25/11 15:18 e 18:56 e de 26/11 10:40.

**Conferência com as regras invioláveis: conforme.** O nome do tipo é texto de configuração do quadro do BusinessMap, não dado de pessoa. Nada do Acelerato entra. Cada nome real tem a própria amostra (mínimo de 20 pela biblioteca). A mudança de critério tem a versão T2.6 `criterio-2026-11-24-tipos-nome-real`.

**Afrouxa regra? Sim, `docs/contratos/politica-de-mudanca.md` §2, linha "Trocar tipo ou formato" ("Alargar ... nunca").** Manter o aceite já usado no O14, ou estendê-lo às listas, contorna essa linha. Isso vai ao dono. A saída recomendada (§5) troca o "nunca" por uma condição que se prova, mas mesmo assim muda o texto da linha, e por isso também é "sim".

**Mecanismo novo: um, se o dono escolher a saída recomendada** (a guarda do §5). A seção "Por que o existente não basta" fica no §5.

**Gatilhos de segurança: nenhum.** Não há gatilho de segurança: nenhum campo de pessoa, nenhum grant, nenhuma credencial e nenhuma rota nova.

## 1. As mudanças e a classificação

| Contrato | Campo | Antes (0.6.0) | Depois (0.7.0) | Objeto | Fotografia |
| --- | --- | --- | --- | --- | --- |
| lista do O10 (K-620) | `itens[].tipo` | `z.enum(TIPOS_CARD)` | `z.string().min(1).max(80)` (`lista-cards.ts:20`, `:48`) | fechado (`.strict()`, `:55`) | não há (grupo `respostas/` da ADR 0036 D2 ainda não existe) |
| lista do O12 (K-620) | `itens[].tipo` | `z.enum(TIPOS_CARD)` | idem (`:20`, `:35`) | fechado (`:42`) | não há |
| O14 | `origem.itens[].porTipo[].tipo` | `enum` | `minLength 1`/`maxLength 80` (`schemas.ts:53`, `:1225`) | aberto (`z.object`) | `resultados/O14`, aceite usado e retirado no merge |

- Linha do §2: **"Trocar tipo ou formato (ex.: data)"**. A classe é incompatível. O aceite na v1 só vale "quando o tipo novo é subconjunto do antigo ... Alargar ... nunca: o front fixado na versão anterior recusa o valor novo" (`politica-de-mudanca.md:24`). Todo valor do enum antigo é um texto válido, mas o contrário não vale, então é alargar.
- A condição A1 do §2 diz o mesmo pelo outro lado: "Alargar a saída (tipo, enum emitido, limite mais frouxo) nunca passa" (`:39`).
- A ADR 0036 criou uma A1 operacional ("o servidor não emite a chave, no modo real e no mock, enquanto o pin do front publicado for anterior"), mas só para a linha "Campo opcional novo na resposta, em objeto fechado" (`:20`). A linha "Trocar tipo" não tem essa forma. Usar a A1 operacional aqui é uma extensão da política, não uma leitura dela.
- Os 40 contratos de resultado da rodada 1 (mesma troca, review `:21`) estão no mesmo caso. Eles passaram pelo gate com aceite, também sem este documento (review `:77`). Este documento cobre os três contratos do A12 e registra que a decisão do dono vale igual para os 40.

**Conclusão da classificação:** pela letra, a saída é o `/api/v2`. O aceite usado no O14 não está coberto pelo §2.

## 2. Prova de A1 a A4 (o que vale e o que não vale)

**A1. Toda resposta do servidor novo é válida pelo schema 0.6.0. Não vale, nem na forma operacional.**
- O review (`:52`, `:77`) apoia a A1 operacional na ordem: "o servidor só emite nome real depois do `bm:projetar`". A premissa não se sustenta no código.
- O normalizador grava o nome real na projeção de todo card (`normalizador.ts:419`, `rotuloDoTipo(...)`). O projetor percorre **toda** a `stg_card` a cada execução (`projetor.ts:448-454`).
- O mesmo projetor roda dentro da coleta diária, e não só pelo `bm:projetar` manual: `bm:coleta incremental --projetar` chama `projetarBusinessMap` (`coleta-comando.ts:134-137`). Essa é a agenda de produção, todo dia às 06:00 (`deploy/systemd/metricas-coleta-businessmap.service:14`, `docker-compose.prod.yml:72`, `docs/devops/runbook-coleta-diaria.md:13`). O próprio runbook diz que o `bm:projetar` é "só reparo; o `--projetar` do `bm:coleta` já o chama" (`061-coleta-diaria.md:25`).
- Em homologação, mudança que toca coleta exige "pelo menos um ciclo de carga incremental completo" (`fluxo-homologacao.md:61`), e este item toca o normalizador.
- Logo, na primeira coleta agendada depois do deploy do back, `dim_card.tipo` passa ao nome real e o servidor emite `História`, `Gestão` e os outros. Isso acontece sem ação do dono e antes do K-630. O passo do changelog (`changelog.d/feature-113-tipos-nome-real.md:11`) só antecipa o que a coleta faria de qualquer jeito.
- Com o pin 0.6.0, o front separado valida com `SCHEMAS_RESULTADO_LEITURA[id]` (`front-k548-6a/.../HttpFonteMetricas.ts:98-102`) e recusa com `RESPOSTA_INVALIDA` (`:86`). O `paraLeitura` mantém o `enum` como folha estrita (review `:52`). Resultado: o cartão do O14, e todo cartão por tipo dos 40 contratos, vai a erro.
- O mock emite só os rótulos fixos (review `:21`), então o modo mock fica válido. Mas a A1 operacional exige o modo real **e** o mock.

**A2. Os consumidores são conhecidos. Vale.** Busquei por "consumidor" e "externo" em `docs/api/` com Grep. As ocorrências são `metricas.md:213`, `:373`, `:379`, `:506` e `:717` (o próprio painel, contrato sem consumidor ou a carga da pesquisa, que escreve e não lê a API) e `fontes.md:83` (consumidor interno do evento do webhook). Não há consumidor HTTP além do `web` do monorepo e do front separado. A numeração difere da registrada no `115-b3-t4-aceite.md` porque esta worktree tem outro `metricas.md`.

**A3. Nenhum consumidor depende do valor recusado. Vale para as listas. Não vale para o O14 no front 0.6.0.**
- Listas do O10 e do O12: nenhum uso fora dos testes. Grep por `listaCards`, `LISTAS_CARDS`, `SCHEMAS_LISTA_CARDS` e `/cards` em `web/src` desta worktree: sem resultado. No front `front-k548-6a`: só `components/charts/barras-total.test.tsx:202`, que é um texto de acessibilidade e não a rota. As listas não têm consumidor, então nenhuma tela quebra.
- O14: o front 0.6.0 lê `porTipo` em `front-k548-6a/web/src/features/complementares/fluxo.tsx:396` e `:420`, filtrando por `TIPOS_CARD`. Antes desse código, a resposta com nome real já é recusada no parse (A1). Mesmo que o parse passasse, os nomes reais sumiriam do gráfico, e o total da linha não bateria com a soma das barras.

**A4. Ordem da ADR 0034 mostrada no caso. Não vale como está.** A ADR 0034 está `proposta`, então a prova tem de ser a deste caso.
- *Minor:* vale. `contratos`, `metricas` e `mock` vão a 0.7.0, a mesma do T12 (Histórico, 25/11 15:18 e 26/11 10:40), que ainda não foi publicada.
- *Back antes do front, e o front fixa 0.7.0 só depois de a API 0.7.0 estar no ambiente:* a ordem de 26/11 11:01 (K-630 do front depois dos contratos 0.7.0) é a ordem certa. Mas, pela A1, a janela entre o deploy do back e o deploy do front 0.7.0 não fica segura sozinha: a coleta das 06:00 cai dentro dela.
- *Inverter (front 0.7.0 antes do back) não resolve.* A 0.7.0 traz campos obrigatórios novos de outros itens do mesmo lote (por exemplo `situacaoFila` do B3 no T4, `115-b3-t4-aceite.md` §1). Um front 0.7.0 contra um back 0.6.0 recusaria esses contratos.

## 3. O que fica e o que falta

- **Fica:** A2, a A3 das listas e o *minor*. A decisão 31a e o complemento de 24/11 20:27 são do dono e não estão em jogo. Este documento trata só da forma de chegar lá sem quebrar o front publicado.
- **Falta:** a A1 (o servidor emite nome real antes do K-630), a A3 do O14 no front 0.6.0 e a parte de ordem da A4. Além disso, a linha "Trocar tipo" não permite o aceite. Pela política, "falta uma, ou há dúvida sobre uma delas: `/api/v2`" (`:37`).

## 4. Saídas

| Saída | O que é | Custo | Afrouxa |
| --- | --- | --- | --- |
| (a) `/api/v2` | Contratos `.v2` com `tipo` texto, v1 congelado com o enum. | Alto: são 40 contratos de resultado mais as listas e o O14. O gerador ainda não fotografa `resultados/<id>.v2` (lacuna conhecida, `politica-de-mudanca.md:72`). O servidor manteria as duas formas, e o v1 precisaria de `Trabalho de produto` de volta. | não |
| (b) Guarda de emissão + emenda do §2 (**recomendada**) | Enquanto a guarda está desligada, o servidor emite só os rótulos fixos, como na 0.6.0 (§5). O dono liga a guarda depois do K-630 publicado, e o `bm:projetar` vem em seguida. A A1 passa a valer pela forma operacional da ADR 0036. A emenda do §2 acrescenta à linha "Trocar tipo": "alargar só com a A1 provada como na linha do objeto fechado". | Baixo: uma condição na projeção, um teste e uma linha de configuração. | sim, `politica-de-mudanca.md` §2, linha "Trocar tipo" |
| (c) Só ordem operacional, sem guarda | Pausar o timer `metricas-coleta-businessmap` (e não rodar `bm:coleta --projetar` nem `bm:projetar`) entre o deploy do back e o do front 0.7.0, em homologação e em produção. | Sem código, mas a prova depende de um passo humano em cada ambiente, e um dia sem coleta atrasa os painéis. Falha calada: se o timer rodar, o painel cai. | sim, a mesma linha, com uma A1 mais fraca que a da (b) |

O molde aditivo ("Prefira o molde aditivo", `:48`) não cabe: um campo novo `tipoReal` ao lado de `tipo` duplicaria a série em todo contrato por tipo, e a 31a manda o nome real **no lugar** de Trabalho de produto.

## 5. A guarda (saída b)

- **O quê.** O normalizador só grava o nome real (`rotuloDoTipo` com o ramo `produto`, `normalizador.ts:419`) quando `BM_TIPOS_NOME_REAL=ligado` no `.env`. Desligada, ou ausente, a guarda grava `Trabalho de produto`, como na 0.6.0. A guarda não tem segredo e não muda grant. O padrão é desligado.
- **Onde.** Na projeção, e não na leitura. Assim nenhuma métrica recalcula ou reagrupa nada na API, a estatística segue pela biblioteca, e o filtro e as opções continuam vindo de `dim_card`. Com a guarda desligada, a reprojeção não gera versão nova em `dim_card_versao`, porque o valor não muda.
- **Ligar.** É ação do dono, no `.env` de cada ambiente, só depois do front 0.7.0 com o K-630 publicado nele. Em seguida vem o `bm:projetar`. Os dois passos entram no changelog no lugar do passo de hoje (`changelog.d/...:11`), o que também fecha o A5 do review.
- **Teste exigido (node-backend).** Com a guarda desligada, projetar um card de categoria `produto` com nome `História` grava `Trabalho de produto`, e a resposta do O14 passa no schema **0.6.0** (o pacote publicado, não o do workspace). Com a guarda ligada, grava `História`.
- **Mock.** Já emite só os fixos e não muda.
- **Data do critério.** A versão `criterio-2026-11-24-tipos-nome-real` marca 24/11, mas em cada ambiente o nome real só aparece quando a guarda é ligada. Isso é uma pergunta de regra de cálculo (T2.6: data da mudança), não de contrato. Fica para o dono junto com o §6.

**Por que o existente não basta.**
- *A ordem pelo `bm:projetar` manual*, que o review e o changelog supõem, não segura a emissão, porque a coleta agendada projeta toda a staging todo dia (`coleta-comando.ts:134-137`, `projetor.ts:448-454`, `deploy/systemd/metricas-coleta-businessmap.service:14`). A evidência é a leitura do código e dos arquivos de deploy, e não uma execução: não tenho shell nesta etapa. O oráculo de execução está no critério de parada.
- *O gate de fotografia* não vê as listas, que não têm fotografia (review `:75`). No O14, o gate foi satisfeito pelo aceite de uso único, que não diz nada sobre o front publicado.
- *A trava de versão K-551* (Histórico, 25/11 15:18) exige 0.7.0 na branch do back e não conhece o pin do front publicado no ambiente.
- *A guarda do T12* (E18.188, "o servidor não emite notas enquanto o front não fixar os contratos 0.7.0") é o precedente da mesma forma. Ela não cobre o tipo, porque age sobre outro campo.

## 6. Pergunta ao dono

Pergunta: os tipos com nome real alargam o `tipo` de enum para texto em 40 contratos, nas listas do O10 e do O12 e no O14. A política de contrato diz que alargar "nunca" entra na v1, e a coleta das 06:00 passa a mostrar o nome real logo depois do deploy do back, antes de o front novo estar no ar. Nesse intervalo, os cartões por tipo do front atual dão erro.
- (a) `/api/v2` para todos os contratos por tipo. Custo alto, nenhuma regra afrouxada.
- (b) **Recomendada.** Guarda no servidor: o nome real só aparece depois que você ligar `BM_TIPOS_NOME_REAL` no `.env`, e você liga depois que o front com o K-630 estiver publicado. A política ganha a linha "alargar só com a A1 provada como na linha do objeto fechado". Afrouxa a linha "Trocar tipo" do §2.
- (c) Sem código: pausar a coleta das 06:00 entre o deploy do back e o do front, em homologação e em produção. Afrouxa a mesma linha e depende de um passo manual.

Reabre se: a busca por consumidor em `docs/api/` deixar de voltar vazia, ou um consumidor publicado recusar uma resposta com nome real.

## 7. Entrada em `aceitas.json` e a linha do PR

- No head `2ef0a78a6`, `aceitas.json` está `{"aceitas": []}`. O aceite do O14 já foi exercido e limpo. Não grave entrada nova. As listas não têm fotografia e não pedem aceite ao gate.
- Se o dono escolher (b), o texto de referência do aceite do O14 (para o corpo do PR, porque a entrada não sobrevive ao squash) é: `resultados/O14`, `mudanca` = o hash que o `pnpm run docs:check` imprimiu contra a fotografia da `develop` (copiado da mensagem, nunca calculado à mão), `motivo` = "O14: porTipo[].tipo de enum para texto (nome real do BusinessMap, 31a); A1 operacional pela guarda BM_TIPOS_NOME_REAL desligada até o K-630 publicado; docs/architecture/113-tipos-nome-real-contrato.md".
- **Linha do PR para a `develop`:**
  - enquanto o dono não decide: `contrato: incompatível (troca de tipo que alarga a saída em 40 contratos de resultado, listas do O10 e do O12 e O14; aceite na v1 fora do §2, pendente de DECISÃO DO DONO, docs/architecture/113-tipos-nome-real-contrato.md)`. O PR não é mesclado nesse estado;
  - com (b): `contrato: incompatível para o gate (aceite na v1 com guarda BM_TIPOS_NOME_REAL e emenda do §2 pela DECISÃO DO DONO de <data>, docs/architecture/113-tipos-nome-real-contrato.md)`;
  - com (a): `contrato: incompatível, /api/v2 (docs/architecture/113-tipos-nome-real-contrato.md)`.
- O A6 do review (`teto: excedido, ...`) segue à parte e não muda com este documento.

## 8. Critério de reversão

Com (b) ou (c) escolhida, o caso vira `/api/v2`, ou o item sai da release até a condição voltar, se qualquer um destes fatos for observado antes do merge na `main`:
- uma resposta real do servidor com nome real em `tipo` em ambiente onde o front publicado tem pin anterior a 0.7.0, ou seja, com a guarda desligada ou antes de ligá-la;
- a busca por consumidor em `docs/api/` deixa de voltar vazia (A2);
- um uso das listas do O10 ou do O12 aparece no `web/src` do monorepo ou do front separado antes do pin 0.7.0 (A3 das listas);
- a 0.7.0 é publicada sem este item e ele teria de entrar numa versão já publicada. Nesse caso vai à 0.8.0, nunca em versão publicada.

## 9. Aprovação

- `software-architect`: classificação e provas neste documento (2026-11-26). Não aprovo o aceite na v1 como está: a linha do §2 não permite e a A1 falha pela coleta agendada. Recomendo a saída (b).
- `tech-lead`: confere o §2 desta análise no review. Divergência entre os dois leva ao `/api/v2` (§5 da política).
- Dono: escolhe (a), (b) ou (c) no §6. A emenda do §2 entra no mesmo PR da guarda, com a revisão datada no cabeçalho da política.

## Critério de parada

- bloqueia: o front publicado com pin 0.6.0 recebendo `tipo` fora do enum 0.6.0 em qualquer contrato por tipo; o PR dos tipos mesclado na `develop` sem a DECISÃO DO DONO do §6; ou o PR com `aceitas.json` não vazio no fim
- emissao · servidor com a guarda desligada (ou sem a guarda) gravando nome real em `dim_card.tipo` depois de uma coleta `incremental --projetar` · oráculo: teste do node-backend que projeta um card `produto` de nome `História` com `BM_TIPOS_NOME_REAL` ausente e afirma `Trabalho de produto`, e, no ambiente, `SELECT count(*) FROM dspd_bm.dim_card WHERE tipo NOT IN (<rótulos fixos da 0.6.0>)` igual a 0 antes de ligar a guarda
- consumidor · resposta do O14 do back novo, com a guarda desligada, recusada pelo schema 0.6.0 · oráculo: vitest no server que valida a resposta do O14 com `SCHEMAS_RESULTADO_LEITURA.O14` do pacote `@metricas-dspd/contratos@0.6.0` publicado (ou o e2e do front separado com pin 0.6.0 contra a API do item)
- listas · uso de `/O10/cards` ou `/O12/cards` no front antes do pin 0.7.0 · oráculo: Grep por `listaCards|SCHEMAS_LISTA_CARDS|/cards` em `web/src` do monorepo e do front separado, sem resultado fora de testes
- gate · aceite residual · oráculo: `pnpm run docs:check` rc=0 com `{"aceitas": []}` no head do PR
- gatilho · oráculo: review do `tech-lead` e parecer do QA em `docs/qa/` sobre o head com a guarda (se (b)), e a linha DECISÃO DO DONO no pedido 113
