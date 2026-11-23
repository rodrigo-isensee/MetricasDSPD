Agente destino: forge:software-architect
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-acelerato-incidente   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E15.1

## Objetivo
K-597, desenho do Acelerato só com Incidente.

## Entregar
- "E15.1 (software-architect): K-597, desenho do Acelerato só com Incidente." (E15.1)
- (E15.1) (E15) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k597-incidente (branch docs/113-acelerato-incidente) (base origin/develop ce224f15). Decisão 7a do dono: todo cálculo do Acelerato passa a contar só a categoria Incidente, em qualquer aba (Sustentação e os cartões de sustentação do Operacional); Requisição e Problema saem. Só leitura e um documento curto em docs/architecture/113-acelerato-so-incidente.md: onde a categoria entra hoje (coletor e allow-list, staging, normalização, biblioteca packages/metricas/src/acelerato, recorte comum, métricas que já excluem requisição como o O17 e o S12); a menor mudança que aplica a regra num lugar só (recorte da biblioteca, sem cálculo próprio em métrica); a marca de mudança de critério com data (T2.6, ref_versao_criterio); o que muda nos números e nos textos dos cartões; testes; lotes de até 150 linhas com o papel de cada um; e o que precisa de decisão do dono, se houver (por exemplo, o nome exato da categoria na base). Sem dado de pessoa. Você não tem Bash.  Sem commit (o assistente commita).
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E15.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até a8bd73ee275ad36f7536a52a7d90f99cddb59f6a830daca4db73352dec77d43c (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0039

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E8.1, E9.1, E9.2, E10.1, E12.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k597-incidente/docs/briefing-execucao-metricas.md` · existe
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
