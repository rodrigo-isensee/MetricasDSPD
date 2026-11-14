Agente destino: forge:devops-engineer
Pedido: 104-release-2026-11-14
Tipo: volta
Branch: docs/104-roteiro-dono   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: codigo   Cobre: E1.8
Volta-de: docs/briefs/104-release-2026-11-14-devops-engineer-2.md sha256 b23c772ddf5e8ab66778e3927c65c23df9399f6647c2dfab37accd8ae4e47876

## Objetivo
O dono roda as ações na base real logo depois da release 104 chegar à main. Ele não é técnico: precisa de um roteiro de uma página, com comandos para copiar e o que conferir em cada passo, e das mensagens prontas para quem cuida do BusinessMap e da governança.

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review do roteiro na pasta docs/reviews da branch (parecer, lido de 047757d)
- o parecer de review do roteiro na pasta docs/reviews da branch (parecer, lido de b750fbf)

## Entregar (volta 2)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E1.8, E2, E3).
- (review b750fbf A4) nenhum passo leva o clone de /opt/metricas-dspd à release 104 antes do migrate (o build usa o clone, docker-compose.yml:32; runbook:95); sem isso a 0034 não sai e a aba falha. Escrever a atualização do clone e dizer se o web é refeito [docs/devops/104-roteiro-dono.md:94]
- O A4 vale para o roteiro inteiro, não só para o K-216: os 7 passos da base real também rodam na VM. Logo depois de parar a coleta, acrescente o passo de levar o clone de /opt/metricas-dspd à main com a release 104 (como o runbook faz hoje a atualização: fetch e checkout ou pull só fast-forward, conferir o commit), e o rebuild das imagens que mudam (api, migrate, coletor, web: diga quais precisam e por quê), antes de qualquer migração. Confira, contra o docker-compose.yml e o runbook, se os passos 2 a 6 rodam no host com pnpm ou dentro do Compose na VM, e ajuste o roteiro para o caminho que existe lá. Worktree /home/rodrigoisensee/MetricasDSPD-052h, branch docs/104-roteiro-dono (head b750fbf0). Só documento: não rode nada na VM, no Compose da base real nem com o .env. Commit só do roteiro; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-roteiro-dono). Não abra PR. Nada em /tmp.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review b750fbf A5) em volume anterior ao pedido 059 o papel dspd_api_apontamento não existe (docker/postgres/reparar-papeis.sh:2-3), e o script não troca senha de papel existente; citar essa causa no passo 5 para o Jarvis saber o caminho [docs/devops/104-roteiro-dono.md:100] · entra: no passo da senha do Apontamento, diga como saber se o papel existe e o que fazer nos dois casos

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
