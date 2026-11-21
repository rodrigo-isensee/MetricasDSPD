Agente destino: forge:software-architect
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: docs/112-k174-k274-arquitetura   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E1.2

## Objetivo
K-274: levantamento de todos os times do BusinessMap e do Acelerato e dos nomes reais dos 47 times Workflow.

## Entregar
- "E1.2 (software-architect): K-274, discovery de todos os times no BusinessMap e no Acelerato e dos nomes reais dos 47 times Workflow." (E1.2)
- (E1.2, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/arq-112 (repositório do back, branch docs/112-k174-k274-arquitetura), escreva com Write o discovery do K-274 em docs/architecture/112-k274-todos-os-times.md: o pedido do dono é ter todos os times no BusinessMap e no Acelerato e os nomes reais dos 47 times que hoje aparecem como Workflow e um id. Leia o que já existe (pedidos 097 e 098, a feature 098 dos nomes dos times, a migração 0045_bm_nomes_times que ficou fora da develop, ref de times e de quadros, o coletor do Acelerato e a allow-list) e diga: de onde vem hoje o nome de cada time em cada fonte; por que 47 saem como Workflow e um id; o que já está pronto em branch e não entrou; o que falta, em lotes pequenos, com o risco (dado de pessoa nunca entra; BusinessMap e Acelerato nunca se misturam; nada é escrito no Acelerato) e o que depende do dono (configuração no BusinessMap ou consulta na homologação, com o comando pronto). Não mexa em código. Sem commit (o assistente commita).
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/arq-112/docs/architecture/112-k274-todos-os-times.md` · existe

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
