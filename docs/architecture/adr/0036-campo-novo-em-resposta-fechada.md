# 0036 - Campo novo em resposta fechada: portão honesto já, leitura tolerante no front depois

Estado: vigente. Data: 2026-11-22.
Propósito: dizer como o projeto trata a chave nova num objeto `.strict()` da resposta, que hoje derruba o front fixado na versão anterior sem que o portão de contrato acuse. Público: dono, tech-lead, node-backend, react-frontend, qa-engineer, security-engineer. Revisão: 2026-12-22.

- Origem: K-548, pedido 112. Análise: `docs/architecture/112-k548-contrato-strict.md` (E1.219; review do tech-lead E1.231). Esta ADR é a E1.321; o corte em cartões está no fim daquele documento (§7). Volta do review E1.327 (`docs/reviews/112-k548-adr.md`) na E1.328: o sinal de objeto fechado da D1 mudou (A1), a forma de leitura da D3 passou a ser derivada por uma função única (A2) e a prova da D4 passou a ser o diff das fotografias (A4).
- Revisa: ADR 0007, "Nota de compatibilidade (2026-10-13)" (§32 do arquivo). Toca sem mudar: ADR 0034 (a ordem "back antes do front" continua; esta ADR não a inverte) e a ADR 0020 (proteção de pessoa: a recusa continua no servidor).
- Afrouxa regra? Em duas partes. A S3 não afrouxa: endurece a classificação de `docs/contratos/politica-de-mudanca.md` §2. A S1 sim, troca um controle no front (o front deixa de recusar chave desconhecida; o servidor continua recusando), e a volta da S3 ao estado de hoje, quando o critério abaixo for observado, também é "sim, `politica-de-mudanca.md` §2". As duas foram ao dono e ele decidiu (abaixo); a S1 tem parecer do `security-engineer` antes da implementação.

## Decisão do dono

DECISÃO DO DONO (2026-11-22 05:54): "1a (K-548: o portão acusa campo novo em resposta fechada já; depois a tela ignora campo que não conhece e o servidor segue recusando)" · registrada em `docs/pedidos/112-prontos-e-recomendados.md` (`## Decisões`), resposta à pergunta de 05:45 do Histórico (opções 1a a 1e).

## Contexto

- Os resultados de `packages/contratos/src/tambem.ts` (O19 a O26, T10 a T14, E6 a E9) e as respostas de filtros, referência, `semDadoReal`, coletas, apontamento e PV1 são `.strict()` (`tambem.ts:25`; lista em 112-k548 §2a). O front valida a resposta com o schema da versão fixada (`web/src/data/http/HttpFonteMetricas.ts:88-94`) e recusa a resposta inteira (`RESPOSTA_INVALIDA`) quando chega uma chave que ele não conhece. Não sai número errado, sai cartão ou filtro em erro.
- A ADR 0007 §32 diz que os resultados não são `.strict()` e que campo opcional novo é compatível com front publicado. Vale para `schemas.ts` (O1 a O18, S1 a S12), não para `tambem.ts` nem para os filtros.
- A política (`politica-de-mudanca.md:10`, `:19`) e o classificador (`tools/docs-contratos/src/fotografias.ts:170-174`) chamam de compatível todo campo novo opcional; `classificarCampos` não olha se o objeto que recebe o campo é fechado.
- A fotografia de hoje não diz se o objeto é fechado. Ela sai de `z.toJSONSchema(..., { io: 'output' })` (`fotografias.ts:9-13`), e no modo de saída o Zod 4.6.7 escreve `additionalProperties: false` em todo `z.object`, estrito ou não (`zod/v4/core/json-schema-processors.js:409-417`: `catchall` do tipo `never` → `false`; sem `catchall` → `false` só quando `io === 'output'`). Por isso `resultadoO17` (`schemas.ts:1164`) e `resultadoS12` (`:1386`), que não são `.strict()`, têm `"additionalProperties": false` na fotografia (`snapshots/resultados/O17.json:205`, `S12.json:406`). O único sinal que separa `.strict()` (e `z.strictObject`) de `strip` é o `catchall` do tipo `never` no schema Zod.
- O portão só fotografa `resultados/<métrica>` e `eventos/<tipo>` (`tools/docs-contratos/src/gerador.ts:112-113`). As respostas de filtros, coletas, apontamento e PV1 não têm fotografia: o caso C1 (`recorte` em `/filtros/acelerato`, 0.4.0) nem passaria pelo classificador.
- O e2e do front sobe a API com a mesma etiqueta do pin (ADR 0034 item 8): front e API nunca estão em versões diferentes no teste.
- Situação de hoje (Histórico do pedido, 2026-11-22 01:40 e 02:13): front e homologação em 0.5.0, então C1 não quebra; C2 (`semEntradaNoCompromisso` no E6) já quebra no modo mock da homologação, porque entrou na develop depois da 0.5.0; C3 (`foraDoCalculo` no O22, K-545) só existe na branch do O22. O C2 é resolvido pela publicação da versão seguinte (K-485), fora desta ADR; a trava de versão é o K-551.

## Decisão

**D1. S3 já: o portão acusa campo novo em resposta fechada.**

- **Sinal de objeto fechado: a marca `"x-fechado": true` na fotografia.** `paraJsonSchema` (`fotografias.ts:8-15`) passa a usar a opção `override` do `z.toJSONSchema` e escreve `"x-fechado": true` em todo nó de objeto cujo `catchall` é do tipo `never` (`.strict()`, `z.strictObject`, `fechado` de `tambem.ts:25`). A marca é derivada do schema pelo gerador, ninguém a escreve à mão. `io: 'output'` e o `additionalProperties` ficam como estão: nenhuma fotografia de objeto `strip` muda.
- **A marca no classificador.** `x-fechado` entra em `ESTRUTURAIS` com regra própria: ausente → `true` (objeto passou a fechado) é compatível, só pede `docs:fotografar`; `true` → ausente (objeto deixou de ser fechado) é incompatível (conservador: o consumidor fixado antes ainda recusa a chave nova da versão seguinte). A primeira geração com a marca é, assim, um `docs:fotografar` sem aceite, no mesmo PR do K548-1.
- **A regra.** No classificador, campo novo **opcional** num objeto cuja fotografia antiga tem `"x-fechado": true` passa a ser **incompatível**, com a mensagem "campo novo em objeto fechado (o consumidor fixado na versão anterior recusa a resposta; ADR 0036)". Num objeto sem a marca (os resultados de `schemas.ts`, O1 a O18 e S1 a S12, entre eles O17 e S12) continua compatível, como diz a ADR 0007 §32. O `additionalProperties` não entra na regra: no modo de saída ele é `false` nos dois casos.
- A regra vale para respostas (`resultados/*` e as fotografias novas de D2). Não vale para `eventos/*`: payload de evento não é resposta ao front e já segue a regra própria da outbox (`politica-de-mudanca.md` §3).
- A regra é um ramo próprio, isolado e nomeado no código (uma função ou uma opção do classificador), para a volta de D5 ser um PR pequeno que tira só esse ramo.
- A política ganha a linha "Campo opcional novo em objeto fechado (`.strict()`; marca `x-fechado` na fotografia) na resposta": incompatível; saída `/api/v2` ou aceite na v1 quando A1 a A4 valem, com a A1 provada assim: o servidor não emite a chave, nem no modo real nem no modo mock, enquanto o pin do front publicado for anterior à versão que a declara (o molde do K-545). A linha 19 passa a dizer "em objeto aberto"; a linha 24 deixa de dizer que só o obrigatório é recusado. A §32 da ADR 0007 recebe a nota de correção (feita junto com esta ADR).

**D2. O portão fotografa as outras respostas fechadas.** Filtros (`opcoesFiltroFluxoSchema`, `opcoesFiltroSustentacaoSchema`), `referenciaSchema`, `semDadoRealSchema` e as respostas de coletas, apontamento e PV1 que o front valida ganham fotografia num grupo novo (`respostas/<nome>`), com a mesma classificação e o mesmo aceite. Sem isso a S3 cobre os resultados e deixa de fora o único caso que já foi ao ar (C1). É extensão do portão existente, não ferramenta nova.

**D3. S1 em seguida: o front lê com schema tolerante, o servidor continua recusando.**

- Cada schema de resposta fechado passa a existir em duas formas: a do **servidor**, `.strict()` como hoje (saída fora do schema = 500, `politica-de-mudanca.md:12`), escrita uma vez nos arquivos de hoje, e a de **leitura**, que descarta chave desconhecida (`strip`) em todos os níveis.
- **A forma de leitura é derivada da estrita por uma função única** (`paraLeitura(schema)`, em `packages/contratos`): percorre o schema Zod (objeto, array, união e união discriminada, opcional, nulo, `record`, tupla, interseção, `default`, `pipe`) e devolve uma cópia em que todo objeto com `catchall` do tipo `never` vira `strip`; tipo de nó que a função não conhece lança erro (nenhum objeto fica estrito por esquecimento). Nenhum schema é escrito duas vezes e `fechado` não muda: duplicar à mão os schemas de `tambem.ts`, `referencia.ts`, `origem.ts`, `coletas.ts`, `apontamento.ts` e PV1 passaria do teto H1 e deixaria as duas formas divergirem.
- `@metricas-dspd/contratos/validacao` exporta os mapas de leitura, todos por `paraLeitura` (`SCHEMAS_RESULTADO_LEITURA` e as formas de leitura de filtros, referência, `semDadoReal`, coletas, apontamento e PV1).
- O servidor continua importando só as formas estritas; o OpenAPI não muda.
- O front (o repositório do front e o `web` do monorepo enquanto existir) valida com as formas de leitura e entrega à tela só o objeto validado (`r.data`, `HttpFonteMetricas.ts:94`), nunca o JSON bruto. Chave que o front não conhece é descartada antes de chegar à tela.
- A recusa de pessoa continua onde o dado nasce: allow-list do coletor, GRANT por coluna do `dspd_api` e a saída estrita do servidor (ADR 0020). A forma de leitura não muda nenhum desses três.
- Parecer do `security-engineer` antes da implementação (`R-SEGURANCA`: controle de campo na fronteira do front).

**D4. Versão própria para a S1.** A S1 sai numa versão dos pacotes cujo diff contra a versão publicada anterior não tem nenhuma outra chave nova em objeto fechado. Assim a primeira troca de pin para ela não tem nada a recusar. O C2 já está na develop depois da 0.5.0: se a versão do K-485 (0.6.0) levar o C2, a S1 vai na seguinte. A prova é o diff de `docs/contratos/snapshots/` entre a etiqueta da versão publicada anterior e o corte: nenhuma propriedade nova num nó com `"x-fechado": true`, em `resultados/*` e `respostas/*`. O portão sozinho não basta: campo que entrou antes do K548-1 (como o C2) já está na fotografia e não gera aceite. Enquanto a etiqueta anterior não tiver a marca (anterior ao K548-1), o diff é lido contra o schema `.strict()` do código daquela etiqueta. O resultado vai no review do corte (K548-5).

- **Desvio da D4 (2026-11-24, E10.38; decisão técnica, não vai ao dono).** A 0.6.0 publicada levou junto o C2 (`semEntradaNoCompromisso` em `tambem.ts`) e a S1 (`paraLeitura` e `SCHEMAS_RESULTADO_LEITURA`, K548-4). O front da `develop` e da homologação já está fixado na 0.6.0 e aceita o C2. Por isso a S1 no front (K548-6a: trocar `SCHEMAS_RESULTADO` por `SCHEMAS_RESULTADO_LEITURA` em `HttpFonteMetricas.ts` e no apontamento) sai sobre a própria 0.6.0, e a versão própria (K548-5) deixa de ser necessária. Motivo: a D4 existe para que a primeira troca de pin para a versão da S1 não tenha nada a recusar; aqui o pin não muda (0.6.0 → 0.6.0) e a única chave nova em objeto fechado da 0.6.0 (o C2) o front já aceita, então o risco que a D4 cobre não existe. Fica a ordem: o K548-6a está na homologação do front antes da promoção do back que leva o L4 da ADR 0039, e no PR de release para a `main` front e back sobem juntos. Análise: E10.37 (tech-lead).

**D5. Volta da S3.** Quando o critério de reversão da S3 for observado, o ramo de D1 sai do classificador e a linha nova da política volta a "compatível", no mesmo PR, com a leitura registrada abaixo. D2 (as fotografias novas) e a marca `x-fechado` ficam: continuam acusando remoção, troca de tipo, objeto que deixa de ser fechado e o resto.

## Alternativas

- **S2. Versão negociada (`X-Contrato-Versao`).** Recusada: mecanismo novo no servidor, ramo por versão em cada DTO para sempre; esquecer um ramo repõe a quebra. A S1 resolve no lugar certo.
- **S3 sozinha (1b).** Recusada pelo dono: todo campo novo nos cartões "também disponíveis" esperaria `/api/v2` (sem suporte no gerador, `politica-de-mudanca.md:68`) ou proteção caso a caso.
- **S4. Inverter a ordem de release para mudança só aditiva (1c).** Recusada: muda a ADR 0034:34, e na homologação a publicação dos pacotes e a subida do back são o mesmo push (`docs/engineering/110-versao-0-4-0.md:28`), então a janela continua.
- **S5. Manter (1d).** Recusada: a regra escrita continua errada e o risco fica na lembrança.
- **S1 já, sem S3.** Não cobre a transição: o front em 0.5.0 continua estrito até fixar a versão da S1, e nesse intervalo só o portão avisa.
- **Sinal de objeto fechado (D1), três candidatos:**
  - `additionalProperties: false` da fotografia (texto original desta ADR). Recusado: no modo de saída o Zod o escreve também em objeto `strip`; O17 e S12 o têm, e todo campo opcional novo de `schemas.ts` viraria incompatível (A1 do review E1.327).
  - Fotografar em `io: 'input'`, onde só o objeto estrito leva `additionalProperties: false`. Recusado: muda o sentido de toda fotografia (o classificador é de saída, `fotografias.ts:51-52`): campo com `default` vira opcional, `pipe` e `transform` mostram o tipo de entrada; refotografa os 71 resultados e os eventos e mexe em classificações que hoje estão certas.
  - Marca escrita à mão em cada schema fechado (`.meta`). Recusado: depende de lembrar em cada `.strict()` novo; a marca derivada do `catchall` pelo gerador cobre `fechado`, `.strict()` e `z.strictObject` sem ninguém escrever nada.

## Consequências

- **Melhora:** o portão para de chamar de compatível o que derruba o front; a ADR 0007 §32 passa a ser verdadeira para os consumidores com a S1; o front deixa de perder cartão ou filtro a cada versão do back.
- **Piora durante a transição:** todo campo novo em objeto fechado exige aceite na v1 com a A1 provada (o servidor não emite a chave até o front fixar a versão) ou `/api/v2`. O K-545 (C3) já segue esse molde. Mais trabalho por campo até D5.
- **Custo da S3:** uma palavra-chave nova nas fotografias (`x-fechado`), gerada; a primeira geração regrava as fotografias dos objetos estritos (resultados de `tambem.ts`, PV1 e os eventos que tiverem objeto estrito) num `docs:fotografar` sem aceite. As fotografias de `schemas.ts` sem objeto estrito não mudam.
- **Custo da S1:** uma função (`paraLeitura`) e os mapas derivados por ela; o teste que garante que as duas formas têm as mesmas chaves; troca de import no front.
- **A manter:** o servidor sempre estrito; a tela só recebe `r.data`; a S1 numa versão sem outra chave nova em objeto fechado que o front ainda recuse (desvio de 2026-11-24 na D4); o C2 tratado no K-485, fora daqui.
- **Segurança (`R-SEGURANCA`):** gatilho na S1 (controle de campo, inclusive de pessoa, na fronteira do front); o `security-engineer` nomeia o gatilho e dá o parecer antes do cartão K548-4 (S1 nos pacotes; corte no §7 do 112-k548). A S3 e D2 não têm gatilho (só endurecem o portão; a marca `x-fechado` é metadado da fotografia, fora do OpenAPI e da resposta).

## Por que o existente não basta

D1 muda uma regra do classificador e cria uma palavra-chave na fotografia (`x-fechado`), D2 estende o portão a respostas que ele não fotografa e D3 cria uma segunda forma de schema.

- **Política e classificador:** classificam como compatível o campo que derruba o front (`fotografias.ts:170-174`, `politica-de-mudanca.md:19`).
- **`additionalProperties` da fotografia (para a marca nova):** não separa objeto estrito de `strip` no modo de saída (`json-schema-processors.js:409-417`); O17 e S12, sem `.strict()`, o têm (`O17.json:205`, `S12.json:406`, prova por leitura no review E1.327). Sem a marca, a regra da D1 ou acusa todo campo opcional novo de `schemas.ts` ou não acusa nenhum.
- **Fotografias:** só `resultados` e `eventos` (`gerador.ts:112-113`); o C1 estava numa resposta de filtros.
- **Ordem da ADR 0034:** abre a janela em vez de fechá-la, e a homologação publica e sobe o back no mesmo push.
- **e2e do front:** usa a etiqueta igual ao pin; nunca cruza versões.
- **Proteção do K-545:** caso a caso; não cobre mock nem filtros.
- **Evidência de execução:** o C2 quebrou o modo mock da homologação com front e back em 0.5.0 (review do tech-lead, Histórico do pedido 2026-11-22 02:13) sem que o `docs:check` acusasse; o C1 foi publicado na 0.4.0 com o portão verde. A prova de código e de pacote está em 112-k548 §2 e §3 (leitura, sem shell); o oráculo de cada cartão está no critério de parada do 112-k548 e no §7.

## Critério de reversão

- **S3 (D1):** o `web/package.json` da branch publicada do front fixa `@metricas-dspd/contratos` numa versão igual ou maior que a que trouxe a S1, e o `web` do monorepo, se ainda existir (lê o pacote por `workspace:*`, `web/package.json:24`), valida com as formas de leitura na `main` (K548-6b mesclado). A partir daí vale D5.
- **S1 (D3):** aparece consumidor da API fora do `web` do monorepo e do front separado (busca em `docs/api/` não vazia, A2 da política) que precise da recusa estrita, ou o `security-engineer` mostra um caminho em que o front exibe chave que não está no schema de leitura. A S1 volta (o front lê com a forma estrita) e a S3 fica.

## Leituras

| Data       | Medida                                                                                                                                                                   | Veredito (manter, ajustar, reverter) |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------ |
| 2026-11-22 | Pin do front publicado e da homologação: 0.5.0 (Histórico 01:40). Versão com a S1: ainda não existe. S3 não implementada. Parecer de segurança: pendente                 | manter                               |
| 2026-11-22 | Review E1.327: `additionalProperties: false` em O17 e S12, que não são `.strict()` (`O17.json:205`, `S12.json:406`); sinal da D1 trocado pela marca `x-fechado` (E1.328) | ajustar (feito)                      |
| 2026-11-24 | 0.6.0 com C2 e S1 (K548-4); front da `develop` e da homologação na 0.6.0, aceita o C2; S1 do front (K548-6a) sobre a 0.6.0; K548-5 dispensada (desvio da D4)             | ajustar (feito)                      |
| 2026-12-22 | Pin do front publicado contra a versão da S1; consumidores em `docs/api/`; parecer do `security-engineer`                                                                | pendente                             |
