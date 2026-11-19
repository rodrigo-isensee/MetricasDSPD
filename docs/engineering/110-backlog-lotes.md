---
contrato: 0
---
# 110 E2.262: backlog aberto em lotes executáveis sem o dono

Triagem do tech-lead (O-110-35, ordem de 19/11), só leitura no código. Fontes lidas em 2026-11-19:
`KANBAN.md` (Entrada, Pronto para fazer, Em andamento, Code review, QA, Aguardando, Bloqueado),
back `origin/develop` `d6b64938` (protheus/metricas-dspd) e front `gitlab-front/develop` `fa9d175`
(protheus/metricas-dspd-frontend). Evidência por commit (back, salvo "front:") ou `arquivo:linha`.

## 1. Lotes (ordem: valor para o usuário e risco)

O teto H1 vale por item (150 linhas de código fora testes e docs); a classe final é a do `forge-check classe`.

### Lote 1: histórico do dim_sprint e textos de arquitetura
- Repositório: back. Agente: `software-architect` (desenho), depois `node-backend` na migração.
- Cartões: K-408, K-291, K-174 (só o plano).
- K-408: `server/src/modulos/businessmap/projetor.ts:314` apaga e reinsere `dim_sprint` por card;
  datas antigas da Sprint se perdem na projeção. Desenho SCD2 ou versões, com revisão de modelagem
  (tech-lead e arquiteto) antes da migração `server/migrations/0043_*`.
- K-291: `docs/architecture/adr/0030-sem-simulado-na-web.md:91` segue "pendente" na tabela de Leituras.
- K-174: plano do arquiteto para o custo de `calendario.ts` e `gerarBaseMock` (só o lote 1, #316, entrou);
  o código fica para depois do plano (biblioteca T2.5).
- Arquivos: `docs/architecture/` (desenho, ADR 0030), `server/migrations/`, `server/src/modulos/businessmap/projetor.ts`.
- Classe estimada: C (migração e projeção); a ADR 0030 e o plano, T.

### Lote 2: acessibilidade dos filtros e do Resumo
- Repositório: front. Agente: `react-frontend`; UX revisa.
- Cartões: K-300, K-338.
- K-300: `web/src/features/operacional/resumo/FiltroEquipeBloco.tsx` sem região viva (grep de
  `aria-live`/`role=` vazio). O `test.skip` do CA-6 (`e2e/tests/resumo-equipe.spec.ts:95`) só sai
  depois do lote 3 publicado; fica fora deste lote.
- K-338: foco das 4 listas na folha do celular, retry fora da região viva, foco no body
  (`web/src/features/filtros/FiltroMulti.tsx:136`, `:216`, `:257`).
- Arquivos: `web/src/features/filtros/FiltroMulti.tsx`, `web/src/features/filtros/BarraFiltros.tsx`,
  `web/src/features/operacional/resumo/FiltroEquipeBloco.tsx` e os testes deles.
- Classe estimada: N.

### Lote 3: semente do mock e código morto da biblioteca
- Repositório: back. Agente: `node-backend`.
- Cartões: K-374, K-298 (parte do back).
- K-374: `registroProblema` sem consumidor nas métricas (só `packages/metricas/src/acelerato/extensao.ts:16`
  e `:22` e `packages/mock/src/complementares.ts:78`); o S11 já lê a Avaliação de Problema (#485).
  O "espera o D-15" do quadro parece vencido; o autor confirma no início do lote, e se o vínculo ainda faltar o K-374 sai do lote.
- K-298: uma equipe do fluxo com menos de 20 itens na semente do mock (`packages/mock/src/`).
- Os dois mudam o hash da base mock: um só número de versão dos pacotes. O front recebe na próxima
  publicação da homologação do DevOps (P-110-34); o fim do `test.skip` do K-300 entra depois dela.
- Arquivos: `packages/metricas/src/acelerato/extensao.ts`, `packages/mock/src/complementares.ts`,
  `packages/mock/src/businessmap/`, testes e hash de referência do mock.
- Classe estimada: N (C se a catraca tratar o hash como controle).

### Lote 4: estabilidade do e2e e raiz do front
- Repositório: front. Agente: `qa-engineer`.
- Cartões: K-418 (só os testes), K-120, K-233, K-424 (só o `@mermaid-js/mermaid-cli`).
- K-418: `e2e/tests/intensivo-sistemico.spec.ts:21-36` (`prontos()` com 30 s fixos) e IF-I05 em
  `e2e/tests/intensivo-filtros.spec.ts:615`; a parte do OOM e das vagas era do CI do GitHub (obsoleta).
- K-120: `e2e/playwright.config.ts:46` e `:57` com `reuseExistingServer: !CI`; E2E_PORTA (`:4-6`)
  mitiga; decidir com prova se basta ou se desliga.
- K-233: `package.json:15` (front) formata só `web`; incluir `e2e` e formatar.
- K-424: `e2e/package.json:31` traz o mermaid-cli, sem uso no front (grep de `mermaid` em `web/` e `e2e/` vazio).
- Arquivos: `e2e/tests/intensivo-*.spec.ts`, `e2e/playwright.config.ts`, `package.json`, `e2e/package.json`,
  lock e a formatação de `e2e/**`.
- Classe estimada: N (lock e config de teste).

### Lote 5: scripts e diagnóstico do back
- Repositório: back. Agente: `node-backend`.
- Cartões: K-186, K-175, K-176.
- K-186: `server/src/modulos/businessmap/diagnostico.ts:152` liga `limite429` e o `catch` (`:162-171`)
  não o volta a falso; mais a frase do cabeçalho e o nó raiz (A5, A1 e A3 do 052).
- K-175 e K-176: `scripts/suite-unica.sh` (retorno do flock, fd herdado, variável exportada, espera
  sem teto; depois o registro de cada espera). O #407 tocou só a trava do teste.
- Arquivos: `server/src/modulos/businessmap/diagnostico.ts`, `scripts/suite-unica.sh`, `scripts/suite-unica.test.sh`.
- Classe estimada: C (script de trava); mutante por guarda mudada.

### Lote 6: documentos de engenharia e branches antigas
- Repositório: back. Agente: `tech-lead` (só documentos).
- Cartões: K-301, K-137, K-125, K-331.
- K-301: `docs/engineering/praticas.md` sem a regra de prova de banco (grep vazio); a parte do job do
  CI do GitHub é obsoleta e a do pipeline é do DevOps.
- K-137: checklist de computador novo no `README.md` do back (o e2e e o Chromium agora são do front).
- K-125 e K-331: seis branches no remoto `github` com commits fora da develop
  (`feature/011-metricas-tambem-back`, `feature/011-fase2-back`, `fix/k313-k307-web`,
  `feature/077-l7-sust-real`, `fix/k174-docs-contratos-carga` `e90993ee`, `feature/087-k215-recorte-sust`
  `5e051a37`); dizer para cada uma se vira MR ou se descarta. Apagar é do dono.
- Arquivos: `docs/engineering/praticas.md`, `README.md`, `docs/engineering/110-branches-antigas.md`.
- Classe estimada: T.

## 2. Executáveis fora dos 6 lotes (fila seguinte)
- K-371 (back, devops-engineer, C): `.githooks/pre-push` não chama `.githooks/pre-push.local`.
- K-128 (front, react-frontend): `web/src/data/mock/nucleoMock.ts:60` COM_TAMBEM sem T11, T13 e T14; a branch 048d nunca entrou.
- K-129 (back ou UX): `packages/metricas/src/businessmap/t11.ts` não traz meses de pico; DTO ou ficha.
- K-139 (back, ux-designer, T): ficha da T14; a ficha "sem commit" de 23/10 não está em commit nenhum.
- K-203 (back, software-architect, T): textos do plano 063 (A1 a A3).
- K-177 (front + ficha, react-frontend e ux-designer): achados médios da UX da T14.
- K-127 (front e back docs): F9 em `web/scripts/size.mjs:61`; ADR 0021 segue "proposta" (linha 3) até a sonda 1b.
- K-133 (front): CLS de /tatico; medir antes de mexer.
- K-088 (back, tech-lead): lint do coletor resistente a contorno; conferir `server/eslint.config.js` primeiro.
- K-424 (front): Dockerfile monta o `~/.npmrc` inteiro como segredo (`docker/web/Dockerfile:4`, `:15`); a segurança decide se basta.
- K-226 (back): `package.json:19` formata sem `server/`; diff em massa, só com a fila de MRs do back vazia.
- K-146 (os dois): eslint 10 e TypeScript 6 (hoje `package.json:55`, `:58`, `:64`).
- K-074 e K-075 (front): usabilidade e celular; a branch 048b é de 29/10, antes da divisão; grandes, pedem corte.
- K-211 (back): a tendência da sustentação já entrou (#285); a do fluxo pede o próximo passo do 077.
- K-104 (docs): CAs da R-1 do 011; provável obsoleto, conferir antes de abrir.

## 3. Fora dos lotes: dono, DevOps ou dado real
- K-216: na VM, o dono roda o roteiro (Em andamento).
- K-200: release e publicação do 063, ação do dono.
- K-213: bits do Apontamento; decisões do dono; o comando do K-330 já existe (a597d1423), o dono roda.
- K-330: feito (a597d1423); falta só o dono rodar com o `.env`.
- K-215: `textoEquipes` supõe a marca pela primeira palavra; confirmação do dono.
- K-342: lista fechada de setores muda a regra (setor novo pede código); pergunta ao dono antes.
- K-235: P-E10-2, P-E10-5 e P-E10-6 com o dono (a recusa da lista entrou no #258).
- K-207, K-212, K-231, K-234: dependem do WS1 (pessoas) ou do de-para P-L2-1.
- K-237, K-087: pedem leitura da API real do BusinessMap (credencial do dono).
- K-274, K-384: nomes reais dos times e consulta na base real.
- K-368, K-367, K-360: pronto sem código; só a validação do dono (Jarvis move ao Pronto).
- K-197, K-188: discovery de UX que termina na validação do dono no protótipo.
- K-223, K-141, K-312, K-309: ações do dono (limpar branches, ambiente, ferramentas, aplicar a proposta #422).
- K-358, K-405, K-427 (smoke 200/421): pipeline e ambiente do DevOps da Unifique.
- K-298 (parte do front): espera a publicação dos pacotes pela homologação do DevOps.
- K-370, K-183: esperam versão nova de pacote de terceiros (node-pg-migrate com glob 14; jspdf e mermaid).

## 4. Resolvidos ou obsoletos (sair do quadro)
- Já na develop do back: K-283 (#391), K-285 (#392), K-293 (#393), K-287 (#401), K-295 (#402),
  K-321 (#403), K-320 (#404), K-256 (#407), K-322 (#409), K-126 (#432), K-314 F1 (#435),
  K-337 (#437), K-336 (#439), K-236 e K-243 (#420), K-145 (#147), K-143 (#421), K-343 (#429).
- Já na develop do back: K-323 (25f471c7d), K-324 (f30d9b6ad, 55308e884), K-325 (#419), K-329 (#458),
  K-332 (#425), K-333 (#418), K-334 (#453), K-341 (#454), K-344 (#455), K-086 (#430), K-089 (#431).
- Já na develop do back: K-351 (#464; a data da versão de critério perdeu efeito pelo marco zero P-110-29),
  K-365 (#465), K-407 e K-409 (269f105f2, #548), K-422 (c37d333bf), K-423 (fd98da4a6, ce0ff1d25, c6cb64a70),
  K-425 (c1597fca0), K-427 testes e ADR (dd743adb0), K-406 (8f4e77738), K-429 (1681c6c47),
  K-410 (13ef7f497), K-411 (ea5c5e012), K-421 (9a16eaa2c), K-182 (coleta real do BM, 808aafef1).
- Na develop do front: K-413 (d408035), K-416 (569ced8), K-417 (8904557), K-426 (564853e),
  K-428 (9a1301a), K-430 (e367232).
- Resolvidos por leitura: K-224 (`server/src/modulos/acelerato/controle.ts:36`, CA-8),
  K-227 (ADR 0023 linha 3, vigente), K-340 (`docker-compose.prod.yml:28` e `:77` com PG_REF_URL),
  K-142 (`README.md:25` usa `chromium:local`; o e2e foi ao front), K-229 (o Não publicado só traz
  itens do 105; os fragmentos do K-377 substituem a proposta 073).
- Obsoletos pela saída do GitHub (P-110-9): K-419, K-248, K-247, K-160, K-161, K-327 (as versões
  ficaram alinhadas no K-430).
- Os cartões marcados "feito" na Entrada (K-348 a K-366, K-369, K-372 a K-404 com o merge citado) vão ao Pronto.
- Em curso, fora da triagem: K-412, K-414, K-415 (back d6b64938; front na branch `feature/105-t15-front`, 33b3ddb).

## 5. Fábrica: melhorias a registrar, nunca em lote
K-395, K-390, K-345, K-339, K-259, K-252, K-253, K-250, K-246, K-245, K-238, K-240, K-239 (processo),
K-187, K-170, K-168, K-167, K-166, K-165, K-159, K-158, K-157, K-156, K-147, K-164, K-152, K-153.
Vão pela skill `contribuir-com-o-forge`; muitas citam o GitHub e o `gh` e pedem releitura contra a 0.47.7 antes do registro.

## 6. Observação sem cartão
A develop do back ainda traz `.github/` (workflows, `dependabot.yml`), e também `web/`, `e2e/` e
`docker/web/` (passo 5 de `docs/architecture/110-divisao-repositorios.md:99`, ainda por fazer).
Os dois entram na normalização do GitDev (ordem do dono de 18/11 12:44); não entram nos lotes acima.
O lote 2 e o lote 4 mexem só no front; mudança na cópia do back em `web/` ou `e2e/` não vale.
