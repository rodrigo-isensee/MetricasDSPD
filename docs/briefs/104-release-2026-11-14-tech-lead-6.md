Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: review
Branch: docs/104-roteiro-dono   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: review   Cobre: E1.9
Revisar-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9

## Objetivo
O dono segue este roteiro na base real logo depois da release 104 chegar à main; a seção do Apontamento na VM foi reescrita pelo Compose e precisa da conferência antes de ir ao dono.

## Entregar
- "E1.9 (tech-lead): review do roteiro do dono (K-333, docs/104-roteiro-dono)." (E1.9)
- (E1.9, E3) Delta do review do roteiro do dono (K-333) (E3). (E2) Nada aqui: pareceres da release são de outras etapas. Seu parecer anterior (047757d4) reprovou com A1 e A2 na seção do K-216; o devops respondeu no commit b51cbe52 da branch docs/104-roteiro-dono (worktree /home/rodrigoisensee/MetricasDSPD-052h): DSPD_PWD_APONTAMENTO no .env sem valor, migração por docker compose run --rm migrate antes da API, subida por docker compose up -d --build api com ps healthy, conferência pela aba Apontamento na porta 8080, logs da API em caso de erro; A3 cortado. Leia só o diff 047757d4..b51cbe52 contra docker-compose.yml e docs/devops/runbook-coleta-diaria.md (diretório /opt/metricas-dspd, nomes dos serviços, porta, healthcheck, se a migração 0034 sai pelo serviço migrate). Corrija você mesmo erro de nome ou de ordem e registre; o que mudar sentido vai como achado. Acrescente a seção Delta no parecer do roteiro (docs/reviews da branch) e atualize o commit revisado. Commit de uma linha; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-roteiro-dono). Não rode nada na base real. Não abra PR.

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até b4cf7e3315132fb527c922d454771063b4ef725c1cffab9535580c91bb4f86ab (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra
- "E1.8 (devops…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-roteiro-dono` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
