Agente destino: forge:tech-lead
Pedido: 011-metricas-tambem-disponiveis
Tipo: review
Branch: fix/k089-allowlist-proibidos   Base: develop   Base-sha: ec4a7995b0336257a9dd866b74d638ca29f42c51
Etapa: review   Cobre: E3.8
Revisar-sha: f45e587255535eb5eba6cff54c7dc28dbcefff24

## Objetivo
O coletor nunca deixa dado de pessoa vazar por log, erro ou campo fora da lista permitida.

## Entregar
- "E3.8 (tech-lead): review do K-089 (fix/k089-allowlist-proibidos, f45e5872), só testes." (E3.8)
- (E3.8) Review do K-089 na worktree /home/rodrigoisensee/MetricasDSPD-052d (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --detach origin/fix/k089-allowlist-proibidos. Branch com um commit só de teste (f45e5872): server/tests/allow-list-proibidos.test.ts, com a lista de campos proibidos da ADR 0020 (linha 40) escrita à mão, conferindo CAMPOS_CARD, CAMPOS_REVISAO, CAMPOS_TRANSICAO, CAMPOS_WEBHOOK e a saída dos registros, com piso contra lista vazia; 4 mutantes mortos; stg_comentario_instante ainda não existe. Confira contra a ADR e diga se falta alguma entidade (inclusive Acelerato, que já tem a fixture própria). CI do head verde (run 43633144723). Parecer em docs/reviews/011-k089.md; commit só dele. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k089-allowlist-proibidos; se recusado porque outro portão enviou antes, git fetch e git merge --no-edit, sem rebase. Para o forge-check e o gh use o PATH normal da sessão. Rode localmente só os arquivos tocados; banco local proibido. Só aprove com o CI do head concluído e verde. Não abra PR. Arquivos temporários só no scratchpad da sessão.

## Ler
- comece por `forge-check proximo 011-metricas-tambem-disponiveis` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/011-metricas-tambem-disponiveis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 011-metricas-tambem-disponiveis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/011-metricas-tambem-disponiveis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E3.1 (forge:…" · outra
- "E3.2 (forge:…" · outra
- "E3.3 (node-b…" · outra
- "E3.4 (qa-eng…" · outra
- "E3.5 (tech-l…" · outra
- "E3.6 (qa-eng…" · outra
- "E3.7 (securi…" · outra
- "E3.9 (tech-l…" · outra
- "E9.2 (dono…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k089-allowlist-proibidos` igual ao head local

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
