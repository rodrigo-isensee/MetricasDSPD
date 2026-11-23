Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-textos-operacional   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E1.2

## Objetivo
K-586 e K-590, textos para leigos do Operacional na tela.

## Entregar
- "E1.2 (react-frontend): K-586 e K-590, textos para leigos do Operacional na tela." (E1.2)
- (E1.2) (E1) (E2) (E7) aqui, só o Operacional. (E3) o dono valida na homolog (decisão 5a). (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E8) depois. (E9) nada aqui. (E10) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-textos (branch feature/113-textos-operacional) (outro repositório: o front, remoto gitlab-front, base gitlab-front/develop 3e31eed (outro repositório); links de node_modules para front-if-d5). URGENTE, homolog às 16h; decisão 5a do dono: aplique já na tela a proposta do UX para o painel Operacional, que está em /home/rodrigoisensee/MetricasDSPD-wt/k586-como-ler/docs/ux/113-como-ler-leigos.md (seções 2 e 3; texto atual e proposto de cada cartão, glossário com tempo típico P50, prazo seguro P85 e limite do normal P95). Ordem: primeiro os 11 cartões de fluxo (O2, BLOQUEADOS, O1, O3, O9, O4, O12, O10, O7, O15, O18) e o O5 (explicar Mediana por item, a barra azul, e Razão agregada, a barra laranja hachurada, e por que diferem no mesmo tipo, conferindo com o cálculo real do O5); depois os complementares e a Sustentação do Operacional. Textos em web/src/features/operacional/notas.ts, web/src/features/complementares/notas.ts e web/src/content/termos.ts; sem mudar layout, cálculo ou número; nenhuma frase fala de pessoa; onde o exemplo do documento for inventado, use o número real do cartão se ele já estiver disponível, ou deixe o exemplo sem número. Ajuste os testes que comparam texto. Às 15:20 pare e entregue o que estiver pronto, dizendo o que faltou. vitest com 2 workers. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/, e2e/tests/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E1.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até c18039e30ed485d75ba3b329da3b27767c6b7af809dd685c16cd873a53593fdd (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E4.1, E4.2, E5.1, E5.2, E5.3, E5.4, E5.5, E8.1, E9.1, E9.2, E10.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-textos/web/src/content/termos.ts` · existe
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
