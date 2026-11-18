---
tipo: revisao-seguranca
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-apontamento-hosts
commit: 696d4e9fe873f88aaeb4b39157a1aa9054757103
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-18
---
# Review de segurança: APONTAMENTO_HOSTS (110, E2.84; delta E2.95)

Escopo: `709e15e2..bb4d317e` (9 arquivos) e as ADRs da branch `docs/110-adr-apontamento-hosts` (commit `9f386816`: ADR 0020 revisão 7, ADR 0018 revisão 1). Modelo de ameaças de referência: `docs/security/059-aba-apontamento-ameacas.md` (AP-1, AP-3, AP-11); sem modelo novo, o delta cabe nele.

## Gatilhos
Gatilhos: controle de acesso da aba Apontamento afrouxado (lista de `Host` e `Origin`), configuração nova validada na partida, dado de pessoa (horas por pessoa pseudonimizadas), `.env.example`.

## Achados
- A4 (recomendado) server/src/modulos/apontamento/rotas.ts:62 · Host original pelo ingress e pelo nginx do front sem prova no repositório; segue com o devops-engineer: smoke da ficha E2.75 (Host oficial 200, Host forjado 421 sem corpo), já exigido na R7-5 da ADR 0020.
- A5 (recomendado) docs/architecture/adr/0020-protecao-de-pessoa-no-coletor.md:288 · R7-4, 1º marcador, ainda diz que a guarda "não lê APONTAMENTO_HOSTS", o que o marcador de regra seguinte desmente; riscar ou anotar como superado (software-architect, branch docs/110-adr-apontamento-hosts).
- A6 (recomendado) server/tests/apontamento-config.test.ts:137 · Somar ao laço os literais da R7-5 que só a sonda cobre: "::" e "a, ,b" (o código já os recusa, S4); dono node-backend ou qa-engineer.

## Sondas
- S1 · carregarConfigApi com PG_API_URL e APONTAMENTO_HOSTS em "0.0.0.0", "8.8.8.8", "2130706433", "0x7f000001", "0177.0.0.1", "127.1", "::ffff:127.0.0.1", "a.1", "1e100" · espera: partida recusada (R7-2) · obtido: RECUSADO nos nove, mensagem só com APONTAMENTO_HOSTS
- S2 · carregarConfigApi com APONTAMENTO_NOMES=1, HOST=0.0.0.0, APONTAMENTO_PUBLICACAO_LOOPBACK=1, APONTAMENTO_HOSTS=a.exemplo.com · espera: partida recusada (R7-4) · obtido: RECUSADO, variável APONTAMENTO_NOMES
- S3 · carregarConfigApi com APONTAMENTO_NOMES=1, APONTAMENTO_HOSTS=a.exemplo.com e HOST em 127.0.0.1, ::1 e 10.0.0.5 (=APONTAMENTO_REDE_LOCAL) · espera: partida recusada (R7-4) · obtido: RECUSADO nos três, variável APONTAMENTO_NOMES
- S4 · carregarConfigApi com APONTAMENTO_HOSTS em "::", "a, ,b", "a b.exemplo.com" e "segredo-xyz.exemplo.com,9.9.9.9" com NOMES=1 · espera: recusa sem eco · obtido: RECUSADO nos quatro, sem o valor na mensagem

## Detalhe dos achados

**O que está conforme (com evidência).**
- DNS rebinding com a lista nova: `hosts.ts` compara o nome inteiro num `Set` (sem sufixo, prefixo, curinga nem regex construída do valor); os dois lados em minúscula. Subdomínio, sufixo, prefixo e nome parecido no `Host` e no `Origin` dão 421 sem corpo (`apontamento-rota.test.ts:403-418`). O nome do atacante continua fora da lista: o controle da R4-5 segue valendo. Ponto final no `Host` (`oficial.`) e IDN caem fora do `Set` (falha fechada).
- Validação da variável: curinga, ponto inicial, porta, esquema, caminho, espaço, item vazio e `::` recusados (regex de `config.ts:29` aplicada a esses valores; `apontamento-config.test.ts:136`). Ausente ou vazia = só os locais (`config.ts:31`; testes `apontamento-config.test.ts:132-134` e `apontamento-rota.test.ts:419-426`). Exceção: IP (A1).
- Valor nunca ecoado nem logado: a mensagem da regex é fixa (`config.ts:33`) e o erro de configuração leva só o nome da variável (`config.ts:135-136`); teste com marcador (`apontamento-config.test.ts:140`). Na rota, o 421 loga só `codigo` (`rotas.ts:63`), e o teste confere que o `Host` não vai ao log (`apontamento-rota.test.ts:414`).
- `Origin`: só `http:`/`https:`, nome pelo parser de URL do runtime, comparado na mesma lista; `null` e outro esquema dão 421 (`hosts.ts`, `nomeDoOrigin`). A rota lê `req.headers.host`, não `X-Forwarded-Host` (`rotas.ts:62`), e o servidor não liga `trustProxy` (nenhuma ocorrência em `server/src`): a alternativa (d) da R7 está respeitada.
- Proxy (R7-3): o nginx deste repositório repassa o `Host` (`docker/web/nginx.conf:5`). O ingress e o nginx do front no GitDev estão fora do diff; se trocarem o `Host`, a aba responde 421 (falha fechada). A ADR proíbe corrigir pondo o nome interno do serviço na lista; ver A4.

**A1. IP aceito em `APONTAMENTO_HOSTS`.** Evidência: `config.ts:29` (rótulos `[a-z0-9]`, sem exigência de letra no último); S1. Caminho: não é rebinding (o atacante precisaria do próprio nome na lista); é requisito descumprido da ADR 0020 R7-2 ("Forma recusada na partida: ... endereço IP ..., `0.0.0.0`") e da R7-5, e abre um atalho que contorna as regras de `APONTAMENTO_REDE_LOCAL` (IP público ou `0.0.0.0` passariam a valer no `Host`). Severidade: baixa (requisito com gatilho, por isso bloqueia). Correção mínima: exigir letra no início do último rótulo, o que recusa IPv4, `0.0.0.0` e a forma decimal; somar ao laço de `apontamento-config.test.ts:136` os valores `0.0.0.0`, `10.0.0.5`, `8.8.8.8` e `2130706433`. Esforço P. Dono: `node-backend`.

**A2. R7-4 (recusar `APONTAMENTO_NOMES` ligado com `APONTAMENTO_HOSTS` preenchida): bloqueante.** Evidência: `config.ts:60-63`, S2 e S3; a guarda só olha o endereço de escuta e uma flag autodeclarada (`APONTAMENTO_PUBLICACAO_LOOPBACK`). Caminho: quem edita o manifesto do ambiente compartilhado (GitDev, fora do teste sobre os compose deste repositório) liga `APONTAMENTO_NOMES=1` e `APONTAMENTO_PUBLICACAO_LOOPBACK=1`, ou põe a API em `127.0.0.1` atrás de um proxy no mesmo pod; a partida aceita e o nome real de cada pessoa, com as horas, fica visível a qualquer um da rede interna, sem login (P-110-14). É erro de configuração, não ataque, mas o dano é dado pessoal fora da decisão P-1, e esta entrega é a que leva a aba aos ambientes compartilhados. `APONTAMENTO_HOSTS` preenchida é o sinal explícito de ambiente compartilhado (a máquina do dono e a CI não a declaram, R7-2), então a regra não tira nada do dono. Severidade: média. Correção mínima: no `superRefine`, `APONTAMENTO_NOMES === '1' && APONTAMENTO_HOSTS !== undefined` gera issue em `APONTAMENTO_NOMES` com mensagem fixa; teste em `apontamento-config.test.ts` (S2 e S3 passam a recusar; o caso de `:144` continua recusando). Esforço P. Dono: `node-backend`; o `software-architect` atualiza a R7-4 de recomendação para regra.

**A3. Casos da R7-5 sem teste.** Os controles existem e o código os cobre por construção (comparação exata), por isso não bloqueia; a R7-5 os lista como critério de pronto do E2.73, o que é do review e do QA. Dono: `node-backend` / `qa-engineer`.

**A4. Host original pela cadeia do cluster.** Sem prova neste repositório; a falha é fechada (421), então o risco é de disponibilidade e de "correção" errada (nome interno do serviço na lista, que a R7-3 proíbe). Pedido: o smoke da ficha E2.75 roda, da rede interna, `Host` oficial (200) e `Host` forjado (421 sem corpo). Dono: `devops-engineer`.

**Risco residual sem SSO (P-110-14), registrado, não achado.** (a) Quem está na rede interna e chega ao nome do ambiente lê a aba: horas por "Pessoa n" com `pessoa_ref` estável, pseudonimização e não anonimato (AP-1, AP-3 do modelo 059). (b) A checagem de `Host` não é autenticação: um cliente que não é navegador manda o `Host` oficial e lê a rota; ela só barra o rebinding a partir do navegador. (c) Se o ingress for publicado na internet, a aba vai junto (critério de reversão (i) da R7 e da RV1). Os três são consequência de decisões do dono (P-110-14, P-110-27, decisão "C" do 059) já registradas nas ADRs; não pedem aceite novo deste parecer. O A2 é o que impede o risco (a) de virar nome real.

**ADRs.** A ADR 0020 revisão 7 e a ADR 0018 revisão 1 estão coerentes com o código, salvo A1 (R7-2 não cumprida) e a R7-4, que este parecer converte de recomendação em exigência (A2). Nada a mudar na ADR 0018 RV1.

## Riscos aceitos e ferramentas
Nenhum risco aceito neste parecer; os residuais acima são decisões do dono já registradas nas ADRs. Ferramentas: leitura estática do diff e das ADRs (git só leitura) e as sondas S1 a S3 (esquema de configuração real carregado pelo executor de TypeScript já instalado no projeto, sem subir o servidor nem usar o gerenciador de pacotes). Suíte não rodada (brief); não há PR com CI neste momento, a suíte fica para o CI do PR. `git ls-remote` ao GitDev não autenticou do sandbox; a referência local `origin/feature/110-apontamento-hosts` está em `bb4d317e`. Varredores de segredo e de dependência não usados: o diff não traz dependência nem valor de segredo (o `.env.example` só tem o nome público de homologação).

## Delta (E2.95, volta 1)
Delta lido: `bb4d317e..696d4e9f` (`forge-check parecer delta`): no domínio só `server/src/plataforma/config.ts`; lidos também, fora do domínio, `server/tests/apontamento-config.test.ts`, `server/tests/apontamento-rota.test.ts`, `docs/api/apontamento.md` e a ADR 0020 revisão 7 na branch `docs/110-adr-apontamento-hosts` (`d4ff4dc2`, delta de `9f386816`: R7-2, R7-4 e R7-5). Sondas S1 a S4 refeitas no esquema real pelo executor de TypeScript já instalado no projeto, sem subir o servidor nem usar o gerenciador de pacotes. O que não mudou desde a rodada 1 (rota, `hosts.ts`, nginx) não foi relido. Os achados A1 a A3 saíram do bloco `## Achados` (parecer aprovado); a rodada 1 fica no git.

Estado dos achados da rodada 1:
- **A1 resolvido.** `config.ts:31` exige letra no início do último rótulo, aplicada depois de `NOME_DNS` (`config.ts:36`). S1: IPv4 com pontos, `0.0.0.0`, inteiro decimal, hexadecimal, octal, forma curta, IPv6 mapeado e `a.1` recusados; nomes reais (`metricas-dspd.homol.redeunifique.com.br`, `10a.exemplo.com`) aceitos. A regex nova é linear (sem retrocesso aninhado) e não é construída do valor. Teste: laço de `apontamento-config.test.ts:137` com `0.0.0.0`, `10.0.0.5`, `8.8.8.8`, `127.0.0.1`, `2130706433`, `::1`, `[::1]` e `a.1`.
- **A2 resolvido.** `config.ts:68-71`: `APONTAMENTO_NOMES === '1'` com `APONTAMENTO_HOSTS` definida gera issue em `APONTAMENTO_NOMES`, independente de `HOST` e da flag de loopback. S2 e S3 (inclusive `::1` e o `APONTAMENTO_REDE_LOCAL`) recusam; lista só com espaços vira ausente e a guarda da R4-5 vale como antes (coerente com a R7-2). Teste: `apontamento-config.test.ts:148`, com as duas combinações e o caso vazio aceito.
- **A3 resolvido.** `apontamento-rota.test.ts:419-433`: Host pai, Host atacante com a lista e Origin atacante com Host aceito dão 421 sem corpo e sem eco no log, com `APONTAMENTO_NOMES` ligado e desligado; `a,,b` no laço de partida; nome de produção e lista de dois nomes em `:435`.
- **A4 segue recomendado**, agora escrito na R7-5 da ADR como smoke do `devops-engineer` (E2.75); não é código desta branch.

Mensagens sem eco: o erro de configuração leva só os nomes das variáveis (`config.ts:142-143`, sem mudança); as duas mensagens novas são fixas (`config.ts:32` e `:70`); o teste passa a conferir `not.toContain(valor)` em cada forma recusada, e S4 confirma. ADR 0020 revisão 7 (`d4ff4dc2`) alinhada ao código na R7-2 (IP de qualquer forma, regra do último rótulo, espaços aparados), na R7-4 (regra que substitui a recomendação) e na R7-5; resta a frase superada do 1º marcador da R7-4 (A5). A5 e A6 são novos, de redação e de cobertura literal, e não bloqueiam (`R-REVIEW`).

Veredito: aprovado no `696d4e9f`. Suíte não rodada (brief); sem PR com CI neste momento, a suíte fica para o CI do PR. Riscos residuais sem SSO como na rodada 1, sem aceite novo.
