Agente destino: forge:qa-engineer
Pedido: 102-forge-0460
Tipo: qa
Branch: fix/k317-k309-prepush   Base: develop   Base-sha: 0c9cf759fb162792e96baca06611cebc90d4f9c3
Etapa: qa   Cobre: E1.12
Revisar-sha: 23a8d56e40300954850020c39f69c27b6862623f

## Objetivo
QA do K-317 (pedido 102): o lint dos arquivos alterados passa a cobrir o server, compara com a árvore de trabalho e corrige o bit de execução, com teste do pre-push. Review aprovado em 7ff8ac8f sem bloqueante.

## Entregar
- "E1.12 (qa-en…" (E1.12)
- (E1.12) QA do K-317 (código em 23a8d56e) na worktree em disco /home/rodrigoisensee/MetricasDSPD-056, branch fix/k317-k309-prepush. Repositório descartável só sob node_modules/.cache (nada em /tmp); node do nvm no PATH (/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin). Considere o A1 do review (guarda sem merge-base sem teste do ramo de falha) e diga se, para você, bloqueia. Parecer em docs/qa/ conforme o forge-check, commit e push na mesma branch: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k317-k309-prepush, sem -u nem force, git fora do sandbox, host github.com. O K-309 (hook de pre-push do usuário) não entra. Não abra PR. Um comando pesado por vez na máquina: antes, pgrep -af 'eslint|vitest|tsc --|playwright' e espere se houver de outra worktree; mais de 10 minutos, pare e relate.

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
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
- "E1.10 (devop…" · outra
- "E1.11 (tech-…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k317-k309-prepush` igual ao head local
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
