Agente destino: forge:ux-designer
Pedido: 087-paineis-dado-real-e-demo
Tipo: codigo
Branch: feature/087-k215-tela   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: codigo   Cobre: E3.22

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Entregar
- "E3.22 (ux-designer): revisão de UX do K-215 tela implementada contra docs/ux/087-k215-lista-longa.md, parecer sem commit." (E3.22)
- (E3.22, E3) (E1), (E2), (E4), (E5) e (E7) nada aqui: outras etapas. Revisão de UX do K-215 tela implementada: leia os arquivos na worktree /home/rodrigoisensee/MetricasDSPD-052b (branch feature/087-k215-tela, head ce3ddb17: web/src/features/sustentacao/components/RecorteSustentacao.tsx, recorte.ts, recorte.test.tsx, VisaoSustentacao.tsx) contra o seu desenho docs/ux/087-k215-lista-longa.md (CA-1 a CA-10). Diga se o desvio da frase de 2 a 3 organizações ("das organizações A e B" em vez de "de 2 organizações (A e B)") é aceitável. Escreva o parecer em /home/rodrigoisensee/MetricasDSPD-052b/docs/ux/087-revisao-k215-tela.md, sem commit (outro papel commita). Seu papel não tem shell.
- arquivos: docs/ux/087-revisao-k215-tela.md

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até c2185ac676f7412ea50e2f442363a7aa40c229933348e920eaad7d01a80356b5 (4 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013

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
- "E3.16 (tech-l…" · outra
- "E3.17 (node-b…" · outra
- "E3.18 (tech-l…" · outra
- "E3.19 (qa-eng…" · outra
- "E3.20 (tech-l…" · outra
- "E3.21 (qa-eng…" · outra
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
- PQ-1 (arquivo): o parecer existe no caminho pedido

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
