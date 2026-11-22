# Práticas de engenharia — MetricasDSPD

Versão 3 · 2026-10-10 (documentação técnica na definição de pronto; v2 2026-10-09 alinhada às ADRs 0002 e 0003) · Mantido por tech-lead + software-architect (K-015, decisão D9 da ata `docs/alinhamentos/2026-10-09-checkpoint-001-kickoff-002.md`).
Base: skill `engineering-practices` da fábrica Forge. Este arquivo prevalece sobre a skill; decisões estruturais ficam em ADR (`docs/architecture/adr/`). Divergência entre tech-lead e arquiteto vira ADR com as duas posições.

Regras marcadas **[lint]** ou **[CI]** são verificadas por máquina; as demais, no code review.

## 1. Estrutura e fronteiras

Estrutura alvo (D2): monorepo com pnpm workspaces, escopo `@metricas-dspd/*`, pacotes como TS-fonte (sem build próprio), grafo `contratos ← metricas ← mock`. Fonte da verdade: [ADR 0002](../architecture/adr/0002-monorepo-pacotes-compartilhados.md) (seções "Estrutura" e "Fronteiras garantidas por lint"); a tabela abaixo é o resumo para o dia a dia.

| Pacote                                                                                                 | Conteúdo                                                   | Pode importar                                                                                                                                                           |
| ------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `@metricas-dspd/contratos` (`packages/contratos`)                                                      | DTOs, filtros, `MetricaId`, domínios fechados, schemas zod | só `zod` (nada do projeto, sem React/DOM)                                                                                                                               |
| `@metricas-dspd/metricas` (`packages/metricas`; exports `.`, `./core`, `./businessmap`, `./acelerato`) | toda a lógica de cálculo (T2.5)                            | `contratos`. Dentro do pacote: `core` não importa ninguém do pacote; `businessmap` e `acelerato` importam só `core`; a raiz `.` (orquestração) importa os dois domínios |
| `@metricas-dspd/mock` (`packages/mock`)                                                                | gerador determinístico das bases fictícias                 | `contratos`, `metricas`; `mock/businessmap` e `mock/acelerato` não se importam                                                                                          |
| `@metricas-dspd/web` (`web/`)                                                                          | SPA                                                        | `contratos`; `metricas` e `mock` **só** em `web/src/data/mock/**` e só por `import()` dinâmico (`import type` permitido)                                                |
| `@metricas-dspd/server` (`server/`, pedido 002)                                                        | API, coletores, migrações, seed                            | `contratos`, `metricas`; `mock` só no seed e nos testes de paridade                                                                                                     |
| `@metricas-dspd/e2e` (`e2e/`)                                                                          | Playwright + axe + projeto `perf`                          | nenhum pacote interno (testa pela UI)                                                                                                                                   |

Até a extração (D3, depois do review e do QA da fase A), as mesmas fronteiras valem por caminho dentro de `web/src/` (`contracts/`, `lib/metrics/`, `mock/`, `data/`), com as regras de lint do [ADR 0001](../architecture/adr/0001-stack-front-dashboard-mock.md).

- **[lint]** `businessmap` e `acelerato` não se importam, nem por caminho relativo nem por subpath, na `metricas` e na `mock`. BusinessMap e Acelerato nunca se misturam em cálculo, histograma, percentil ou previsão.
- **Orquestração na raiz de `metricas`** (`calcularMetrica`, `calcularVisaoGeral`, `slug`) é o único código que conhece os dois domínios. Pode despachar por `MetricaId` e compor resultados já calculados em blocos separados, cada um com sua `fonte`. Não pode criar amostra, concatenar valores, calcular estatística nem derivar indicador a partir de dados das duas fontes juntas. Verificado no review (o lint não cobre o conteúdo das funções).
- **[lint]** Painéis e componentes (todo `web/src/**` fora de `data/mock/**`) não importam `@metricas-dspd/metricas` nem `@metricas-dspd/mock` (antes da extração: `lib/metrics` e `mock`). **Painel não calcula.**
- **[lint]** Entre pacotes, import sempre pelo nome (`@metricas-dspd/metricas/core`), nunca por caminho relativo (`../../packages/...`). O alias `@/` existe só dentro de `web/`; dentro de um pacote, imports relativos.
- **`FonteMetricas` é a única entrada de dados dos painéis.** Tela usa `useMetrica`/`useOpcoesFiltro`; trocar `MockFonteMetricas` por `HttpFonteMetricas` não pode exigir mudança em painel.
- **[lint]** Recharts só é importado em `components/charts/`.
- Todo cálculo de tempo, percentil, janela e Monte Carlo passa pela biblioteca `core`. Métrica com cálculo próprio de qualquer um deles é bloqueio no review.
- Contorno de regra de lint (`eslint-disable`) só com comentário explicando o motivo e aprovação no review; nunca para as regras de fronteira.

## 2. Código

- TypeScript pelo `tsconfig.base.json` da raiz (ADR 0002): `strict`, `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `verbatimModuleSyntax`, `isolatedModules`, `erasableSyntaxOnly` (**sem `enum` nem `namespace`**: use objeto `as const` + união). Pacotes compartilhados sem `DOM` no `lib`. Sem `any` (use `unknown` + zod); `@ts-expect-error` só com comentário; `@ts-ignore` proibido.
- **Tempo e aleatoriedade injetados [lint].** Em `metricas` e `mock` são proibidos `new Date()` sem argumento, `Date.now`, `Math.random` e getters locais de `Date` (`getHours`, `getDay`...). A data de referência ("agora"/`hoje`) entra por parâmetro; aleatoriedade, por gerador com semente. Instantes em epoch ms.
- **Calendário como parâmetro.** Expediente, feriados e `-03:00` vivem só em `core`; toda função de cálculo de tempo (`horasUteisEntre`, `somarHorasUteis`, `diasUteis`, janela) recebe o `Calendario` explícito, levado no contexto das métricas. `CALENDARIO_PADRAO` é padrão provisório (P2) usado pelo mock; nenhuma métrica o usa implicitamente.
- Funções pequenas, um propósito; sem abreviação obscura. **[lint]** `Math.min(...x)`/`Math.max(...x)` com spread proibidos em todos os pacotes: use laço (estouro de pilha e custo; D6, ADR 0003).
- **Nomes de domínio em português**, alinhados ao briefing e ao catálogo (`chamado`, `cartao`, `frente`, `janela`, `amostra`, `percentil`, `tempoCiclo`, `horasUteis`). Identificadores sem acento. Termos técnicos consagrados podem ficar em inglês (`hook`, `provider`, `schema`). IDs de métrica iguais ao catálogo (`O1`, `T7`, `S3`).
- Erros explícitos: sem `catch` vazio; erro de domínio tipado; log com contexto. Sem `console.log` esquecido, sem código morto, sem TODO sem cartão no `KANBAN.md`.
- Dependência nova só com motivo (tamanho, manutenção, licença), registrado na descrição do PR e checado contra o orçamento de bundle.
- ESLint 9 + typescript-eslint `strictTypeChecked` + react-hooks + jsx-a11y + Prettier **[CI]**.

## 3. Regras de produto que viram regra de código

- **Contratos sem campos por pessoa.** Nenhum DTO, schema, filtro, coluna ou dimensão de agrupamento por responsável/pessoa. Nenhuma visão de ranking, meta ou comparação individual ou entre times. Se aparecer em spec ou cartão, parar e sinalizar ao Jarvis.
- Métricas proibidas (briefing 7.1) não são implementadas nem como "extra".
- Abaixo de 20 itens a estatística **não é publicada**: o resultado traz estado "insuficiente" e a base amostral (`n`, janela, descrição); a UI mostra `AmostraInsuficiente`, nunca um número.
- Story, frente e projeto nunca no mesmo histograma.
- Janela móvel de 12 semanas definida num único lugar (`core/janela`); percentis 50/85/95.
- Mudança de critério: nova `VersaoCriterio` (data, descrição, métricas afetadas) em `criterios`; todo DTO de série devolve `marcacoes` e o gráfico as desenha (T2.6).
- Dúvida de regra de negócio não se resolve no código: vira pergunta no documento do pedido e valor provisório marcado como tal.

## 4. Testes

- **Toda métrica tem teste unitário**, com bordas documentadas no próprio arquivo de teste, no mínimo:
  - `n = 19` (insuficiente) e `n = 20` (publica);
  - janela vazia e borda da janela (dia 84 dentro, 85 fora);
  - mudança de critério cruzando o período (marcação presente);
  - quando aplicável: fora do expediente, fim de semana, feriado, intervalo nulo, `fim < início`.
- Propriedades com fast-check na `core` (`p50 ≤ p85 ≤ p95`, `min ≤ p ≤ max`, `n < 20 ⇒ insuficiente`).
- Determinismo: testes rodam com `TZ=UTC`, data de referência fixa e semente fixa. Gerador: mesma semente ⇒ mesmo hash da base.
- Todo bug corrigido ganha teste que falha antes e passa depois.
- Componentes testados pela tabela alternativa e pelo texto, não pelo SVG.
- Testes de tempo (performance) com limite folgado e explícito, valor real impresso; a medição fina é do QA. Limites de CI do [ADR 0003](../architecture/adr/0003-orcamento-de-performance.md): gerador < 1,5 s (C2); métrica < 150 ms inclusive a frio e painel < 900 ms (3× C3/C4).
- Memoização e otimização não mudam resultado: testes de métrica e hash da base mock continuam iguais; chave de cache inclui todos os filtros normalizados (inclusive período).
- **Duas suítes por vez (vagas).** `pnpm run pronto`, `pnpm test` e `pnpm run test:e2e` (e `e2e`) passam por `scripts/suite-unica.sh`, que segura uma de duas vagas (trava `flock`) em `/tmp/claude-<uid>/metricas-dspd-suite-<n>.lock`, comuns a todas as worktrees (decisão do dono: a estação comporta duas suítes ao mesmo tempo). `METRICAS_DSPD_SUITE_VAGAS` muda o número de vagas (padrão 2, de 1 a 16; `1` volta a uma por vez). Com as vagas ocupadas, o script avisa no terminal, com cada vaga e quem a segura, e espera a primeira que liberar; não falha. `pnpm run test:pg` tem uma vaga própria e única (`metricas-dspd-pg-1.lock`, `METRICAS_DSPD_SUITE_GRUPO=pg`), separada das duas da suíte, porque o banco de teste é compartilhado (até o K-392 entrar); `METRICAS_DSPD_SUITE_VAGAS` não a afeta. `pnpm run test:e2e` (e `e2e`) também tem vaga própria e única (`metricas-dspd-e2e-1.lock`, `METRICAS_DSPD_SUITE_GRUPO=e2e`), porque o Playwright usa portas fixas (4173, 4174 e 4175 com `strictPort`) e dois e2e juntos testariam o build errado ou falhariam. Com `PG_TESTE_URL` exportada, os testes de banco que rodam dentro do `pronto` ou do `pnpm test` ficam fora da vaga do pg e podem disputar o banco com um `test:pg`; evite exportá-la ao rodar essas suítes. Vaga presa depois de `kill -9` (ou de queda do terminal): o `flock` é solto pelo sistema quando o processo morre, então o arquivo antigo não prende ninguém; se uma vaga continua ocupada, `fuser <vaga>` mostra o pid ainda vivo (filho órfão do comando), que se encerra com `kill` e, só se ignorar, com `kill -9`; apagar o arquivo da vaga não ajuda e não é necessário. Chamada aninhada (o `pronto` chamando outro script travado) roda direto. Para ver quem segura: `cat` na vaga (o script escreve ali o pid, a pasta e o comando) ou `fuser /tmp/claude-<uid>/metricas-dspd-suite-1.lock`. Não é preciso checar com `pgrep`. Rodar o pacote direto (`pnpm --filter ... test`) contorna a fila e não deve ser feito com as vagas cheias. O teste do script é `pnpm run test:trava` (shell, sem banco nem navegador; já roda no `pronto`).
- **Prova de banco (regra do dono, 2026-11-12 10:09, pedido 101; K-301).** Os testes de banco (`*.pg.test.ts`, `pnpm run test:pg`) provam-se no pipeline do MR, não na estação do agente. Nenhum agente sobe Postgres local nem sai do sandbox para rodar teste de banco por conta própria (nem com `docker run` avulso, nem com outra porta): rodar teste de banco local fora do sandbox só por um comando fixo do projeto que o dono autorize uma vez por regra de permissão no `.claude/settings.json`; enquanto essa regra não existir, nenhum agente contorna o sandbox para banco. Em nenhum caso o teste de banco lê o `.env` ou aponta para a base real (produção ou homologação): só o Postgres descartável do `test:pg` ou a `PG_TESTE_URL` do próprio ambiente de teste. O `pnpm run pronto` não prova banco: sem `PG_TESTE_URL`, os `*.pg.test.ts` ficam pulados (`docs/architecture/server.md`). Brief que toca `*.pg.test.ts` diz isso ao autor; o parecer cita a prova do pipeline, sem refazê-la. O job do pipeline que roda os testes de banco é do DevOps (seção 10); até ele existir, a falta de prova de banco no MR é pendência escrita no parecer, não motivo para rodar banco local. **Proposta ao dono (pedido 112, K-301), não vigente:** (a) a regra de permissão autorizaria um único comando fixo, `pnpm run test:pg` (`scripts/test-pg.sh`), e nada além dele; hoje o `.claude/settings.json` não tem essa regra, e escrevê-la é do dono. O que o script faz hoje: sem `PG_TESTE_URL` no ambiente, sobe um Postgres descartável por execução (projeto Compose e volume próprios, porta livre, `down -v` no fim), mas antes carrega o `.env` quando ele existe (`scripts/test-pg.sh:13`, `set -a` com `. ./.env`), de modo que toda variável do `.env` chega exportada ao `docker compose` e ao processo dos testes, e as senhas dos papéis (`DSPD_PWD_*`, linhas 18 e 19) vêm do `.env` quando ele as define; só a `PG_TESTE_URL` do `.env` é descartada (linha 14). Então o comando, como está, lê o `.env`, e a proposta (a) contraria a regra vigente "em nenhum caso o teste de banco lê o `.env`". Para a proposta valer, o script teria de deixar de carregar o `.env` (tirar a linha 13, ou ler dele só uma lista fechada de nomes sem credencial) e rodar os testes com as senhas de desenvolvimento do próprio script; a mudança no script é do dono, por item próprio; (b) o job `banco` do pipeline do MR rodaria o mesmo `pnpm run test:pg` num Postgres de serviço do próprio job, sem segredo da base real, pedido ao DevOps pelo dono. Até as duas existirem, vale o texto acima.

## 5. Acessibilidade e performance (front)

- **Todo gráfico tem alternativa em tabela** ("Ver dados em tabela") e resumo em `figcaption`. Gráfico novo entra em `components/charts/` já com a tabela.
- WCAG 2.2 AA: semântica, foco visível, teclado, contraste nos dois temas; axe sem violações nos E2E.
- **Orçamento de performance:** [ADR 0003](../architecture/adr/0003-orcamento-de-performance.md) (K-018, D1), que é a fonte da verdade. Os que mais aparecem no review: bundle JS inicial < 200 KB gz (F6); chunk de rota < 60 KB gz (F7, alerta); gráficos < 130 KB gz só nas rotas com gráfico (F8); mock + biblioteca fora do inicial (F9); LCP < 2,0 s desktop (F1); resposta visual ao filtro < 100 ms e painel atualizado < 500 ms (F4, F5); geração + contexto < 500 ms (C1); métrica < 50 ms p95 inclusive a frio (C3); painel < 300 ms (C4); API p95 < 300 ms e consultas MySQL p95 < 500 ms sem full scan nas fatos (A1, M1, M2, no 002).
- Item que "bloqueia" fora do orçamento bloqueia o review e o PR. Exceção só registrada na ADR 0003 (item, valor medido, motivo, remédio, prazo), aprovada por arquiteto e tech-lead e comunicada ao usuário. Mudar o orçamento exige alterar a ADR.
- Rotas `lazy`; gerador mock e biblioteca em chunk por `import()` dinâmico, pacotes com `"sideEffects": false`; Recharts só no chunk de gráficos.

## 6. Modelagem PostgreSQL (decidida na [ADR 0014](../architecture/adr/0014-stack-tecnica-do-back-end.md); detalhe em `docs/architecture/data-model.md`)

- PostgreSQL 17, `pg` puro (sem ORM nem query builder), migrações com node-pg-migrate, `snake_case`.
- Datas em `timestamptz` (UTC); conversão para `America/Sao_Paulo` só na apresentação. JSON em `jsonb`.
- Schemas nativos separados por origem: `dspd_bm` (BusinessMap), `dspd_ac` (Acelerato), `dspd_core` (referência, critérios, outbox). Nenhuma consulta junta `dspd_bm` com `dspd_ac`.
- Prefixos de camada: `stg_`, `dim_`, `fato_`, `ref_`.
- **Append-only:** staging e eventos nunca sofrem `UPDATE`/`DELETE` de histórico (gatilho no banco); mudança de atributo vira nova versão (SCD2) ou novo evento. Cartões arquivados e excluídos permanecem.
- **Idempotência:** `ON CONFLICT ON CONSTRAINT ... DO NOTHING RETURNING` com alvo obrigatório; recarga do mesmo lote não duplica nem altera.
- Toda FK indexada; todo filtro de painel coberto por índice; `EXPLAIN (ANALYZE)` das consultas principais registrado em `docs/architecture/server.md`.
- **Pessoas:** nomes ficam no analítico (`responsaveis`, `usuario`), mas **GRANT por coluna** impede a API de lê-los; nenhuma dimensão, view, rota ou DTO agrupa ou expõe por pessoa.
- Migrações versionadas, uma mudança por migração, com caminho de volta; migração aplicada nunca é editada.
- Toda mudança de esquema passa pela revisão de modelagem (tech-lead + arquiteto) **antes** de a migração ser escrita.
- Credenciais só em `.env` (nunca versionado); a fonte do Acelerato é somente leitura (Metabase).

## 7. Definição de pronto (por cartão)

1. `pnpm run check` verde (lint + typecheck + test) e `pnpm run build` verde: até a extração, em `web/`; depois, na raiz (todos os workspaces). Bundle (F6, F8, F9) e testes de tempo (C2, C3, C4) dentro dos limites de CI.
2. Testes cobrindo o comportamento novo e as bordas da seção 4.
3. Dentro do orçamento de performance.
4. Parecer **aprovado** do tech-lead em `docs/reviews/<pedido>-<etapa>.md`.
5. Parecer do QA (e da UX, quando houver tela) sem bloqueio aberto.
6. Commits do autor na própria branch de trabalho, revisados e integrados pelo tech-lead na `develop` (seção 9).
7. **Documentação técnica atualizada na mesma entrega** (pedido do usuário, 2026-10-10): front e biblioteca (`packages/*`, `web/`) em `docs/tecnica/`; back (`server/`) em `docs/architecture/` (plano, modelo de dados, ADR) e `docs/api/` (contrato); documentação de UX (`docs/ux/`) coerente com a tela entregue. Sem a doc, o cartão não passa do code review. Guia de uso: [`guia-do-desenvolvedor.md`](guia-do-desenvolvedor.md).

## 8. Code review

Ordem para o 001 (D8): fase A em 4 blocos (cálculo e contratos, com rigor máximo contra o briefing; mock; dados; componentes e acessibilidade) → um review por cartão da fase B → review final da branch.

Checklist:

1. Faz o que o cartão/especificação pede, nem mais nem menos?
2. Respeita ADRs, fronteiras (seção 1) e regras invioláveis (seção 3)? Algum campo ou visão por pessoa?
3. Cálculo passa pela `core`? Respeita n < 20, janela, percentis, marcação de critério, separação BM × AC e story/frente/projeto?
4. Legível sem explicação? Nomes, tamanho de funções, duplicação.
5. Tipos corretos, entradas validadas (zod nas bordas), erros tratados?
6. Segurança: segredos, injeção (SQL só parametrizado), dados pessoais.
7. Performance: índices, N+1, renderizações, bundle dentro do orçamento?
8. Testes cobrem o novo e as bordas? Determinísticos?
9. Acessibilidade: semântica, foco, contraste, tabela alternativa.
10. Documentação atualizada no mesmo intervalo de commits: `docs/tecnica/` (front/biblioteca), `docs/architecture/` + `docs/api/` (back), `docs/ux/` (tela)? Falta de doc é **bloqueia**.
11. Pronto para commit limpo?

Parecer: **aprovado** ou **ajustes necessários**, cada item com `arquivo:linha · problema · sugestão · severidade (bloqueia / recomendado)`. Correção de lógica volta ao autor; o tech-lead só faz ajuste trivial de formatação.

- **Regra do usuário (2026-10-11): todo pedido segue o mesmo caminho, sem exceção de método.** (1) **Discovery** antes de executar: o Jarvis aciona `software-architect`, `ux-designer` e `tech-lead` em paralelo: **discovery de UX** (empatia, definição, ideação, protótipo e critérios de aceite), **levantamento de negócio** (regras, regras invioláveis do briefing, decisões a levar ao usuário, impacto nas métricas), **arquitetura** (modelo, contratos, ADR, riscos, plano e cartões) e **documentação** (o que será escrito ou gerado: contratos, diagramas DDD, guias). (2) Só depois da síntese, e das decisões de produto levadas ao usuário, a execução começa. (3) Toda entrega sai com a documentação atualizada e com **testes unitários e E2E e cobertura de 100%** (thresholds do `pnpm run pronto`), revisão de código, QA e revisão de UX. Pedido sem interface pula só a parte de UX do discovery, e o Jarvis registra o motivo; correção trivial sem decisão de design pode dispensar o discovery, mas nunca os testes nem o review.

## 9. Git, commits e PR

Fluxo completo, gates, tags e rollback: [`fluxo-homologacao.md`](fluxo-homologacao.md). Resumo:

- **Fluxo de branches:** `feature/*` / `fix/*` / `docs/*` / `chore/*` (saem da `develop`) → `develop` (merge request, **squash**, um commit por cartão) → `homolog` (MR, **merge commit**) → `main` (MR de release, **merge commit**). Repositório no GitDev (`origin`); o GitHub está congelado, só leitura (P-110-9), e "PR" neste documento quer dizer merge request (MR) no GitDev. Nada pula degrau; ninguém commita direto em `develop`, `homolog` nem `main`; sem `rebase` nem `--force` nas três. Defeito achado em homolog volta por `fix/` → `develop`. Hotfix sai da `main` com aprovação do usuário e volta a `homolog` e `develop` por PR de merge.
- **Quem mescla:** o `tech-lead` mescla em `develop` (após review e QA) e em `homolog`; **somente o usuário** mescla na `main`.
- **Dependências:** não há Dependabot no GitDev nem ferramenta da empresa para vigiar dependências (decisão do dono, 2026-11-18). Atualização de dependência entra como MR comum de `chore/`, um por vez, com a suíte local verde anexada; a revisão semanal (10.1) roda `pnpm audit --prod` e abre cartão para vulnerabilidade alta.
- **Merge enquanto os testes não estão no pipeline (P-110-18):** o MR só é mesclado com `pnpm run pronto` verde rodado localmente e anexado ao MR; se o pipeline de MR terminar `failed`, só vale o caso exato de 0 jobs sem erro de YAML (conferido a cada MR), e o pedido de um job ou regra de MR fica com o DevOps.
- **Autores** (devs, UX, QA) commitam na própria branch de trabalho (worktree por frente, quando houver paralelismo), commits pequenos, um por mudança coerente, em Conventional Commits em português, referenciando o cartão no corpo (`Cartão: K-0xx`). Durante o desenvolvimento, só os testes e o typecheck do pacote alterado; `pnpm run pronto` completo, verde, uma vez, antes do **commit final** da branch (decisão do dono de 2026-10-21, pedido 026). Commit só de parecer (review, QA) não é o commit final. Mensagem termina com as linhas de atribuição da sessão (`Co-Authored-By:` e `Claude-Session:`). Autores não fazem merge, rebase, reset, amend de commit já revisado nem push; `git add` explícito por caminho.
- **Review por cartão:** o tech-lead revisa o intervalo de commits do cartão e registra o parecer em `docs/reviews/`. Ajuste de lógica volta ao autor como commit novo `fix(...)` (nunca reescrita de histórico).
- **Docs:** `docs/ux/` e `docs/qa/`/`e2e/` são commitados pelo autor (escopos `ux`, `qa`, `e2e`); `docs/architecture/`, pelo `software-architect`; pareceres, `KANBAN.md`, `docs/engineering/` e arquivos de agentes/skills, pelo tech-lead (ou pelo Jarvis, no quadro e na configuração do time). Documentação também passa por `homolog`, onde roda só `docs:check`.
- A `main` é do usuário: nenhum agente faz commit, merge, rebase, reset ou push nela; hook `pre-push` em `.githooks/` (`git config core.hooksPath .githooks`); `--no-verify` proibido. Alvo: `develop`, `homolog` e `main` protegidas no GitDev (roteiro em `fluxo-homologacao.md` §14); hoje só a `main` está protegida, e a de `develop` e `homolog` fica a pedir ao DevOps.
- Branches: `feature/`, `fix/`, `docs/`, `chore/`, `refactor/` + slug, a partir da `develop` atualizada.
- Conventional Commits em português: `tipo(escopo): descrição no imperativo`, tipos `feat, fix, docs, test, refactor, perf, chore, ci`. Escopos usuais: `metricas`, `mock`, `dados`, `ui`, `painel-<nome>`, `contratos`, `server`, `db`, `e2e`, `homolog`, `kanban`, `arquitetura`, `ux`, `engenharia`.
- Um commit por mudança coerente; cada commit compila e passa nos testes.
- Extração para pacotes (D3): segue o "Procedimento da extração" do [ADR 0002](../architecture/adr/0002-monorepo-pacotes-compartilhados.md) (concluída).
- Antes de commitar: `git status` e `git diff --staged`. Nunca versionar `.env`, `.env.homolog`, `node_modules`, `dist`, relatórios de teste.
- Atualizar a branch: `git fetch` + `git merge origin/develop` na própria branch.
- **CHANGELOG por fragmentos (K-377, pedido 105).** O PR **não edita** o `CHANGELOG.md`: grava o próprio arquivo `changelog.d/<branch>.md` (o nome inteiro da branch, com `/` trocado por `-`, então `feature/x` e `fix/x` não colidem), com `pnpm run changelog novo "<seção>" "<texto>"`; formato em `changelog.d/README.md`. Seções aceitas, lista fechada declarada em `scripts/changelog.mjs` (`TIPOS` e `ACOES_DO_DONO`): Adicionado, Alterado, Corrigido, Desempenho, Mudanças que quebram, **Mudanças de critério de cálculo** (T2.6), Dependências e Forge e "Ações do dono na base real depois da release NNN". Dois PRs nunca tocam a mesma linha, então a atualização da branch deixa de dar conflito no topo do arquivo.
  **Quem junta, onde e por qual PR.** Quem roda `juntar` é o **`tech-lead`**, numa branch `chore/changelog-juntar-<AAAA-MM-DD>` saída da `develop`, e o commit entra por **PR para a `develop` (squash), mesclado por ele**, logo antes da promoção `develop` → `homolog` (ninguém commita direto na `develop` nem na `homolog`; a proteção delas no GitDev é o alvo: hoje só a `main` está protegida, e a de `develop` e `homolog` fica a pedir ao DevOps). A promoção por PR (merge commit) leva o CHANGELOG já juntado à `homolog`, onde o usuário o revisa no PR de release. Sem release à vista: `pnpm run changelog juntar` (acrescenta as entradas em "Não publicado" e apaga os fragmentos). Na release: `pnpm run changelog juntar <X.Y.Z> <AAAA-MM-DD>`, no mesmo PR, antes da promoção (fecha a versão e abre uma "Não publicado" vazia); o nível SemVer e o texto são do `tech-lead`, e o `devops-engineer` só confere versão × CHANGELOG. Hotfix: o fragmento vai no PR do hotfix e o `tech-lead` junta no próprio PR. Seção que falta no "Não publicado" é criada na ordem acima; o histórico já escrito não é reescrito, só ganha as entradas no topo de cada seção.
  **[CI]** `scripts/changelog.mjs conferir` (formato dos fragmentos) e o teste `scripts/changelog.test.sh` rodam em `test:trava`, portanto dentro do `pnpm run pronto` e da suíte. `conferir-release` (rc 1 se sobrou fragmento) **ainda não é check de workflow**: o `tech-lead` o roda à mão (`pnpm run changelog conferir-release`) no PR do juntar e antes de abrir o PR de release, na ponta da `homolog`; proposta ao dono, que cuida dos checks (`R-CONFORMIDADE`): ligá-lo ao check de versão e CHANGELOG fechado do PR de release. A branch que ainda traz entrada escrita direto no `CHANGELOG.md` continua válida até a próxima promoção.
- Descrição do PR: objetivo e pedido · o que mudou · decisões e ADRs · como testar · parecer do QA · parecer do code review · riscos e pendências.

## 10. Pipeline de CI

- **Hoje (pedido 110):** o pipeline é do DevOps da Unifique (`devops/pipelines`, incluído pelo `.gitlab-ci.yml`; mudança é pedido ao DevOps). Ele roda a publicação para homologação e ainda não roda os testes (decisão do dono, 2026-11-18): a suíte local `pnpm run pronto` antes de cada merge, anexada ao MR, é o registro. Os workflows de `.github/` (abaixo) não rodam mais; ficam como a especificação que o pipeline novo deve cobrir, com os mesmos nomes de job, e saem quando ele cobrir.
- **Alvo, do antigo `ci.yml` (MR, qualquer base):** `rapida` (lint, formato, typecheck), `testes` (cobertura 100%, spec-check, docs:check), `banco` (por filtro em PR para `develop`; sempre em PR para `homolog` e `main`), `openapi`, `imagem`, `build` (tamanho e gate), `e2e`, `perf` (PR para a `main`), `seguranca` (informativo). Os nomes `rapida`, `testes`, `banco`, `build`, `e2e` são os da proteção de branch e não mudam.
- **Alvo, do antigo `homolog.yml` (push em `homolog`, portão):** suíte completa, E2E, perf/Lighthouse, migração a partir do estado da `main` e smoke da pilha de homologação; documentação pura roda só `docs:check`. Publicava o status `homolog-portao` no commit.
- **Alvo, do antigo noturno (02:30 BRT):** o mesmo workflow contra a ponta de `homolog`, publicando `homolog-noturna`. Ambiente local sem rotina: sobe sob demanda (`pnpm run homolog:subir`).
- **MR para a `main`:** candidato = ponta de `homolog`, com a suíte verde nesse commit; conferido pelo `tech-lead` no MR e pelo usuário ao mesclar, até o pipeline ter o job que substitui o antigo `homolog-aprovada` (origem `homolog` ou `hotfix/*`, regra em `tools/homolog/src/aprovacao.ts`; `docs/devops/110-gitdev-normalizar.md` §2.3).
- A lógica fica em scripts do repositório (`tools/homolog`, testados com cobertura 100%); o YAML só decide quando chamar.

### 10.1 Revisão semanal do CI

Dono: `tech-lead`. Toda segunda-feira, ~15 minutos, comparando com a linha de base em `docs/engineering/ci-metricas.md` (acrescente uma coluna/seção datada por semana).

- [ ] Tempo por job (média e p95 dos últimos ~20 pipelines, pela página de pipelines do GitDev ou pela API `/api/v4/projects/:id/pipelines`); algum job cresceu mais de 20% sobre a linha de base? Enquanto os testes não rodam no pipeline, este item e os de cache e minutos ficam suspensos.
- [ ] Taxa de falha por job; separar falha real de falha de infraestrutura.
- [ ] Flakes: testes que passaram só no retry do Playwright (`retries: 1`); abrir cartão para cada um.
- [ ] Cache hit: `setup-node` (pnpm) e navegadores do Playwright; hit abaixo de 80% pede revisão da chave.
- [ ] Dependências: MRs de atualização pendentes, tratados pela política da seção 9.
- [ ] Custo de minutos: soma de minutos faturáveis da semana e jobs mais caros (e2e, perf, testes).
- [ ] `pnpm audit --prod` local (e o job `seguranca`, quando voltar ao pipeline); vulnerabilidade alta vira cartão.
- [ ] Gates intactos: cobertura 100%, lint, typecheck e e2e nunca afrouxados para ganhar tempo; nomes dos jobs obrigatórios da proteção da `main` (rapida, testes, banco, build, e2e) inalterados.
      Resultado da revisão: uma linha no `ci-metricas.md` e, se houver ação, um cartão no `KANBAN.md`.
