Agente destino: forge:react-frontend
Pedido: 115-bateria-de-testes-paineis
Tipo: codigo
Etapa: codigo   Cobre: E2.7

## Objetivo
K-660 (parte Sustentação): textos e plurais da Sustentação apontados pela bateria.

## Entregar
- "E2.7 (react-frontend): K-660, textos da Sustentação da bateria (DEF-4 a DEF-9)." (E2.7)
- (E2.7) Parecer docs/qa/115-sustentacao.md (neste repositório MetricasDSPD), defeitos DEF-4 a DEF-9: nota do S1 diz que só a pendência esperando o solicitante sai do relógio, mas o cálculo desconta toda pendência (diga o que o cálculo faz); frase contraditória do S1 sobre chamados de fora do cálculo, em linguagem de leigo; o S7 promete por quê sem listar motivos (ajuste a pergunta ao que o card mostra) e o Reclassificado conta coisas diferentes no S6 e no S7 (diga na tela); plurais 1 chamados em S1, S3 e S7 e 1 h úteis em fmtHU (formatar.ts:9); aviso de amostra pequena duplicado em S5 e S6; o Pede atenção do S1 olhar também o primeiro atendimento só se for texto, sem mudar cálculo (se exigir cálculo, relate). Só texto e apresentação, sem mudar número. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-sust (branch fix/115-k660-textos-sust, base develop do front 6b3e8965 (outro repositório)). Vitest dos arquivos tocados e da sustentação com 1 worker, eslint e prettier; NÃO rode o pnpm run pronto inteiro. Se faltar node_modules, CI=true pnpm install --frozen-lockfile sem apagar. Sem commit.
- (E2.7) (E1) nada aqui. (E2) aqui, textos da Sustentação. (E3) aqui, defeitos DEF-4 a DEF-9.
- arquivos: web/src/features/sustentacao/, web/src/lib/formatar.ts

## Ler
- comece por `forge-check proximo 115-bateria-de-testes-paineis --etapa E2.7` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/115-bateria-de-testes-paineis.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 115-bateria-de-testes-paineis até 3293f67447765bd4da7e1087c0500a834d3471d8e54c6ed7a98a4a65af83e1b0 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/115-bateria-de-testes-paineis.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-sust/package.json · existe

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
