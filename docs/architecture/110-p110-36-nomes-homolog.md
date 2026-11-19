---
tipo: plano-tecnico
contrato: 0
pedido: 110-ship-to-production
estado: proposta
adrs: [0020, 0018]
agentes: [node-backend, devops-engineer, security-engineer]
gatilhos_seguranca: []
---

# 110 - Desenho da P-110-36: nome da pessoa na aba Apontamento da homologação, só para a rede interna (E2.276)

Pedido 110-ship-to-production. Desenho para o `node-backend` (guarda e conferência por pedido), o `devops-engineer` (ficha, proxy e smoke) e o `security-engineer` (leitura por delta antes do código). Nada foi implementado, executado ou commitado; esta sessão não tem shell, então nenhum teste foi rodado e nenhum `git show` foi feito: o código foi lido na worktree `~/MetricasDSPD-wt/105-k412-porte` (mesmo conteúdo da `develop`, segundo o Jarvis).

Decisões do dono que este desenho segue (pedido 110, `## Decisões do usuário`):
- **P-110-36 = A (2026-11-19 08:19):** nome da pessoa na aba Apontamento em homologação, ligado já, com acesso restrito à rede interna; login pelo AD não precisa agora; revê a P-1 do pedido 059 (2026-11-01: nome real só na máquina do dono ou na rede local sob controle dele).
- P-110-14 (sem login, sistema só na rede interna, SSO depois), P-110-27 = A (`APONTAMENTO_HOSTS`, comparação exata), P-110-28 (nomes oficiais de homologação e produção), P-110-13 e P-110-11 (VM provisória) e P-110-1 (Kubernetes do DevOps).
- ADRs base: 0020 revisão 4 (R4-5, interruptor e guarda) e revisão 7 (R7-4, regra que hoje recusa o nome com `APONTAMENTO_HOSTS`); 0018 revisão 1 (RV1-1, "nomes de pessoa desligados" nos ambientes compartilhados).

**Escopo da decisão.** Só **homologação**. Produção continua com `APONTAMENTO_NOMES=0` (a P-110-36 não fala de produção; a P-1 segue valendo lá até o dono decidir). CI e máquina do dono: sem mudança.

**Afrouxa?** Sim, "P-1 do pedido 059" e "ADR 0020 R7-4 (regra E2.86, achado A2 bloqueante da segurança)": o nome real passa a sair num ambiente servido por nome DNS. Decidido pelo dono (P-110-36 = A). Nada em `docs/regras/` muda; `tests/config.json` não muda; o teste de controle `server/tests/apontamento-config.test.ts:148-155` (R7-4) é **trocado** (seção 4), o que é afrouxamento de controle já coberto por essa decisão.

## 0. O que existe hoje (lido no código)

| Ponto | Onde | Efeito para a P-110-36 |
|---|---|---|
| Guarda de escuta (R4-5) | `server/src/plataforma/config.ts:63-67` | Com `APONTAMENTO_NOMES=1`, exige `HOST` em loopback, `APONTAMENTO_REDE_LOCAL` ou `0.0.0.0` com `APONTAMENTO_PUBLICACAO_LOOPBACK=1`. No cluster a API escuta `0.0.0.0` sem a flag: recusa. |
| Regra R7-4 | `server/src/plataforma/config.ts:68-71` | `APONTAMENTO_NOMES=1` com `APONTAMENTO_HOSTS` preenchida recusa a partida, qualquer que seja `HOST`. É o bloqueio direto da P-110-36. Teste: `server/tests/apontamento-config.test.ts:148-158`. |
| Interruptor por processo | `server/src/entradas/api.ts:18`, `rotas.ts:74` | `nomesReais` é um booleano fixo da partida; não há decisão por pedido. |
| IP do cliente | `server/src/app.ts:60-66` (sem `trustProxy`); `rotas.ts:62` lê só `Host` e `Origin` | A API vê como endereço de origem o **socket**, que atrás do nginx do front é o IP do contêiner ou pod do front, nunca o do navegador. |
| Repasse pelo nginx | `docker/web/nginx.conf:5` | Repassa `Host` e `X-Request-Id`; **não** repassa `X-Forwarded-For`. O front já está no repositório próprio (P-110-3); o template de lá (`API_UPSTREAM`) segue a mesma linha (ficha, linha 64). |
| Compose de produção | `docker-compose.prod.yml:44-45` | `APONTAMENTO_NOMES: "0"` fixo e `APONTAMENTO_PUBLICACAO_LOOPBACK: "1"`; não passa `APONTAMENTO_HOSTS`. |
| Ficha do DevOps | `docs/devops/110-ficha-implantacao.txt:42,49,62,75` | `APONTAMENTO_NOMES: 0` nos dois ambientes; homologação real é `metricas-dspd.homol.redeunifique.com.br`, 2 réplicas de api e de web, "sem allowlist de IP". |

Onde roda a homologação: a ficha (réplicas, Service, ConfigMap, proxy do DevOps) e o 421 de 2026-11-18 (ADR 0020 R7, "num cluster atrás de um nome DNS interno") mostram a homologação real no ambiente do DevOps, com cadeia **proxy do DevOps (ingress) → nginx do front → api**. O `docs/devops/110-homologacao-vm.md` descreve a homologação da VM provisória com dados fictícios, sem a rota da aba (`docker-compose.homolog.yml` não monta `PG_APONTAMENTO_URL`; teste em `apontamento-config.test.ts:73`): lá a P-110-36 não tem efeito. Suposição S1 (a confirmar pelo Jarvis com o dono, não é regra de negócio): "homologação" na P-110-36 = o ambiente de `metricas-dspd.homol.redeunifique.com.br`.

## 1. O que muda na guarda e onde se confere a origem

### 1.1 Onde se confere: decisão

| Opção | O que vê | Confiável? | Escolha |
|---|---|---|---|
| (a) IP do socket na API | IP do nginx do front (pod ou contêiner), sempre interno | **Não**: passaria sempre, inclusive para quem vem de fora. Falha aberta. | Rejeitada como controle único; usada só como primeiro salto da cadeia (b). |
| (b) `X-Forwarded-For` lido **da direita para a esquerda**, pulando só os saltos declarados em `APONTAMENTO_PROXIES` | O endereço que o **primeiro proxy nosso** viu na conexão (o cliente real, se nada antes dele fizer NAT) | Sim, com as condições da 1.3. O que o cliente escreve no cabeçalho fica à esquerda e nunca é alcançado. | **Escolhida** (controle na aplicação, testável no repositório). |
| (c) Allowlist de origem no proxy do DevOps (ex.: `whitelist-source-range` no ingress) | IP real na borda | Sim, se a borda vê o IP real; mas fica fora do repositório, sem teste nosso, e controla o alcance do sistema inteiro, não o nome. A ficha diz hoje "sem allowlist de IP". | **Complementar** (defesa em profundidade, pedida ao DevOps na seção 2), não substitui (b). |
| (d) `X-Real-IP`, `Forwarded` ou `X-Forwarded-Host` | Valor único escrito por um proxy | `X-Real-IP` só é confiável se **todo** salto o sobrescreve; um salto que só repassa leva o valor do cliente. Segundo caminho de comparação, como a alternativa (d) da R7. | Rejeitada; a API ignora esses cabeçalhos. |
| (e) Ligar `trustProxy` do Fastify | `req.ip` global | Muda `req.ip`, `req.hostname` (passa a ler `X-Forwarded-Host`) e o log de todas as rotas; o IP do cliente iria ao log padrão (dado pessoal). | Rejeitada; a conferência é local ao módulo da aba. |

### 1.2 Variáveis novas (só a `api` lê; não são segredo; por ambiente, no ConfigMap do DevOps)

- `APONTAMENTO_REDE_INTERNA`: lista de faixas CIDR IPv4 separadas por vírgula (ex.: `10.0.0.0/8,192.168.0.0/16`, valores reais da rede da empresa, fornecidos pelo DevOps). Cada faixa precisa estar **inteira** dentro de 10.0.0.0/8, 172.16.0.0/12 ou 192.168.0.0/16. Recusa na partida, sem ecoar valor: item vazio, IP sem prefixo, prefixo fora de 0-32, `0.0.0.0/0`, faixa pública ou parcialmente pública, IPv6, nome DNS. Espaços em volta de cada item são aparados (como a R7-2).
- `APONTAMENTO_PROXIES`: lista de faixas CIDR IPv4 dos **saltos de proxy nossos e do DevOps** entre a borda e a API (rede de pods do ingress e do front no cluster; sub-rede fixa da rede do Compose na VM). Mesmas regras de forma e privadas; prefixo mínimo proposto `/16` (ponto S-3 da seção 5: o `security-engineer` confirma com a rede de pods real).
- As duas juntas ou nenhuma (mesmo padrão do webhook, `config.ts:72-74`).

Faixas são comparadas com `net.BlockList` do Node (`addSubnet`, `check`), sem dependência nova. Endereço IPv4 mapeado em IPv6 (`::ffff:a.b.c.d`) é normalizado para IPv4 antes; qualquer outro IPv6 conta como **fora**.

### 1.3 Guarda de partida (substitui a regra da R7-4 em `config.ts:68-71`)

Com `APONTAMENTO_NOMES=1`:
1. **Sem `APONTAMENTO_HOSTS`** (máquina do dono): nada muda; vale a guarda de escuta da R4-5 (`config.ts:63-67`). Se as duas listas novas estiverem declaradas, a conferência por pedido (1.4) também vale.
2. **Com `APONTAMENTO_HOSTS`** (ambiente compartilhado): a partida exige `APONTAMENTO_REDE_INTERNA` **e** `APONTAMENTO_PROXIES` declaradas e não vazias. Faltando uma, ou vazia, a partida é recusada com mensagem fixa que cita só os nomes (`APONTAMENTO_NOMES=1 com APONTAMENTO_HOSTS exige APONTAMENTO_REDE_INTERNA e APONTAMENTO_PROXIES`). Com as duas, a guarda de escuta da R4-5 **não** se aplica (no cluster a API escuta `0.0.0.0`; o perímetro passa a ser a conferência por pedido).
3. Uma das duas listas sem a outra recusa a partida (com o interruptor ligado ou desligado).

Com `APONTAMENTO_NOMES=0`, as listas são aceitas e não têm efeito (o rótulo é sempre "Pessoa n"; a rota nem seleciona `responsavel_nome`, `repositorio.ts:79`).

### 1.4 Conferência por pedido (no módulo `server/src/modulos/apontamento/`, arquivo novo vizinho de `hosts.ts`)

Assinatura de referência (o `node-backend` fixa a forma final):

```ts
export type RedeDaAba = { interna: BlockList; proxies: BlockList };
/** true só se o endereço real do cliente está na rede interna. Qualquer dúvida = false (nome oculto). */
export function clienteNaRedeInterna(ipDoSocket: string | undefined, xff: string | string[] | undefined, rede: RedeDaAba): boolean;
```

Algoritmo (falha fechada em todo desvio):
1. Cadeia = `[ipDoSocket, ...itens do X-Forwarded-For da direita para a esquerda]` (cabeçalho repetido: o Node já junta com vírgula; se chegar array, juntar na ordem).
2. Mais de 10 itens, item vazio ou item que não seja IPv4 válido (após normalizar `::ffff:`) → `false`.
3. Percorrer a cadeia: enquanto o endereço estiver em `APONTAMENTO_PROXIES`, seguir para o próximo; o **primeiro** endereço fora de `APONTAMENTO_PROXIES` é o cliente → resultado = `interna.check(cliente)`.
4. A cadeia acabou só com proxies (pedido do próprio proxy ou nginx do front sem repassar `X-Forwarded-For`) → `false`.

Na rota (`rotas.ts:74`): `nomesReais = deps.nomesReais && (deps.rede === undefined || clienteNaRedeInterna(req.raw.socket.remoteAddress, req.headers['x-forwarded-for'], deps.rede))`. Lê o socket cru, independente de `trustProxy`.

Comportamento visível: de dentro da rede interna, nome real; de fora (ou com a cadeia mal configurada), a aba responde **200 com "Pessoa n"**, igual a hoje, sem erro nem aviso que revele a regra. A validação de `Host` e `Origin` (421) vem antes e não muda. `Cache-Control: no-store` já vale para toda resposta do módulo (`rotas.ts:56-59`), então uma resposta com nome não é servida a outro cliente por cache.

Log: nenhum IP vai ao log (é dado pessoal, e o serializador da aba já registra só `MÉTODO /caminho`, `rotas.ts:49`). Quando o interruptor está ligado e o nome é ocultado por origem, uma linha `info` com `{ codigo: 'nome-oculto-fora-da-rede' }`, sem endereço: serve para diagnosticar cadeia mal configurada (o smoke da seção 2 a procura).

### 1.5 O que é confiável atrás do proxy e o que não é

Confiável:
- O endereço de **socket** que cada salto nosso registra ao anexar (`$proxy_add_x_forwarded_for` no nginx: anexa o `$remote_addr` da conexão que ele recebeu). Por isso a leitura é da direita para a esquerda e só pula saltos declarados.
- O IP do socket que a API vê, para dizer se o pedido veio de um proxy declarado.

Não confiável:
- Tudo o que está à **esquerda** do primeiro endereço fora de `APONTAMENTO_PROXIES` (o cliente escreve o que quiser em `X-Forwarded-For`).
- `X-Real-IP`, `Forwarded`, `X-Forwarded-Host`, `X-Client-IP` e congêneres: ignorados.
- O IP de origem que a borda vê **se** houver NAT antes dela (LoadBalancer com `externalTrafficPolicy: Cluster`, SNAT do nó, outro proxy corporativo sem repassar o cliente). Nesse caso todo mundo aparece com um IP interno (o do nó ou do proxy) e a conferência passa para todos, inclusive para quem vier de fora: **falha aberta**. É a condição C-1 da seção 2, que só o DevOps garante e só o smoke de contraprova prova.
- Uma faixa larga demais em `APONTAMENTO_PROXIES` (ex.: `10.0.0.0/8` cobrindo clientes, nós e a borda): se o endereço de NAT cair nela, a leitura pula para o valor escrito pelo cliente. Por isso o prefixo mínimo e a contraprova.

## 2. O que muda no Compose, nos proxies e no roteiro do DevOps

Repositório back-end:
- `docker-compose.prod.yml`: **sem mudança**. Produção continua com `APONTAMENTO_NOMES: "0"` literal (a P-110-36 é só homologação). O teste estático `apontamento-config.test.ts:67-81` continua valendo como está.
- `docker-compose.homolog.yml`: **sem mudança** (dados fictícios, sem a rota da aba).
- `docker-compose.yml` (desenvolvimento): sem mudança obrigatória; o `node-backend` pode passar `APONTAMENTO_REDE_INTERNA` e `APONTAMENTO_PROXIES` por `${VAR:-}` para teste manual, nunca com valor padrão.
- `docker/web/nginx.conf:5`: acrescentar `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` no `location /api/`.
- `.env.example` e `docs/devops/110-env-exemplo-proposto.md`: as duas variáveis novas, comentadas, sem valor.

Repositório front-end (`protheus/metricas-dspd-frontend`, template do nginx com `API_UPSTREAM`): a mesma linha `X-Forwarded-For` no `location /api/`. Dono: `react-frontend` (ou `devops-engineer`, se o template for dele, conforme `docs/devops/110-lote5-imagem.md`, seção 3).

Ficha e roteiro (`docs/devops/110-ficha-implantacao.txt`, dono `devops-engineer`):
- Linha 42: `APONTAMENTO_NOMES`: homologação `1`, produção `0` (deixa de ser um valor só).
- Variáveis novas da `api`, **só em homologação**: `APONTAMENTO_REDE_INTERNA` (faixas da rede corporativa, pela equipe de rede ou DevOps) e `APONTAMENTO_PROXIES` (rede de pods do controlador de ingress e dos pods do front; nunca a faixa dos nós nem a dos clientes).
- Requisitos ao DevOps, por escrito na ficha:
  - **C-1 (bloqueante):** a borda (ingress) vê o IP real do cliente: sem SNAT antes dela (Service do controlador com `externalTrafficPolicy: Local`, ou PROXY protocol do balanceador), ou, havendo proxy corporativo antes, ele repassa o cliente e o IP dele entra em `APONTAMENTO_PROXIES`.
  - **C-2:** a borda não adota como verdade o `X-Forwarded-For` vindo do cliente (no ingress-nginx, `use-forwarded-headers` desligado, salvo se houver proxy corporativo antes e ele estiver na lista) e **anexa** o endereço que viu.
  - **C-3:** o nginx do front anexa (`$proxy_add_x_forwarded_for`), não substitui nem descarta.
  - **C-4 (recomendado):** allowlist de origem no ingress de homologação com as mesmas faixas de `APONTAMENTO_REDE_INTERNA` (opção (c) da 1.1).
- **Smoke de implantação em homologação** (soma-se ao smoke da R7-5, roda a cada implantação e a cada troca das listas):
  - S-A: de uma máquina da rede interna, `GET /api/apontamento` com o `Host` oficial responde 200 e ao menos um rótulo de pessoa não casa com `^Pessoa \d+$` (nome presente). Nenhuma linha `nome-oculto-fora-da-rede` no log da api para esse pedido.
  - S-B (contraprova da cadeia, prova C-1): trocar temporariamente `APONTAMENTO_REDE_INTERNA` por um `/32` com o IP da máquina de quem testa; dessa máquina o nome aparece; de outra máquina da rede interna, todos os rótulos casam com `^Pessoa \d+$`. Se a segunda máquina vir nome, há NAT ou faixa larga em `APONTAMENTO_PROXIES`: o interruptor volta a `0` e o caso volta ao arquiteto. Restaurar a lista ao fim.
  - S-C: de fora da rede interna (rede móvel, sem VPN), o nome do ambiente não responde (critério RV1(i) da ADR 0018).
- `docs/devops/105-implantacao-vm.md:44` ("Deixe `0` no servidor") continua certo para a VM, que é produção provisória; acrescentar uma nota: homologação do DevOps liga com as duas listas, pela ficha.

Ordem de virada: o interruptor só vai a `1` no cofre de homologação depois de (i) código na `develop` com review e QA, (ii) C-1 a C-3 confirmados pelo DevOps, (iii) S-A e S-B verdes com o interruptor ligado numa janela curta acompanhada pelo `devops-engineer`. Se S-B falhar, `APONTAMENTO_NOMES=0` na hora.

## 3. Revisão de texto das ADRs (sem apagar o histórico)

Quem aplica: `software-architect`, na branch da implementação, antes do código ir a review. Os textos abaixo são a proposta; o histórico existente não é editado, só ganha as marcas indicadas.

### 3.1 ADR 0020 (`docs/architecture/adr/0020-protecao-de-pessoa-no-coletor.md`)

Marcas no texto existente (acrescentar ao fim do trecho, sem remover nada):
- R4-5, marcador "Interruptor `APONTAMENTO_NOMES`", depois de "(teste sobre os arquivos de compose de homologação e da CI)": ` **Revisto na revisão 8 (2026-11-19, P-110-36 = A):** a homologação servida por nome DNS liga o nome real só para a rede interna; o texto acima fica para registro e vale para CI, produção e para quem não declara APONTAMENTO_HOSTS.`
- R7-4, ao fim do segundo marcador ("Regra (E2.86 ...)"): ` **Substituída na revisão 8 (P-110-36 = A):** a combinação passa a ser aceita só com APONTAMENTO_REDE_INTERNA e APONTAMENTO_PROXIES declaradas (R8-1).`
- R7 "Decisões do dono", marcador da P-1: ` Revista em 2026-11-19 pela P-110-36 (revisão 8).`

Seção nova, depois da revisão 7:

```markdown
## Revisão 8 (2026-11-19, pedido 110, E2.276): nome real na homologação, só para a rede interna (P-110-36)

Estado da revisão: **vigente por decisão do dono** (P-110-36 = A, 2026-11-19 08:19); pede leitura por delta do `security-engineer` (A manter, Consequências). Desenho: `docs/architecture/110-p110-36-nomes-homolog.md`.

Decisão do dono: "P-110-36: nome da pessoa na aba Apontamento em homologação; A ligar já com acesso restrito à rede interna (recomendado) [...] login pelo ad nao precisa agora; revê a decisão de 2026-11-01 do pedido 059 (P-1 da segurança) → A".

**R8-1. Guarda de partida.** Com `APONTAMENTO_NOMES=1` e `APONTAMENTO_HOSTS` preenchida, a partida exige `APONTAMENTO_REDE_INTERNA` e `APONTAMENTO_PROXIES` (faixas CIDR IPv4, só privadas, nunca `0.0.0.0/0`); sem elas, recusa com mensagem fixa. Com elas, a guarda de escuta da R4-5 não se aplica. Sem `APONTAMENTO_HOSTS`, a R4-5 vale como antes. As duas listas vêm juntas ou nenhuma.
**R8-2. Conferência por pedido.** O nome só sai se o endereço real do cliente, obtido do socket e do `X-Forwarded-For` lido da direita para a esquerda pulando só os saltos de `APONTAMENTO_PROXIES`, estiver em `APONTAMENTO_REDE_INTERNA`. Qualquer desvio (cabeçalho malformado, mais de 10 saltos, cadeia só de proxies, IPv6) oculta o nome ("Pessoa n", 200). Nenhum IP em log ou resposta. `trustProxy` continua desligado.
**R8-3. Proxy (soma-se à R7-3).** A borda vê o IP real (sem NAT antes dela), não adota o `X-Forwarded-For` do cliente e anexa o que viu; o nginx do front anexa. Prova: contraprova `/32` no smoke de implantação.
**R8-4. Onde pode ligar.** Homologação servida por nome DNS, com R8-1 a R8-3. Produção e CI: nunca (P-1 mantida para eles; `docker-compose.prod.yml` com `"0"` literal). Máquina do dono: como na R4-5.
**R8-5. Testes.** Os da seção 4 do desenho.
**Afrouxa?** Sim: P-1 do pedido 059 e a regra da R7-4 (achado A2 da segurança). Decidido pelo dono (P-110-36 = A). Nada em `docs/regras/` nem em `tests/config.json` muda.
**Risco residual.** Sem login, qualquer pessoa da rede interna que chegue ao nome de homologação vê as horas com nome (R4-5, "qualquer máquina da rede local", agora para a rede corporativa inteira); os limites de uso da R4-8 seguem. A conferência depende da cadeia de proxies (R8-3): com NAT antes da borda, ela passa para todos.
**Por que o existente não basta (R8).** `config.ts:68-71` recusa a combinação (teste `apontamento-config.test.ts:148-155`); a API não tem o IP do cliente (`app.ts:60-66` sem `trustProxy`, `nginx.conf:5` sem `X-Forwarded-For`), então nem a guarda de escuta nem a lista de `Host` distinguem rede interna de fora; `APONTAMENTO_REDE_LOCAL` aceita um único IP de escuta, não faixas de cliente.
**Alternativas (R8).** Allowlist só no ingress (fora do repositório, sem teste nosso; fica como camada complementar); `trustProxy` global (muda `req.ip` e o log de todas as rotas); `X-Real-IP` (confiável só se todo salto sobrescreve); manter desligado até o SSO (opção C, preterida pelo dono).
**Critério de reversão (R8).** Rever se: (i) a contraprova `/32` mostrar nome numa máquina fora da lista (NAT ou faixa larga); (ii) teste ou auditoria achar nome em resposta a cliente fora de `APONTAMENTO_REDE_INTERNA` ou IP de cliente em log; (iii) `APONTAMENTO_NOMES=1` em produção ou CI; (iv) o nome de homologação responder de fora da rede interna (ADR 0018 RV1(i)); (v) o login pelo AD entrar (R4-5, R7 e R8 revistas juntas). Em (i) a (iv), o interruptor de homologação volta a `0` na hora e o caso vai ao dono.
```

Linha nova na tabela `## Leituras`:

```markdown
| 2026-11-19 | Revisão 8 (pedido 110, E2.276, P-110-36 = A): nome real na homologação só para a rede interna; guarda R7-4 trocada pela R8-1; conferência por pedido pelo `X-Forwarded-For` com saltos declarados; nenhum código ainda | ajustar (P-1 e R7-4); leitura por delta do security-engineer antes do código; nova leitura depois do smoke S-A/S-B em homologação |
```

### 3.2 ADR 0018 (`docs/architecture/adr/0018-ambiente-de-homologacao.md`)

Marca no texto existente:
- Linha 5 (cabeçalho "Não muda"), ao fim: ` **RV1-1 ajustada em 2026-11-19 (Revisão 2, P-110-36):** em homologação o nome de pessoa da aba Apontamento sai só para a rede interna.`
- RV1-1, depois de "com nomes de pessoa desligados (`APONTAMENTO_NOMES`, P-1 do pedido 059)": ` (em homologação, revisto na Revisão 2).`

Seção nova, depois da Revisão 1:

```markdown
## Revisão 2 (2026-11-19, pedido 110, E2.276): nome de pessoa na homologação, só rede interna (P-110-36)

Estado da revisão: **vigente por decisão do dono** (P-110-36 = A, 2026-11-19 08:19). O texto da Revisão 1 fica como registro; onde divergir, vale esta.

**RV2-1.** Na homologação compartilhada, a aba Apontamento mostra o nome real só a clientes cuja origem real esteja em `APONTAMENTO_REDE_INTERNA` (ADR 0020 revisão 8); fora dela, "Pessoa n". Produção segue com nomes desligados. Sem login até o AD (P-110-36: "login pelo ad nao precisa agora").
**Afrouxa?** Sim: RV1-1 ("nomes de pessoa desligados") em homologação. Decidido pelo dono (P-110-36 = A).
**Critério de reversão (RV2).** O mesmo da ADR 0020 revisão 8; e o RV1(i) desta ADR (nome do ambiente respondendo de fora da rede interna) desliga também o nome.
```

Linha nova em `## Leituras`:

```markdown
| 2026-11-19 | Revisão 2 (pedido 110, E2.276, P-110-36 = A): nome de pessoa na homologação só para a rede interna; nenhum código ainda | ajustar (RV1-1); nova leitura depois do smoke S-A/S-B em homologação |
```

## 4. Testes que provam

`server/tests/apontamento-config.test.ts` (guarda):
- Troca do teste das linhas 148-155: `APONTAMENTO_NOMES=1` + `APONTAMENTO_HOSTS=a.exemplo.com` **sem** as listas, com `HOST=127.0.0.1`, com `HOST=0.0.0.0` + loopback e com `HOST=0.0.0.0` sem nada: recusa; a mensagem contém `APONTAMENTO_REDE_INTERNA` e não contém o valor de nenhuma variável.
- Lista vazia: `APONTAMENTO_REDE_INTERNA=''` (e `'  '`, `','`) com as demais presentes: recusa ("partida recusada se a lista estiver vazia").
- Aceita: `APONTAMENTO_NOMES=1`, `APONTAMENTO_HOSTS=a.exemplo.com`, `HOST=0.0.0.0`, sem loopback, `APONTAMENTO_REDE_INTERNA=10.0.0.0/8`, `APONTAMENTO_PROXIES=10.244.0.0/16`.
- Forma recusada, sem ecoar valor, para as duas listas: `0.0.0.0/0`, `8.8.8.0/24`, `10.0.0.0/7` (sai da faixa privada), `172.16.0.0/11`, `10.1.2.3` (sem prefixo), `10.0.0.0/33`, `fd00::/8`, `rede.exemplo.com`, `10.0.0.0/8,,192.168.0.0/16`; `APONTAMENTO_PROXIES=10.0.0.0/8` (abaixo do prefixo mínimo, se a S-3 o confirmar).
- Uma lista sem a outra: recusa com `APONTAMENTO_NOMES` `0` e `1`.
- Sem `APONTAMENTO_HOSTS`: o teste da linha 157 (guarda de escuta da R4-5) continua passando sem alteração.

`server/tests/apontamento-rede.test.ts` (novo, função pura `clienteNaRedeInterna`, rede `10.0.0.0/8`, proxies `10.244.0.0/16`):
- Socket `10.244.1.7`, XFF `10.20.1.5` → `true`.
- Socket `10.244.1.7`, XFF `10.20.1.5, 200.1.2.3` (cliente de fora forjando um IP interno à esquerda) → `false`.
- Socket `10.244.1.7`, XFF `200.1.2.3, 10.244.3.3` (dois saltos nossos, cliente de fora) → `false`; o mesmo com `10.20.1.5, 10.244.3.3` → `true`.
- Socket `10.244.1.7` sem XFF (front sem repassar) → `false`.
- Socket `10.20.1.5` (cliente direto na API, fora dos proxies), XFF `10.30.0.1` → `true` pelo socket, XFF ignorado; socket `200.1.2.3` com XFF `10.20.1.5` → `false`.
- `::ffff:10.20.1.5` normalizado; `fd00::1`, `abc`, item vazio (`10.20.1.5,,`), 11 itens → `false`.
- Cabeçalho repetido (array) tratado como a junção na ordem.

`server/tests/apontamento-rota.test.ts` (rota por `inject` com `remoteAddress`, fixture com marcador de nome):
- Interruptor ligado, listas declaradas, `remoteAddress=10.244.1.7`, XFF `10.20.1.5`, `Host` aceito → 200 e o marcador de nome aparece (**nome aparece da rede interna**).
- Mesmo cenário com XFF `200.1.2.3` → 200, marcador ausente, todos os rótulos `Pessoa n` (**não aparece de fora**); a forma da resposta é a mesma (mesmas chaves, mesma contagem de pessoas).
- XFF `10.20.1.5, 200.1.2.3` → marcador ausente.
- Interruptor desligado com cliente interno → marcador ausente.
- `Host` fora da lista com cliente interno → 421 sem corpo (a ordem dos controles não muda).
- Log capturado (`destinoLog`): nenhum dos IPs usados aparece; aparece `nome-oculto-fora-da-rede` só no caso de fora.
- `Cache-Control: no-store` nas respostas com e sem nome.

Testes estáticos (mesmo arquivo dos testes de compose, `apontamento-config.test.ts:67-81`):
- `docker-compose.prod.yml` continua com `APONTAMENTO_NOMES: "0"` literal e sem `APONTAMENTO_REDE_INTERNA` nem `APONTAMENTO_PROXIES`.
- `docker/web/nginx.conf` contém `proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;` no `location /api/`.

No ambiente: S-A, S-B e S-C da seção 2 (dono `devops-engineer`); o teste do repositório não os substitui.

## 5. Pontos para o `security-engineer` (leitura por delta antes do código)

- S-1. Confirmar a escolha (b) da 1.1 e o algoritmo da 1.4 (direita para a esquerda, só saltos declarados, falha fechada), e que `trustProxy` segue desligado.
- S-2. Condição C-1 (sem NAT antes da borda): é a única que faz a conferência falhar **aberta**. Pedir ao DevOps a confirmação por escrito e aceitar a contraprova S-B como prova; definir se, sem S-B verde, o interruptor fica em `0` (proposta: fica).
- S-3. Prefixo mínimo de `APONTAMENTO_PROXIES` (`/16` proposto) e se `APONTAMENTO_REDE_INTERNA` deve recusar sobreposição com `APONTAMENTO_PROXIES`; ambos dependem da rede de pods real do cluster.
- S-4. Faixas aceitas em `APONTAMENTO_REDE_INTERNA`: só RFC 1918 hoje. Se a rede corporativa usar 100.64.0.0/10 ou faixa pública própria, é pergunta ao dono (não se resolve no código).
- S-5. Produção: o que separa homologação de produção é só a configuração do DevOps (`APONTAMENTO_NOMES` por ambiente na ficha). Avaliar se basta, com o smoke de produção conferindo `^Pessoa \d+$`, ou se pede guarda adicional (ex.: variável de ambiente literal `homologacao`, como `DSPD_MODO_MOCK`); este desenho não a propõe porque uma cópia da configuração de homologação a copiaria junto.
- S-6. LGPD e regras invioláveis: com nome e sem login, toda a rede corporativa pode ver horas por pessoa em homologação, com dado real (P-110-20). Registrar o risco residual na leitura; os limites da R4-8 (sem ranking, meta nem comparação) seguem, e nenhuma visão nova entra.
- S-7. IP do cliente fora de log: confirmar que o log padrão do Fastify (`remoteAddress` do socket) continua sendo o IP do proxy e não passa a ser o do cliente.
- S-8. Allowlist no ingress (C-4) como camada complementar: recomendada ou exigida?

## 6. Divisão de tarefas e ordem

1. `security-engineer`: leitura por delta deste desenho (seção 5). Em paralelo, o `devops-engineer` levanta C-1 a C-3 com o DevOps da Unifique.
2. `software-architect`: aplica as revisões da seção 3 nas duas ADRs, com os ajustes da leitura.
3. `node-backend` (branch a partir da `develop`): guarda (1.3), função e rota (1.4), `docker/web/nginx.conf`, `.env.example`, testes da seção 4. `qa-engineer` prepara o parecer em paralelo, com os casos da seção 4.
4. `react-frontend` (repositório do front): linha `X-Forwarded-For` no template do nginx, com teste do template, se houver.
5. `tech-lead`: review dos dois MRs; `qa-engineer`: parecer em `docs/qa/`.
6. `devops-engineer`: ficha (seção 2), listas no ConfigMap de homologação, smoke S-A, S-B, S-C; só então `APONTAMENTO_NOMES=1` no cofre de homologação.

Interface: nada muda na tela; o `ux-designer` confere se algum texto da aba (`docs/ux/059-aba-apontamento-textos.md`) promete "nomes desligados" ou "Pessoa n" de forma fixa, já que o rótulo passa a depender da origem.

## Critério de parada

- bloqueia: o merge do código da P-110-36 na `develop` e a troca de `APONTAMENTO_NOMES` para `1` no cofre de homologação enquanto alguma classe abaixo tiver caso sem oráculo verde.
- C1-nome-fora · resposta com nome real a cliente cujo endereço real (socket ou primeiro salto fora de `APONTAMENTO_PROXIES`) está fora de `APONTAMENTO_REDE_INTERNA`, inclusive XFF forjado à esquerda, malformado, ausente ou IPv6 · oráculo: `server/tests/apontamento-rede.test.ts` e `server/tests/apontamento-rota.test.ts` (seção 4)
- C2-partida-aberta · partida aceita `APONTAMENTO_NOMES=1` com `APONTAMENTO_HOSTS` sem as duas listas, com lista vazia, com faixa pública, `0.0.0.0/0` ou uma lista sem a outra · oráculo: `server/tests/apontamento-config.test.ts` (seção 4)
- C3-ip-em-log · IP de cliente em log, erro ou corpo de resposta da aba · oráculo: caso de log capturado em `server/tests/apontamento-rota.test.ts`
- C4-producao-ligada · `APONTAMENTO_NOMES` diferente de `"0"` ou as listas novas em `docker-compose.prod.yml` ou na configuração de produção · oráculo: teste estático de `apontamento-config.test.ts:67-81` estendido e smoke de produção (`^Pessoa \d+$`)
- C5-cadeia-sem-ip-real · algum salto (NAT antes da borda, borda adotando o XFF do cliente, nginx do front sem anexar) faz um cliente fora da lista parecer interno · oráculo: smoke S-B (contraprova `/32`) da seção 2, rodado pelo `devops-engineer`
- gatilho · oráculo: `pnpm run pronto` verde e smoke S-A/S-B repetidos a cada mudança em `server/src/modulos/apontamento/`, na guarda de `server/src/plataforma/config.ts`, no nginx do front ou do back, ou nas listas do ConfigMap de homologação
