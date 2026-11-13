Agente destino: forge:tech-lead
Pedido: 102-forge-0460
Tipo: review
Branch: fix/docs-check-antigos   Base: develop   Base-sha: e5092e05d1c63bdc75d4308683a8f4e73b4a3931
Etapa: review   Cobre: E1.14
Revisar-sha: d294c5fd112b5565dacc96f27cf9af794cdb135e

## Objetivo
Review do conserto de forma de três documentos antigos (042, 077, 059) que faziam o forge-check docs falhar na develop.

## Entregar
- "E1.14 (tech-…" (E1.14)
- (E1.14) Review do diff de fix/docs-check-antigos contra a develop (head d294c5fd), na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041: confira que só a forma mudou (vereditos, gravidades, datas e conteúdo iguais; o texto integral dos achados do 042 preservado) e que forge-check docs dá rc=0. Avalie se a âncora PR#261:1 do 077 e os campos copiados no 059-dicionario são aceitáveis. Parecer em docs/reviews/ conforme o forge-check, commit só dele e push sem -u nem force, git fora do sandbox (PATH do nvm por export): git push origin HEAD:refs/heads/fix/docs-check-antigos. Não abra PR. Leve na máquina, nada em /tmp.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/docs-check-antigos` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
