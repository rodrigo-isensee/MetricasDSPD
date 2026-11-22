---
tipo: roteiro
contrato: 0
pedido: 112-prontos-e-recomendados
estado: roteiro escrito sem rodar; execução por cartão (K548-1, 2, 4, 5, 6a, 6b) quando o código chegar
commit_conferido: 810754a263b336a317364cad56fe3b41ee826a53
data: 2026-11-22
---

# Roteiro de QA: K-548, S3 (portão acusa campo novo em resposta fechada) e S1 (front lê com `paraLeitura`)

Este arquivo é um roteiro de teste, não um parecer: nada foi rodado (E1.459, K548-7). `commit_conferido` é a base da develop em que o roteiro foi escrito; cada cartão de código ganha o seu parecer em `docs/qa/112-k548-<cartão>.md` sobre o commit dele, com a saída real. Fontes: `docs/architecture/112-k548-contrato-strict.md` (§7 e "Critério de parada"), `docs/architecture/adr/0036-campo-novo-em-resposta-fechada.md` (D1 a D5), `docs/security/112-k548-s1.md` (R1 a R6, AB1 a AB7; branch `docs/112-k548-3-seguranca`, commit `7186cf13`). O plano nasce da especificação, sem ler o código do autor: quando o código chegar, a primeira tarefa é conferir o diff contra a lista de obrigações abaixo e completar as bordas que ele revelar.

## Escopo

Cobre: K548-1 (marca `x-fechado` e ramo "campo novo em objeto fechado"), K548-2 (fotografias `respostas/*`), K548-4 (`paraLeitura` e formas de leitura), K548-5 (prova de versão por diff de fotografias), K548-6a e K548-6b (front lendo com a forma de leitura) e o cruzamento de versões que o e2e não faz.

Não cobre: K548-8 (volta da S3, só quando o critério de reversão for observado), K-551 (trava de versão), K-485 (publicação da 0.6.0), decisão de política (texto de `politica-de-mudanca.md`, do arquiteto), parecer de segurança (do `security-engineer`; aqui só os testes dos casos de abuso). Não declara "seguro" (`R-SEGURANCA`).

Regra de teste: todo teste nasce de uma obrigação nomeada (classe do critério de parada, `R1` a `R6` ou `AB1` a `AB7`); uma amostra por classe de equivalência mais a fronteira; sem `skip`. Fotografias de entrada são as **reais** (O19 de `tambem.ts`, O17 de `schemas.ts`), nunca JSON escrito à mão.

## Regras de execução (carga e cópia)

- Antes de rodar qualquer coisa: `uptime`; só rodar com a carga de 1 minuto abaixo de 4. Nunca `pnpm run pronto` inteiro. vitest com `--maxWorkers=2` (ou `--pool=forks --poolOptions.forks.maxForks=2`), e2e com `--workers=1`. Rode só o arquivo do cartão.
- Mutante só numa cópia: `D=$(mktemp -d) && git archive <commit> | tar -x -C "$D"`, com `node_modules` por links para a instalação de outra worktree que parta da develop (não do checkout principal, que está em branch antiga); aplica-se o `de`/`para` na cópia, roda o teste nomeado, apaga a cópia. Nunca mutar a worktree. Sem `git stash`.
- Vermelho antes do verde (`R-QA`): para cada teste novo, rodar contra a base do cartão (cópia por `git archive <Base-sha>` mais os arquivos de teste do commit) e colar a falha observada no parecer. A saída 0 sem falha prévia não prova nada.
- A suíte inteira é do CI: o parecer cita o check-run `bateria` do mesmo sha, não o `.verde` local.

## Obrigações e cenários

Legenda de fronteira: **F** = fronteira que o teste guarda.

### K548-1: S3 no classificador (`tools/docs-contratos`)

| ID | Obrigação (origem) | Cenário | Esperado | F | Prioridade |
| --- | --- | --- | --- | --- | --- |
| CT-01 | `marca-fechado` (parada; ADR 0036 D1) | `paraJsonSchema` de `z.object({a}).strict()`, de `z.strictObject({a})` e de `z.object({a})` | as duas primeiras com `"x-fechado": true`; a terceira sem a chave | objeto `strip` não leva a marca (`additionalProperties:false` do modo de saída não é sinal) | Alta |
| CT-02 | `marca-fechado` com fotografia real | fotografia gerada de O19 e de O17 | O19 com a marca na raiz (e em todo objeto estrito); O17 sem a marca em nenhum nó | objeto fechado vs aberto, em dados reais | Alta |
| CT-03 | `campo-novo-fechado` (D1) | `classificar` com O19 real (antiga, com a marca) e a mesma com uma propriedade **opcional** a mais na raiz (nova) | `incompativeis` contém "campo novo em objeto fechado"; `compativeis` não traz o campo | campo opcional mínimo (um só campo, opcional) | Alta |
| CT-04 | idem, aninhado | a propriedade opcional entra num objeto filho (item de array) com a marca | incompatível, mesma mensagem | nível aninhado | Média |
| CT-05 | `campo-novo-aberto` (D1; defeito do review E1.327) | O17 real (sem a marca) com uma propriedade opcional a mais | `incompativeis` vazio e `compativeis` com "campo novo opcional" | objeto aberto continua compatível, mesmo com `additionalProperties:false` | Alta |
| CT-06 | campo novo **obrigatório** em objeto fechado | O19 com propriedade obrigatória a mais | incompatível (já era; a mensagem pode ser a antiga ou a nova, o teste afirma só a classe) | obrigatório não regride | Média |
| CT-07 | `evento-fechado` (D1: "não vale para `eventos/*`") | fotografia do grupo `eventos` com a marca e campo opcional novo | compatível | grupo `eventos` isento | Alta |
| CT-08 | `marca-removida` (D1) | antiga com `"x-fechado": true`, nova sem a marca no mesmo nó | incompatível | `true` → ausente | Alta |
| CT-09 | marca adicionada (D1) | antiga sem a marca, nova com a marca | compatível, só pede `docs:fotografar` | ausente → `true` | Média |
| CT-10 | diff das fotografias regravadas (K548-1 prova) | `git diff` das fotografias entre base e commit | só linhas `+ "x-fechado": true`; nenhuma fotografia de objeto só-`strip` muda; `pnpm run docs:check` verde | regravação sem efeito colateral | Alta |
| CT-11 | ramo isolado (D1 "ramo próprio e nomeado"; D5) | ler o diff: o ramo está numa função ou opção nomeada | tirar só o ramo faz CT-03 cair e CT-05, CT-07, CT-09 continuarem verdes | volta D5 é um PR pequeno | Média |

Mutantes indicados (K548-1), um por linha de guarda; cada um na cópia por `git archive`, com o teste que deve cair:

| ID | Mutante | Cai |
| --- | --- | --- |
| MU-01 | tirar o ramo "campo novo em objeto fechado" do classificador | CT-03, CT-04 |
| MU-02 | tirar o `override` de `paraJsonSchema` (a marca nunca é escrita) | CT-01, CT-02, CT-03 |
| MU-03 | regra lida do `additionalProperties` em vez da marca | CT-05 |
| MU-04 | `x-fechado` fora de `ESTRUTURAIS` (remoção da marca passa a compatível) | CT-08 |
| MU-05 | ramo novo sem a exceção do grupo `eventos` | CT-07 |
| MU-06 | marca só na raiz (não desce aos objetos aninhados) | CT-02, CT-04 |

### K548-2: fotografias das outras respostas

| ID | Obrigação | Cenário | Esperado | F | Prioridade |
| --- | --- | --- | --- | --- | --- |
| CT-12 | D2 (grupo `respostas/*`) | gerador escreve e lê `respostas/<nome>` para `opcoesFiltroFluxoSchema`, `opcoesFiltroSustentacaoSchema`, `referenciaSchema`, `semDadoRealSchema` e as respostas de coletas, apontamento e PV1 | um arquivo por nome, lido de volta igual; guarda de suíte vazia: afirma o mínimo de nomes (hoje 7, margem 1) | pasta ou lista vazia derruba o teste, não passa em silêncio | Alta |
| CT-13 | caso C1 (`recorte` em `GET /filtros/acelerato`) | `avaliarFotografias` com `recorte` opcional acrescentado a `opcoesFiltroSustentacaoSchema` | incompatível "campo novo em objeto fechado" (o caso que já foi ao ar) | primeiro caso real publicado | Alta |
| CT-14 | regex de `aceitas.json` aceita o grupo | aceite para `respostas/<nome>` | aceito; grupo inventado (`respostas2/x`) recusado | grupo desconhecido | Média |
| CT-15 | marca nas respostas | as fotografias iniciais já têm `"x-fechado": true` nos objetos `.strict()`; `pnpm run docs:check` verde | verde sem aceite | n/a | Alta |

Mutante MU-07: tirar `respostas` de `GRUPOS` (`gerador.ts`) derruba CT-12 e CT-13.

### K548-4: `paraLeitura` e formas de leitura (`packages/contratos`), gatilho de segurança

Estes testes são da S1 e dos casos de abuso do parecer de segurança; os que a segurança já pediu como requisito do autor (R1 a R6) o QA reexecuta e confere que o oráculo do autor os cobre, sem duplicar o mesmo comportamento (um teste por comportamento).

| ID | Obrigação | Cenário | Esperado | F | Prioridade |
| --- | --- | --- | --- | --- | --- |
| CT-20 | `leitura-tolerante` (parada) | para cada id de `SCHEMAS_RESULTADO` e cada resposta fechada, o corpo de exemplo mais uma chave extra | forma de leitura aceita e devolve sem a chave; forma estrita recusa | todos os ids (guarda: afirma mínimo de ids, N de hoje menos 1) | Alta |
| CT-21 | R2 / AB2 (chave em todo nível) | **gerador**: percorre cada schema e injeta chave extra em cada objeto alcançável: raiz, item de array, ramo de `discriminatedUnion` e de `union`, objeto dentro de `optional` e de `nullable` | leitura aceita e sai sem a chave em todos os níveis; estrita recusa | nível aninhado e cada tipo de contêiner | Alta |
| CT-22 | forma de leitura (K548-4 prova) | `paraJsonSchema` das duas formas | iguais depois de tirar `x-fechado`; a estrita tem a marca em todo objeto que tinha; a de leitura não tem marca em nenhum nó (sem a marca do K548-1 o teste não prova nada: confirma que ela existe antes de comparar) | marca presente no insumo | Alta |
| CT-23 | D3 nó desconhecido | `paraLeitura` de um schema com nó de tipo que ela não conhece | lança erro | "nenhum objeto fica estrito por esquecimento" | Alta |
| CT-24 | R1 / AB3 (refinamento preservado: A5 de `apontamento.ts:443`) | apontamento com `nomesReais:false` e um rótulo de pessoa fora dos fixos | leitura recusa (como a estrita) | refinamento do nó raiz | Alta |
| CT-25 | R1 / AB4 (A10 da PV1: `schemas.ts:1554`) | PV1 com consolidado menos as áreas publicadas igual a 1 (e a 2) | leitura recusa | fronteira 1 e 2 recusadas; 0 e ≥3 aceitos | Alta |
| CT-26 | R1 (coerência de `n` da PV1: `schemas.ts:1460`, `:1541`) | `n` incoerente | leitura recusa | coerência de contagem | Média |
| CT-27 | R3 / AB5 (servidor segue estrito) | uma rota por fonte lida pelo front (métricas, filtros, referência, critérios, estado, coletas, apontamento): o handler devolve chave extra `email` | 500 `INTERNAL_ERROR`, corpo sem a chave | cada rota de saída | Alta |
| CT-28 | R3 (proibição de import) | busca em `server/` por `paraLeitura` e `_LEITURA`, com guarda de suíte vazia (afirma que lê ao menos N arquivos de `server/src`) | nenhuma ocorrência | `server/` não importa a leitura | Alta |
| CT-29 | R4 (leitura nunca aberta) | percorre a forma de leitura: nenhum nó com `catchall` diferente de ausente (nem `unknown`, `passthrough` nem `loose`); objeto com chave fora do `shape` reprova se o nó for estrito | zero nós abertos | n/a | Alta |
| CT-30 | R6 / AB6 (`estado` reservado) | resultado de cada id de `SCHEMAS_RESULTADO` com a chave extra `estado:'sem-dado-real'` mais `metrica` e `motivo` válidos | estrita do servidor: 500; nas duas formas nenhum DTO de resultado declara `estado` | discriminante de `semDadoReal` | Alta |
| CT-31 | AB7 (chave de protótipo) | resposta com `__proto__` e `constructor` como chave extra, valor objeto, pela forma de leitura | chave descartada; `Object.prototype` intacto (`({}).polluido === undefined`) | chave perigosa | Alta |
| CT-32 | AB1 (no pacote) | métrica com `nome` extra na raiz | sai sem `nome` | n/a | Média |
| CT-33 | `openapi:verificar` e `docs:check` | rodar os dois scripts | verdes sem mudança de fotografia | OpenAPI inalterado | Alta |

Mutantes indicados (K548-4):

| ID | Mutante | Cai |
| --- | --- | --- |
| MU-10 | `paraLeitura` = identidade | CT-20, CT-22 |
| MU-11 | `paraLeitura` só troca a raiz | CT-21 |
| MU-12 | servidor passa a usar a forma de leitura | CT-27 |
| MU-13 | reconstruir o objeto por `z.object(shape)` (perde `checks`) | CT-24, CT-25, CT-26 |
| MU-14 | nó desconhecido devolvido sem erro | CT-23 |
| MU-15 | strip só em `union`, não em `discriminatedUnion` (ou o inverso) | CT-21 |
| MU-16 | `catchall` de leitura vira `unknown` (aberto) | CT-29, CT-31 |

(MU-01 a MU-07 e MU-10 a MU-16 somam 14 mutantes; o `forge-mutante` do Forge aceita até 16 por spec. No projeto a execução é por cópia à mão, como nas regras de execução.)

### K548-6a e K548-6b: front lê com a forma de leitura (repositório do front e `web` do monorepo), gatilho de segurança

| ID | Obrigação | Cenário | Esperado | F | Prioridade |
| --- | --- | --- | --- | --- | --- |
| CT-40 | AB1 (K548-6) | `HttpFonteMetricas` com `fetch` falso: métrica com chave extra `nome` na raiz | cartão aparece (sem `RESPOSTA_INVALIDA`); objeto entregue à tela não tem `nome` | raiz | Alta |
| CT-41 | por fonte (K548-6a prova) | `fetch` falso, resposta com chave extra, para cada fonte: métricas, filtros, referência, critérios, estado, coletas, apontamento | todas exibem; nenhuma entrega a chave | cada fonte (mínimo de fontes afirmado) | Alta |
| CT-42 | AB1 (exportação) | a chave extra `nome` passa pela fonte e chega à exportação (`exportar/modelo.ts`) | arquivo exportado sem a coluna `nome` | sorvedouro genérico (`Object.entries`) | Alta |
| CT-43 | AB3 no front | apontamento com `nomesReais:false` e rótulo fora dos fixos, pela fonte do apontamento (`api.ts`) | `RESPOSTA_INVALIDA`; nenhum rótulo aparece na tela | refinamento preservado até a tela | Alta |
| CT-44 | R5 (só `r.data`) | buscar chamadas de rede e leitura de corpo no `web`: só `HttpFonteMetricas.buscar` e `criarFonteHttpApontamento().buscar` | os dois pontos continuam únicos, devolvem só `r.data`, não registram o corpo, e no erro leem só `error.code`; guarda: afirma que acha os dois pontos | ponto novo de leitura reprova | Alta |
| CT-45 | resposta que a estrita já recusava continua recusada | `fetch` falso com tipo errado em campo conhecido, e com campo obrigatório ausente | `RESPOSTA_INVALIDA` | strip não afrouxa tipo nem obrigatório | Alta |
| CT-46 | R6 no front | resposta de resultado com `estado` extra e `semDadoReal` | decisão `'estado' in r` não é enganada por chave extra de resultado | discriminante | Média |
| CT-47 | falha de rede e HTTP não-2xx | `fetch` rejeita; HTTP 500 com corpo contendo chave de pessoa | erro de rede/HTTP; corpo não vai à tela nem ao log (só `error.code` texto) | corpo de erro | Média |
| CT-48 | comentário de `HttpFonteMetricas.ts:38-40` (falso hoje) | ler o texto após a mudança | diz a verdade sobre o descarte | n/a | Baixa |

Mutante MU-20 (6a e 6b): voltar ao mapa estrito em `HttpFonteMetricas` derruba CT-40 e CT-41; MU-21: `buscar` do apontamento volta à estrita derruba CT-43 (no sentido inverso: derruba o teste de chave extra do apontamento). MU-22: a tela recebe o corpo bruto em vez de `r.data` derruba CT-40 e CT-42.

### K548-5: prova de versão

| ID | Obrigação | Cenário | Esperado | Prioridade |
| --- | --- | --- | --- | --- |
| CT-50 | D4 | diff de `docs/contratos/snapshots/resultados/*` e `respostas/*` entre a etiqueta da versão publicada anterior e o corte | nenhuma propriedade nova num nó com `"x-fechado": true`; se a etiqueta anterior não tem a marca, conferir contra o `.strict()` do código daquela etiqueta; o C2 (`semEntradaNoCompromisso`, E6) conta | Alta |
| CT-51 | D4 (portão sozinho não prova) | o QA confere que o C2 não gerou aceite e está no diff | se o C2 estiver no corte, a S1 vai na versão seguinte | Alta |

## Cruzamento de versões que o e2e não faz

O e2e do front sobe a API com a mesma etiqueta do pin (ADR 0034 item 8); então nunca cruza versões e não prova a S1. Cruzamento manual ou por script, uma vez por corte, em ambiente local (carga abaixo de 4; e2e com 1 worker, ou `fetch` real contra um servidor mock):

| ID | Cenário | Esperado | Prioridade |
| --- | --- | --- | --- |
| CV-01 (controle negativo) | front antigo (pin pré-S1, estrito) contra API da develop com chave nova em objeto fechado (um dos casos C1/C2/C3) | `RESPOSTA_INVALIDA` no cartão ou filtro afetado (prova que o cruzamento enxerga a quebra) | Alta |
| CV-02 (S1) | front com o pin do K548-5 e a S1 contra API N+1 que emite uma chave a mais em cada fonte lida | cartão e filtros aparecem; sem `RESPOSTA_INVALIDA`; a tela e a exportação sem a chave | Alta |
| CV-03 (servidor estrito) | a mesma API N+1 consultada por curl/`fetch` direto com handler emitindo chave não declarada | 500 `INTERNAL_ERROR` (o servidor não afrouxou) | Alta |
| CV-04 (modo mock) | CV-02 e CV-03 no mock da homologação (os dois modos passam pela mesma rota) | mesmo resultado nos dois modos | Média |
| CV-05 (front e API iguais) | front S1 contra API da mesma etiqueta (o que o e2e já faz) | verde; a S1 não muda o caminho feliz | Média |

Dados: fotografias reais (O19, O17), corpo de exemplo de cada id de `SCHEMAS_RESULTADO`, chaves extras `nome`, `email`, `estado`, `__proto__`, `constructor`. Sem dado real de pessoa; sem `.env`.

## Casos de abuso (AB1 a AB7) e onde cada um é testado

| AB | Cartão | Teste |
| --- | --- | --- |
| AB1 | K548-4, K548-6a/6b | CT-32, CT-40, CT-42 |
| AB2 | K548-4 | CT-21 |
| AB3 | K548-4, K548-6a/6b | CT-24, CT-43 |
| AB4 | K548-4 | CT-25 |
| AB5 | K548-4 | CT-27 |
| AB6 | K548-4 | CT-30 |
| AB7 | K548-4 | CT-31 |

R1 a R6: R1 = CT-24 a CT-26 e MU-13; R2 = CT-21; R3 = CT-27, CT-28, MU-12; R4 = CT-29, MU-16; R5 = CT-44; R6 = CT-30, CT-46.

## Acessibilidade

A S3 e a S1 não mudam interface: nenhuma tela nova. Verificação própria: o front S1 não muda DOM nem rótulo nos fluxos de CV-02 e CV-05 (cartão com a chave extra se parece com o cartão sem ela). Sem violação nova da verificação automática WCAG 2.2 AA nas telas dos fluxos principais, e navegação só por teclado sem mudança. Se o `ux-designer` não vê interface mudada, `n/a`.

## Dados e ambiente de teste

Worktree por cartão, base da develop, com `node_modules` por link de outra worktree; Node e pnpm do projeto. vitest com no máximo 2 workers, e2e com 1. Nenhuma credencial; nenhum acesso ao BusinessMap nem ao Acelerato.

## Pronto do QA por cartão (parecer)

Cada parecer traz: a tabela critério → teste → resultado com a coluna "fronteira protegida"; a saída de `vermelho antes do verde` (o comando e a falha observada, na base do cartão); a saída dos mutantes MU do cartão (sobrevivente bloqueia até virar teste ou equivalente aceito); o check-run `bateria` do mesmo sha; o diff do cartão conferido contra esta lista (escopo que mudou invalida o plano). Parecer só aprova com todos os CT de prioridade Alta passando, nenhum bug crítico ou alto aberto e nenhum mutante sobrevivente.

## Resultado da execução

Pendente: nenhum teste foi rodado (carga da máquina acima de 4 e sem código dos cartões na develop). Ordem de execução: K548-1 antes do K548-2 (o oráculo do K548-2 depende da marca); K548-4 depois do parecer de segurança (já aprovado); K548-6b depois do K548-4 na develop; K548-6a depois de a versão do K548-5 estar publicada.
