Agente destino: forge:tech-lead
Pedido: 104-release-2026-11-14
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E1.59

## Objetivo
Levar à develop, sem PR vermelho, tudo o que já tem os portões completos.

## Entregar
- "E1.59 (tech-lead): comando e corpo dos PRs do K-334 (fix/k334-recolhido-erro) e do K-338 (fix/k338-foco-folha), empilhados, para o assistente do app." (E1.59)
- (E1.59, E1) (E2) e (E3) nada aqui: outras etapas. Só leitura e arquivos fora do repositório; sem commit e sem abrir PR. Dois PRs com portões completos, os dois empilhados: K-334 (fix/k334-recolhido-erro, pedido 097, review e QA aprovados; sobre a fix/k324-recolher, que está dentro da fix/k324-concentracao do PR 427; entra depois do 427 e antes do 428, K-324 C; conflito perto da linha 317 de CartaoMetrica.tsx com o C mantém o role do erro) e K-338 (fix/k338-foco-folha, pedido 097, review e QA aprovados; sobre a fix/k323-filtros-web do PR 424; entra depois do 424). Para cada um: rode forge-check pr 097-resumo-filtro-time --ref origin/<branch> --base origin/develop e git merge-tree contra a origin/develop atual e contra as branches dos PRs abertos 418 a 428 (lista em /home/rodrigoisensee/pedidos-assistente/fila-pos-104-v2.txt); veja o CI do head (gh run list --branch <branch>). Escreva os corpos em /home/rodrigoisensee/pedidos-assistente/corpo-k334.md e corpo-k338.md no padrão dos outros corpos da pasta (o que muda, provas, portões, regra 27a e 2a do dono se o forge-check pr só acusar a conferência, teto se passar de 150 linhas) e as linhas gh pr create --repo rodrigo-isensee/MetricasDSPD --base develop --head <branch> ... em /home/rodrigoisensee/pedidos-assistente/k334-k338-abrir-pr.txt, com head de 40 caracteres, a ordem e o que falta antes do merge. Arquivos temporários só no scratchpad da sessão.
- arquivos: nenhum no repositório

## Ler
- comece por `forge-check proximo 104-release-2026-11-14` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/104-release-2026-11-14.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 104-release-2026-11-14 até 398677f5ce9ddd9269908ce08df1e2d91363623c63a2994a11c88b856e1e4d66 (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/104-release-2026-11-14.md; valem todas, leia-as nas fontes)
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
- "E1.55 (tech-l…" · outra
- "E1.56 (qa-eng…" · outra
- "E1.58 (agile-…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `test -s /home/rodrigoisensee/pedidos-assistente/k334-k338-abrir-pr.txt` · espera: rc=0
- PQ-2 (cmd): `forge-check kanban` · espera: rc=0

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
