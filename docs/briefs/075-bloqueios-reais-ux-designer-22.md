Agente destino: forge:ux-designer
Pedido: 075-bloqueios-reais
Tipo: codigo
Branch: fix/k276-o1-o2-ux   Base: develop   Base-sha: 76f5ca25165920a46c4842fc38a558971f03972b
Etapa: codigo   Cobre: E3.10

## Objetivo
Fechar as ressalvas baixas da revisão de UX do lote 9a no Operacional (O1 e O2) com os portões completos.

## Entregar
- "E3.10 (ux-designer): revisão de UX do K-276 implementado (achados 2 a 6 de docs/ux/075-revisao-l9a.md), parecer sem commit." (E3.10)
- (E3.10, E3) (E2) e (E4) nada aqui: outras etapas. Revisão de UX do K-276 implementado: leia os arquivos na worktree /home/rodrigoisensee/MetricasDSPD-052f (branch fix/k276-o1-o2-ux, head dcfcd226; o review pode estar trazendo a ponta nela): web/src/features/operacional (CartaoO1.tsx, O2) e web/src/components/charts/Dispersao.tsx, contra os achados 2 a 6 de docs/ux/075-revisao-l9a.md. Diga se cada um está resolvido, sem pedir o que os achados 1 e 7 tratam (esperam o dono). Escreva o parecer em /home/rodrigoisensee/MetricasDSPD-052f/docs/ux/075-revisao-k276.md, sem commit (outro papel commita). Seu papel não tem shell.
- arquivos: docs/ux/075-revisao-k276.md

## Ler
- comece por `forge-check proximo 075-bloqueios-reais` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/075-bloqueios-reais.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 075-bloqueios-reais até c166a8738a8bd344c2b9d3c3d78fffc1ddf47073e303a80503f9145ee45b4171 (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/075-bloqueios-reais.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0022, ADR 0029, ADR 0004

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (softwa…" · outra
- "E1.2 (securi…" · outra
- "E1.3 (dono…" · outra
- "E1.4 (node-b…" · outra
- "E1.5 (react-…" · outra
- "E1.6 (tech-l…" · outra
- "E1.7 (securi…" · outra
- "E1.8 (qa-eng…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (ux-des…" · outra
- "E3.1 (softwa…" · outra
- "E3.2 (ux-des…" · outra
- "E3.3 (tech-l…" · outra
- "E3.4 (securi…" · outra
- "E3.5 (softwa…" · outra
- "E3.6 (ux-des…" · outra
- "E3.7 (react-…" · outra
- "E3.8 (tech-l…" · outra
- "E3.9 (qa-eng…" · outra
- "E5.1 (devops…" · outra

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
