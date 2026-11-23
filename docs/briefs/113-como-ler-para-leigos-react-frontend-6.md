Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: fix/113-o1-wip   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E4.5

## Objetivo
volta do QA do O1 (teste do número grande).

## Entregar
- "E4.5 (react-frontend): volta do QA do O1 (teste do número grande)." (E4.5)
- (E4.5) (E4) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-o1 (branch fix/113-o1-wip) (outro repositório: o front, head cb10bae0 (outro repositório)). URGENTE, homolog às 16h. Volta do QA E4.4 (reprovado, parecer docs/qa/113-o1-k587.md na worktree; não o altere): em web/src/features/operacional/diaria.test.tsx:121 o teste do número grande passa mesmo se o número visível voltar a ser Dias dentro do limite, porque o data-testid o1-wip-hoje fica no contêiner que inclui o texto sr-only. Fixe o valor no elemento visível (aria-hidden), com testid próprio ou regex ancorada, num caso em que dias dentro do limite seja diferente do total; o mutante (valor do NumeroGrande igual a diasDentroDoLimite.k) tem de cair. Só teste, sem mudar a tela. Rode diaria.test.tsx (2 workers). Devolva em até 10 minutos. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E4.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 33fb51734351c1fea6cc27f42d79251338a2a7c0e201566d7194caa3d98d3ebf (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0039
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E4.1, E4.2, E4.3, E4.4, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E8.1, E9.1, E9.2, E10.1, E12.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-o1/web/src/features/operacional/components/CartaoO1.tsx` · existe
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
