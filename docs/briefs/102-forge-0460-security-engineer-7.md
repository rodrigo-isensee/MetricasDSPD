Agente destino: forge:security-engineer
Pedido: 102-forge-0460
Tipo: review
Branch: docs/k309-pre-push-proposto   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: seguranca   Cobre: E1.43
Revisar-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9

## Objetivo
A proposta da trava de envio não pode travar um envio que só apaga uma branch (o lint e o typecheck não terminam no ambiente do assistente do app), e registra a decisão 6a do dono. Review e segurança conferem a volta 3 antes de o dono aplicar.

## Entregar
- "E1.43 (security-engineer): parecer de segurança da proposta do K-309 (controle do Forge no repositório)." (E1.43)
- (E1.43, E3) K-309 (E3). (E2) Nada aqui. Delta 3 da segurança da proposta da trava de envio na worktree /home/rodrigoisensee/MetricasDSPD-052d (HEAD destacado; traga a ponta com git fetch e git switch --detach origin/docs/k309-pre-push-proposto, fora do sandbox). A volta 3 (0910f63a) mudou só docs/devops/102-k309-pre-push-proposto.md: um envio em que todos os refs são remoção (local_sha só com zeros) sai depois da política de refs sem lint, typecheck nem Siegard; casos 31 e 32; sha256 novo do bloco publicado. O ponto central: esse atalho não pode virar porta para pular o lint de código. Tente: remoção junto de ref com commit (31b diz que segue no lint), ref com local_sha zero que não é remoção, tag e branch misturadas, nomes com espaço ou unicode, várias remoções com uma delas de develop ou main. Confira o comando de aplicar com o sha256 novo (S1 a S4 de novo). Sondas numa cópia no scratchpad da sua sessão com remoto bare; nunca na pasta .githooks do repositório nem rodando o comando de aplicar no repositório. O review grava na mesma branch em paralelo: antes do commit, git fetch e, se o remoto andou, git merge --no-edit origin/docs/k309-pre-push-proposto no HEAD destacado. Seção Delta 3 no parecer docs/security/102-k309.md, commit revisado 0910f63a; commit só dele; push HEAD:refs/heads/docs/k309-pre-push-proposto, sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/k309-pre-push-proposto); se recusado, merge e envie de novo. Não abra PR. Nada em /tmp fora do scratchpad.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até ba8d976777e69130f05ee0db33acc6aaff747be13a7411000314855036cd06e0 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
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
- "E1.42 (tech-l…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/k309-pre-push-proposto` igual ao commit do parecer
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
