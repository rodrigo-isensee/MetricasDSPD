Agente destino: forge:node-backend
Pedido: 087-paineis-dado-real-e-demo
Tipo: volta
Branch: feature/087-k215-recorte   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: codigo   Cobre: E3.8
Volta-de: docs/briefs/087-paineis-dado-real-e-demo-node-backend-5.md sha256 271b16ad756f030f9927b48f9e3d34c93a490bc17d065826ded077b15db8ce40

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer do review na branch da entrega (pasta docs/reviews, arquivo 087-k215 em formato markdown, lido de dc171ab): os achados A1 a A3 abaixo vêm dele

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E3, E3.8).
- (sonda review dc171ab S1) grave no corpus da branch: `repositorio.ts:57` `recorte.equipes.length > 0` trocado por `>= 0` · espera: vermelho
- (E3.8, E3) Volta (etapa E3.11 do pedido) na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041: antes, git fetch e git merge --no-edit origin/feature/087-k215-recorte (fora do sandbox). A1, A2 e A3 entram. O .pg segue o padrão dos .pg do server e roda só no CI (banco local proibido). Vitest --maxWorkers=2 (confira antes, fora do sandbox, ps -eo pid,etime,cmd). Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k215-recorte; se recusado, fetch e merge, sem rebase. Sem PR; nada em /tmp.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review dc171ab A1) pendente: o teste `.pg` da rota sob `dspd_api` (desenho, seção 6, passo 1: linha com `vigente_ate` preenchido fora, ordem `(ordem, codigo)`, os três campos lidos de `dspd_ac.ref_dominio`) não tem commit; entra antes do PR (ver seção acima). [server/tests/opcoes-recorte.test.ts:1] · entra
- (review dc171ab A2) tipo de retorno repete à mão a forma de `RecorteSustentacao` (`packages/contratos/src/filtros.ts:73`); usar o tipo do contrato (praticas: tipo compartilhado numa fonte única). [server/src/modulos/referencia/repositorio.ts:51] · entra
- (review dc171ab A3) a linha nova ocupou a linha em branco antes de `### Corrigido` (:52); todas as outras seções têm a linha em branco antes do título. Devolver a linha em branco. [CHANGELOG.md:51] · entra

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-lead)" · outra
- "E2.1 (node-backend)" · outra
- "E2.2 (react-frontend)" · outra
- "E2.3 (node-backend)" · outra
- "E3.1 (react-frontend)" · outra
- "E3.2 (node-backend)" · outra
- "E3.3 (software-architect)" · outra
- "E3.4 (tech-lead)" · outra
- "E3.5 (qa-engineer)" · outra
- "E3.6 (tech-lead)" · outra
- "E3.7 (software-architect)" · outra
- "E3.9 (tech-lead)" · outra
- "E3.10 (qa-engineer)" · outra
- "E3.11 (node-backend)" · outra
- "E4.1 (devops-engineer)" · outra
- "E4.2 (tech-lead)" · outra
- "E4.3 (qa-engineer)" · outra
- "E4.4 (security-engineer)" · outra
- "E4.5 (tech-lead)" · outra
- "E4.6 (node-backend)" · outra
- "E4.7 (tech-lead)" · outra
- "E4.8 (qa-engineer)" · outra
- "E4.9 (security-engineer)" · outra
- "E4.10 (devops-engineer)" · outra
- "E4.11 (tech-lead)" · outra
- "E4.12 (tech-lead)" · outra
- "E5.1 (tech-lead)" · outra
- "E6.1 (dono)" · outra
- "E6.2 (agile-coach)" · outra
- "E7.1 (node-backend)" · outra
- "E7.2 (security-engineer)" · outra
- "E7.3 (tech-lead)" · outra
- "E7.4 (qa-engineer)" · outra

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até be10df0bf5c2c93c635e2a1ce28ff3ca65247e70d68ec2bb5a730fb8f49e4065 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k215-recorte` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter @metricas-dspd/server exec vitest run --coverage --maxWorkers=2` · espera: rc=0
- PQ-3 (cmd, do autor): `pnpm --filter @metricas-dspd/server run openapi:verificar` · espera: rc=0
- PQ-4 (cmd, do autor): `forge-check entrega 087-paineis-dado-real-e-demo --branch feature/087-k215-recorte --base develop --base-sha b57d68c8bfa1b84e14390a63ed690784d4cf07a5 --etapa codigo --desde 8f6363cffa728cf3a4fde2fdc10e7627afb7fa74` · espera: rc=0
- PQ-5 (cmd, do autor): `bin/forge-mutante --cobertura --base b57d68c8bfa1b84e14390a63ed690784d4cf07a5` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
