# Fluxo de branches e gates: develop → homolog → main

> **Nota (pedido 110):** o runtime de homologação e produção passa ao Kubernetes do DevOps da Unifique (ADR 0033, proposta). Este documento fica como histórico; a homologação local em Compose (ADR 0018) não substitui a homologação do DevOps.

Status: **aprovado pelo usuário em 2026-10-12** (decisões em [`docs/alinhamentos/2026-10-12-homologacao.md`](../alinhamentos/2026-10-12-homologacao.md), que prevalecem sobre as propostas e perguntas abaixo). Mínimo útil implementado (HM-01 a HM-03, etapas H1, H2, H3 parcial e H8 parcial): §13. `praticas.md` §9 e §10 apontam para este documento.
**GitDev (pedido 110, 2026-11-18):** o repositório vive no GitDev (`origin`, `protheus/metricas-dspd`; front-end em `protheus/metricas-dspd-frontend`) e toda promoção é por merge request (MR); o GitHub está congelado, só leitura (decisão do dono P-110-9), e os workflows de `.github/` não rodam mais. O pipeline é do DevOps da Unifique (`devops/pipelines`, incluído pelo `.gitlab-ci.yml`); os testes ainda não rodam nele (decisão do dono): antes de cada merge a suíte local `pnpm run pronto` roda verde e vai anexada ao MR, e um pipeline de MR `failed` só é aceito no caso exato de 0 jobs sem erro de YAML (P-110-18). Os gates abaixo descrevem o alvo que o pipeline novo deve cobrir, com os mesmos nomes de job; o inventário e as configurações do GitDev estão em `docs/devops/110-gitdev-normalizar.md`.
Autor: tech-lead. O ambiente de homologação (infra, dados, URL, deploy) é desenhado em [`docs/architecture/features/homologacao.md`](../architecture/features/homologacao.md) e não é repetido aqui; este documento trata só de branches, gates, versionamento e rollback.

## 1. Pedido e princípio

"Uma branch para homologação; sempre subimos para homolog, rodamos mais testes, e só depois vai para a main." Princípio: **a `main` só recebe o que já provou, em homolog, que funciona**. A main continua sendo do usuário.

## 2. Fluxo

```
feature/* fix/* docs/* chore/*
        │  PR (squash)         gate 1: CI do PR
        ▼
     develop                   integração contínua, pode estar "meio" quebrada só por pouco tempo
        │  PR (merge commit)   gate 2: suíte completa; deploy em homolog
        ▼
     homolog                   ambiente de homologação = esta branch
        │  PR (merge commit)   gate 3: soak + aprovação do usuário
        ▼
      main                     produção; cada promoção recebe tag vX.Y.Z
```

Regras:

- Branches de trabalho saem da `develop` (e não mais da `main`); hotfix é a exceção (§6).
- Toda promoção é **por pull request**, nunca push direto, nem entre `develop` e `homolog`.
- Só se promove adiante, de degrau em degrau: nada pula `homolog`.
- `homolog` só recebe de `develop` (e de `hotfix/*`, §6); `main` só recebe de `homolog` (e de `hotfix/*`).
- Nenhuma feature nova entra em `homolog` enquanto a candidata atual aguarda o gate 3, exceto correções dela (congelamento da candidata; §4).

## 3. Quem mescla

| Degrau            | Quem mescla                                                              | Por quê                                                                |
| ----------------- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------- |
| feature → develop | `tech-lead` (após review e QA do cartão); em dispensa de review, ninguém | é o fluxo de hoje, com agentes; a develop não é produção               |
| develop → homolog | `tech-lead`, com o Jarvis abrindo o PR; o usuário é avisado              | é rotina de time, sem decisão de produto; os gates automáticos decidem |
| homolog → main    | **somente o usuário**                                                    | a main é do usuário (CLAUDE.md); é a validação de negócio              |

Ressalva: no GitDev, quem mescla é quem a branch protegida deixa ("Allowed to merge"): na `main`, só o usuário; em `develop` e `homolog`, quando protegidas (alvo: hoje só a `main` está protegida, e a de `develop` e `homolog` fica a pedir ao DevOps), o papel que mescla (o tech-lead envia `develop` e `homolog`, decisão do dono P-110-10). Se o token do assistente tem `Maintainer` ou só `Developer` é pergunta aberta ao dono (`docs/devops/110-gitdev-normalizar.md` §2.7); nenhum agente mescla na `main`, e o merge de MR pelo assistente passa pelo prompt de permissão.

## 4. Gates e checks por branch

**Hoje** nenhum destes checks roda no pipeline (os testes entram depois, decisão do dono); vale a suíte local anexada ao MR (P-110-18). A tabela é o **alvo** do pipeline do DevOps: os nomes dos jobs não mudam (`rapida`, `testes`, `filtro`, `banco`, `openapi`, `imagem`, `build`, `e2e`, `seguranca`, `perf`), e quando eles existirem a `develop` passa a exigi-los por "Pipelines must succeed" (§15).

| Gate                          | Evento                            | Obrigatório para mesclar (alvo)                                                                                                                                                        | Roda                                                                                                                     |
| ----------------------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| 1. MR → `develop`             | pipeline de MR, destino `develop` | `rapida`, `testes`, `filtro`, `banco`, `openapi`, `imagem`, `build`, `e2e`, `seguranca`; `banco` pulado pelo `filtro` conta como sucesso                                               | rápido: feedback em minutos                                                                                              |
| 2. MR → `homolog`             | pipeline de MR, destino `homolog` | **todos**: `rapida`, `testes`, `banco` (sem o filtro: sempre), `build`, `e2e`, `openapi`, `imagem`, `perf` (perf + Lighthouse; roda em MR para `homolog` e para `main`)                | suíte completa; o `banco` com migrações do zero **e** sobre cópia do esquema de homolog (migração forward-only ensaiada) |
| 2b. após o merge em `homolog` | pipeline de branch `homolog`      | hoje: a publicação para homologação do DevOps; alvo: portão com qualidade, banco, e2e, perf/Lighthouse, migração e smoke da pilha (E2E contra o ambiente implantado fica pendente, H4) | não obrigatório para MR; é o que alimenta o gate 3                                                                       |
| 3. MR → `main`                | pipeline de MR, destino `main`    | `rapida`, `testes`, `banco`, `build`, `e2e`, `perf` **+** o job que substitui o antigo `homolog-aprovada` (abaixo)                                                                     | revalidação barata; a prova pesada já foi feita em homolog                                                               |

Critério de promoção `homolog` → `main` (hoje conferido pelo `tech-lead` no MR e pelo usuário ao mesclar; depois, por um job do pipeline + decisão humana):

1. O commit candidato é exatamente o HEAD de `homolog` (sem commit novo desde o início do soak).
2. A suíte verde nesse commit (hoje a local, anexada ao MR; depois, o portão do pipeline de `homolog`). A rodada noturna agendada é informativa por enquanto (decisão do usuário, 2026-10-12) e só volta com um Schedule do GitDev e a troca de `EXIGIR_NOTURNA` para `true` em `tools/homolog/src/aprovacao.ts`. Mudança só de docs também passa por homolog; não há rótulo de dispensa.
3. Se a mudança toca coleta ou migração: pelo menos um ciclo de carga incremental completo em homolog, com a contagem de linhas conferida e histórico intacto (cards arquivados e excluídos presentes).
   - Roteiro de deploy (E10, Lote 3): se a release traz entrada nova em `CRITERIOS_ACELERATO` (mudança de SQL, colunas ou campos do Acelerato), o migrador roda `pnpm --filter @metricas-dspd/server run ac:criterios <AAAA-MM-DD>` com a data de vigência da entrada (na release do Lote 3, `2026-11-12`, decisão 26a do pedido 112) **antes** da primeira coleta com `--reconhecer-mudanca`; para as marcas do `ac:criterios` (D-7 e D-10), cada marca usa a data declarada na própria entrada (K-571, 29a) e a data do comando vale só para marca sem data própria (a saída o diz em `vigenteDesdeSemDataPropria`); confira antes, só lendo `ref_versao_criterio` (domínio `acelerato`), que faltam apenas as entradas novas da release; sem a versão gravada a coleta recusa com `reconhecimento-sem-versao`.
   - Roteiro de deploy do BusinessMap (K-234, K-573): a primeira coleta depois da release que traz o controle de coleta é recusada (`parametros-mudaram`) até alguém rodar `pnpm --filter @metricas-dspd/server run bm:coleta incremental --reconhecer-mudanca` uma vez, ao lado do reconhecimento do Acelerato; um `bm:varredura` ou `bm:carga-toque` antes dele também recusa, e o mesmo reconhecimento libera os três. A opção é manual, nunca de rotina. Não rode `bm:ref-sync` com mudança de lista da coleta nem com campo novo enquanto o lote seguinte do K-234 não estiver na base (a coleta, o toque incremental e o Apontamento param juntos com `reconhecimento-sem-versao` ou `releitura-pendente`); suba os lotes na mesma promoção sempre que der.
   - Releitura por campo novo (K-234 L4): campo novo no `bm:ref-sync` seguido de `--reconhecer-mudanca` relê todos os quadros desde o menor `inicio_carga`, com o volume e o tempo de uma carga inicial (só GET): rode fora do horário de uso. O comando avisa `releitura` em stderr. Para saber se a lacuna dos campos 48, 49 e 51 (entraram em 16/11) já foi fechada, rode no banco, só leitura (use o esquema real no lugar de `dspd_bm`; o corte é 17/11 00:00 de Brasília, porque a vigência só guarda a data):

     ```sql
     SELECT m.menor,
            bool_or(c.finalizado_em >= timestamptz '2026-11-17 00:00:00-03'
                    AND (c.parametros ->> 'inicio_carga')::date <= m.menor) AS lacuna_fechada
       FROM dspd_bm.ctl_coleta c,
            (SELECT min((parametros ->> 'inicio_carga')::date) AS menor
               FROM dspd_bm.ctl_coleta
              WHERE tarefa = 'coleta_incremental' AND status = 'sucesso' AND parametros ->> 'tipo' = 'carga_inicial') m
      WHERE c.tarefa = 'coleta_incremental' AND c.status = 'sucesso' AND c.parametros ->> 'tipo' = 'carga_inicial'
      GROUP BY m.menor;
     ```

     `lacuna_fechada` falso, ou nenhuma linha (não há carga inicial com sucesso), quer dizer lacuna aberta: rode `bm:coleta carga-inicial --inicio=<menor> --reconhecer-mudanca`. Carga inicial com `--inicio` posterior a `menor` não fecha a lacuna, e carga terminada em 16/11 conta como não fechada (uma releitura a mais é o lado seguro).
4. Parecer do QA da candidata em `docs/qa/` e notas de versão no PR.
5. **Aprovação do usuário**: ele revisa e mescla.

O job que substitui o antigo `homolog-aprovada` (a escrever pelo DevOps; `docs/devops/110-gitdev-normalizar.md` §2.3) falha se o MR para a `main` não tiver origem `homolog` ou `hotfix/*` (`CI_MERGE_REQUEST_SOURCE_BRANCH_NAME`) ou se o portão do sha candidato não estiver verde; a regra de decisão já existe em `tools/homolog/src/aprovacao.ts`. Ele **não** substitui o julgamento do usuário; evita que se mescle sem a evidência. Limite conhecido: o GitDev não tem regra nativa de "origem só `homolog`"; até o job existir, a origem é conferida pelo `tech-lead` no MR e pelo usuário ao mesclar. `.gitlab-ci.yml` e `tools/homolog/**` pedem revisão atenta do usuário (CODEOWNERS quando houver).

> **Mudança da P-110-18 (2026-11-28).** A P-110-18 (2026-11-18) aceitava mesclar com o pipeline de MR sem job de teste e a suíte local anexada. Por decisão do dono em 2026-11-28 (K-847, opção A), pede-se ao time de DevOps um passo de testes no GitLab: um job `verificacoes` no include `devops/pipelines:/protheus/metricas-dspd/index.yml`, em MR para `develop` e `homolog`, que roda `pnpm run ci:verificar` (build, gate do e2e, cobertura do mock e suíte unit do server). O comando já existe no repositório (`scripts/ci-verificar.sh`; sem segredo, sem Postgres, sem rede; para na primeira etapa vermelha). Até o job existir, vale o portão local da P-110-18, e o `ci:verificar` verde pode ser anexado ao MR. Quando o job estiver ativo e estável, o dono decide se "Pipelines must succeed" passa a valer. Nota: o `.gitlab-ci.yml` real só inclui o pipeline do DevOps; os "jobs com rules" citados na seção 5 e os nomes `rapida`, `testes`, `banco`, `build`, `e2e` da seção 4 descrevem o desenho do GitHub Actions, que não roda no remoto atual (GitDev).

## 5. Proteção de branch (GitDev)

Alvo: as regras abaixo; hoje só a `main` está protegida, e a proteção de `develop` e `homolog` fica a pedir ao DevOps. Settings > Repository > Protected branches (detalhe e estado em `docs/devops/110-gitdev-normalizar.md` §2.1 e §2.2, a conferir no GitDev):

| Branch    | Regras                                                                                                                                                                                                                         |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `main`    | push `No one`; merge só do usuário (dono); force push desligado; MR de release com merge commit; 1 aprovação do dono. A origem `homolog` ou `hotfix/*` é conferida pelo `tech-lead` e pelo usuário até o job do pipeline (§4). |
| `homolog` | push `No one`; merge por MR (tech-lead ou usuário); force push desligado; merge commit, sem squash; branch nunca deletada.                                                                                                     |
| `develop` | push `No one`; merge por MR (tech-lead); force push desligado; squash por MR (§15).                                                                                                                                            |

- "Pipelines must succeed" só liga quando o pipeline tiver os testes: antes disso bloquearia todo MR. Até lá vale a regra P-110-18 (§15).
- O gate vive em **scripts do repositório** (`pnpm run ...`); o pipeline só decide quando chamá-los.
- O hook `.githooks/pre-push` passa a recusar `homolog` também? **Não**: ele bloqueia só a `main`; a `homolog` será bloqueada pela proteção de branch (alvo: hoje só a `main` está protegida, e a de `develop` e `homolog` fica a pedir ao DevOps). (Se o usuário quiser homolog só por MR local também, é uma linha no hook.)

## 6. Hotfix

Defeito em produção, urgente demais para esperar o ciclo:

1. `hotfix/<slug>` sai da `main` (que é o que está em produção).
2. MR para `main`, com a suíte verde e **aprovação do usuário**, sem soak. Só vale `hotfix/*` que (a) seja do próprio repositório, (b) saia da ponta atual da `main`, (c) tenha de 1 a 10 commits novos (conteúdo maior vai por homolog) e (d) tenha a suíte completa verde para o SHA do MR (hoje a local, anexada ao MR). Quem confere é o `tech-lead` no MR, até o job do pipeline (§4) fazer isso.
3. Imediatamente depois, o tech-lead leva a correção às demais branches: MR `main` → `homolog` e depois `main` → `develop` (merge commit, mesma correção, sem cherry-pick, para o git reconhecer que já está lá).
4. Tag de patch (`vX.Y.Z+1`).

Correção **não urgente** não é hotfix: entra pelo fluxo normal, como qualquer `fix/`.
Defeito encontrado em homolog: corrige em `fix/` → `develop` → promove de novo; reinicia o soak. Nunca se corrige direto na `homolog`.

## 7. Manter as três branches sincronizadas

Problema: promoção por merge commit deixa a branch de destino com um commit de merge que a origem não tem. Isso é inofensivo (o conteúdo é o mesmo) e **não** se corrige com "merge reverso" a cada promoção.

Regras:

- Promoção = PR com **merge commit** (não squash, não rebase: squash/rebase reescrevem SHAs e fazem as branches divergirem de verdade).
- `develop → homolog` e `homolog → main` são sempre **para frente**; as branches só divergem pelos commits de merge de promoção, e o git resolve com o merge-base correto.
- Só há fluxo reverso em duas situações: hotfix (§6) e ressincronização pós-release, em que o tech-lead faz `main → homolog → develop` por PR com a mensagem `chore(release): sincroniza vX.Y.Z`. Fazer isso **uma vez por release**, nunca por PR de feature.
- Nunca commitar direto em `homolog` ou `main`; nunca `rebase` nem `force` nelas.
- O GitDev oferece _fast-forward merge_: promover `develop → homolog → main` por fast-forward deixaria as três branches idênticas no instante da promoção e eliminaria a ressincronização, mas o projeto fica com merge commit (fast-forward desligado, `docs/devops/110-gitdev-normalizar.md` §2.2); trocar é decisão do usuário.
- Feature → develop em **squash**: um commit por cartão, mensagem em Conventional Commits, o que alimenta o CHANGELOG (§8). (Hoje o histórico mostra merge de PR; mudar para squash é decisão do usuário, ver perguntas.)

## 8. Versionamento, tags e notas de versão

- **SemVer** `vMAJOR.MINOR.PATCH` aplicado **na promoção para a main**: `feat` → MINOR, `fix`/`perf` → PATCH, `BREAKING CHANGE` (ou mudança de contrato da API, de critério de cálculo ou de esquema não retrocompatível) → MAJOR. Enquanto for `0.x`, MINOR absorve o que seria MAJOR.
- Pré-releases em homolog: tag `vX.Y.Z-rc.N` no HEAD de `homolog` a cada candidata; a tag final `vX.Y.Z` vai no commit de merge na `main`. Quem tagueia: o tech-lead cria a tag `-rc`; a tag final é criada pelo usuário ou automaticamente por workflow ao mesclar na `main` (workflow com permissão de tag, não de branch). Tags protegidas: alvo, hoje não conferido no GitDev (roteiro na §14, item 4).
- **CHANGELOG.md** (raiz), montado dos **fragmentos** `changelog.d/<branch>.md` que cada PR grava (K-377; Conventional Commits não alimentam mais o arquivo, e `git-cliff` não é usado). Seções: Adicionado (feat), Corrigido (fix), Desempenho (perf), Mudanças que quebram, **Mudanças de critério de cálculo** (conforme T2.6, com data), Dependências e Forge e Ações do dono (lista fechada em `scripts/changelog.mjs`). Quem junta é o `tech-lead`: `pnpm run changelog juntar <versão> <data>` numa branch `chore/changelog-juntar-*` da `develop`, por **PR para a `develop` (squash)** antes da promoção; ninguém commita na `homolog`. O CHANGELOG chega à `homolog` pela promoção e as notas são revisadas pelo usuário no PR para a main. Detalhe em `praticas.md` (CHANGELOG por fragmentos).
- Notas de versão no PR para a main = trecho novo do CHANGELOG + parecer do QA + riscos + roteiro de rollback.
- Impacto em quem consome: a versão exposta pela API/UI/rodapé vem do `package.json` raiz (uma fonte).

## 9. Rollback

- **Código**: `git revert -m 1 <merge da promoção>` via PR (`revert` na `main`, depois levado a `homolog` e `develop` pelo mesmo caminho do hotfix). Nunca reset nem force. Como cada promoção é um merge commit único, reverter uma release inteira é um comando.
- **Deploy**: o artefato (imagem) é identificado pela tag; rollback de aplicação = reimplantar a imagem da tag anterior, sem esperar PR (operação do usuário; o procedimento fica no doc do arquiteto).
- **Banco**: migrações são forward-only com caminho de volta (praticas): reversão de esquema só com a migração `down` ensaiada no gate 2 (`banco` sobre cópia). Dado nunca é apagado para voltar atrás (histórico não é sobrescrito): se uma migração destrutiva for necessária, vira ADR e aprovação do usuário. Rollback de código **não** desfaz carga já feita; a carga incremental é idempotente e reprocessável.
- Janela: se a candidata falhar no gate 3 (usuário recusa), `homolog` não é revertida; corrige-se para frente com `fix/` e nova candidata.

## 10. O que o pipeline novo deve cobrir (sem renomear os jobs)

Alvo para o pipeline do DevOps (`devops/pipelines`); o time só revisa. Era o desenho do antigo `ci.yml`:

1. Pipeline de MR para os destinos `develop`, `homolog` e `main`; pipeline de branch em `homolog` e `main` para o deploy e a tag; push em outras branches continua (feedback do autor).
2. `banco`: o `filtro` continua para destino `develop`; para destino `homolog` ou `main` o job roda sempre (`$CI_MERGE_REQUEST_TARGET_BRANCH_NAME != "develop"`). Mesmo nome, mesmo job.
3. `perf`: só em MR para `homolog` e `main`; a rodada noturna (Schedule do GitDev) roda contra a ponta de `homolog`.
4. `e2e` mantém o nome; o `e2e-homolog` do portão roda contra o mock (E2E contra o ambiente implantado: pendente, H4).
5. Job que substitui o `homolog-aprovada` (apenas em MR com destino `main`, §4).
6. Job `release` (pipeline da `main`): cria a tag e a release com o trecho do CHANGELOG; permissão de tag só nele.
7. Pipelines antigos da mesma branch cancelados (`interruptible`).

Duração: o gate 2 deve caber em ~30 min; se `perf` estourar, o `perf` completo fica só no cron e o gate 2 roda a versão curta (decisão com o QA).

## 11. Aprovações e perguntas

Mudanças que exigem **aprovação do usuário** antes de valer:

1. `CLAUDE.md`: seção "Fluxo de uma demanda" (passos 6 e 7: PR para `develop`, promoção por `homolog`, usuário mescla `homolog`→`main`) e a seção "A main é do usuário" (acrescentar `homolog` como branch protegida, de mesclagem do tech-lead ou do usuário).
2. `.claude/agents/jarvis.md` (Versionamento): hoje diz "a `develop` é a branch de PR para a `main`" e "`gh pr merge` é do usuário"; passa a: develop → homolog → main, tech-lead mescla até `homolog`.
3. `.claude/agents/tech-lead.md`: responsabilidade de mesclar PRs nos dois primeiros degraus, tags `-rc`, ressincronização.
4. `docs/engineering/praticas.md` §9 e §10 (hoje descrevem outra era: `feature/dashboard-mock`; já desatualizados) e a skill `engineering-practices`.
5. Proteção de branch no GitDev: `develop`, `homolog` e `main` protegidas, checks obrigatórios quando os testes entrarem no pipeline, job de release na `main`, tags protegidas.
6. Hook `.githooks/pre-push`: opcional (homolog).
7. Workflow `ci.yml` (jobs novos e condições), com o QA.

Perguntas que só o usuário responde:

1. **Quem mescla `develop → homolog`**: o tech-lead (proposta) ou você? Aceita que agentes mesclem o MR nesses dois degraus?
2. **Soak**: 1 noite/24 h é suficiente? Mais para mudanças de coleta ou de critério de cálculo? Dispensa para docs?
3. **Feature → develop em squash** (changelog limpo) ou manter merge de PR como hoje?
4. **Congelamento**: aceita não promover novas features à `homolog` enquanto a candidata aguarda a sua validação, ou prefere promover em fluxo contínuo e validar a ponta?
5. **Hotfix**: pode ir direto para a `main` com sua aprovação, sem soak, tendo homolog só depois?
6. **Quem cria a tag final**: você, manualmente, ou o workflow ao mesclar?
7. **Git corporativo**: respondida, é o GitDev (GitLab), único lugar de trabalho desde 2026-11-18 (P-110-9); os checks e o agendamento noturno são recriados no pipeline do DevOps.
8. Existem ambiente e dados de homologação já definidos (o arquiteto precisa disso), e a fonte do Acelerato em homolog é a mesma (somente leitura)?

## 12. Ordem sugerida de implantação

1. Usuário aprova (itens 1–5 acima). 2. Criar `homolog` a partir da `develop` e a proteção. 3. Checks obrigatórios na `develop` (§15). 4. Pipeline com os jobs da §10, pelo DevOps, com QA. 5. Ambiente de homologação (arquiteto). 6. Primeira promoção de ensaio com tag `v0.x.0-rc.1`. 7. Migração para o GitDev: o repositório foi migrado em 2026-11-18 (pedido 110); a reaplicação da §5 no GitDev ainda falta e segue o roteiro da §14, a aplicar pelo dono; os testes no pipeline ficam para a etapa seguinte.

## 13. O que está implementado e como usar

| Peça                                                                                                                                                                             | Onde                                                                                                                                                                                                                                                       |
| -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Ambiente Docker Compose separado (projeto `metricasdspd-homolog`, portas 15432/13000/18080 só em `127.0.0.1`, volume próprio, limites de memória, sem webhook, sem senha padrão) | `docker-compose.homolog.yml`, `.env.homolog.example`                                                                                                                                                                                                       |
| Comandos (lógica testada, cobertura 100%)                                                                                                                                        | `pnpm run homolog:subir`, `homolog:derrubar [-- --volume]`, `homolog:smoke`, `homolog:migracao -- --origem <dir da main> --destino .`; código em `tools/homolog/`                                                                                          |
| Pipeline no push em `homolog`                                                                                                                                                    | pipeline do DevOps (`devops/pipelines`, incluído pelo `.gitlab-ci.yml`): hoje a publicação para homologação; portão com os testes e rodada noturna (Schedule) quando os testes entrarem                                                                    |
| Regra de aprovação do MR para a `main`                                                                                                                                           | lógica em `tools/homolog/src/aprovacao.ts`; o job do pipeline que a usa é do DevOps (§4). Os antigos `.github/workflows/homolog.yml`, `homolog-aprovada.yml` e `homolog-reavalia.yml` não rodam mais (GitHub congelado) e saem quando o pipeline os cobrir |

Uso local (sob demanda, nunca em rotina; respeite o teto de recursos): `cp .env.homolog.example .env.homolog`, preencha as senhas (12+ caracteres, nada de `*_dev`), `chmod 600 .env.homolog`, `pnpm run homolog:subir` (build, migração, seed mock e smoke), abrir `http://127.0.0.1:18080`, `pnpm run homolog:derrubar` ao terminar (o volume é preservado; `-- --volume` apaga os dados). Só mock até as integrações (H-7).

Volume local de homologação criado antes da migração 0013 (papel `dspd_pesquisa`): o `db:migrate` falha com "Papéis ausentes". Defina `DSPD_PWD_PESQUISA` (forte, obrigatória) no `.env.homolog` e rode `docker/postgres/reparar-papeis.sh` como administrador, ou recrie o volume (`homolog:derrubar -- --volume`). Passo descrito em [`carga-da-pesquisa-de-percepcao.md`](carga-da-pesquisa-de-percepcao.md).

Papel dspd_api_capacidade (aba Capacidade do Tático, pedido 119, L9, E1.267): a senha do papel é FIXA e não secreta (`capacidade_homolog`, declarada no compose; nada a definir no `.env.homolog`) e o deploy a acerta sozinho, sem comando à mão. O serviço `papeis` do `docker-compose.homolog.yml` roda `docker/postgres/reparar-papeis.sh` antes da migração (`migrate` depende dele): cria os papéis que faltarem e, com `DSPD_AMBIENTE=homologacao` (variável definida só nesse serviço), faz `ALTER ROLE dspd_api_capacidade LOGIN PASSWORD` com a senha fixa, valendo também para volume que já existe (o init só roda em volume vazio). Idempotente; fora da homologação (dev, produção) o script não troca senha de papel existente. Volume criado antes da migração 0013 (papel `dspd_pesquisa`) também é reparado pelo mesmo passo, sem recriar o volume.

Observações do desenho (alvo do pipeline novo):

- Documentação pura (só `docs/` e `.md` da raiz) roda só `docs:check` no portão (H-2); a noturna classifica pelo diff contra a `main`.
- `hotfix/*` segue as regras do §6 (sem soak); vale a aprovação do usuário no MR.
- O portão de um push só de docs compara com o push anterior (`CI_COMMIT_BEFORE_SHA`); a noturna compara com a `main` e fecha a lacuna.
- O job de aprovação vale para o instante em que rodou: no MR de release, rode o pipeline de novo imediatamente antes do merge. No GitDev, o pipeline de MR revalida a cada push no MR, sem o `homolog-reavalia` do GitHub.
- Status de commit não serve de evidência (qualquer um publica um): a evidência é o job do pipeline do sha.
- Pendente (fora do mínimo útil; é cartão visível: M7 E2E contra a pilha implantada, M8 conferir origem `develop` no PR para `homolog`, M5 endurecimento do Compose): etapas H3 completa (contrato e paridade por HTTP), H4 contra o ambiente, H5 contra o Postgres de homologação, H6, H7, tags `-rc`, CHANGELOG e workflow de release.

## 14. Roteiro: proteção de branches no GitDev (a aplicar pelo dono)

Aplicação pelo dono (`R-CONFORMIDADE`; nenhum agente altera a proteção). Os passos e as opções que dependem da edição do GitDev (Free ou Premium) estão em `docs/devops/110-gitdev-normalizar.md` §2.1 e §2.2; aqui fica o resumo.

1. **Branch padrão:** `develop` (Settings > Repository > Default branch).
2. **Protected branches** (Settings > Repository > Protected branches), as três com force push desligado:
   - `develop`: push `No one`; merge `Maintainers` (o tech-lead mescla).
   - `homolog`: push `No one`; merge `Maintainers` (tech-lead).
   - `main`: push `No one`; merge só o usuário (dono).
3. **Merge requests** (Settings > Merge requests): método merge commit no projeto; squash por MR para a `develop`; sem squash nas promoções `develop` → `homolog` e `homolog` → `main`; "All threads must be resolved" ligado; fast-forward desligado; 1 aprovação do dono na `main`. "Pipelines must succeed" só junto com os testes no pipeline (§15).
4. **Tags de versão protegidas** (alvo, hoje não conferido): a tag final `vX.Y.Z` é criada só pelo dono (ou pelo workflow de release na `main`); a pré-release `vX.Y.Z-rc.N` é criada pelo tech-lead, como no restante deste fluxo (§8, §11 item 3 e §12). Um padrão único `v*` com criação só pelo dono pegaria também as `-rc`; o padrão que separa as duas é escolhido pelo dono na aplicação.
5. **Conferência:** abra um MR de teste `develop` → `homolog` e confira que o merge segue as regras acima; depois de mesclado, confira o pipeline da `homolog` no GitDev.

## 15. Proteção da `develop` e merge sem testes no pipeline

Alvo: a `develop` protegida no GitDev (§14), sem push direto, sem force push, merge só por MR, com squash; hoje só a `main` está protegida, e a proteção de `develop` e `homolog` fica a pedir ao DevOps. Os checks exigidos (alvo) são os nomes de job da §4, gate 1: `rapida`, `testes`, `filtro`, `banco`, `openapi`, `imagem`, `build`, `e2e`, `seguranca`; `perf` não entra (só roda em MR para `homolog` e `main` e travaria todo MR para a `develop`); `seguranca` segue informativo até o dono decidir torná-lo bloqueante.

**Hoje** os testes não rodam no pipeline (decisão do dono, 2026-11-18), e o único job do DevOps (publicação para homologação) não roda em MR: o pipeline de MR termina `failed` sem nenhum job. Até o DevOps acertar o pipeline de MR, vale a decisão do dono P-110-18: o MR só é mesclado quando o pipeline de MR for **exatamente** esse caso (`failed`, 0 jobs, sem erro de YAML, conferido a cada MR) **e** a suíte local verde (`pnpm run pronto`) estiver anexada ao MR; qualquer outro `failed` bloqueia. O pedido de um job ou regra para MR fica com o DevOps.

**Quando os testes entrarem no pipeline:** ligar "Pipelines must succeed" e conferir que os nomes de job batem com a lista acima (job renomeado muda o que é exigido). Confirmar que o token dos agentes não tem papel que mescle ignorando o pipeline.

**Rollback:** desligar "Pipelines must succeed" nas mesmas Settings volta à regra P-110-18.

O desenho anterior (ruleset 25003880 do GitHub, pedido 042) é histórico: está nos pareceres `docs/security/042-protecao-develop-r2.md` e no git.
