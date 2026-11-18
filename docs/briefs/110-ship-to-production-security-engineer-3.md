Agente destino: forge:security-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.23

## Objetivo
Parecer prévio da dependência elastic-apm-node.

## Entregar
- "E2.23 (security-engineer): parecer prévio da dependência nova elastic-apm-node (lote 4), antes de entrar no server." (E2.23)
- (E2.23, E2) (E1) nada aqui. (E2) O lote 4 do plano docs/devops/110-plano.md (seção 7, Logs e APM) pede o agente elastic-apm-node no server, iniciado antes de qualquer import e configurado só por ELASTIC_APM_* (valores do DevOps da Unifique), inativo sem as variáveis. Antes de a dependência entrar, grave docs/security/110-elastic-apm.md com: a versão recomendada e a fixação (versão exata no lockfile), as dependências transitivas que ela traz e o risco de cadeia de suprimentos (scripts de instalação, mantenedores), o que o agente captura por padrão (corpo de requisição, cabeçalhos, SQL, erros) e a configuração obrigatória para não mandar segredo nem dado de pessoa ao APM (captureBody off, sanitizeFieldNames, sem cabeçalho de autorização, SQL sem parâmetros), o comportamento sem as variáveis, e o veredito (pode entrar ou não). Sem rede, use o que houver em node_modules ou na documentação local; diga o que não pôde conferir. Write, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/security/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até d378a1cb66d14fcaa05a59dedc5a15ace9388707735f97a7af99ad0feaeeeb3a (9 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0033
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"
- "E2.19"
- "E2.20"
- "E2.21"
- "E2.22"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/security/110-elastic-apm.md`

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
