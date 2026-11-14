Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: review
Branch: docs/k309-pre-push-proposto   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: review   Cobre: E1.42
Revisar-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9

## Objetivo
Decisão 5a do dono: a trava de envio do repositório ganha política de nomes de branch e recusa de envio que reescreve história. O dono aplica a proposta; antes, review e segurança conferem que ela não quebra o fluxo do projeto.

## Entregar
- "E1.42 (tech-lead): review da proposta do K-309 (docs/k309-pre-push-proposto)." (E1.42)
- (E1.42, E3) K-309 (E3). (E2) Nada aqui: é o K-328 e o K-327. Review da proposta da trava de envio, decisão 5a do dono, na worktree /home/rodrigoisensee/MetricasDSPD-052g com HEAD destacado em origin/docs/k309-pre-push-proposto (11785d22). É só documento: docs/devops/102-k309-pre-push-proposto.md traz o hook proposto inteiro, 16 casos de teste, o comando de aplicar e o de voltar. O arquivo do repositório que o dono vai trocar (pasta .githooks) é do usuário: você não o altera nem roda o comando de aplicar. Confira: o proposto mantém tudo o que o atual faz (bloqueio da main, lint dos alterados do K-317 e K-322, o resto); a política de nomes de branch não recusa o que o fluxo do projeto usa: o CLAUDE.md prevê hotfix saindo da main com aprovação do dono, e o bloco de nomes recusa hotfix/*, então diga como corrigir; a recusa de envio que não é fast-forward não quebra o fluxo do tech-lead (merge da develop por merge, nunca force); os 16 casos cobrem os ramos. Pode validar o hook numa cópia fora do repositório, no scratchpad da sua sessão, com remoto bare; nunca na pasta .githooks. Correções de texto no documento você mesmo faz e registra; o que mudar comportamento vai como achado. Parecer em docs/reviews/102-k309.md. Commit sobre o HEAD destacado e push HEAD:refs/heads/docs/k309-pre-push-proposto, sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/k309-pre-push-proposto); a segurança grava na mesma branch: antes, git fetch e, se o remoto andou, git merge --no-edit origin/docs/k309-pre-push-proposto. Não abra PR. Nada em /tmp.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 0af45d52c02e7e511670453c977465c7c04de09b00a8a0c23e878ffe84ddd77c (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assist…" · outra
- "E1.2 (tech-l…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (tech-l…" · outra
- "E1.5 (agile-…" · outra
- "E1.6 (tech-l…" · outra
- "E1.7 (node-b…" · outra
- "E1.8 (tech-l…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (devops…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (qa-eng…" · outra
- "E1.13 (tech-l…" · outra
- "E1.14 (tech-l…" · outra
- "E1.15 (devops…" · outra
- "E1.16 (tech-l…" · outra
- "E1.17 (qa-eng…" · outra
- "E1.18 (securi…" · outra
- "E1.19 (tech-l…" · outra
- "E1.20 (devops…" · outra
- "E1.21 (tech-l…" · outra
- "E1.22 (securi…" · outra
- "E1.23 (qa-eng…" · outra
- "E1.24 (devops…" · outra
- "E1.25 (tech-l…" · outra
- "E1.26 (securi…" · outra
- "E1.27 (qa-eng…" · outra
- "E1.28 (node-b…" · outra
- "E1.29 (tech-l…" · outra
- "E1.30 (qa-eng…" · outra
- "E1.31 (node-b…" · outra
- "E1.32 (tech-l…" · outra
- "E1.33 (agile-…" · outra
- "E1.34 (devops…" · outra
- "E1.35 (devops…" · outra
- "E1.36 (node-b…" · outra
- "E1.37 (devops…" · outra
- "E1.38 (devops…" · outra
- "E1.39 (node-b…" · outra
- "E1.40 (tech-l…" · outra
- "E1.41 (securi…" · outra
- "E1.43 (securi…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/k309-pre-push-proposto` igual ao commit do parecer
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
