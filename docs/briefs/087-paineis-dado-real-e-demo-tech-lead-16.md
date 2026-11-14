Agente destino: forge:tech-lead
Pedido: 087-paineis-dado-real-e-demo
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E3.16

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Entregar
- "E3.16 (tech-lead): PR do K-215 parte do servidor (feature/087-k215-recorte, portões completos): corpo e linha gh pr create para o assistente do app." (E3.16)
- (E3.16, E3) (E1), (E2), (E4), (E5) e (E7) nada aqui: outras etapas. Só leitura e arquivos fora do repositório; sem commit e sem abrir PR. A feature/087-k215-recorte (parte do servidor do K-215: campo opcional recorte em OpcoesFiltroSustentacao, rota GET /api/v1/filtros/acelerato, teste .pg sob dspd_api) tem review aprovado e QA aprovado nas revalidações (pareceres 087-k215 de review e QA na branch). Rode forge-check pr 087-paineis-dado-real-e-demo --ref origin/feature/087-k215-recorte e git merge-tree contra a origin/develop atual e contra as branches da fila em /home/rodrigoisensee/pedidos-assistente/fila-pos-104-v2.txt (diga se conflita, por exemplo no CHANGELOG). Escreva o corpo em /home/rodrigoisensee/pedidos-assistente/corpo-k215-servidor.md, no padrão dos outros corpos dessa pasta (o que muda, provas, portões, regra 27a e 2a do dono se o forge-check pr só acusar a conferência, teto se passar de 150 linhas, sem dado de pessoa), e a linha gh pr create --repo rodrigo-isensee/MetricasDSPD --base develop --head feature/087-k215-recorte ... em /home/rodrigoisensee/pedidos-assistente/k215-servidor-abrir-pr.txt, com o head de 40 caracteres e o que falta antes do merge. A tela do K-215 vem depois, numa branch empilhada. Arquivos temporários só no scratchpad da sessão.
- arquivos: nenhum no repositório

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até c2185ac676f7412ea50e2f442363a7aa40c229933348e920eaad7d01a80356b5 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 17 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): base em 16 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 11 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (react-…" · outra
- "E2.3 (node-b…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (node-b…" · outra
- "E3.3 (softwa…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (qa-eng…" · outra
- "E3.6 (tech-l…" · outra
- "E3.7 (softwa…" · outra
- "E3.8 (node-b…" · outra
- "E3.9 (tech-l…" · outra
- "E3.10 (qa-eng…" · outra
- "E3.11 (node-b…" · outra
- "E3.12 (ux-des…" · outra
- "E3.13 (tech-l…" · outra
- "E3.14 (qa-eng…" · outra
- "E3.15 (react-…" · outra
- "E4.1 (devops…" · outra
- "E4.2 (tech-l…" · outra
- "E4.3 (qa-eng…" · outra
- "E4.4 (securi…" · outra
- "E4.5 (tech-l…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (tech-l…" · outra
- "E4.8 (qa-eng…" · outra
- "E4.9 (securi…" · outra
- "E4.10 (devops…" · outra
- "E4.11 (tech-l…" · outra
- "E4.12 (tech-l…" · outra
- "E5.1 (tech-l…" · outra
- "E6.1 (dono…" · outra
- "E6.2 (agile-…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E7.3 (tech-l…" · outra
- "E7.4 (qa-eng…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/k215-servidor-abrir-pr.txt` · espera: rc=0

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
