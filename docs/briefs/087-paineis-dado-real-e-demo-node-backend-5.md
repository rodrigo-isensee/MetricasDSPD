Agente destino: forge:node-backend
Pedido: 087-paineis-dado-real-e-demo
Tipo: codigo
Branch: feature/087-k215-recorte   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: codigo   Cobre: E3.8

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Entregar
- "E3.8 (node-backend): K-215 parte do servidor pelo desenho (docs/architecture/087-k215-desenho.md): commit do desenho, campo opcional recorte em OpcoesFiltroSustentacao com os rótulos vigentes do ref_dominio do Acelerato, docs/api e openapi, docs/contratos/http.md; na branch feature/087-k215-recorte." (E3.8)
- (E3.8, E3) K-215, parte do servidor, na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041, branch feature/087-k215-recorte (da develop atual, só local). Primeiro commit: o desenho do arquiteto está sem rastreio em docs/architecture/087-k215-desenho.md (o papel dele não tem shell): commit só dele (docs(arquitetura): desenho do contrato do K-215). Depois, siga o desenho: campo opcional recorte em OpcoesFiltroSustentacao (packages/contratos), entregue pela rota que já existe GET /api/v1/filtros/acelerato, com os rótulos vigentes de organizacao_recorte, tipo_recorte e equipe do dspd_ac.ref_dominio, literais como estão no Acelerato; se alguma das três listas estiver vazia, o campo não vai. Sem migração nem GRANT novo (o dspd_api já lê ref_*): confirme. Nada de dado de pessoa. Documentação: docs/api/metricas.md, docs/api/openapi.json (regenere pelo script do server) e docs/contratos/http.md; CHANGELOG em Adicionado. O mock e a tela são do react-frontend depois: não toque em web/. Testes: rota com e sem as três listas, campo ausente quando alguma lista está vazia, rótulos literais; mutantes da guarda mortos (restaure copiando o original). Cobertura dos pacotes tocados 100% (vitest com --maxWorkers=2; antes, confira FORA do sandbox com ps -eo pid,etime,cmd). Banco local proibido: teste .pg só no CI. Commits pequenos; git fora do sandbox; push sem -u nem force, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k215-recorte). Não abra PR. Nada em /tmp fora do scratchpad.
- arquivos: docs/architecture/087-k215-desenho.md, packages/contratos/src/, server/src/, server/tests/, docs/api/metricas.md, docs/api/openapi.json, docs/contratos/http.md, CHANGELOG.md

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até be10df0bf5c2c93c635e2a1ce28ff3ca65247e70d68ec2bb5a730fb8f49e4065 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (react-…" · outra
- "E2.3 (node-b…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (node-b…" · outra
- "E3.3 (softwa…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (qa-eng…" · outra
- "E3.6 (tech-l…" · outra
- "E3.7 (softwa…" · outra
- "E4.1 (devops…" · outra
- "E4.2 (tech-l…" · outra
- "E4.3 (qa-eng…" · outra
- "E4.4 (securi…" · outra
- "E4.5 (tech-l…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (tech-l…" · outra
- "E4.8 (qa-eng…" · outra
- "E4.9 (securi…" · outra
- "E4.10 (devops…" · outra
- "E4.11 (tech-l…" · outra
- "E4.12 (tech-l…" · outra
- "E5.1 (tech-l…" · outra
- "E6.1 (dono…" · outra
- "E6.2 (agile-…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E7.3 (tech-l…" · outra
- "E7.4 (qa-eng…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k215-recorte` igual ao head local
- PQ-2 (cmd, do autor): `pnpm --filter @metricas-dspd/server exec vitest run --coverage --maxWorkers=2` · espera: rc=0
- PQ-3 (cmd, do autor): `pnpm --filter @metricas-dspd/server run openapi:verificar` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
