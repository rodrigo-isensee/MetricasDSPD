Agente destino: forge:qa-engineer
Pedido: 113-como-ler-para-leigos
Tipo: qa
Branch: feature/113-o4-o7-tipos   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: qa   Cobre: E5.9
Revisar-sha: ce224f155aa3b41de36a4157ba1d259767d51eee

## Objetivo
revalidação do QA do O7 (eixo a 375 px).

## Entregar
- "E5.9 (qa-engineer): revalidação do QA do O7 (eixo a 375 px)." (E5.9)
- (E5.9) (E5) e (E6) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-graficos (branch feature/113-o4-o7-tipos) (outro repositório: o front, head 1d558d1c (outro repositório)). URGENTE, segunda subida da homolog. Revalidação do QA docs/qa/113-o4-o7-tipos.md (reprovado pelo A1, bug K-589-2) no head 1d558d1c (outro repositório): o delta é só Barras.tsx (mês sem o ano quando a barra tem menos de 36 px). Confira a 375 e a 1280 px que nenhum rótulo do eixo do O7 se sobrepõe nem sai do SVG, que os outros gráficos do Barras não mudam (vitest de components/charts, 2 workers) e o OP-14 (1 worker). Atualize o parecer e feche o bug. Devolva em até 15 minutos. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/qa/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E5.9` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até a8bd73ee275ad36f7536a52a7d90f99cddb59f6a830daca4db73352dec77d43c (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0039, ADR 0023
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E8.1, E9.1, E9.2, E10.1, E12.1, E15.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-graficos/web/src/components/charts/Barras.tsx` · existe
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
