Agente destino: forge:react-frontend
Pedido: 111-taticas-estrategicas-e-telas
Tipo: codigo
Branch: docs/110-k425-textos-alvo   Base: develop   Base-sha: d4ef511289a721a96ecfc649eb8cbce103d9a14c
Etapa: codigo   Cobre: E1.2

## Objetivo
L3: o web do back acompanha o contrato novo do E1, E9 e EI_FL3.

## Entregar
- "E1.2 (react-frontend): L3, o web do back acompanha o contrato novo do E1, E9 e EI_FL3." (E1.2)
- (E1.2, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-lotes (branch feature/110-te-lotes, mudanças do L3 sem commit), o node-backend mudou o contrato: E1, E9 e EI_FL3 com segmentoPor todos e um segmento só; no E9, referenciasP85[] vira referenciaP85 (objeto único: ok com valor.p85, ou insuficiente com n, minimo e janela). O web deste repositório quebra no typecheck em web/src/features/complementares/estrategicas.tsx (linhas 49 e 59) e estrategicas.test.tsx (226, 235, 336). Decisão técnica do Jarvis: exceção ao congelamento do web do back só para acompanhar o contrato, sem mudar o que a tela mostra além de deixar de rotular por tipo. Ajuste os dois arquivos e qualquer outro do web que leia o tipo nesses cartões. Rode de dentro de web/ o typecheck e o vitest de src/features/complementares e src/features/estrategico com 2 workers. Sem commit (o assistente commita). Nunca o pronto, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/complementares/, web/src/features/estrategico/

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até c81db0c3be3b8c6e880d95a8026bf1a70f73f037d7c5b06deb461af03af49b9c (28 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- aplicáveis a E1.2 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E3.1, E3.2, E3.3, E3.4, E4.1, E4.2, E4.3, E4.4 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm run typecheck` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-lotes/web/src/features/complementares/estrategicas.tsx` · existe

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
