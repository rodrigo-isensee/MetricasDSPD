Agente destino: forge:node-backend
Pedido: 087-paineis-dado-real-e-demo
Tipo: volta
Branch: feature/087-k215-recorte   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: codigo   Cobre: E3.8
Volta-de: docs/briefs/087-paineis-dado-real-e-demo-node-backend-6.md sha256 130f7e74caae161fa1aa18eeb4b373b5bc8af068802c4c7eb2551b6b4b4eaa57

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de QA na branch da entrega (pasta docs/qa, arquivo 087-k215 em formato markdown, lido de ad783be): os achados A1 a A3 abaixo vêm dele

## Entregar (volta 2)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E3, E3.8).
- (qa ad783be A1) mutante M2 sobrevive: a ordem (ordem, codigo) do recorte, obrigação do desenho, não tem prova (o dublê devolve as linhas já na ordem). Falta o .pg do desenho (seção 6) ou ao menos toContain('ORDER BY campo, ordem, codigo') no teste da consulta. [server/src/modulos/referencia/repositorio.ts:54]
- (qa ad783be A2) mutante M9 sobrevive: o teste recusa só tipos: []; organizacoes: [] e equipes: [] não são testados e a mutação em organizacoes passa. O brief exige recusa de lista vazia. [packages/contratos/src/referencia.test.ts:60]
- (E3.8, E3) Volta 2 na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041: antes, git fetch e git merge --no-edit origin/feature/087-k215-recorte (fora do sandbox). A1: afirme no teste da consulta o texto ORDER BY campo, ordem, codigo (o .pg da volta 1 já prova a ordem no CI). A2: testes de recusa de organizacoes: [] e equipes: []. Mate M2 e M9 (restaure copiando o original). Só uma suíte pesada por vez (confira antes, fora do sandbox, ps -eo pid,etime,cmd); vitest --maxWorkers=2. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k215-recorte. Sem PR; nada em /tmp.
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (qa ad783be A3) o teste .pg da rota sob dspd_api (desenho, seção 6, prova 1) não está no diff; o seed existe, mas nada afirma o recorte. Roda só no CI; pode entrar com a correção de A1. [server/tests/papeis.pg.test.ts:79] · já entregue na volta 1 (server/tests/opcoes-recorte.pg.test.ts): confira só que o A1 não o quebra

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E3.11 (node-backend)" · volta 1, entregue em ad783bea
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
- "E3.12 (ux-designer)" · outra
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
- PQ-6 (cmd, do autor): `forge-check entrega 087-paineis-dado-real-e-demo --branch feature/087-k215-recorte --base develop --base-sha b57d68c8bfa1b84e14390a63ed690784d4cf07a5 --etapa codigo --desde 8f6363cffa728cf3a4fde2fdc10e7627afb7fa74` · espera: rc=0
- PQ-7 (cmd, do autor): `bin/forge-mutante --cobertura --base b57d68c8bfa1b84e14390a63ed690784d4cf07a5` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
