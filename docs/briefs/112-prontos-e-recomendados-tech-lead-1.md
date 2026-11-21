Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: docs/112-k120-k229-k142   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E1.3

## Objetivo
K-120, K-229 e K-142: conferir se ainda valem e fechar o que vale, em documentação e configuração de teste.

## Entregar
- "E1.3 (tech-lead): K-120, K-229 e K-142, conferir se a mitigação da porta basta, se a proposta do CHANGELOG ainda vale e corrigir o comando do Chromium no README." (E1.3)
- (E1.3, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/docs-112 (repositório do back, branch docs/112-k120-k229-k142, a partir da develop b040fb7e), confira cada cartão na develop antes de mudar algo (o K-175 do mesmo lote já estava feito; o quadro pode estar atrasado): K-142, o README manda instalar o Chromium na raiz, e o comando certo é pnpm --filter ./e2e exec playwright install chromium: corrija o README se ainda estiver errado; K-120, preview órfão de outra worktree na porta 4173: diga se a mitigação E2E_PORTA e E2E_PORTA_ALT em e2e/playwright.config.ts basta (reuseExistingServer segue ligado fora da CI) e, se não bastar, faça a correção mínima com teste; K-229, a seção Não publicado do CHANGELOG: confira se a proposta docs/analises/073-changelog.md ainda vale contra a develop e, se não valer, registre por quê. Para cada um, diga no relatório: feito, já estava feito (com o commit), ou não vale mais. Commit seu na branch (o projeto aceita commit de documentação do tech-lead?, se o hook recusar, deixe sem commit e diga), sem push. Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: README.md, e2e/playwright.config.ts, CHANGELOG.md, docs/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.3` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.4, E2.1, E2.2, E2.3 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/docs-112/README.md` · existe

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
