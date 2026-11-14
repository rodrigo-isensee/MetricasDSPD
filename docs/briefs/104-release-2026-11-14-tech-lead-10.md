Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: review
Branch: docs/104-roteiro-dono   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: review   Cobre: E1.9
Revisar-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9

## Objetivo
O dono decidiu que os dados reais ficam neste computador. O roteiro das ações depois da release 104 passa a ter só os comandos locais, para ele copiar e conferir passo a passo.

## Entregar
- "E1.9 (tech-lead): review do roteiro do dono (K-333, docs/104-roteiro-dono)." (E1.9)
- (E1.9, E3) Delta 3 do review do roteiro do dono (K-333) (E3). (E2) Nada aqui. Decisão do dono de 14/11 12:43: os dados reais ficam neste computador, não na VM; o seu A6 (serviço coleta da VM sem PG_REF_URL) saiu do roteiro para o cartão K-340. A volta 3 (a5106425, na branch docs/104-roteiro-dono, worktree /home/rodrigoisensee/MetricasDSPD-052h) reescreveu docs/devops/104-roteiro-dono.md só para o local: passos 1 a 7 e coleta com o .env carregado entre parênteses (a forma que você corrigiu na primeira rodada); parada da coleta pela conferência do Agendador do Windows, cron do WSL, ps e docker ps, porque o repositório não documenta agenda local; K-216 local (DSPD_PWD_APONTAMENTO no .env sem valor, migração 0034 no passo 1, docker compose up -d --build api web, conferência pela aba e pela consulta do papel no banco local). Leia o diff a1fb5608..a5106425 contra o CHANGELOG da docs/104-release (ou o da develop), os scripts do package.json, server/src/config.ts (o que cada script exige do ambiente) e o docker-compose.yml local: cada comando roda neste computador com o .env carregado? O docker compose local monta a variável do Apontamento a partir de DSPD_PWD_APONTAMENTO? Corrija você mesmo erro de nome ou de ordem e registre; o que mudar sentido vai como achado. Não rode nada na base real nem leia o .env. Seção Delta 3 no parecer docs/reviews/104-roteiro-dono.md, commit revisado a5106425; commit só dele; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-roteiro-dono). Não abra PR. Nada em /tmp.

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até 0d14b1de43d921b4ce81a9c9cb1c07ee174ada7b289b5d53d69cab6e8b5ce8c7 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024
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
- "E1.10 (qa-eng…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (tech-l…" · outra
- "E1.13 (devops…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-roteiro-dono` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
