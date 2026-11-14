Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: review
Etapa: review   Cobre: E1.12

## Objetivo
Decisão 6a do dono: antes de apagar quatro branches antigas que ainda têm trabalho fora da develop, o tech-lead diz o que sobrou em cada uma e se vira PR ou pode ser descartada.

## Entregar
- "E1.12 (tech-lead): K-331, decisão 6a do dono: examinar fix/k313-k307-web, feature/077-l7-sust-real, fix/k174-docs-contratos-carga e feature/087-k215-recorte-sust e dizer para cada uma se o que sobrou vira PR ou pode ser descartado; só leitura." (E1.12)
- (E1.12, E1) K-331 (E1). (E2) Nada aqui. (E3) Nada aqui. Só leitura, sem worktree, sem commit e sem push: decisão 6a do dono. Quatro branches no GitHub trazem conteúdo que não está na develop (conferido por git merge-tree contra a develop 61286dac): fix/k313-k307-web (1 arquivo), feature/077-l7-sust-real (6 arquivos), fix/k174-docs-contratos-carga (1 arquivo) e feature/087-k215-recorte-sust (2 arquivos). Para cada uma: git fetch; git merge-tree --write-tree origin/develop origin/<branch> e git diff da árvore resultante contra a develop; diga o que sobrou (arquivo e assunto), se já foi feito de outro jeito na develop (procure no git log da develop o cartão citado nos commits da branch), se vale virar PR (qual cartão do KANBAN.md e qual papel) ou se pode ser descartada, e o risco de apagar. Não apague nada e não abra PR: o apagar volta ao dono. Relatório com uma linha por branch e a recomendação.

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até b4cf7e3315132fb527c922d454771063b4ef725c1cffab9535580c91bb4f86ab (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra
- "E1.8 (devops…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (qa-eng…" · outra
- "E1.11 (tech-l…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `git ls-remote --heads origin fix/k313-k307-web feature/077-l7-sust-real fix/k174-docs-contratos-carga feature/087-k215-recorte-sust` · espera: linhas=4

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
