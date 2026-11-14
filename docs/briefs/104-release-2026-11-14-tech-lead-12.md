Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.55

## Objetivo
Levar à develop, sem PR vermelho e sem contornar regra, tudo o que já tem os portões completos.

## Entregar
- "E1.55 (tech-lead): conferência das entregas dos 7 PRs da fila pós-104 (K-309, K-276, K-323, K-332, K-330, K-324 A+B e K-324 C): achar a forma suportada de o forge-check entrega gravar a linha entrega conferida quando o último brief selado da branch é de um portão, sem contornar a regra." (E1.55)
- (E1.55, E1) (E2) e (E3) nada aqui: outras etapas. Só leitura e ferramenta; sem commit em branch de entrega e sem PR. Na pasta /home/rodrigoisensee/Metricas/MetricasDSPD, rode forge-check pr para cada branch abaixo contra a develop e veja por que falta a linha entrega conferida. Achado do Jarvis: forge-check entrega --pedido <p> --branch <b> --etapa codigo usa o último brief selado da branch, que agora é o de um portão (review, QA ou UX), e reprova por escopo; a forma antiga (pedido posicional com --brief do autor) só imprime confira e não grava. Branches, pedido e brief do autor: docs/k309-pre-push-proposto (102-forge-0460, devops-engineer-11), fix/k276-o1-o2-ux (075-bloqueios-reais, react-frontend-8), fix/k323-filtros-web (097-resumo-filtro-time, react-frontend-43), feature/097-k332-setores (097, node-backend-36), feature/087-k330-d1-comment (087-paineis-dado-real-e-demo, node-backend-4), fix/k324-concentracao (097, node-backend-37; a parte A+B veio da fix/k324-recolher, react-frontend-41), fix/k324c-cartao-recolher (097). Leia a ajuda do forge-check entrega e pr e a regra R-PROVA no Forge (pasta docs/regras do plugin) e diga, por branch, o comando exato que grava a linha certa (o Jarvis roda), ou, se nenhuma forma suportada existir, o texto da decisão para o dono (R-CONFORMIDADE: não se contorna), com a sua recomendação. Também diga se a regra 27a do dono, com a extensão 2a (PR vai com CI verde, review e QA aprovados quando a única falha é parecer de outro papel, arquivo da develop ou arquivo fora da lista que o review conferiu por inteiro), cobre esta falha. Relatório curto; nada em /tmp fora do scratchpad.
- arquivos: nenhum (só leitura)

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até 0aae8697626b344931d0aa802d53e609ae937c2afd092932e80c9e0786f4b75e (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0024
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (assist…" · outra
- "E1.5 (assist…" · outra
- "E1.6 (assist…" · outra
- "E1.7 (agile-…" · outra
- "E1.8 (devops…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (qa-eng…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (tech-l…" · outra
- "E1.13 (devops…" · outra
- "E1.45 (agile-…" · outra
- "E1.50 (tech-l…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `forge-check pr --help` · espera: rc=0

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
