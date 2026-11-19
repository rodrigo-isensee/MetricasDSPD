---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-apontamento-nomes-homolog
commit: eac0eb9e83a77534036a4f216015d29f3fd3e6a0
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-19
---
# Review: 110-ship-to-production, E2.293 (P-110-36, nome da pessoa no Apontamento só para a rede interna)

Escopo: `git diff d6b64938..eac0eb9e` (18 arquivos, +553/-27), conferido contra o desenho `docs/architecture/110-p110-36-nomes-homolog.md`, a ADR 0020 revisão 8, a ADR 0018 revisão 2, o parecer de segurança do desenho (`docs/security/110-p110-36-nomes-homolog.md`, E2.282) e as decisões do dono P-110-36 (A), P-110-43 (A, só faixas privadas, acesso só pela VPN) e P-110-51 (B, ligar sem S-B e S-B2, risco aceito).

## Achados
- A1 (recomendado) docs/devops/110-ficha-apontamento-nomes.md:24 · A ordem de virada exige S-B verde antes de ligar; a P-110-51 (B) libera sem S-B/S-B2. Registrar a P-110-51 e o risco aceito; S-B e S-B2 viram smoke depois de ligar, S-C antes (A6 da segurança). Entra nesta volta.
- A2 (recomendado) server/src/modulos/apontamento/rotas.ts:78 · A2 da segurança: com deps.hosts não vazia e deps.rede indefinida a rota libera o nome; só a guarda de partida fecha. Sem a S-B (P-110-51), a defesa em profundidade vale mais: ocultar o nome nesse caso, com teste. Entra nesta volta.
- A3 (recomendado) server/src/plataforma/faixas-ip.ts:15 · A4 da segurança: 10.1.2.3/8 é aceito e vale como 10/8 (S3). Sem risco (o prefixo nunca fica abaixo do bloco privado), mas a lista deve dizer o que vale: recusar bits de host. Zero à esquerda e /11 já recusados (S3). Entra nesta volta.
- A4 (recomendado) server/tests/apontamento-config.test.ts:89 · A5 da segurança: o teste do nginx confere o XFF anexado, não a ausência de real_ip_header e set_real_ip_from (com eles o nginx adota o valor forjado). Só teste. Entra nesta volta; o template do front fica com o react-frontend.
- A5 (recomendado) server/tests/apontamento-rede.test.ts:8 · A3 da segurança: as formas da S1 e S2 (zero à esquerda, ponto final, hexadecimal mapeada, porta, inteiro, unknown, tabulação, sem espaço) dão o resultado certo, mas não estão no teste; levar as sondas para o arquivo. Entra nesta volta.
- A6 (recomendado) docs/architecture/adr/0020-protecao-de-pessoa-no-coletor.md:325 · Risco residual da R8 sem a P-110-51 (troca de IP na VPN ou na borda expõe nomes a toda a VPN) e sem o A8 da segurança (IP no log de acesso do ingress e do nginx); a R8-3 (linha 321) ainda tem a contraprova /32 como prova. Entra nesta volta.
- A7 (recomendado) docs/devops/110-ficha-apontamento-nomes.md:3 · Cita docs/devops/110-ficha-implantacao.txt, que não está na develop nem na branch (só no ramo do Jarvis) e ainda diz APONTAMENTO_NOMES: 0 para homologação; o DevOps a atualiza com as duas listas quando ligar.

## Sondas
- S1 · clienteNaRedeInterna (eac0eb9e, rodado com node 24), socket 10.244.1.7, XFF "010.20.1.5", "10.20.1.5.", "::ffff:a14:105", "10.20.1.5:443", "169083141", "unknown, 10.20.1.5" · espera: false nos seis (falha fechada) · obtido: false nos seis
- S2 · clienteNaRedeInterna, socket 10.244.1.7, XFF "::FFFF:10.20.1.5", "10.20.1.5 TAB, 10.244.3.3", "10.20.1.5,10.244.3.3" · espera: true nos três · obtido: true nos três
- S3 · faixaPrivada(f, 0) com "10.1.2.3/8", "010.0.0.0/8", "172.31.0.0/11", "192.168.1.1/16" · espera: recusar bits de host e zero à esquerda (A4 da segurança) · obtido: aceita 10.1.2.3/8 e 192.168.1.1/16 (BlockList as trata como 10/8 e 192.168/16), recusa 010.0.0.0/8 e 172.31.0.0/11

## Recomendados da segurança (A2 a A8) nesta volta
- Entram (node-backend, nesta volta): A2 (A2 acima), A3 (A5 acima, as formas da S1 e S2), A4 (A3 acima), A5 (A4 acima, a parte do back), A6 e A8 (A1 e A6 acima, texto da ficha e da ADR).
- Não entram: A7 (NetworkPolicy, do devops-engineer, fora do repositório), A5 na parte do template do front (repositório do front, react-frontend), e o caso de cabeçalho de 16 KB do A3 (teto do Node, sem ganho).
- A1 da segurança (bloqueante no desenho): pela P-110-51 (B) deixa de ser pré-requisito para ligar, com risco aceito pelo dono; a S-B2 continua como smoke depois de ligar (A1 acima). O parecer de segurança da implementação segue como portão próprio.

## Coerência código × desenho e ADR 0020 revisão 8
- **R8-1 (config.ts):** conforme. Faixas só privadas (P-110-43 = A), proxies com prefixo mínimo /16, as duas juntas ou nenhuma, mensagem fixa sem eco (testado valor a valor). Sem APONTAMENTO_HOSTS a guarda de escuta da R4-5 continua; com hosts e as duas listas ela não se aplica. Lista vazia, "," e item vazio recusam.
- **R8-2 (rede.ts):** conforme. Cadeia = socket mais XFF invertido; o cliente é o primeiro fora de APONTAMENTO_PROXIES, da direita para a esquerda; qualquer item não IPv4, vazio, mais de 10 itens, socket ausente ou IPv6 dá false; X-Real-IP e Forwarded ignorados; trustProxy não muda (lê req.raw.socket). Valor forjado à esquerda não vence (testado e S1).
- **Rota sem IP no log:** conforme. Só `codigo: nome-oculto-fora-da-rede`; o teste confere a ausência dos quatro IPs no log com nível info. Resposta de fora: 200, mesma forma, no-store, nomesReais false.
- **nginx do back:** anexa com $proxy_add_x_forwarded_for, sem real_ip (A4 pede o teste de ausência).
- **Produção:** docker-compose.prod.yml segue com "0" literal e sem as listas (teste C4). A VM provisória fica em 0 (105-implantacao-vm.md).
- **ADRs 0020 (R8) e 0018 (RV2):** afrouxamento declarado, decisão do dono citada, critério de reversão e "por que o existente não basta" presentes. Falta a P-110-51 no risco residual (A6).
- **.env.example e 110-env-exemplo-proposto.md:** só nomes, sem valor: conforme.

## Verificações
- Tamanho (H1): cerca de 90 linhas de código em server/src (faixas-ip.ts, rede.ts, config.ts, rotas.ts, app.ts, api.ts, index.ts), um comportamento: dentro do teto.
- Suíte: não rerrodada (fica no CI do PR; sem PR ainda). Medida do autor citada sem refazer: 226 testes rc 0, typecheck, lint, format e docs rc 0 (registro E2.281, 2026-11-19 08:59). As sondas S1 a S3 rodaram só as duas funções puras.
- Regras invioláveis: nenhuma métrica nova, nenhum ranking ou comparação; dado de pessoa sai só com o interruptor e a conferência de origem; nenhuma credencial no diff.
