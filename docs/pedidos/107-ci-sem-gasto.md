# Pedido 107: CI que gasta pouco e nada que custe dinheiro

- **Modo:** implementar
- **Objetivo:** ordens 1, 2 e 4 do dono de 17/11 à noite (registradas no pedido 105): nada que custe dinheiro; sem envio de branch nem CI até a cota grátis voltar; CI que gasta pouco para entrar quando a cota voltar, com a estimativa de minutos por dia antes e depois; merge só com o CI do PR terminado e verde.
- **Clareza:** 4 confirmado; 3 técnico; 0 suposição; 1 pergunta
- **Depende de:** pedido 106 (nenhum agente fora da proteção), para o trabalho local nas cópias.

## Escopo
- E1. Suíte pesada só no PR e no envio para develop, homolog e main, nunca em branch de trabalho · `confirmado`
- E2. Mudança só de documento pula os jobs pesados · `confirmado`
- E3. Rodada repetida da mesma branch é cancelada · `confirmado`
- E4. O e2e roda também depois do merge na develop, ou ao menos um teste rápido dele · `confirmado`
- E5. Estimativa de minutos por dia antes e depois (base: medição de 17/11 em docs/devops/105-k405-diagnostico.md, seção 6) · `técnico`
- E6. Os recomendados dos portões do CI econômico (A1 falha aberta no passo p, A2 base do push na develop, A3 praticas §10) · `técnico`
- E7. K-405 reduzido: só o passo "Medir o runner" e o maxWorkers por ambiente, sem separar o web, para não aumentar minutos · `técnico`
- E8. Runner próprio sem custo e isolado (decisão do dono "Monte"; segurança: docs/security/107-runner-proprio.md) · `confirmado`

## Etapas
- E1.1 (devops-engineer): completar a ci/105-ci-economia (já aprovada nos 4 portões no 06aecfda) com E3, E4 e E6 e a estimativa E5, só localmente (sem push até a cota voltar).
- E1.2 (tech-lead) ∥ E1.3 (qa-engineer) ∥ E1.4 (devops-engineer) ∥ E1.5 (security-engineer): revalidação do delta.
- E1.6 (devops-engineer): K-405 reduzido (E7) sobre a ci/105-k405-diagnostico, só localmente.
- E1.7 (tech-lead) ∥ E1.8 (devops-engineer): revalidação do K-405 reduzido.
- E1.9 (assistente do app, quando a cota voltar): o CI econômico entra primeiro, com o rótulo afrouxa-regra do dono.
- E1.10 (devops-engineer): cartão do A2 da segurança: homolog-aprovada do hotfix exige o job build em sucesso (tools/homolog/src/aprovacao.ts:145).
- E1.11 (devops-engineer): runner v2, ajustes A10 a A14 da revalidação de segurança e ordem de aplicação para o assistente (remover v1, aplicar v2, sonda, job de prova).
- E1.12 (devops-engineer): workflows para o runner v2 (runs-on, sem services e container, gitleaks binário, docker build e homolog-aprovada em ubuntu-latest), na 091, sem git.
- E1.13 (tech-lead): review do runs-on próprio (091) e decisão do migracao-smoke.
- E1.14 (devops-engineer): parecer de devops do runs-on próprio.
- E1.15 (security-engineer): parecer de segurança do runs-on próprio.
- E1.16 (devops-engineer): volta do runs-on próprio (migracao e smoke separados, artefatos.test.ts, gitleaks fechado, filtro do imagem).
- E1.17 (tech-lead): revalidação do review do runs-on próprio.
- E1.18 (devops-engineer): revalidação do devops do runs-on próprio.
- E1.19 (security-engineer): revalidação da segurança do runs-on próprio.
- E1.20 (security-engineer): decisão do falso positivo do multicast na sonda do runner v2 (A ou B).
  - Decisão (security-engineer, 18/11): opção B. Tira 224.0.0.1:80 da lista TCP do rede-teste.sh e prova o 224/4 pela regra. O rc 28 segue exigido nos demais alvos. A15: o runner-rede.sh confere cada faixa com iptables -C antes da marca (devops escreve, dono roda). Parecer em docs/security/107-runner-proprio.md.
- E1.21 (security-engineer): reconferência do runner v2 com a sonda só ok, a prova do JIT e o incidente das vagas (fila296); diz se o #551 pode mesclar com o CI verde.
- E1.22 (devops-engineer): delta de devops do #551 no head novo (format do artefatos.test.ts e --workers=3 no test:chromium do ci.yml e do homolog.yml, contra o OOM do e2e nas vagas de 4 GB).
- E1.23 (security-engineer): delta de segurança do #551 no mesmo head, em paralelo ao E1.22.
- E1.24 (devops-engineer): K-418, diagnóstico e proposta para o SIS-INV-03 e o IF-I05 sensíveis à carga das vagas (só leitura e parecer).
- E1.25 (security-engineer): o dono tornou o repositório público (18/11 manhã); decidir se as vagas próprias continuam (fork PR em runner próprio) ou se o CI volta ao ubuntu-latest, grátis em repositório público.
- E1.26 (devops-engineer): parecer do #555 (volta ao ubuntu-latest), conferir que os 5 arquivos ficam idênticos ao estado antes do 107.
- E1.27 (security-engineer): parecer de segurança do #555, no mesmo head.
- E1.28 (tech-lead): review do #555, no mesmo head.
- E1.29 (agile-coach): retrospectiva do pedido 107 (CI sem gasto: runner próprio, impasse #551 x #550, repositório público, volta ao ubuntu-latest, migração ao GitDev), com o placar e as melhorias.

## Fora do escopo
- Pagar, regularizar a cobrança ou subir o limite de gasto do GitHub (decisão do dono: "voce nao deve fazer nada que gasta dinheiro") · `confirmado`
- Opção C (prova local no lugar do CI): anulada pela ordem 4 · `confirmado`

## Suposições

## Perguntas na fila
- PERGUNTA (depois do E1.1): desligar a rodada noturna do homolog (cerca de 55 min por dia)?

## Decisões do usuário (registro literal)
- decisões: no pedido 105 (DECISÃO DO DONO de 2026-11-17 19:47, "voce nao deve fazer nada que gasta dinheiro..."; ORDEM DO DONO de 2026-11-17 20:25; DECISÃO de 20:26, "isso").
DECISÃO DO DONO (2026-11-17 21:02): Repassado pelo assistente (fila269): o dono autorizou montar runners próprios do GitHub Actions nesta máquina, sem custo (3 runners wsl-metricas em contêiner com Docker próprio dind; teste verde em 48 s). Falta trocar runs-on no ci.yml e homolog.yml (arquivo protegido, rótulo afrouxa-regra do dono) e o parecer de segurança do runner. → "Monte" · atributos: confere=seguro; forge=0.47.1
ORDEM DO DONO (2026-11-17 21:04): Repassada pelo assistente (fila270): prioridade agora é o PR mínimo que troca o runs-on do ci.yml e do homolog.yml para [self-hosted, metricas]. 'kit ar' lido como erro de ditado, sem mudar o sentido. → "Depois de kit ar faca tudo para o projeto voltar a andar sem gastar dinheiro"
DECISÃO DO DONO (2026-11-17 21:06): Resposta do dono ao assistente (fila273): o assistente põe o rótulo afrouxa-regra por ele no PR do runs-on (runner próprio) e grava a frase num comentário do PR; merge só com review, devops e segurança aprovados e CI do PR verde. → "Pode fazer o que precisar" · atributos: confere=seguro; forge=0.47.1
PERGUNTA AO DONO (2026-11-18 02:39): fila300 do assistente; a ordem 4 do dono exige CI do PR terminado e verde → "P-107-IMAGEM: o job imagem do CI roda nas máquinas pagas do GitHub e falha em 1 a 2 s pela cobrança, sem rodar nada, em todo PR que mexe no workflow ou nas dependências (#551, Forge 0.47.4). A) aceitar como verde só esse vermelho, com a mensagem de cobrança conferida a cada caso, até a cota voltar; B) mudar o CI para o job imagem rodar só depois do merge (homolog e main); C) esperar a cota. Recomendação: A, temporária."
DECISÃO DO DONO (2026-11-18 05:29): P-107-IMAGEM, pelo assistente do app: aceitar no #551 o job imagem que não inicia pela cobrança e mesclar; vale só para o #551, outro PR com imagem ligado volta ao dono → "A" · atributos: confere=seguro; forge=0.47.4
DECISÃO DO DONO (2026-11-18 08:45): exigir aprovação para toda pessoa de fora (approval_policy all_external_contributors) nos workflows de PR de fork, com o repositório público → "sim" · atributos: confere=seguro; forge=0.47.4
PERGUNTA AO DONO (2026-11-18 08:45): parecer E1.25 da segurança → "P-107-PUBLICO: com o repositório público, A) o CI volta às máquinas do GitHub (agora grátis) e as vagas próprias são desligadas assim que essa mudança entrar, ficando no ar até lá só com a aprovação obrigatória para gente de fora; B) as vagas próprias continuam, com risco aceito por você (A17). Recomendação: A."
DECISÃO DO DONO (2026-11-18 08:46): pelo assistente do app, P-107-PUBLICO = A: CI volta ao ubuntu-latest (PR #555) e as vagas próprias são desligadas depois do merge → "CI no GitHub de novo" · atributos: confere=seguro; forge=0.47.4

## Histórico
- 2026-11-17 20:40: pedido aberto pela divisão do pedido 105 (ordem 6 do dono). Branches já existentes: ci/105-ci-economia (7e404e5f, 4 portões aprovados), ci/105-k405-diagnostico (#549, segurado).
- 2026-11-17 21:07: Segurança reprovou o runner próprio (docs/security/107-runner-proprio.md): A1 dind --privileged (job vira root na VM, alcança token do gh, ssh, .env, banco), A2 runner não efêmero (credenciais legíveis, sequestro), A3 API do Docker em 0.0.0.0:2375 sem TLS. Pedido ao assistente parar os 6 contêineres já (fila274); runs-on (091, 20 linhas trocadas, sem commit) espera o runner corrigido e revalidado.
- 2026-11-17 21:22: brief selado docs/briefs/107-ci-sem-gasto-devops-engineer-1.md f42d5c75c27ec60bab3cef6b639400e83eb90804df153e0d77c851182d740ed1
- 2026-11-17 21:26: brief selado docs/briefs/107-ci-sem-gasto-devops-engineer-2.md f1b2854ea032ea8e67d3332298ecc223af02e2ddae6be0d23b4e75cb696a4605
- 2026-11-17 21:27: Assistente (fila281): v1 removido (contêineres, volumes, imagens, 3 registros no GitHub, pastas; scripts movidos para ~/runner-metricas-v1-desativado). v2 parado no passo 7.2: runner-rede.sh precisa de sudo, que o assistente não tem; fica com o dono de manhã, junto com a conferência das rotas de VPN (BLOQ_EXTRA).
- 2026-11-17 21:33: brief selado docs/briefs/107-ci-sem-gasto-tech-lead-1.md 8282aa896a759e8b9288d50151a1ee9227efedbdd52795cba5f7b8ba5443ce76
- 2026-11-17 21:33: brief selado docs/briefs/107-ci-sem-gasto-devops-engineer-3.md d122f062bda7075a7fa9ef66c9f37783d3006de1da7c2b4725a818d0387d3256
- 2026-11-17 21:33: brief selado docs/briefs/107-ci-sem-gasto-security-engineer-1.md 4f52be032e212372683019d7ab6c65bb58fc286e3777f85c3209714ab1def490
- 2026-11-17 21:39: brief selado docs/briefs/107-ci-sem-gasto-devops-engineer-4.md d564c94872dee1f39daec6ec5eb2479cc9badba3104fe9ab12933b1b450d312a
- 2026-11-17 21:39: Portões do runs-on próprio (091, sem commit): review, devops e segurança reprovaram. Comum: migracao-smoke usa docker compose e o runner não tem Docker (decisão: separar migracao no runner e smoke em ubuntu-latest só na promoção); artefatos.test.ts procura o docker run do restauracao.yml. Segurança: runner v2 ainda sem sonda e sem prova do JIT (falta o sudo do dono). Volta E1.16 ao devops. ERRO-JARVIS: os briefs proibiram git até para leitura.
- 2026-11-17 21:41: brief selado docs/briefs/107-ci-sem-gasto-tech-lead-2.md 5cfbc3c3a701629826342be08561b879254e1b0dee30b34c0e6f4645c2684bed
- 2026-11-17 21:41: brief selado docs/briefs/107-ci-sem-gasto-devops-engineer-5.md 86e6498d4b53731d8d598bcfc516472aa77b83228e2ef4fcb29097e09814bc29
- 2026-11-17 21:41: brief selado docs/briefs/107-ci-sem-gasto-security-engineer-2.md c0278a65f29a7fec6b2c8dfaaa842773c79e46e709733ca3da675a65b78e7b6c
- 2026-11-17 21:44: Revalidação do runs-on próprio: review e devops aprovaram; segurança aprovou o diff e mantém A1 (runner v2 sem sonda nem prova do JIT, depende do sudo do dono) como condição do merge. Commit, push e PR pedidos ao assistente (fila284), sem merge.
- 2026-11-17 21:46: PR #551 aberto pelo assistente (ci/107-runs-on-proprio, head 3bd8fcc7), rótulo afrouxa-regra com a frase do dono em comentário; sem merge até o sudo do dono, a sonda, a prova do JIT, a segurança e o CI verde nos runners próprios.
- 2026-11-18 02:10: Dono: 'rodei o comando' (sudo ./runner-rede.sh); marca /run/metricas-ci.ok de 18/11 02:08. Assistente segue com a sonda e a prova do JIT (fila292); depois a segurança reconfere e o #551 roda nos runners próprios.
- 2026-11-18 02:11: brief selado docs/briefs/107-ci-sem-gasto-security-engineer-3.md 0e6b37f8f781a7a4345ecb40b863d73336912b514e034356fe51b82d361ca6b5
- 2026-11-18 02:30: brief selado docs/briefs/107-ci-sem-gasto-security-engineer-4.md a88605478cf09c0735f7e52a3ed913b3a31ea4793111ad37b23c11d36dcc7d58
- 2026-11-18 02:40: E1.21 aprovado (security-engineer-4): runner v2 cumpre o parecer; #551 pode mesclar com o CI verde do run novo. Abertos sem bloquear: A14, A15, A16 (runner-rede.sh se recusa a rodar com vaga no ar).
- 2026-11-18 02:38: brief selado docs/briefs/107-ci-sem-gasto-devops-engineer-6.md a265b10d12d1f3e701929e3124b3661a45943fa2af33f2fe9f6ff4d88bdfd633
- 2026-11-18 02:38: brief selado docs/briefs/107-ci-sem-gasto-security-engineer-5.md 9d9a7589a23dda356c06f2fa906bd08de541886346c03e47e6301da1d1f9d571
- 2026-11-18 03:54: impasse #551 x #550 (fila310-ASSISTENTE): o e2e-parte 2/2 do #551 falha em IF-00 e IF-I01 pela develop vermelha desde o T3 (#547); o #550 corrige, mas seu CI roda pelo workflow da develop (cobrança). Decisão técnica do Jarvis (opção A do assistente): base do #550 vira ci/107-runs-on-proprio, merge do #550 nela com CI verde, depois o #551 inteiro na develop. B (cherry-pick) e C (aceitar as falhas) descartadas.
- 2026-11-18 05:05: brief selado docs/briefs/107-ci-sem-gasto-devops-engineer-7.md 4b395809b55f621cd1a1a0d2f71a23e166282e2fff4eec368b3a3908f960dded
- 2026-11-18 05:07: E1.24 entregue (devops-engineer-7): causa do K-418 é o teto padrão de 30 s por teste; correção proposta, sem tirar asserção: test.setTimeout(180_000) no SIS-INV-03 e 90_000 no IF-I05 e IF-I06 (dono qa-engineer); review e QA, sem gatilho de segurança. Implementação espera pasta de trabalho livre (item 6 da lista do dono).
- 2026-11-18 05:25: CI do #551 (run 44259290497, head ac35e6ce, com o #550 dentro) todo verde nas vagas próprias, exceto imagem: não iniciou pela cobrança (0 passos, 2 s, anotação de pagamento). Pronto para o merge na develop; espera só a resposta do dono à P-107-IMAGEM.
- 2026-11-18 05:28: #551 mesclado na develop pelo assistente (a597ef39, squash, leva o #550). Daqui em diante o CI dos PRs roda nas vagas próprias. A fila segue um por vez.
- 2026-11-18 08:36: O dono tornou o repositório público de novo para acelerar (mensagem: tornei o repositorio publico de novo paara acelerar).
- 2026-11-18 08:36: brief selado docs/briefs/107-ci-sem-gasto-security-engineer-6.md 1dd1e2ad593c172d8c3da580b2d97b1ca02edea63609f162c29d1792b508a2a3
- 2026-11-18 08:46: brief selado docs/briefs/107-ci-sem-gasto-devops-engineer-8.md 05e12ba780102ef0f5b38f2e5ca8951696bb4f703506489bf5db4ec2c34ea56f
- 2026-11-18 08:49: brief selado docs/briefs/107-ci-sem-gasto-security-engineer-7.md a9156cfd2bc27a9754e27ffb651eb9bce16991b6cb40879a015413e7e0fb2285
- 2026-11-18 08:57: brief selado docs/briefs/107-ci-sem-gasto-tech-lead-3.md 3af10703cb6701b1483cbcca83e53f9e796b72624b6ad0d7161d24e93f4f9c4b
- 2026-11-18 10:52: brief selado docs/briefs/107-ci-sem-gasto-agile-coach-1.md 2a6acb357b0ccabccb5f490742df7678d6163872b2a67b8fb56dbf6292ec07e5
- 2026-11-18 10:53: Retrospectiva gravada em docs/retros/107-ci-sem-gasto.md (agile-coach-1). Pedido fechado: CI de volta ao ubuntu-latest com o repositório público (#555), vagas próprias desligadas e lista de runners vazia.
