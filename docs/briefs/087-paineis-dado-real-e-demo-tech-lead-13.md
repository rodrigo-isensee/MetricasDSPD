Agente destino: forge:tech-lead
Pedido: 087-paineis-dado-real-e-demo
Tipo: review
Branch: feature/087-k330-d1-comment   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: review   Cobre: E7.3
Revisar-sha: f480e21ccaf475712a3959caacb4cd51ba32ce58

## Objetivo
Review do K-330: o comando só de leitura que conta lançamentos de horas com e sem comentário no BusinessMap, para o dono saber se os 40% não classificados do Apontamento são reais.

## Entregar
- "E7.3 (tech-lead): review do K-330 (feature/087-k330-d1-comment)." (E7.3)
- (E7.3, E7) Delta do review do K-330 na worktree /home/rodrigoisensee/MetricasDSPD-052b, branch feature/087-k330-d1-comment (head f480e21c; a 052b tem rascunhos antigos do 060 sem rastreio, que fazem o pre-push pular o lint: não os toque). Seu parecer (75f92440) reprovou com A3 bloqueante (import direto do módulo) e A1 e A2 recomendados. A volta 1 (de 8dff4c37 até f480e21c) mexeu só em server/src/entradas/d1-comentario-businessmap.ts, server/src/modulos/businessmap/apontamento/d1-comentario.ts e server/tests/d1-comentario.test.ts: import pelo index, saída com comComentario, semChave, comentarioVazio e total, teste com card_id 10.5. Leia só esse diff; rode eslint e tsc do server você mesmo (o pre-push pula) e os testes do arquivo, e a mutação do Number.isInteger (restaure copiando o arquivo original). Atualize no parecer como o dono lê os números novos. O QA trabalha em paralelo em outra worktree e grava na mesma branch: antes do commit, git pull --no-rebase origin feature/087-k330-d1-comment (fora do sandbox). Seção Delta no parecer docs/reviews/087-k330.md, commit revisado atualizado. Commit de uma linha; push sem -u nem force, PATH do nvm literal (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/087-k330-d1-comment); se recusado, pull --no-rebase e envie de novo. Não rode o comando contra a API real. Não abra PR. Nada em /tmp.

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até be10df0bf5c2c93c635e2a1ce28ff3ca65247e70d68ec2bb5a730fb8f49e4065 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (react-…" · outra
- "E2.3 (node-b…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (node-b…" · outra
- "E3.3 (softwa…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (qa-eng…" · outra
- "E3.6 (tech-l…" · outra
- "E4.1 (devops…" · outra
- "E4.2 (tech-l…" · outra
- "E4.3 (qa-eng…" · outra
- "E4.4 (securi…" · outra
- "E4.5 (tech-l…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (tech-l…" · outra
- "E4.8 (qa-eng…" · outra
- "E4.9 (securi…" · outra
- "E4.10 (devops…" · outra
- "E4.11 (tech-l…" · outra
- "E4.12 (tech-l…" · outra
- "E5.1 (tech-l…" · outra
- "E6.1 (dono…" · outra
- "E6.2 (agile-…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E7.4 (qa-eng…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/087-k330-d1-comment` igual ao head local
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
