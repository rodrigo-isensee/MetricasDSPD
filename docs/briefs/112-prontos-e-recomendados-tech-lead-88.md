Agente destino: forge:tech-lead
Pedido: docs/pedidos/112-prontos-e-recomendados.md
Tipo: review
Branch: feat/112-k530-varredura-reconciliacao   Base: develop   Base-sha: e564929cee05828345b3ecb32417d2822ac85c70
Etapa: review   Cobre: E1.221
Revisar-sha: b54229f06aa01f19affcdeeefe21703f54bd60dd

## Objetivo
K-530: review.

## Entregar
- "E1.221 (tech-lead): review do K-530." (E1.221)
- (E1.221, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k530-reconciliacao (branch feat/112-k530-varredura-reconciliacao, head b54229f0, base e564929c, no origin): F5 da integração BusinessMap (T2.2), commit 4164ffbd mais merge da develop: server/src/modulos/businessmap/varredura.ts e a entrada server/src/entradas/varredura-businessmap.ts (script bm:varredura no server/package.json, sob a trava da fonte); GET /cards com card_id, archived_at e discarded_at nos três estados; card que sumiu de todos os quadros ganha versão nova em stg_card com excluido_detectado=true e anterior_sk, sem UPDATE nem DELETE, só com todos os quadros lidos por inteiro, e trava de 20% (parcial com exclusao_em_massa); ctl_reconciliacao por dia, quadro e tipo com ON CONFLICT DO NOTHING; sem migração nem GRANT novos (tabela e grants desde a 0002 e o 9000_grants.sql); 14 testes unitários e um pg; runbook com a medida do pronto da T2.2. Duas perguntas ao dono pendentes (recorte da contagem de arquivados desde a última carga inicial; card excluído que reaparece com o mesmo payload fica excluído). Escrito pelo node-backend. Review do tech-lead (classe N, gatilho de segurança no server/package.json), revisor independente: correção da varredura e da reconciliação contra o plano docs/architecture/features/052-integracao-businessmap.md (linhas 170 a 190) e as regras invioláveis (nunca sobrescrever histórico, arquivados e excluídos permanecem, nenhuma pessoa); a decisão de não criar migração; testes que falham sem o comportamento (refaça ao menos três mutantes numa cópia ou com restauração); e se as duas perguntas ao dono estão bem postas e o código não decidiu por elas além do recomendado. Rode só os testes tocados com no máximo 2 workers. Bloqueante só o que impede o merge. Sem o pronto e sem pg. Rode o forge-check docs dentro desta worktree. Grave o parecer na worktree, em docs/reviews/, sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.221` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 5916a3eb07ec9fab84491fe13c2c8367e57f095d59b3d0df165e77e9fdf5e342 (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0020, ADR 0032, ADR 0034, ADR 0021
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 16 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E1.57, E1.58, E1.59, E1.60, E1.61, E1.63, E1.69, E1.70, E1.71, E1.72, E1.73, E1.74, E1.75, E1.76, E1.77, E1.78, E1.79, E1.80, E1.81, E1.82, E1.83, E1.84, E1.85, E1.86, E1.87, E1.88, E1.89, E1.90, E1.91, E1.92, E1.93, E1.94, E1.95 · outras delegações
- E1.96, E1.97, E1.98, E1.99, E1.100, E1.101, E1.102, E1.103, E1.104, E1.105, E1.106, E1.107, E1.108, E1.109, E1.110, E1.111, E1.112, E1.113, E1.114, E1.115, E1.116, E1.117, E1.118, E1.119, E1.120, E1.121, E1.122, E1.123, E1.124, E1.125, E1.126, E1.127, E1.128, E1.129, E1.130, E1.131, E1.132, E1.133, E1.134, E1.135 · outras delegações
- E1.136, E1.137, E1.138, E1.139, E1.140, E1.141, E1.142, E1.143, E1.144, E1.145, E1.146, E1.147, E1.148, E1.149, E1.150, E1.151, E1.152, E1.153, E1.154, E1.155, E1.156, E1.157, E1.158, E1.159, E1.160, E1.161, E1.162, E1.163, E1.164, E1.165, E1.166, E1.167, E1.168, E1.169, E1.170, E1.171, E1.172, E1.173, E1.174, E1.175 · outras delegações
- E1.176, E1.177, E1.178, E1.179, E1.180, E1.181, E1.182, E1.183, E1.184, E1.185, E1.186, E1.187, E1.188, E1.189, E1.190, E1.191, E1.192, E1.193, E1.194, E1.195, E1.196, E1.197, E1.198, E1.199, E1.200, E1.201, E1.202, E1.203, E1.204, E1.205, E1.206, E1.207, E1.208, E1.209, E1.210, E1.211, E1.212, E1.213, E1.214, E1.215 · outras delegações
- E1.216, E1.217, E1.218, E1.219, E1.220, E1.222, E1.223, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33 · outras delegações
- E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k530-reconciliacao/server/src/modulos/businessmap/varredura.ts` · existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
