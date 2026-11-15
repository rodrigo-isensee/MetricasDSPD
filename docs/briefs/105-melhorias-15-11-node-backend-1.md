Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: fix/099-recomendados-o8-o16-o21   Base: develop   Base-sha: 204924b28627505dc6de9fcd2ad906979112a11c
Etapa: codigo   Cobre: E1.1

## Objetivo
Os recomendados do O8, O16 e O21 ficam resolvidos.

## Entregar
- "E1.1 (node-backend): K-348, K-352 e K-353, recomendados do O21, O16 e O8 numa branch só." (E1.1)
- (E1.1, E1) (E2) (E3) (E4) nada aqui. Recomendados das revisões do O21 (K-348: comentário de origem.ts e linha da documentação da API ainda dizendo mock; teste pg sem comentar a suposição do seed), do O16 (K-352: laços do teste pg que passam vazios; dependência do seed só no caso a) e do O8 (K-353: porTamanho nulo com motivo nulo aceito pelo contrato; caso d2 só confere coerência; amostras de frente e projeto marcadas como story). Sem mudar regra de cálculo; se pedir, pare e relate.
- arquivos: CHANGELOG.md, packages/, server/, docs/api/

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 0c8784bc13087743ae517788f17209652cb229011ffdd593580621e8c33b4e10 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E2.1 (j…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/099-recomendados-o8-o16-o21` igual ao head local

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
