Agente destino: forge:ux-designer
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/110-k425-textos-alvo   Base: develop   Base-sha: d4ef511289a721a96ecfc649eb8cbce103d9a14c
Etapa: codigo   Cobre: E1.7

## Objetivo
Texto das notas do E1, E9 e EI_FL3 com segmento único.

## Entregar
- "E1.7 (ux-designer): textos das notas das métricas do lote L3 com segmento único." (E1.7)
- (E1.7, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) A decisão Q-5 do dono (no pedido) juntou Iniciativa e Melhoria num segmento só (Todos os projetos) nas três métricas do lote L3 (tempo antes do início, sua referência P85 e o EI do FL3), até haver 20 projetos concluídos em 12 semanas. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-lotes (branch feature/110-te-lotes; só leitura no código), os textos ainda dizem o contrário: web/src/features/complementares/notas.ts:372-378 (referência P85), web/src/features/estrategico/notas.ts:8 (tempo antes do início), a frase de leitura do CartaoE1 ("projetos de Todos os projetos") e o texto do CartaoEI do FL3. Escreva o texto novo de cada um (como ler, como é calculado, a regra dos 20 e o aviso de que a separação volta quando houver dado), em linguagem simples, e diga se o seletor de tipo do CartaoE1 e a aba Tipo do CartaoEI devem sair. Grave com Write em docs/ux/111-te-l3-textos.md na worktree. Só leitura no código, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.7` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até f0a37b70fcbb86302cb23b419238031e94d8b7996ac249e07ceb6c91dbdbf68b (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.7 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-lotes/docs/ux/111-te-l3-textos.md` · o texto existe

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
