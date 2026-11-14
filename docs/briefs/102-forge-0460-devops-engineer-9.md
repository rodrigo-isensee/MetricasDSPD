Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: volta
Branch: docs/k309-pre-push-proposto   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: codigo   Cobre: E1.37
Volta-de: docs/briefs/102-forge-0460-devops-engineer-7.md sha256 851b493de3fc2b7b8a713a91a94b5e7c996242f654430f55719d756b09857c40

## Objetivo
Decisão 5a do dono: a trava de envio do repositório ganha a política de refs e a recusa de envio que reescreve história, do modelo do Forge 0.46.0. O arquivo é do dono; o time entrega a proposta pronta e testada num documento para ele aplicar.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review K-309 na pasta docs/reviews da branch (parecer, lido de eed74c7)

## Entregar (volta 1)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E1.37, E2, E3).
- (review eed74c7 A1) recusa `hotfix/*`, previsto no CLAUDE.md e no fluxo-homologacao.md §6 (S1). Corrigir: `refs/heads/hotfix/?*` no `case` da :55 e na mensagem da :56; tirar do Resumo (:8) a frase do `hotfix/*` recusado. [docs/devops/102-k309-pre-push-proposto.md:55]
- (review eed74c7 A2) recusa `forge/upgrade-*`, branch do upgrade da fábrica (a própria E1.1 deste pedido usa `forge/upgrade-0.46.0`), e `refactor/*`, prefixo de trabalho do R-FLUXO (S2, S3). Corrigir: acrescentar `refs/heads/forge/upgrade-?*` e `refs/heads/refactor/?*` ao `case` da :55 e à mensagem da :56. [docs/devops/102-k309-pre-push-proposto.md:55]
- Worktree /home/rodrigoisensee/MetricasDSPD-052g com HEAD destacado; traga a ponta: git fetch e git switch --detach origin/docs/k309-pre-push-proposto (fora do sandbox). Só documento: o arquivo que esta volta toca é docs/devops/102-k309-pre-push-proposto.md; a pasta .githooks do repositório é do dono e você não a altera nem roda o comando de aplicar. Valide de novo numa cópia no scratchpad da sua sessão, com remoto bare, todos os casos e os novos dos nomes aceitos (hotfix, forge/upgrade, refactor, develop, homolog). Commit sobre o HEAD destacado e push HEAD:refs/heads/docs/k309-pre-push-proposto, sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/k309-pre-push-proposto). Não abra PR. Nada em /tmp.
- (sonda review eed74c7 S1) grave no corpus da branch: `git push origin HEAD:refs/heads/hotfix/x` · espera: rc=0 (CLAUDE.md, "A main é do usuário"; fluxo-homologacao.md §6)
- (sonda review eed74c7 S2) grave no corpus da branch: `git push origin HEAD:refs/heads/forge/upgrade-0.47.0` · espera: rc=0 (upgrade da fábrica; `origin/forge/upgrade-0.46.0` é a branch da E1.1 deste pedido)
- (sonda review eed74c7 S3) grave no corpus da branch: `git push origin HEAD:refs/heads/refactor/x` · espera: rc=0 (R-FLUXO lista `refactor/` entre as branches de trabalho do projeto)
- (sonda review eed74c7 S4) grave no corpus da branch: `git push origin HEAD:refs/heads/test/k1` · espera: rc=0 (`origin/test/k283-provas-pessoa-helper`, de hoje)
- (sonda review eed74c7 S5) grave no corpus da branch: `git push origin HEAD:refs/heads/integracao/2026-11-14` · espera: rc=0 (`origin/integracao/2026-11-07`)
- (sonda review eed74c7 S6) grave no corpus da branch: feature enviada, develop avança no remoto, `git merge --no-edit origin/develop` na feature e `git push origin feature/f` · espera: rc=0
- (sonda review eed74c7 S7) grave no corpus da branch: outro clone avança a feature; aqui commit local e `git push` sem fetch, depois `git pull --rebase` e `git push` · espera: rc=1 e depois rc=0
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (review eed74c7 A3) `test/*` e `integracao/*` estão em uso no remoto (S4, S5) e seriam recusados. Aceitar os dois na lista ou declará-los fora do fluxo é regra do dono: levar a pergunta ao dono pelo Jarvis antes de aplicar, sem inferir. [docs/devops/102-k309-pre-push-proposto.md:55] · espera o dono: deixe test/* e integracao/* num bloco separado e comentado, fácil de ligar ou apagar, e diga no documento que depende da resposta do dono
- (review eed74c7 A4) o caso 10 diz cobrir `develop` e `homolog`, sem conferir o envio delas (:172-173), e nada prova os nomes da A1 a A3; o 09 (:229) não confere `docs/b`. Um caso por entrada aceita da lista (rc 0 e ref no remoto) e as duas refs no 09. [docs/devops/102-k309-pre-push-proposto.md:232] · entra
- (review eed74c7 A5) a mensagem de não fast-forward manda "faça rebase sobre a remota"; o fluxo do tech-lead traz a base por merge (R-FLUXO). Trocar por "traga a remota (git pull --rebase ou git merge) e envie normalmente", mantendo o trecho "não fast-forward" que os casos 03 e 04 procuram. [docs/devops/102-k309-pre-push-proposto.md:34] · entra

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
- "E1.38 (devops…" · outra
- "E1.39 (node-b…" · outra
- "E1.40 (tech-l…" · outra
- "E1.41 (securi…" · outra
- "E1.42 (tech-l…" · outra
- "E1.43 (securi…" · outra

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 0af45d52c02e7e511670453c977465c7c04de09b00a8a0c23e878ffe84ddd77c (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/k309-pre-push-proposto` igual ao head local
- PQ-2 (arquivo): `test -e docs/devops/102-k309-pre-push-proposto.md`
- PQ-3 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
