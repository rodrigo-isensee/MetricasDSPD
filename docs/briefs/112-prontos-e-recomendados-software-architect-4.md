Agente destino: forge:software-architect
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: docs/112-k174-k274-arquitetura   Base: develop   Base-sha: b040fb7ede8ee17b3aae3d9da8b9869613bb2a8d
Etapa: codigo   Cobre: E1.11

## Objetivo
Volta 2 do plano do K-174: o limite de 8,64e15 não é mutante equivalente.

## Entregar
- "E1.11 (software-architect): volta 2 do plano do K-174, o limite de 8,64e15 não é equivalente." (E1.11)
- (E1.11, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/arq-112 (repositório do back, branch docs/112-k174-k274-arquitetura), corrija com Edit o plano docs/architecture/112-k174-docs-contratos-carga.md pelo A4 bloqueante do review (docs/reviews/112-k174-plano.md, seção Volta 1): o mutante de tirar só o limite de mais ou menos 8,64e15 (linhas perto de 87 e 109) não é equivalente, porque diaLocal soma ms com offsetMinutos vezes MS_MINUTO e essa soma arredonda acima de 2^53; na sonda S5 (fim 9007199222399999, deslocamento 1440, turno de 0 a 1440) o laço dá 191,9999997 e o caminho rápido dá 192. Marque esse mutante como não equivalente, com o teste do ramo de falha, e ponha o S5 entre os casos fixos. Mexa só nisso, na tabela de mutantes e nos casos fixos do lote 2. Não mexa em código. Sem commit (o assistente commita).
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.12, E2.1, E2.2, E2.3, E2.4 · outras delegações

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
