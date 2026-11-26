Agente destino: forge:node-backend
Pedido: 116-setor-no-acelerato
Tipo: codigo
Etapa: codigo   Cobre: E2.11

## Objetivo
B2 do 116: o .pg antigo do recorte caiu com o campo novo.

## Entregar
- "E2.11 (node-backend): B2 do 116, o .pg antigo do recorte (opcoes-recorte.pg.test.ts) caiu com o campo novo." (E2.11)
- (E2.11) O assistente rodou o .pg da worktree /home/rodrigoisensee/MetricasDSPD-wt/b2-116 (branch feature/116-b2-opcoes-setor, head b9d9a460 (outro repositório)): o caso novo de setor_equipe passou, mas o caso antigo opcoes-recorte.pg.test.ts > lê os três campos vigentes, deixa a linha com vigente_ate preenchido fora e ordena por (ordem, codigo) caiu (AssertionError: expected { dominio: acelerato, ...(4) } to match object { recorte: { ...(3) } }); log em /home/rodrigoisensee/pedidos-assistente/116-b2-pg.log perto da linha 377. Descubra se a falha é do código (a resposta mudou de forma sem querer) ou do teste (o caso antigo não esperava o campo novo opcional) e conserte do lado certo, sem afrouxar. Não há banco aqui: escreva e diga o que o assistente deve rodar. Commit local (fix(server) ou test(server)), sem push.
- (E2.11) (E1) aqui, opções. (E2) aqui, setor da equipe. (E3) nada aqui.
- arquivos: server/tests/opcoes-recorte.pg.test.ts, server/src/modulos/referencia/

## Ler
- comece por `forge-check proximo 116-setor-no-acelerato --etapa E2.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/116-setor-no-acelerato.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 116-setor-no-acelerato até 5913fb967ba7804f0c3494a9badfc76db12fad471d0f9070e68de92be5341a39 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/116-setor-no-acelerato.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/b2-116/package.json · existe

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
