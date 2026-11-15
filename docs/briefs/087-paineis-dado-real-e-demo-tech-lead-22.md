Agente destino: forge:tech-lead
Pedido: 087-paineis-dado-real-e-demo
Tipo: review
Branch: feature/087-k215-recorte   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: review   Cobre: E3.30
Revisar-sha: 42af5334837c57748e87577f015055ca9c36f41f

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes.

## Entregar
- "E3.30 (tech-lead): delta do review do K-215 servidor depois do merge da develop (d5abb4ea, conflito resolvido em docs/api/metricas.md) e PR: atualizar o corpo e o comando." (E3.30)
- (E3.30, E3) (E1), (E2), (E4), (E5) e (E7) nada aqui: outras etapas. Na worktree /home/rodrigoisensee/MetricasDSPD-052g (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --detach origin/feature/087-k215-recorte. O head d5abb4ea trouxe a develop (com o K-332); o único conflito foi docs/api/metricas.md no parágrafo de GET /api/v1/filtros/:dominio, resolvido mantendo o texto do K-332 e o do recorte; CHANGELOG e openapi mesclaram sozinhos. Leia forge-check parecer delta docs/reviews/087-k215.md e confira a resolução e que git diff origin/develop mostra só o K-215. Consulte o CI do head uma vez (gh run list --branch feature/087-k215-recorte --limit 1, PATH normal): só revalide como aprovado se estiver concluído e verde; se ainda estiver rodando, diga isso. Revalide o parecer (commit só dele; edite com Edit). Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k215-recorte. Depois, atualize /home/rodrigoisensee/pedidos-assistente/corpo-k215-servidor.md e k215-servidor-abrir-pr.txt com o head novo de 40 caracteres e o que falta antes do merge (forge-check pr 087-paineis-dado-real-e-demo --ref origin/feature/087-k215-recorte --base origin/develop). Não abra PR. Arquivos temporários só no scratchpad da sessão.

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até c2185ac676f7412ea50e2f442363a7aa40c229933348e920eaad7d01a80356b5 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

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
- "E3.8 (node-b…" · outra
- "E3.9 (tech-l…" · outra
- "E3.10 (qa-eng…" · outra
- "E3.11 (node-b…" · outra
- "E3.12 (ux-des…" · outra
- "E3.13 (tech-l…" · outra
- "E3.14 (qa-eng…" · outra
- "E3.15 (react-…" · outra
- "E3.16 (tech-l…" · outra
- "E3.17 (node-b…" · outra
- "E3.18 (tech-l…" · outra
- "E3.19 (qa-eng…" · outra
- "E3.20 (tech-l…" · outra
- "E3.21 (qa-eng…" · outra
- "E3.22 (ux-des…" · outra
- "E3.23 (react-…" · outra
- "E3.24 (tech-l…" · outra
- "E3.25 (qa-eng…" · outra
- "E3.26 (ux-des…" · outra
- "E3.27 (tech-l…" · outra
- "E3.28 (react-…" · outra
- "E3.29 (node-b…" · outra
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

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k215-recorte` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
