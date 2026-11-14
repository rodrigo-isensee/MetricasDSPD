Agente destino: forge:security-engineer
Pedido: 102-forge-0460
Tipo: review
Branch: fix/k319-lint-nao-ascii   Base: develop   Base-sha: acf421e86314cce922a26cc89717d41559909311
Etapa: seguranca   Cobre: E1.18
Revisar-sha: c316e6900edbf93765f49c4b594493613813d2d9

## Objetivo
Parecer de segurança do K-319: os scripts do pre-push (lint e typecheck dos arquivos alterados) passam a listar caminhos sem a citação em octal; classe C por tocar controle de qualidade do envio.

## Entregar
- "E1.18 (secur…" (E1.18)
- (E1.18) Revisão estática do diff de fix/k319-lint-nao-ascii contra a develop (código em c316e690) na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041: com core.quotePath=false, um nome de arquivo hostil (espaço, aspas, traço inicial, quebra de linha, metacaractere de shell) não vira injeção de argumento nem de comando no eslint e no tsc; a guarda sem merge-base não abre falso verde; os repositórios descartáveis dos testes não escapam de node_modules/.cache. Escreva o parecer em docs/security/ conforme o forge-check, SEM commit nem push (o QA commita depois). Nada em /tmp; leve na máquina.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 …" · outra
- "E1.2 …" · outra
- "E1.3 …" · outra
- "E1.4 …" · outra
- "E1.5 …" · outra
- "E1.6 …" · outra
- "E1.7 …" · outra
- "E1.8 …" · outra
- "E1.9 …" · outra
- "E1.10 …" · outra
- "E1.11 …" · outra
- "E1.12 …" · outra
- "E1.13 …" · outra
- "E1.14 …" · outra
- "E1.15 …" · outra
- "E1.16 …" · outra
- "E1.17 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k319-lint-nao-ascii` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
