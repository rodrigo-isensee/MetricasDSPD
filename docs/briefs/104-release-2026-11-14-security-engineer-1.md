Agente destino: forge:security-engineer
Pedido: 104-release-2026-11-14
Tipo: review
Branch: docs/104-release   Base: develop   Base-sha: b544000dd65bf6df1f1c840602c29743e69138e8
Etapa: seguranca   Cobre: E1.2
Revisar-sha: 71f9ff8ef7c9e5075e623966806b0cb7b8f315b2

## Objetivo
Parecer de segurança da release 104: a develop b544000d contra a main traz os PRs 383, 384, 386 a 401 e 403 a 409, com a migração 0037, mudança de contrato no O17 (motivoCausaRaiz) e no K-287, provas de pessoa (K-283), hook pre-push (K-317, K-322) e forge0442/K-256. O tech-lead aprovou o CHANGELOG e o review da release (head af0c930d).

## Entregar
- "E1.2 (securi…" (E1.2)
- (E1.2, E2) Parecer de segurança da release (E2). (E3) Nada aqui. Worktree /home/rodrigoisensee/MetricasDSPD-052c, branch docs/104-release (head af0c930d). Leia git diff origin/main...origin/develop por amostragem dos gatilhos: migração 0037 e GRANTs (dspd_api sem coluna de pessoa), allow-list do Acelerato, contratos que expõem campos novos, hooks e workflows (.github), dependências e lockfile. Parecer em docs/security/104-release.md, commit só dele, push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/104-release). Antes do push, git pull --no-rebase se o remoto andou. Nada pesado; não abra PR nem mescle. Nada em /tmp.

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/104-release` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
