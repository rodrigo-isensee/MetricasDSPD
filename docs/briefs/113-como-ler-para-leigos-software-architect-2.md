Agente destino: forge:software-architect
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-minimo-20   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E10.1

## Objetivo
K-592, desenho da mudança da regra dos 20 itens.

## Entregar
- "E10.1 (software-architect): K-592, desenho da mudança da regra dos 20 itens." (E10.1)
- (E10.1) (E10) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k592-min20 (branch docs/113-minimo-20) (base origin/develop ce224f15). Decisão 4a do dono: a estatística (P50, P85, P95 e as outras que hoje somem abaixo de 20 itens) passa a aparecer mesmo com menos de 20, com o aviso amostra pequena, use com cuidado e quantos itens entraram. É regra inviolável no CLAUDE.md e no briefing (docs/briefing-execucao-metricas.md), então é mudança de critério registrada com data e marcada nos gráficos (T2.6). Escreva a ADR (próximo número livre em docs/architecture/adr/) com: onde a regra mora hoje (biblioteca compartilhada T2.5, servidor, contratos, front), o novo comportamento, o que muda no contrato (ex.: marca de amostra pequena e a contagem), o texto do aviso para leigos, a marca de mudança de critério, se existe um mínimo absoluto abaixo do qual nada sai (ex.: 0 ou 1 item; se for regra de negócio, pergunta ao dono) e os lotes de até 150 linhas com o papel de cada um. Indique a frase nova para o CLAUDE.md e o briefing (a edição deles é do tech-lead). Você não tem Bash.  Sem commit (o assistente commita).
- arquivos: docs/architecture/adr/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E10.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 1b26566dd79f9403b04e477bd02b93548f97b2c92767293400f3d8c5f34c11ad (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E4.1, E4.2, E5.1, E5.2, E5.3, E5.4, E8.1, E9.1, E9.2 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k592-min20/docs/briefing-execucao-metricas.md` · existe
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
