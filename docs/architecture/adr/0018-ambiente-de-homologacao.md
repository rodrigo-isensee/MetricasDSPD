# 0018 - Ambiente de homologação: branch `homolog`, Compose isolado em loopback e suíte de homologação portátil
- Status: **vigente** (decisão do usuário em 2026-10-12, [`alinhamentos/2026-10-12-homologacao.md`](../../alinhamentos/2026-10-12-homologacao.md); onde divergir do texto abaixo, a decisão prevalece: fluxo `develop` → `homolog` → `main` por PR de merge, rotina noturna na CI hospedada e não no Windows (H-5), `perf` e Lighthouse no PR para `homolog` e no portão, fluxo em `docs/engineering/fluxo-homologacao.md`)
- Data: 2026-10-12
- Substitui parcialmente: ADR 0010 (linha "homologação" da tabela de ambientes e o job `deploy` para homologação), ADR 0014 §"Execução" (passa a haver um segundo projeto Compose). A linha "homologação" da ADR 0013 continua sendo o alvo de nuvem futuro.
- Não muda: custo zero (ADR 0014), loopback até o SSO (D-1), webhook desligado (D-2), a `main` é do usuário, o portão de code review e QA por entrega. **D-1 revista em 2026-11-18 (Revisão 1, pedido 110, abaixo):** os ambientes compartilhados de homologação e produção ficam só na rede interna, sem login, até o SSO; o loopback continua para o ambiente local da máquina do usuário. **RV1-1 ajustada em 2026-11-19 (Revisão 2, P-110-36):** em homologação o nome de pessoa da aba Apontamento sai só para a rede interna.
- Plano técnico: [`features/homologacao.md`](../features/homologacao.md)

## Contexto
O usuário pediu "um ambiente e uma branch para homologação; sempre vamos subir para homolog, rodar mais testes, e só depois vai para a `main`". Restrições: nada pago, nenhuma hospedagem disponível, a única máquina é um notebook WSL com 8 GB (tarefas pesadas uma de cada vez, homologação pesada de madrugada), migração para um Git corporativo em breve (o desenho tem de funcionar igual lá), dados ainda mockados. Hoje o PR roda lint, tipos, cobertura, `test:pg`, build, gate e E2E da SPA contra `vite preview` com o mock no navegador; nada testa a pilha implantada (nginx → API → PostgreSQL com papéis reais), a migração a partir do estado da `main`, nem backup e restauração.

## Decisão
1. **Branch `homolog`, de longa duração, entre as branches de trabalho e a `main`.** PRs de `feature/`, `fix/`, `docs/`, `chore/`, `refactor/` (criadas a partir da `main`) têm base `homolog`. Code review e QA continuam no PR, como hoje. Depois do merge em `homolog` roda a **suíte de homologação**; com ela verde, abre-se o PR de release `homolog` → `main`, que o usuário valida e mescla. Após o merge, `homolog` é avançada até a `main` (fast-forward). A `homolog` nunca é reescrita (sem force push); reverter é `git revert -m 1`.
2. **A lógica fica em scripts, não no CI.** `scripts/homolog/*.sh`, expostos como `pnpm homolog:*`, fazem tudo (implantar, semear, testar, medir, fazer backup e restaurar). Workflows de CI e agendadores só chamam os scripts. Trocar de GitHub para o Git corporativo é reescrever um arquivo de pipeline de ~30 linhas, não a homologação.
3. **O ambiente persistente roda na máquina do usuário**, como um segundo projeto Docker Compose (`-p metricasdspd-homolog`), separado do de desenvolvimento: volume, rede e banco próprios, portas próprias **só em 127.0.0.1** (web 18080, API 13000, Postgres 15432), segredos próprios em `.env.homolog` (fora do git), imagens marcadas com o SHA implantado. O código implantado é sempre um **snapshot de `origin/homolog`** exportado com `git archive` (nunca a árvore de trabalho), então o que está em homologação é exatamente o que está no remoto.
4. **Dois executores da mesma suíte:**
   - **Efêmero no CI hospedado** (agora, com mock): workflow `homolog` em `push` para `homolog` sobe a pilha num runner hospedado gratuito, roda a suíte inteira e descarta. É o portão automático e não pesa no notebook.
   - **Local, noturno** (sempre disponível; obrigatório quando houver dado real): o agendador do Windows chama `pnpm homolog:noite` de madrugada; o script confere a memória e a carga antes, atualiza o ambiente persistente se `origin/homolog` mudou e roda a suíte uma etapa pesada por vez. `pnpm homolog:subir` faz só a implantação, sob demanda.
   Dado real **nunca** vai ao runner hospedado: com integração real, o executor efêmero continua só com o mock e a suíte com dado real roda só no local (ou, no futuro, em infraestrutura corporativa, com os mesmos scripts).
5. **Dados:** agora, seed mock determinístico (`gerarBaseMock`, semente e data âncora fixas, as mesmas do CI), aplicado sobre o banco persistente. Cópia ou carga real só depois de D-5 (retenção e eliminação), I-13 e de uma decisão explícita do usuário, e somente no executor local.

## Alternativas consideradas
- **Runner self-hosted no notebook (GitHub ou corporativo).** Prós: deploy automático real ao mesclar. Contras: workflow do repositório executa na máquina do usuário com acesso ao `.env` e ao Docker (equivalente a root); em repositório público, PRs de fork podem chegar a ele; é mais um serviço de longa duração consumindo memória. Rejeitado agora; reavaliar em infraestrutura corporativa, onde ele seria o caminho natural (ADR 0010, I-9).
- **GitHub Environments + job de deploy.** Prós: segredos por ambiente, histórico de implantação. Contras: não há alvo para implantar (sem hospedagem); revisores obrigatórios em repositório privado exigem plano pago; não existe no Git corporativo com o mesmo nome. Usável só como rótulo no executor efêmero; não é a base do desenho.
- **Codespaces.** Prós: 2 núcleos e 8 GB fora do notebook, cota gratuita mensal. Contras: não é persistente (hiberna após inatividade), cota pessoal acaba, portas passam por autenticação do GitHub, some na migração para o Git corporativo. Rejeitado.
- **Hospedagem gratuita (Render, Fly.io, Oracle Always Free, Railway).** Prós: URL compartilhável. Contras: viola D-1 (sem SSO, o ambiente ficaria na internet), terceiro guarda os dados (LGPD quando houver dado real), camadas gratuitas mudam sem aviso. Rejeitado.
- **Só o executor local, sem CI.** Prós: um lugar só. Contras: tudo pesa no notebook; homologação para se a máquina estiver desligada. Fica como modo de contingência se o Git corporativo não tiver runners.
- **Só o executor efêmero, sem ambiente persistente.** Prós: zero memória local. Contras: o usuário não tem onde abrir e validar à mão; não testa migração sobre um banco que viveu releases anteriores. Rejeitado como único executor.
- **Homologação no mesmo projeto Compose do dev, com outro database.** Prós: um Postgres a menos. Contras: `db:reset` do dev apaga a homologação, o mesmo superusuário e as mesmas senhas, portas conflitam. Rejeitado.

## Consequências
- **Mais fácil:** testar a pilha implantada de verdade (nginx, proxy, papéis e GRANTs, migração sobre estado anterior, backup e restauração) sem gastar nada; mudar de Git sem refazer a homologação; reproduzir localmente qualquer falha do CI com o mesmo comando.
- **Mais difícil:** um passo a mais até a `main` (release em lote); um segundo conjunto de imagens e um volume no disco do WSL; reverter uma feature já em `homolog` exige `revert` e, para reintroduzi-la, "revert do revert".
- **Riscos:** notebook desligado ou suspenso de madrugada (a suíte noturna não roda; o executor efêmero cobre enquanto houver CI); execução noturna disputar memória com algo esquecido aberto (o script aborta pelo teto do Jarvis); `homolog` divergir da `main` (verificação no script e no PR de release); migração aplicada em homologação e depois rejeitada (restauração do backup pré-implantação, ver plano §4).

## Revisão 1 (2026-11-18, pedido 110, E2.74): D-1 passa a "só rede interna até o SSO" nos ambientes compartilhados

Estado da revisão: **vigente por decisão do dono**. O texto acima fica como registro; onde divergir, vale esta revisão.

Decisões do dono que a motivam (pedido 110, `## Decisões do usuário`): **P-110-1 = A** e **P-110-11 = A** (homologação e produção no Kubernetes do DevOps, com a VM como produção provisória; ADR 0033 do pedido 110); **P-110-13 = A** (homologação fora da máquina do usuário, alimentada pela branch `homolog`); **P-110-14** (2026-11-18 14:09: "sem login por enquanto; o sistema fica disponível só na rede interna; SSO fica para depois"); **P-110-27 = A** (2026-11-18 15:25: a aba Apontamento aceita os nomes oficiais de cada ambiente, `APONTAMENTO_HOSTS`, ADR 0020 revisão 7).

**Por que a revisão (evidência de execução).** A D-1 ("loopback até o SSO") supunha a homologação na máquina do usuário, com portas só em `127.0.0.1` (item 3). Com a homologação no cluster, o painel é aberto pelo nome interno `https://metricas-dspd.homol.redeunifique.com.br`, e a aba Apontamento, que ainda seguia a D-1 pela ADR 0020 R4-5, respondeu **HTTP 421** (pergunta P-110-27, 2026-11-18 15:24).

**RV1-1. D-1 revista.** Nos ambientes **compartilhados** (homologação e produção no cluster ou na VM provisória), o sistema é servido **só na rede interna**, sem login, até o SSO (P-110-14). O alcance de rede (ingress sem publicação na internet) é controle do DevOps. A aba Apontamento segue a mesma regra, pela lista fechada de nomes por ambiente da ADR 0020 revisão 7, com nomes de pessoa desligados (`APONTAMENTO_NOMES`, P-1 do pedido 059) (em homologação, revisto na Revisão 2).

**RV1-2. O que continua.** O ambiente **local** de homologação (`pnpm run homolog:subir`, item 3) continua com portas só em `127.0.0.1`. Continua rejeitada qualquer hospedagem na internet (alternativa "Hospedagem gratuita": o motivo, sem SSO o ambiente ficaria na internet, segue valendo). Dado real nunca vai ao runner hospedado (item 4). D-2, custo zero e a `main` do usuário não mudam por esta revisão.

**Afrouxa?** Sim: D-1 (loopback) passa a rede interna nos ambientes compartilhados. Decidido pelo dono (P-110-13, P-110-14, P-110-27). Nada em `docs/regras/` nem em `tests/config.json` muda.

**Risco residual.** Sem SSO, qualquer pessoa na rede interna que chegue ao nome do ambiente vê o painel e a aba Apontamento (pseudonimizada, "Pessoa n"; ADR 0020 revisão 7, risco (a)). A checagem de `Host` da aba barra DNS rebinding, não é autenticação.

**Alternativas (RV1).** (a) Manter a D-1 e deixar homologação e produção acessíveis só por túnel ou na máquina do usuário: contraria P-110-1, P-110-13 e P-110-14; preterida pelo dono. (b) Esperar o SSO para abrir os ambientes: idem, e é a opção B da P-110-27, recusada.

**Critério de reversão (RV1).** Rever se (i) algum nome dos ambientes compartilhados responder de fora da rede interna (teste do DevOps ou auditoria): volta ao dono, com a aba Apontamento fechada até o SSO; (ii) o SSO entrar (a D-1 passa a ler "rede interna com login", e esta revisão é substituída).

## Revisão 2 (2026-11-19, pedido 110, E2.276): nome de pessoa na homologação, só rede interna (P-110-36)

Estado da revisão: **vigente por decisão do dono** (P-110-36 = A, 2026-11-19 08:19). O texto da Revisão 1 fica como registro; onde divergir, vale esta.

**RV2-1.** Na homologação compartilhada, a aba Apontamento mostra o nome real só a clientes cuja origem real esteja em `APONTAMENTO_REDE_INTERNA` (ADR 0020 revisão 8); fora dela, "Pessoa n". Produção segue com nomes desligados. Sem login até o AD (P-110-36: "login pelo ad nao precisa agora").
**Afrouxa?** Sim: RV1-1 ("nomes de pessoa desligados") em homologação. Decidido pelo dono (P-110-36 = A).
**Critério de reversão (RV2).** O mesmo da ADR 0020 revisão 8; e o RV1(i) desta ADR (nome do ambiente respondendo de fora da rede interna) desliga também o nome.

## Leituras
| Data | Medida | Veredito (manter, ajustar, reverter) |
|---|---|---|
| 2026-10-12 | Decisão do usuário (alinhamento de 2026-10-12); ADR sem tabela de leituras até a revisão 1 | manter |
| 2026-11-18 | Revisão 1 (pedido 110, E2.74): homologação no cluster por nome interno; a aba Apontamento respondeu 421 em `https://metricas-dspd.homol.redeunifique.com.br`; D-1 passa a "só rede interna até o SSO" nos ambientes compartilhados | ajustar (D-1); nova leitura quando o DevOps confirmar que os nomes não respondem de fora da rede interna |
| 2026-11-19 | Revisão 2 (pedido 110, E2.276, P-110-36 = A): nome de pessoa na homologação só para a rede interna; nenhum código ainda | ajustar (RV1-1); nova leitura depois do smoke S-A/S-B em homologação |
