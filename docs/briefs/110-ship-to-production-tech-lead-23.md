Agente destino: forge:tech-lead
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/110-k425-textos-alvo   Base: develop   Base-sha: d4ef511289a721a96ecfc649eb8cbce103d9a14c
Etapa: codigo   Cobre: E2.103

## Objetivo
Os recomendados do review do MR !7 fechados (cartão K-425).

## Entregar
- "E2.103 (tech-lead): K-425, recomendados A5 a A7 do review do MR !7 em docs/engineering/fluxo-homologacao.md (tags v* como alvo e a -rc do tech-lead, a linha 151, e "pedida ao DevOps" escrita como a pedir)." (E2.103)
- (E2.103, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/110-k425 (branch docs/110-k425-textos-alvo, head d4ef5112), só com Edit, cumpra os recomendados A5 a A7 de docs/reviews/110-gitdev-e-claude.md (na develop): A5, em docs/engineering/fluxo-homologacao.md:103 'Tags protegidas.' passa a alvo (hoje não conferido) e resolva a contradição com a seção 14 (padrão v* só pelo dono x -rc criada pelo tech-lead), escolhendo a forma que já está no restante do fluxo e dizendo qual; A6, a linha 151 '(feita em 2026-11-18)' deixa claro o que foi feito e o que falta reaplicar; A7, onde o texto diz que a proteção de develop e homolog 'está pedida ao DevOps', troque por 'a pedir ao DevOps' (não há registro do pedido). Confira com git grep em CLAUDE.md, README.md e docs/engineering que não sobrou outra frase da mesma classe. Liste o que mudou. Git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/engineering/, CLAUDE.md, README.md

## Ler
- comece por `forge-check proximo 110-ship-to-production --etapa E2.103` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até d906573577b16e1c9a224b54ddbbae35a9dde6fc4c74e0ae194f78e9ab83b208 (33 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033, ADR 0003
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39 · outras delegações
- E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69, E2.70, E2.71, E2.72, E2.73, E2.74, E2.75, E2.76, E2.77, E2.78, E2.79 · outras delegações
- E2.80, E2.81, E2.82, E2.83, E2.84, E2.85, E2.86, E2.87, E2.88, E2.89, E2.90, E2.91, E2.92, E2.93, E2.94, E2.95, E2.96, E2.97, E2.98, E2.99, E2.100, E2.101, E2.102, E2.104 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/docs/110-k425-textos-alvo` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 110-ship-to-production --branch docs/110-k425-textos-alvo --base develop --base-sha d4ef511289a721a96ecfc649eb8cbce103d9a14c --etapa codigo` · espera: rc=0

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
