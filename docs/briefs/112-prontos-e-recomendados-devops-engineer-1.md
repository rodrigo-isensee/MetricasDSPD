Agente destino: forge:devops-engineer
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: ci/112-k472-test-trava   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E1.8

## Objetivo
K-472: o test:trava passa a rodar na CI.

## Entregar
- "E1.8 (devops-engineer): K-472, o test:trava num job da CI." (E1.8)
- (E1.8, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k472-ci-trava (repositório do back, branch ci/112-k472-test-trava, a partir da develop), faça o test:trava do package.json (trava de suíte, reuso do servidor do e2e, changelog conferir e os outros testes de script) rodar num job da CI. Regra do dono: nada que gaste dinheiro. Use a CI do GitLab interno (.gitlab-ci.yml), que é a que roda os MRs deste repositório; não crie job novo no GitHub Actions (.github/workflows) se ele rodar em runner pago, e diga no relatório como está o GitHub. O job é leve (sem banco, sem navegador), roda no mesmo estágio dos testes e não muda os outros jobs; se algum script do test:trava precisar de ferramenta que a imagem não tem (flock, shellcheck), diga e use a imagem que os outros jobs já usam. Valide a sintaxe do yml como o projeto faz (lint de CI, se houver). Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: .gitlab-ci.yml, .github/workflows/, docs/engineering/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.8` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- Erro recorrente (30 dias): ambiente em 3 · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente (30 dias): escopo em 3 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E2.1, E2.2, E2.3 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k472-ci-trava/.gitlab-ci.yml` · existe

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
