Agente destino: forge:security-engineer
Pedido: 107-ci-sem-gasto
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.21

## Objetivo
Reconferência do runner v2 antes do merge do #551.

## Entregar
- "E1.21 (security-engineer): reconferência do runner v2 com a sonda só ok, a prova do JIT e o incidente das vagas (fila296); diz se o #551 pode mesclar com o CI verde." (E1.21)
- (E1.21, E8) (E1) (E2) (E3) (E4) (E5) (E6) (E7) nada aqui. (E8) Leia /home/rodrigoisensee/pedidos-assistente/fila296-ASSISTENTE-sonda-prova-k416.txt (parte fila294 e INCIDENTE), ~/.metricas-runner-prova/sonda.txt, ~/.metricas-runner-prova/prova.log, ~/runner-metricas/runner-imagem/rede-teste.sh e o commit 0eca83a6 (docs/devops/107-runner-v2.md). Diga numa seção nova de docs/security/107-runner-proprio.md se a sonda só ok, a prova do JIT (A10) e a opção B cumprem o parecer; se o incidente das vagas (nohup morto, agora em tmux; jobs do #551 começaram antes da reconferência) muda algo; e mude o veredito do frontmatter para aprovado só se tudo cumprir, senão liste o que falta. Write, só leitura no resto, sem docker, sem dangerouslyDisableSandbox, sem ler token nem .env. Sem commit.
- arquivos: docs/security/

## Ler
- comece por `forge-check proximo 107-ci-sem-gasto` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/107-ci-sem-gasto.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 107-ci-sem-gasto até f33c38fa281da081b952b03e3de26e1e59361384adf8f3502e0062000f8bd53a (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/107-ci-sem-gasto.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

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
- "E1.16"
- "E1.17"
- "E1.18"
- "E1.19"
- "E1.20"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/security/107-runner-proprio.md`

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
