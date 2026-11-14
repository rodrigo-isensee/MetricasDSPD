Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: review
Branch: fix/104-perf-tipo   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: review   Cobre: E1.11
Revisar-sha: d3f60517eadc5c8d5ae1113e9b554c8eef2e5e4b

## Objetivo
Destravar a release 104: o portão da homolog falhou porque o teste de desempenho clicava uma opção de tipo que o K-295 tirou de propósito. O review confere a correção do teste.

## Entregar
- "E1.11 (tech-lead): review da correção do perf (fix/104-perf-tipo)." (E1.11)
- (E1.11, E1) Release até a main (E1). (E2) Nada aqui: os pareceres da release já valem. (E3) Nada aqui: ações do dono. URGENTE, segura a release 104. Review da correção do portão da homolog na worktree /home/rodrigoisensee/MetricasDSPD-052c, branch fix/104-perf-tipo (1 commit d3f60517 sobre a develop 76f5ca25): e2e/perf/perf.spec.ts, as alternativas da troca de filtro de tipo passam de Incidente e Melhoria para Melhoria e Bug interno, porque o K-295 tirou Incidente das opções do fluxo (ADR 0024). Confira que orçamento, número de medições e método não mudaram, que os dois tipos existem no filtro do fluxo no mock e na API, e que nenhum outro spec do portão da homolog ou da rodada noturna clica Incidente no filtro de tipo. Só leitura; não rode o perf de novo (o autor rodou: F4 p95 59,3 ms, n=20). Veja o CI do PR desta branch (gh pr list --head fix/104-perf-tipo; gh pr checks) e diga o estado. Parecer em docs/reviews/104-fix-perf.md; commit só dele; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/104-perf-tipo). Não abra PR nem mescle. Nada em /tmp.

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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/104-perf-tipo` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
