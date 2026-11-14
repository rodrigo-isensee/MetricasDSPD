Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: volta
Branch: docs/k309-pre-push-proposto   Base: develop   Base-sha: 64826e906e23ae10cd034f9b83ce1d5e877aaba9
Etapa: codigo   Cobre: E1.37
Volta-de: docs/briefs/102-forge-0460-devops-engineer-9.md sha256 a1245353bcdca89d140886add2e04181e1e12343d2279cfea63321c948fbd19d

## Objetivo
Decisão 5a do dono: a trava de envio do repositório ganha a política de refs e a recusa de envio que reescreve história, do modelo do Forge 0.46.0. O arquivo é do dono; o time entrega a proposta pronta e testada num documento para ele aplicar.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- o parecer de review K-309 na pasta docs/reviews da branch (parecer, lido de eed74c7)
- o parecer de segurança K-309 na pasta docs/security da branch (parecer, lido de 428d4e7)

## Entregar (volta 2)
- Escopo da entrega original, já conferido e inalterado; esta volta só corrige os achados abaixo (E1.37, E2, E3).
- (revisao-seguranca 428d4e7 A1) O comando de aplicar trunca .githooks/pre-push antes de extrair; sem o documento na árvore (branch do dono criada sem ele) ou sem o marcador, o hook fica vazio e executável e o envio para a main passa (S1). Extrair para arquivo novo, conferir o sha256 e só então mover. [docs/devops/102-k309-pre-push-proposto.md:340]
- Worktree /home/rodrigoisensee/MetricasDSPD-052d com HEAD destacado; traga a ponta com git fetch e git switch --detach origin/docs/k309-pre-push-proposto (fora do sandbox). Só documento: o arquivo desta volta é docs/devops/102-k309-pre-push-proposto.md; a pasta .githooks do repositório é do dono e você não a altera nem roda o comando de aplicar. O A1 é o centro: o comando de aplicar extrai da versão revisada para um arquivo novo, confere o sha256 publicado no documento e só então troca o hook; nunca deixa o hook vazio, mesmo numa branch sem o documento (prove com a sonda S1 numa cópia). Corrija também o A6 do review do tech-lead (o texto chama de comentado um bloco que está ativo; ao recusar test e integracao, tirá-los da mensagem). Revalide numa cópia no scratchpad da sua sessão, com remoto bare, os 25 casos mais os novos dos atalhos. Commit sobre o HEAD destacado e push HEAD:refs/heads/docs/k309-pre-push-proposto, sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/k309-pre-push-proposto). Não abra PR. Nada em /tmp.
- (sonda revisao-seguranca 428d4e7 S1) grave no corpus da branch: repo com o hook atual e sem o documento; comando de aplicar da linha 340; git push origin HEAD:refs/heads/main · espera: hook intacto e envio recusado
Recomendados (cada um entra no Entregar acima ou vira corte com a marca "Retira do escopo original" em Fora do escopo):
- (revisao-seguranca 428d4e7 A2) Apagar e recriar a branch reescreve a história sem passar pela recusa de não fast-forward (force recusado; delete e push aceitos; o remoto trocou de commit). Recusar ao menos a remoção de develop e homolog e registrar o resto como limite do hook. [docs/devops/102-k309-pre-push-proposto.md:53] · entra
- (revisao-seguranca 428d4e7 A3) Tag existente movida com --force para commit descendente passa (leve e anotada), embora o resumo diga que tag movida é recusada. Recusar toda atualização de refs/tags/* com remote_sha não zerado. [docs/devops/102-k309-pre-push-proposto.md:31] · entra
- (revisao-seguranca 428d4e7 A4) Tag com nome de branch (refs/tags/develop, refs/tags/main) é aceita e, num clone novo, rev-parse develop resolve para a tag. Recusar as tags main, develop, homolog e HEAD e as tags com os prefixos de branch da lista de nomes. [docs/devops/102-k309-pre-push-proposto.md:47] · entra
- (revisao-seguranca 428d4e7 A5) cat-file e merge-base seguem refs/replace: com git replace --graft, o force de um commit reescrito passa como fast-forward e o remoto perde o commit anterior. Usar git --no-replace-objects nas linhas 27 e 31. [docs/devops/102-k309-pre-push-proposto.md:27] · entra

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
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
