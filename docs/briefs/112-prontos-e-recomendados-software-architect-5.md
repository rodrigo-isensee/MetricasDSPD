Agente destino: forge:software-architect
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: docs/112-k483-natureza-doc   Base: develop   Base-sha: adbd3fd2acd6e115061284da691b2b6884eeda37
Etapa: codigo   Cobre: E1.33

## Objetivo
K-483: o plano de métricas complementares deixa de listar naturezaProjeto na ExtensaoBM, retirado pelo K-482.

## Entregar
- "E1.33 (software-architect): K-483, o plano de métricas complementares sem naturezaProjeto." (E1.33)
- (E1.33, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k483-docs (branch docs/112-k483-natureza-doc, a partir de origin/develop): em docs/architecture/features/metricas-complementares.md perto da linha 59, a ExtensaoBM ainda lista naturezaProjeto; o K-482 (branch fix/112-k482-natureza-projeto, aprovado, a caminho da develop) retirou o campo porque nada o lê desde o L5. Atualize a lista e acrescente uma linha curta dizendo que o campo saiu no K-482 e por quê; não mexa no desenho histórico de docs/architecture/110-plano-taticas-estrategicas.md (é registro de decisão). Rode o docs:check do projeto se existir e o prettier no arquivo. Deixe sem commit (o sandbox não deixa gravar o índice das worktrees do back; o assistente commita) e relate o diff. Sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/architecture/features/metricas-complementares.md

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.33` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8 · outras delegações
- E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k483-docs/docs/architecture/features/metricas-complementares.md` · existe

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
