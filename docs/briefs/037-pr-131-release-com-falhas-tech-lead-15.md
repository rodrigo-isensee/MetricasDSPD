Agente destino: forge:tech-lead
Pedido: 037-pr-131-release-com-falhas
Tipo: review
Branch: fix/k126-worker-mock   Base: develop   Base-sha: a3ad43bd5b04171495543063a602972ab2685cbe
Etapa: review   Cobre: E2.21
Revisar-sha: 27a231653d02eecc401682455209ad8212532514

## Objetivo
O modo de demonstração não trava a tela quando o Worker do mock falha.

## Entregar
- "E2.21 (tech-lead): K-126, regravar o parecer de review com a ferramenta Write para registrar a autoria, e delta da junção com a develop." (E2.21)
- (E2.21, E2) Na worktree /home/rodrigoisensee/MetricasDSPD-052g (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --no-track -C k126-aut-e221 origin/fix/k126-worker-mock; confira com git branch --show-current. O forge-check pr acusa que a versão atual de docs/reviews/037-k126.md não tem registro de que o tech-lead a gravou (ela foi escrita sem a ferramenta Write). Leia o parecer, confira pelo delta (forge-check parecer delta docs/reviews/037-k126.md) que o merge da develop (767bf62e) só trouxe o CHANGELOG e nada do domínio do K-126, acrescente uma linha de revalidação da junção e regrave o arquivo inteiro com a ferramenta Write, sem mudar veredito nem achados. Confira com forge-check pr 037-pr-131-release-com-falhas --ref HEAD --base origin/develop que a autoria deixou de faltar (sobra só a conferência, que é do Jarvis). Commit só do parecer. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k126-worker-mock. Não abra PR. Arquivos temporários só no scratchpad da sessão.

## Ler
- comece por `forge-check proximo 037-pr-131-release-com-falhas` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/037-pr-131-release-com-falhas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 037-pr-131-release-com-falhas até 620e0fb4eb1c2dd4ac054c3cdc792e7ac297a78299be029ab1ba790b7ccad84a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/037-pr-131-release-com-falhas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003, ADR 0021
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (dono…" · outra
- "E1.2 (forge:…" · outra
- "E1.3 (forge:…" · outra
- "E1.4 (forge:…" · outra
- "E1.5 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.2b (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.3b (forge:…" · outra
- "E2.3c (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E2.4a (forge:…" · outra
- "E2.4b (forge:…" · outra
- "E2.5 (dono…" · outra
- "E2.5b (forge:…" · outra
- "E2.5c (forge:…" · outra
- "E2.6 (forge:…" · outra
- "E2.6b (forge:…" · outra
- "E2.7 (forge:…" · outra
- "E2.8 (forge:…" · outra
- "E2.9 (forge:…" · outra
- "E2.10 (react-…" · outra
- "E2.11 (tech-l…" · outra
- "E2.12 (qa-eng…" · outra
- "E2.13 (react-…" · outra
- "E2.14 (tech-l…" · outra
- "E2.15 (qa-eng…" · outra
- "E2.16 (react-…" · outra
- "E2.17 (tech-l…" · outra
- "E2.18 (qa-eng…" · outra
- "E2.19 (tech-l…" · outra
- "E2.20 (react-…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k126-worker-mock` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
