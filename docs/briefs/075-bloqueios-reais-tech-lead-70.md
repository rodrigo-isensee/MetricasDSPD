Agente destino: forge:tech-lead
Pedido: 075-bloqueios-reais
Tipo: review
Branch: fix/k276-o1-o2-ux   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: review   Cobre: E3.8
Revisar-sha: dcfcd2267fcc983ca6be96ce93441e32d58cb09b

## Objetivo
Fechar as ressalvas baixas da revisão de UX do lote 9a no Operacional (O1 e O2) com os portões completos.

## Entregar
- "E3.8 (tech-lead): review do K-276 (E3.7, dcfcd226) na fix/k276-o1-o2-ux, conferindo por inteiro Dispersao.tsx e graficos-composicao.test.tsx, fora da lista do brief (extensão 2a da regra 27a)." (E3.8)
- (E3.8, E3) (E2) e (E4) nada aqui: outras etapas. Review do K-276 na worktree /home/rodrigoisensee/MetricasDSPD-052f, branch fix/k276-o1-o2-ux (head dcfcd226, 3 commits sobre a develop). Antes, git fetch e git switch --detach origin/fix/k276-o1-o2-ux, fora do sandbox. Confira os achados 2 a 6 de docs/ux/075-revisao-l9a.md: aviso o1-coluna-sem-bloqueio no O1 quando hoje.bloqueados é número e alguma coluna vem nula; triângulo do P95 com anel por cima no O2 (PontoDispersao.bloqueado em Dispersao.tsx); legenda do anel só com bloqueado; apoio em text-sm; travessão aria-hidden com sr-only. Confira por inteiro web/src/components/charts/Dispersao.tsx e graficos-composicao.test.tsx, fora da lista do brief do autor (extensão 2a da regra 27a: diga em linha própria que os conferiu por inteiro). Achados 1 e 7 ficam fora (esperam o dono). Até 10 agentes rodam juntos, mas só uma suíte pesada por vez: antes de cada vitest com cobertura, lint ou typecheck, confira FORA do sandbox com ps -eo pid,etime,cmd e espere a outra acabar; vitest com --maxWorkers=2. Banco local proibido. Parecer em docs/reviews/075-k276.md; commit só dele; push sem -u nem force, git fora do sandbox, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k276-o1-o2-ux); se recusado, git fetch e git merge --no-edit da ponta remota, sem rebase. Não abra PR. Nada em /tmp fora do scratchpad.

## Ler
- comece por `forge-check proximo 075-bloqueios-reais` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/075-bloqueios-reais.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 075-bloqueios-reais até c166a8738a8bd344c2b9d3c3d78fffc1ddf47073e303a80503f9145ee45b4171 (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/075-bloqueios-reais.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0022, ADR 0029, ADR 0004
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (softwa…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (dono…" · outra
- "E1.4 (node-b…" · outra
- "E1.5 (react-…" · outra
- "E1.6 (tech-l…" · outra
- "E1.7 (securi…" · outra
- "E1.8 (qa-eng…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (ux-des…" · outra
- "E3.1 (softwa…" · outra
- "E3.2 (ux-des…" · outra
- "E3.3 (tech-l…" · outra
- "E3.4 (securi…" · outra
- "E3.5 (softwa…" · outra
- "E3.6 (ux-des…" · outra
- "E3.7 (react-…" · outra
- "E3.9 (qa-eng…" · outra
- "E3.10 (ux-des…" · outra
- "E5.1 (devops…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k276-o1-o2-ux` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
