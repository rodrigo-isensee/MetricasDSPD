Agente destino: forge:software-architect
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: docs/112-k174-k274-arquitetura   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E1.1

## Objetivo
K-174: plano para o teste de docs-contratos não estourar o tempo sob carga, sem aumentar timeout nem retry.

## Entregar
- "E1.1 (software-architect): K-174, plano para o custo da biblioteca de tempo e do gerarBaseMock no teste de docs-contratos, sem aumentar timeout nem retry." (E1.1)
- (E1.1, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/arq-112 (repositório do back, branch docs/112-k174-k274-arquitetura, a partir da develop), escreva com Write o plano do K-174 em docs/architecture/112-k174-docs-contratos-carga.md: o teste de tools/docs-contratos estoura os 5 s sob carga e derruba o pronto; o pedido 092 mediu o custo na biblioteca de tempo (calendario.ts, cerca de 300 ms) e no gerarBaseMock (cerca de 210 ms), não no teste; só o lote 1 (feriados em número de dia, #316) está na develop; há um commit anotado pelo K-331 em 14/11 (branch fix/k174-docs-contratos-carga, cache de leitura em insumos.test.ts). Leia o que já existe (docs/analises e docs/architecture sobre o 092 e o K-174, o calendario.ts, o gerarBaseMock e os testes de tools/docs-contratos) e proponha, em lotes pequenos e com a medida de cada um, como baixar o custo sem aumentar timeout, sem retry e sem mudar o resultado de nenhuma métrica (todo cálculo de tempo segue pela biblioteca T2.5); diga o que muda, onde, o risco e o teste que prova. Não mexa em código. Sem commit (o assistente commita).
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.2, E1.3, E1.4, E1.5, E1.6, E2.1, E2.2, E2.3 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/arq-112/docs/architecture/112-k174-docs-contratos-carga.md` · existe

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
