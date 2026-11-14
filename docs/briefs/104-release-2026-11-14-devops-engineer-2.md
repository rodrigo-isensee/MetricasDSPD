Agente destino: forge:devops-engineer
Pedido: 104-release-2026-11-14
Tipo: volta
Branch: docs/104-roteiro-dono   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: codigo   Cobre: E1.8
Volta-de: docs/briefs/104-release-2026-11-14-devops-engineer-1.md sha256 1b0c339c82497b85dc2d6d49578aeacb2129fb6f5b588af7c8611dec7546c4d9

## Objetivo
O dono roda as ações na base real logo depois da release 104 chegar à main. Ele não é técnico: precisa de um roteiro de uma página, com comandos para copiar e o que conferir em cada passo, e das mensagens prontas para quem cuida do BusinessMap e da governança.

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review do roteiro na pasta docs/reviews da branch (parecer, lido de 047757d)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E1.8, E2, E3).
- (review 047757d A1) na VM o Compose monta PG_APONTAMENTO_URL a partir de DSPD_PWD_APONTAMENTO (docker-compose.yml:50); a variável no .env não chega à API e o grep confere a coisa errada [docs/devops/104-roteiro-dono.md:94]
- (review 047757d A2) na VM a migração e a subida da API são pelo Compose (runbook-coleta-diaria.md:22); pnpm run db:migrate não é o caminho e "suba a API" não tem comando [docs/devops/104-roteiro-dono.md:95]
- Worktree /home/rodrigoisensee/MetricasDSPD-052h, branch docs/104-roteiro-dono (head 047757d4, com as correções de documento do review em 6cd30936 e o parecer). Leia docker-compose.yml (serviços api e migrate, variáveis do Apontamento) e docs/devops/runbook-coleta-diaria.md, e reescreva a seção do K-216 para a VM pelo Compose: qual variável vai no .env (DSPD_PWD_APONTAMENTO, sem valor no documento), a migração pelo serviço migrate do Compose, a subida e o reinício da API pelo Compose, e uma conferência que prove a aba Apontamento funcionando (não o grep da variável). Só documento: não rode nada na VM, no Compose da base real nem com o .env. Commit só do roteiro; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-roteiro-dono). Não abra PR. Nada em /tmp.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review 047757d A3) o CHANGELOG da docs/104-release traz os comandos dos passos 2, 3, 4 e 6 sem carregar o .env; alinhar no E1.1 [docs/devops/104-roteiro-dono.md:43] · corta: o CHANGELOG é do tech-lead e se alinha depois da release; o PR da main manda o dono seguir o roteiro

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra
- "E1.9 (tech-l…" · outra

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até b4cf7e3315132fb527c922d454771063b4ef725c1cffab9535580c91bb4f86ab (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-roteiro-dono` igual ao head local
- PQ-2 (arquivo): `test -e docs/devops/104-roteiro-dono.md`
- PQ-3 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
