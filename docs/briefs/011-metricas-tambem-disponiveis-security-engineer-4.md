Agente destino: forge:security-engineer
Pedido: 011-metricas-tambem-disponiveis
Tipo: review
Branch: fix/k347-log-5xx-sem-erro-cru   Base: develop   Base-sha: f30d9b6ad43542af1d3c27912e8f23273576d70b
Etapa: seguranca   Cobre: E3.16
Revisar-sha: 257027f135c8dc6b97864c4e76cb8829699a0509

## Objetivo
Nenhuma rota da API grava em log valor de linha do banco num erro.

## Entregar
- "E3.16 (security-engineer): segurança do K-347 (dado de pessoa em log), no mesmo head." (E3.16)
- (E3.16) Delta de segurança do K-347 na worktree /home/rodrigoisensee/MetricasDSPD-056d (limpa; reservada), branch fix/k347-log-5xx-sem-erro-cru (ponta 4b0fcd8d, merge da develop depois do squash do K-086). Todo git fora do sandbox: git fetch; git switch --detach origin/fix/k347-log-5xx-sem-erro-cru. O merge resolveu conflito em server/src/plataforma/erros.ts: saíram a constante ROTA_WEBHOOK_BM e o if/else por rota que vieram do K-086, e ficou só tipoECodigo(erro) em todo 5xx. Leia só o delta (forge-check parecer delta docs/security/011-k347.md) e confira que nenhum valor de payload ou de linha do banco chega ao log em nenhuma rota (ADR 0020 item 6), webhook incluído. Revalide o parecer docs/security/011-k347.md com Write ou Edit, com a linha do CI do head (uma consulta; aprove só com ele concluído e verde). Commit só do parecer. Push sem -u nem force, numa chamada própria: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k347-log-5xx-sem-erro-cru. Sem PR.

## Ler
- comece por `forge-check proximo 011-metricas-tambem-disponiveis` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/011-metricas-tambem-disponiveis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 011-metricas-tambem-disponiveis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/011-metricas-tambem-disponiveis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E3.1 (forge:…" · outra
- "E3.2 (forge:…" · outra
- "E3.3 (node-b…" · outra
- "E3.4 (qa-eng…" · outra
- "E3.5 (tech-l…" · outra
- "E3.6 (qa-eng…" · outra
- "E3.7 (securi…" · outra
- "E3.8 (tech-l…" · outra
- "E3.9 (tech-l…" · outra
- "E3.10 (node-b…" · outra
- "E3.11 (node-b…" · outra
- "E3.12 (node-b…" · outra
- "E3.13 (node-b…" · outra
- "E3.14 (tech-l…" · outra
- "E3.15 (qa-eng…" · outra
- "E3.17 (node-b…" · outra
- "E9.2 (dono…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k347-log-5xx-sem-erro-cru` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
