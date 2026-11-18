Agente destino: forge:devops-engineer
Pedido: 107-ci-sem-gasto
Tipo: codigo
Branch: ci/107-runs-on-proprio   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: codigo   Cobre: E1.16

## Objetivo
Runs-on próprio sem os bloqueantes dos três portões.

## Entregar
- "E1.16 (devops-engineer): volta do runs-on próprio (migracao e smoke separados, artefatos.test.ts, gitleaks fechado, filtro do imagem)." (E1.16)
- (E1.16, E8) (E1) (E2) (E3) (E4) (E5) (E6) (E7) nada aqui. Siga pedidos-assistente/detalhe-runs-on-volta.md. Sem git commit: o assistente commita.
- arquivos: .github/, tools/homolog/, changelog.d/

## Ler
- comece por `forge-check proximo 107-ci-sem-gasto` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/107-ci-sem-gasto.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 107-ci-sem-gasto até f33c38fa281da081b952b03e3de26e1e59361384adf8f3502e0062000f8bd53a (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/107-ci-sem-gasto.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.5"
- "E1.6"
- "E1.8"
- "E1.9"
- "E1.10"
- "E1.11"
- "E1.12"
- "E1.13"
- "E1.14"
- "E1.15"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e .github/workflows/homolog.yml`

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
