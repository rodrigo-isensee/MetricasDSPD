Agente destino: forge:security-engineer
Pedido: 104-release-2026-11-14
Tipo: review
Branch: docs/104-release   Base: develop   Base-sha: 61286dac966797ba93e6cb8b80a89e81ad3cbeaa
Etapa: seguranca   Cobre: E1.2
Revisar-sha: a881630bd20e900f258137f50ed42d24753d0561

## Objetivo
Release 104 até a main, autorizada pelo dono (ordem no pedido 104). O PR 402 (K-295) entrou na develop depois do parecer de segurança da release; falta o delta dele para a release levar só código conferido.

## Entregar
- "E1.2 (security-engineer): parecer de segurança da release, na branch docs/104-release." (E1.2)
- (E1.2, E2) Delta do parecer de segurança da release (E2). (E3) Nada aqui. Seu parecer de 2e380f45 aprovou a develop b544000d; depois entrou o PR 402 (K-295, filtros da web), e a release vai até a ponta da origin/develop, já trazida para a branch docs/104-release (head d4b791cd, review delta aprovado pelo tech-lead). Worktree /home/rodrigoisensee/MetricasDSPD-052c. Leia só o diff de b544000d até a ponta da origin/develop por amostragem dos gatilhos: dados de pessoa, contratos (a exportação nova TIPO_POR_ID em packages/contratos), dependências e lockfile, .github e .githooks. Acrescente a seção Delta ao docs/security/104-release.md, com o commit novo no frontmatter; commit só dele, push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-release). Antes do commit, git pull --no-rebase origin docs/104-release (o QA da release pode gravar o parecer dele na mesma branch); se o push for recusado, pull --no-rebase e envie de novo. Nada pesado; não abra PR nem mescle. Nada em /tmp.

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
- "E1.1 (tech-lead): CHANGELOG da release e review da release (develop contra main) na branch docs/104-release (worktree /home/rodrigoisensee/MetricasDSPD-052c), com as ações do dono na base real em ordem." · etapa de outra delegação; continua no pedido
- "E1.3 (qa-engineer): QA da release na ponta da develop (pnpm run pronto), parecer na branch docs/104-release." · etapa de outra delegação; continua no pedido
- "E1.4 (assistente do app, a pedido do Jarvis): PR da docs/104-release para a develop e merge com os checks verdes e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.5 (assistente do app, a pedido do Jarvis): PR da develop para a homolog e merge com o portão verde e --match-head-commit." · etapa de outra delegação; continua no pedido
- "E1.6 (assistente do app, a pedido do Jarvis): PR de release da homolog para a main e merge com tudo verde e --match-head-commit; ações do dono na base real no corpo." · etapa de outra delegação; continua no pedido
- "E1.7 (agile-coach): retrospectiva curta da release." · etapa de outra delegação; continua no pedido

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-release` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
