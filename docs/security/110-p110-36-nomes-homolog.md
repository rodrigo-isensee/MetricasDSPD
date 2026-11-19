---
tipo: revisao-seguranca
contrato: 0
pedido: 110-ship-to-production
branch: docs/110-bl6-docs
commit: ecaebf7361d113b3f2481d2b51ce5a8ea544a115
parecer: reprovado
revisor: forge:security-engineer
data: 2026-11-19
---
# Leitura de segurança do desenho da P-110-36: nome real na homologação só para a rede interna (pedido 110, E2.282)

Objeto: `docs/architecture/110-p110-36-nomes-homolog.md` (commit 34743144e66e8272790015ece613cf9c8b23b55c da `docs/jarvis-2026-10-23`, sha256 `7b5bf571b9e970b947e4636f1a3f61cd984a91186b9244110589e1035366a8ac`; o arquivo não está no Revisar-sha, que só fixa o selo). Código lido em `~/MetricasDSPD-wt/105-k412-porte` (HEAD 9b177ba; sem diferença para a `develop` d6b6493 em `server/src/plataforma/config.ts`, `server/src/modulos/apontamento/`, `server/src/app.ts`, `server/src/entradas/api.ts`, `docker/web/nginx.conf` e `docker-compose.prod.yml`). Só leitura; nada foi executado contra ambiente.

Gatilhos: dado de pessoa (nome real com horas por pessoa), afrouxamento de controle (P-1 do pedido 059, ADR 0020 R7-4, ADR 0018 RV1-1), confiança em cabeçalho de proxy.

## Veredito
O desenho está certo no essencial: a opção (b), o algoritmo da direita para a esquerda pulando só saltos declarados, a falha fechada e o `trustProxy` desligado são a forma correta. Reprovo por um ponto só (A1): a contraprova S-B, oráculo declarado da classe C5, não exercita cabeçalho forjado e por isso não prova C-2 nem a parte de C-3 que importa. A correção é texto no roteiro (seção 2) e no critério de parada; com ela, o desenho passa e o código pode começar. Os demais achados são recomendados.

## Respostas aos pontos da seção 5
- **S-1.** Confirmo (b), o algoritmo da 1.4 e o `trustProxy` desligado. Ler `req.raw.socket.remoteAddress` mantém `req.ip`, `req.hostname` e o log das outras rotas como estão. Validar a cadeia inteira (passo 2) só pode tirar o nome de quem mandou lixo, nunca dá nome a ninguém: certo.
- **S-2.** C-1 é a única falha aberta e o código não a vê. Exijo: confirmação escrita do DevOps na ficha (C-1 a C-3) **e** S-B verde, com o complemento do A1, antes de `APONTAMENTO_NOMES=1`. Sem S-B verde, o interruptor fica em `0` (aceito a proposta). Com NAT na borda, a S-B como está já falha (o testador também deixa de ver o nome), então ela detecta C-1; o que lhe falta é C-2 (A1).
- **S-3.** Prefixo mínimo `/16` em `APONTAMENTO_PROXIES`: aceito como padrão. Se a rede de pods real for maior (há distribuições com `/14`), é revisão do desenho com o número real, não exceção no código. **Não** recusar sobreposição entre as listas: o algoritmo pula os proxies antes de olhar a rede interna, então a sobreposição nunca dá nome a quem está fora; e a rede de pods costuma cair dentro de `10.0.0.0/8`, o que tornaria a recusa um bloqueio de configuração legítima sem ganho. O risco real (faixa dos nós ou da borda dentro de `APONTAMENTO_PROXIES`) o código não enxerga; quem o pega é a S-B.
- **S-4.** Só RFC 1918 no código. `100.64.0.0/10` ou faixa pública da empresa (VPN, CGNAT) é pergunta ao dono pelo Jarvis (`R-DECISAO`), não decisão no código.
- **S-5.** Basta a separação por configuração, com o smoke de produção conferindo `^Pessoa \d+$` como item fixo do roteiro (oráculo da C4). Uma cópia integral do ConfigMap de homologação leva junto o `APONTAMENTO_HOSTS` de homologação e a produção passa a dar 421 (falha visível); só a cópia parcial vaza, e essa o smoke pega. Não peço variável literal extra.
- **S-6.** Risco residual aceito pelo dono na P-110-36 (A): sem login, qualquer pessoa da rede corporativa que alcance o nome de homologação vê horas por pessoa com nome real (P-110-20). Seguem a R4-8 (sem ranking, meta nem comparação), o `Cache-Control: no-store` (`rotas.ts:56-59`) e o nome selecionado só quando ligado (`repositorio.ts:79`, que passa a depender do pedido). O texto do risco residual da R8 deve somar os pontos do A8.
- **S-7.** Confirmado no código: a aba usa `serializadorDaAba` (`rotas.ts:49`, `logSerializers` em `rotas.ts:81`), que registra só `MÉTODO /caminho`, sem `remoteAddress`; as demais rotas usam o serializador padrão do Fastify, cujo `remoteAddress` é o socket (pod do front) e continua sendo com `trustProxy` desligado. Nenhum código loga `req.headers` (busca em `server/src`); o novo `X-Forwarded-For` não chega ao log da api. A linha `nome-oculto-fora-da-rede` sem endereço está certa.
- **S-8.** Allowlist no ingress (C-4): recomendada, não exigida. Ela não protege contra NAT (o IP do nó é interno e passaria nela também); o que prova a cadeia é a S-B.

## O que fica com o `devops-engineer`
Ficha com C-1 a C-3 por escrito; listas no ConfigMap só de homologação; S-A, S-B (com o complemento do A1) e S-C em homologação, repetidas a cada implantação, troca de lista e mudança no controlador de ingress ou no Service dele (A6); smoke de produção `^Pessoa \d+$`; C-4 e NetworkPolicy (A7), recomendadas; retenção dos logs de acesso do ingress e do nginx do front (A8).

## Achados
- A1 (bloqueante) docs/architecture/110-p110-36-nomes-homolog.md:112 · S-B não envia cabeçalho forjado: não prova C-2 (borda que adota o XFF do cliente) nem nginx com real_ip; a classe C5 (linha 243) fica sem oráculo. Somar S-B2, detalhe abaixo. Dono: software-architect (texto), devops-engineer (execução).
- A2 (recomendado) docs/architecture/110-p110-36-nomes-homolog.md:73 · Falha fechada também na rota: com `deps.hosts` não vazia e `deps.rede` indefinida, nome oculto; hoje só a guarda de partida impede esse caminho aberto. Dono: node-backend.
- A3 (recomendado) docs/architecture/110-p110-36-nomes-homolog.md:190 · Analisador de entrada sem a matriz de dimensões e o corpus de legítimos (lista no detalhe); os casos da seção 4 cobrem a posição, não a forma. Dono: software-architect, qa-engineer.
- A4 (recomendado) docs/architecture/110-p110-36-nomes-homolog.md:42 · Validação de CIDR: conferir a faixa privada sobre a rede mascarada, recusar bits de host ligados e octeto com zero à esquerda (reusar `octeto` de config.ts:27). Casos: 172.31.0.0/11, 10.1.2.3/8, 010.0.0.0/8. Dono: node-backend.
- A5 (recomendado) docs/architecture/110-p110-36-nomes-homolog.md:108 · C-3 e teste estático do nginx (back e template do front): sem `real_ip_header` nem `set_real_ip_from`; com eles o nginx troca o cliente pelo valor forjado e o anexa à direita (falha aberta). Dono: node-backend, react-frontend.
- A6 (recomendado) docs/architecture/110-p110-36-nomes-homolog.md:116 · Ordem de virada: S-B com a lista /32 antes de pôr a lista real (exposição limitada ao testador); S-C entre os pré-requisitos; repetir S-B quando o DevOps mudar o ingress ou o Service dele. Dono: devops-engineer.
- A7 (recomendado) docs/architecture/110-p110-36-nomes-homolog.md:102 · NetworkPolicy de homologação: a api só aceita conexão dos pods do front e do controlador de ingress; sem ela, qualquer pod do cluster dentro de APONTAMENTO_PROXIES escolhe o cliente pelo XFF. Dono: devops-engineer.
- A8 (recomendado) docs/architecture/110-p110-36-nomes-homolog.md:144 · Risco residual da R8 deve citar: IP do cliente no log de acesso do ingress e do nginx do front (formato `main` da imagem oficial grava `$http_x_forwarded_for`; preexistente) e regressão silenciosa de C-1 entre implantações. Dono: software-architect.

### Detalhe
**A1, correção mínima (S-B2, soma-se à S-B na seção 2 e vira oráculo da C5).** Com `APONTAMENTO_REDE_INTERNA` em `/32` do IP do testador e o interruptor ligado, da **segunda** máquina da rede interna, quatro pedidos a `GET /api/apontamento` com o `Host` oficial: (1) `X-Forwarded-For: <IP do testador>`; (2) `X-Forwarded-For: <IP do testador>, <IP do testador>`; (3) `X-Real-IP: <IP do testador>`; (4) `Forwarded: for=<IP do testador>`. Espera em todos: 200 e todos os rótulos casando com `^Pessoa \d+$`. Qualquer nome = borda ou nginx adotando o cabeçalho do cliente (C-2/C-3 violados): interruptor em `0` na hora e o caso volta ao arquiteto. Caminho de ataque sem isso: com a borda adotando o XFF (ex.: `use-forwarded-headers` ligado sem proxy confiável antes, ou `real_ip` com `set_real_ip_from` largo), quem alcança o nome de homologação e não está na rede interna (inclusive de fora, se a S-C falhar) manda `X-Forwarded-For: 10.x.y.z` e recebe horas com nome real.

**A3, dimensões da matriz para `clienteNaRedeInterna`.** Mecanismo: socket só, XFF em cabeçalho único, XFF repetido (array). Posição do valor forjado: à esquerda do cliente real, no meio de saltos declarados, sozinho. Forma do item: IPv4 canônico, `::ffff:a.b.c.d` (minúscula e maiúscula), `::ffff:a14:105` (forma hexadecimal), IPv6 puro, `a.b.c.d:porta`, `[::1]:porta`, zero à esquerda (`010.20.1.5`), inteiro decimal (`169083141`), ponto final (`10.20.1.5.`), `unknown`, vazio. Separador: `,`, `, `, tabulação, espaços em volta. Tamanho: 0, 1, 10 e 11 itens, cabeçalho perto do teto do Node (16 KB). Ambiente: interruptor 0/1, listas presentes/ausentes. Corpus de legítimos (devem dar `true`): `socket proxy + "10.20.1.5"`, `socket proxy + "10.20.1.5, 10.244.3.3"`, `socket proxy + "10.20.1.5,10.244.3.3"` (sem espaço), `socket "::ffff:10.244.1.7" + "10.20.1.5"`, socket direto `10.20.1.5` sem XFF. Orçamento: tempo linear em itens, teto de 10 checado sem regex com retrocesso.

## Provas
- PQ-1 (push): não se aplica; parecer sem commit, por instrução do Jarvis.
- PQ-2 (cmd): `forge-check docs docs/security/110-p110-36-nomes-homolog.md`, saída no relatório ao Jarvis.
- Lacuna: `gitleaks` e `semgrep` não estão no PATH; nada a varrer aqui (desenho, sem código novo).
