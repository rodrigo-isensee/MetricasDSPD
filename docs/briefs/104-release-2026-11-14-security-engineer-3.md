Agente destino: forge:security-engineer
Pedido: 104-release-2026-11-14
Tipo: review
Branch: docs/104-release   Base: develop   Base-sha: 09c8d26919018b74d6a65d12a2aa0962a29d8e49
Etapa: seguranca   Cobre: E1.2
Revisar-sha: d4522fe31012a8522ade2506cf3d431b106f83a7

## Objetivo
Release 104 até a main, autorizada pelo dono. Os PRs 411 (bibliotecas de produção, inclusive o driver do banco do Acelerato) e 412 (teste do server) entraram na develop depois dos portões; falta o delta de segurança deles.

## Entregar
- "E1.2 (security-engineer): parecer de segurança da release, na branch docs/104-release." (E1.2)
- (E1.2, E2) Segundo delta do parecer de segurança da release (E2). (E3) Nada aqui. Depois do seu delta (PR 402), entraram na develop o PR 411 do Dependabot (mariadb 3.5.5, driver do MySQL do Acelerato, e @tanstack/react-query 5.107.1; muda o lockfile, gatilho de dependência) e o PR 412 (K-326, só teste do server: helper de prova de pessoa nos testes .pg). A release vai até a ponta atual da origin/develop. Worktree /home/rodrigoisensee/MetricasDSPD-052c, branch docs/104-release. Leia o diff do merge do 402 até a ponta da origin/develop: no 411, as notas de versão do mariadb 3.5.x (TLS, autenticação, conexão só de leitura do Acelerato, sem escrita) e do react-query, e o lockfile (integridade, pacotes novos transitivos); no 412, que a prova de pessoa continua cobrindo as colunas proibidas. Seção Delta 2 em docs/security/104-release.md, commit novo no frontmatter; commit só dele; antes do commit, git pull --no-rebase origin docs/104-release (o tech-lead e o QA gravam na mesma branch); push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-release); se recusado, pull --no-rebase e envie de novo. Nada pesado; não abra PR nem mescle. Nada em /tmp.

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-release` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
