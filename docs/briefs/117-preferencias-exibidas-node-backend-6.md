Agente destino: forge:node-backend
Pedido: 117-preferencias-exibidas
Tipo: codigo
Etapa: codigo   Cobre: E2.12

## Objetivo
K-701: dizer se desempenho.test.ts e preparar-versao.pg são instáveis ou defeito, e corrigir sem afrouxar. Acordo da noite: o arquivo /tmp/lote-integrado-rodando traz pid e hora de fim; com ele presente e o pid vivo, teste LEVE pode (vitest de até 3 arquivos com --maxWorkers=1 e tsc de um pacote), teste PESADO não (pronto, test-pg, playwright, suíte de pasta inteira); pid morto conta como livre. Worktree do front: o remoto é gitlab-front (não origin). Hook R-CONFORMIDADE: nada de cifrão-parêntese, variável nem crase em comando; script em arquivo e commit com vários -m; heredoc e programa nunca na mesma chamada (grave com Write). Scratchpad compartilhado: use uma subpasta própria com o número da etapa. Autor: eslint e prettier --check nos arquivos do diff com rc 0 antes do commit (os MRs do front não têm pipeline que pegue isso).

## Entregar
- "E2.12 (node-backend): K-701, diagnóstico de desempenho.test.ts e preparar-versao.pg que falharam sob carga num PR só de documentação." (E2.12)
- (E2.12) (E2) Worktree /home/rodrigoisensee/MetricasDSPD-wt/k701 (branch fix/117-k701-suite-instavel sobre a develop 1244d3986; pnpm install --frozen-lockfile na raiz e build do contratos antes do pre-push). Num PR só de documentação (emenda C4, 26/11) falharam sob load 45: server desempenho.test.ts (limite de tempo de CI) e preparar-versao.pg (a segunda chamada grava linha nova?). Entregar: (1) leitura dos dois testes e do código que exercitam; para o preparar-versao, provar pelo código se uma segunda chamada idêntica grava linha nova (defeito de idempotência) ou se é corrida do teste; para o desempenho, se o limite mede tempo de parede sob carga; (2) se for defeito, correção no código com teste que falha na base; se for instabilidade, o teste fica determinístico sem perder o que prova (nunca subir o limite à toa, nunca pular teste); (3) rode só os dois arquivos, um por vez, e só com a máquina livre pelo acordo da noite (um arquivo .pg sobe um banco descartável: espere não haver lote rodando); (4) se a causa for ambiente (carga da máquina), diga com evidência e proponha a medida, sem mudar o teste. Prettier e eslint nos arquivos do diff antes do commit. Commit fora do sandbox e push com o nome explícito (HEAD:refs/heads/fix/117-k701-suite-instavel). Relatório com Provas e Melhoria vista.
- (E2.12) Só os dois testes e o código deles. (E1) nada aqui.
- arquivos: server/tests/, server/src/

## Ler
- comece por `forge-check proximo 117-preferencias-exibidas --etapa E2.12` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/117-preferencias-exibidas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 117-preferencias-exibidas até 0e2a8fd55b476bdb3d7faeb86360072097e301a9f7380be930ab907b0bd72eb4 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/117-preferencias-exibidas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0040, ADR 0003, ADR 0008
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k701/package.json · existe

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
