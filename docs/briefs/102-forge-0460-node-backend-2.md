Agente destino: forge:node-backend
Pedido: 102-forge-0460
Tipo: codigo
Branch: fix/k236-k243-testes-tecnicos   Base: develop   Base-sha: 7cb86b2690418692de0ad605a4c7b17072e29161
Etapa: codigo   Cobre: E1.28

## Objetivo
Lote técnico de testes: K-236 (um teste geral garante que nenhuma tabela de projeção com GRANT ao dspd_api deixa coluna de pessoa ou coluna não liberada visível) e K-243 (constante repetida e dublê incompleto no controle da coleta).

## Entregar
- "E1.28 (node-…" (E1.28)
- (E1.28) Na worktree /home/rodrigoisensee/MetricasDSPD-052h (branch fix/k236-k243-testes-tecnicos, em 7cb86b26 = develop). K-236: teste .pg geral que percorre toda tabela de projeção com GRANT ao dspd_api e confere, coluna a coluna, que só as colunas liberadas são legíveis (o teste de pessoa atual só casa pelo segmento do nome da coluna; veja server/tests/pg/colunas-pessoa.ts e grants.ts); os .pg rodam no job banco do CI. K-243: em server/src/.../controle.ts por volta da linha 73 a constante etapa_fluxo repetida passa a uma só; o duplo do teste ganha os campos do grupo para matar o mutante M10 (veja o review e o QA do E10 L2 do pedido 073). Cada mudança com teste e mutação à mão (restaure pelo conteúdo do HEAD via git show). Antes do push, um por vez: lint-alterados, typecheck-alterados, os testes tocados (--maxWorkers=2). Commit e push sem -u nem force, git fora do sandbox, PATH do nvm literal no comando (env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/fix/k236-k243-testes-tecnicos). Um pesado por vez na máquina (pgrep -a node), nada em /tmp, mais de 10 minutos num comando pare e relate.
- arquivos: server/src/, server/tests/

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até 1265ae65787c1db89fd51280d93c034bba76016d467ff000a6cf83312d96fb7e (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 15 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 8 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 5 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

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
- "E1.18 …" · outra
- "E1.19 …" · outra
- "E1.20 …" · outra
- "E1.21 …" · outra
- "E1.22 …" · outra
- "E1.23 …" · outra
- "E1.24 …" · outra
- "E1.25 …" · outra
- "E1.26 …" · outra
- "E1.27 …" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/k236-k243-testes-tecnicos` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 102-forge-0460 --branch fix/k236-k243-testes-tecnicos --base develop --base-sha 7cb86b2690418692de0ad605a4c7b17072e29161 --etapa codigo` · espera: rc=0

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
