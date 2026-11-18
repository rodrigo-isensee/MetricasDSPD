Agente destino: forge:software-architect
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.5

## Objetivo
Plano do K-274 corrigido pelo review.

## Entregar
- "E1.5 (software-architect): corrigir o plano com os bloqueantes A1 a A3 e os 7 recomendados do docs/reviews/098-plano.md." (E1.5)
- (E1.5, E1) (E3) (E4) (E2) nada aqui. (E1) Corrija docs/architecture/features/098-plano.md com os bloqueantes A1 (o motivo do workflow 333 vem do --motivo-chave do operador, coleta-comando.ts:26, nunca fixo no código), A2 (granularidade frente, não feature, normalizador.ts:167; ajustar o T-B2.3) e A3 (a contagem pode subir, Q4 filtra por equipe, sql.ts:80-83; ajustar o T-A4.1) e os 7 recomendados de docs/reviews/098-plano.md, inclusive o número da migração (0042 já usado nas branches do 105: escolha o próximo livre e diga qual). Marque no fim o que mudou por achado. Edit/Write, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/architecture/features/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até f9f63d3b5ab218c4cb387dbab64d361763bc04bb7a210423a0b7708776113c8e (11 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.2"
- "E1.3"
- "E1.4"
- "E1.6"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/architecture/features/098-plano.md`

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
