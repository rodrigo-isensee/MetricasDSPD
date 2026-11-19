Agente destino: forge:tech-lead
Pedido: 110-ship-to-production
Tipo: review
Branch: feature/110-l3-f0-job   Base: develop   Base-sha: 258ad0bdef9a29d659888a0e29248fc9990d50d1
Etapa: review   Cobre: E2.190
Revisar-sha: 8f3b12b0d01c3296dce1ae1e75e84560abdc2f71

## Objetivo
Plano de porte do backlog de antes da migração para o GitDev (O-110-35).

## Entregar
- "E2.190 (tech-lead): plano de porte do backlog de antes da migração ao GitDev (O-110-35), só leitura: o que já está na develop, o que vai ao repositório do front, deltas entre aprovado e GitDev, conflitos e revalidações." (E2.190)
- (E2.190, E2) (E1) nada aqui. (E2) Só leitura, com git local (git log, git diff, git merge-tree, git cat-file; nada de checkout, merge ou commit). O dono pediu voltar ao backlog de antes da migração depois do 110. Itens e commits aprovados no GitHub: esperas explícitas ci/105-esperas-explicitas 200f49e8 (outro repositório) (só local, sem branch no GitDev); K-406 test/105-k406-iniciativa 6b5f5185 (outro repositório); K-410 docs/105-k410-roteiro-dono ed0157e9 (outro repositório); K-411 docs/105-k411-roteiro-dono-texto 402c1636 (outro repositório); K-413 test/105-k413-slugs 07122a10 (outro repositório); T15 feat/105-tamanho-sprints aprovado 452ef8b5 (outro repositório) mas o GitDev tem c71aa0db (outro repositório); K-412/K-414/K-415 test/105-k412-k414-t15-texto eb3cb753 (outro repositório); K-416 fix/109-k416-alvo-toque aprovado 2c769d90 (outro repositório) mas o GitDev tem e951f607 (outro repositório); e a ordem acordada em /home/rodrigoisensee/Metricas/MetricasDSPD/docs/pedidos/108-taticas-merge-e-promocao.md (E1). Desde então o front saiu do repositório (web e e2e foram para o repositório do front) e a develop do back é origin/develop. Para cada item diga: (a) se o conteúdo já está na origin/develop; (b) que arquivos toca e se algum é de web ou e2e (vai ao repositório do front); (c) o que mudou entre o aprovado e o head do GitDev quando forem diferentes; (d) se aplica sem conflito sobre a origin/develop atual (merge-tree); (e) se os pareceres aprovados valem ou se precisa de revalidação por delta, e de quem. Termine com a ordem proposta de porte, por repositório, respeitando o corte por arquivo. Responda no relatório, sem gravar arquivo. Sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.

## Ler
- comece por `forge-check proximo 110-ship-to-production --etapa E2.190` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- revalidação (H3, R-REVIEW): na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-l3-f0 leia só a saída de forge-check parecer delta sobre o seu parecer anterior (citado no Entregar); fora do domínio do parecer nada se relê

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 71b2b7588c4b5e2e2c6909405835047e67e8a882821a229e1fda5293d43284a4 (34 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0003, ADR 0033
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39 · outras delegações
- E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69, E2.70, E2.71, E2.72, E2.73, E2.74, E2.75, E2.76, E2.77, E2.78, E2.79 · outras delegações
- E2.80, E2.81, E2.82, E2.83, E2.84, E2.85, E2.86, E2.87, E2.88, E2.89, E2.90, E2.91, E2.92, E2.93, E2.94, E2.95, E2.96, E2.97, E2.98, E2.99, E2.100, E2.101, E2.102, E2.103, E2.104, E2.105, E2.106, E2.107, E2.108, E2.109, E2.110, E2.111, E2.112, E2.113, E2.114, E2.115, E2.116, E2.117, E2.118, E2.119 · outras delegações
- E2.120, E2.121, E2.122, E2.123, E2.124, E2.125, E2.126, E2.127, E2.128, E2.129, E2.130, E2.131, E2.132, E2.133, E2.134, E2.135, E2.136, E2.137, E2.138, E2.139, E2.140, E2.141, E2.142, E2.143, E2.144, E2.145, E2.146, E2.147, E2.148, E2.149, E2.150, E2.151, E2.152, E2.153, E2.154, E2.155, E2.156, E2.157, E2.158, E2.159 · outras delegações
- E2.160, E2.161, E2.162, E2.163, E2.164, E2.165, E2.166, E2.167, E2.168, E2.169, E2.170, E2.171, E2.172, E2.173, E2.174, E2.175, E2.176, E2.177, E2.178, E2.179, E2.180, E2.181, E2.182, E2.183, E2.184, E2.185, E2.186, E2.187, E2.188, E2.189, E2.191 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/110-l3-f0-job` igual ao head local
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
