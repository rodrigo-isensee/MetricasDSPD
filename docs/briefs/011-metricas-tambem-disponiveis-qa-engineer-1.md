Agente destino: forge:qa-engineer
Pedido: 011-metricas-tambem-disponiveis
Tipo: codigo
Branch: fix/k089-allowlist-proibidos   Base: develop   Base-sha: ec4a7995b0336257a9dd866b74d638ca29f42c51
Etapa: codigo   Cobre: E3.4

## Objetivo
O coletor nunca deixa dado de pessoa vazar por log, erro ou campo fora da lista permitida.

## Entregar
- "E3.4 (qa-engineer): K-089 B-1 da ADR 0020: conferir se o teste da allow-list de cada entidade tem a lista de proibidos escrita no próprio teste; se faltar, escrever; na fix/k089-allowlist-proibidos. - E1.2/" (E3.4)
- (E3.4) K-089 na worktree /home/rodrigoisensee/MetricasDSPD-052d (limpa; reservada a esta etapa). Fora do sandbox: git fetch; git switch --no-track -c fix/k089-allowlist-proibidos origin/develop; confira com git branch --show-current. Leia a ADR 0020 (docs/architecture/adr/0020-protecao-de-pessoa-no-coletor.md, linha 40) e confira se o teste da allow-list de cada entidade (stg_card, stg_revision, stg_comentario_instante, stg_webhook_evento, e as do Acelerato se houver) tem uma lista de campos proibidos escrita no próprio teste, independente da allow-list do código. O que faltar, escreva (só testes), com mutante que prove que o teste cai se um campo proibido entrar na allow-list (restaure copiando o original). Sem dado de pessoa real nos testes. Push sem -u nem force, git fora do sandbox: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k089-allowlist-proibidos; para o forge-check e o gh use o PATH normal da sessão. Até 2 suítes pesadas ao mesmo tempo (espere só se já houver 2, ou use scripts/suite-unica.sh); vitest --maxWorkers=2; rode localmente só os arquivos tocados; banco local proibido (o .pg roda no CI). Se o cartão já estiver cumprido na develop, pare sem commit e diga onde (arquivo e teste). Espere o CI do head terminar e diga o resultado. Não abra PR. Arquivos temporários só no scratchpad da sessão.
- arquivos: server/tests/

## Ler
- comece por `forge-check proximo 011-metricas-tambem-disponiveis` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/011-metricas-tambem-disponiveis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 011-metricas-tambem-disponiveis até e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855 (0 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/011-metricas-tambem-disponiveis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente deste destino (forge-check, 30 dias): etapa em 7 entregas · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente deste destino (forge-check, 30 dias): base em 7 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 7 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (forge:…" · outra
- "E2.1 (forge:…" · outra
- "E2.2 (forge:…" · outra
- "E2.3 (forge:…" · outra
- "E2.4 (forge:…" · outra
- "E3.1 (forge:…" · outra
- "E3.2 (forge:…" · outra
- "E3.3 (node-b…" · outra
- "E9.2 (dono…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k089-allowlist-proibidos` igual ao head local, ou nenhum commit se já cumprido

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
