Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-cores-solidas   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E13.1

## Objetivo
K-595, barras empilhadas por categoria com cores sólidas.

## Entregar
- "E13.1 (react-frontend): K-595, barras empilhadas por categoria com cores sólidas." (E13.1)
- (E13.1) (E13) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E14) nada aqui. (E15) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-cores (branch feature/113-cores-solidas) (outro repositório: o front, a partir da branch do O4 e O7, head 262e083 (outro repositório); links de node_modules para front-if-d5). Correção do dono: nos gráficos de barras empilhadas por categoria (exemplo: S3 Volume mensal por prioridade, P1 a P5; também O4 e O7 empilhados por tipo e todo gráfico do tipo), troque hachuras e padrões (listras, pontos, xadrez) por cores sólidas, uma cor distinta por categoria, com legenda correspondente. Acessibilidade: contraste suficiente entre cores vizinhas e com o fundo (tema claro e escuro), rótulo e Ver como tabela seguem valendo; sem textura. A barra Em andamento (fora das estatísticas) pode manter tratamento próprio se for o único jeito de separar. Ache a origem dos padrões (marcaDoTipo, Barras.tsx e afins) e mude num lugar só. Testes com o caso no nome (vitest 2 workers) e o e2e de a11y com 1 worker, carga abaixo de 4. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/, e2e/tests/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E13.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até a8bd73ee275ad36f7536a52a7d90f99cddb59f6a830daca4db73352dec77d43c (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0039, ADR 0023
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E8.1, E9.1, E9.2, E10.1, E12.1, E15.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-cores/web/src/components/charts/Barras.tsx` · existe
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
