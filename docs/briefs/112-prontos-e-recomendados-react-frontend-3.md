Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k462-l3-textos   Base: develop   Base-sha: 3f1b3afd6ed0730496f0adbf6793a549f77b0eaa
Etapa: codigo   Cobre: E2.13

## Objetivo
K-462: recomendados do L3 (frase do EI e comentário desatualizado).

## Entregar
- "E2.13 (react-frontend): K-462, recomendados do L3 (frase do EI e comentário)." (E2.13)
- (E2.13, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k462-l3-textos (repositório do back, branch fix/112-k462-l3-textos, a partir da develop 3f1b3afd com o L1 a L3), faça os dois recomendados do review E1.10 do pedido 111: (A7) a frase de leitura do EI do FL3 e do FL2 em web/src/features/espera-invisivel/components/CartaoEI.tsx perto da linha 172 começa em minúscula quando o segmento é único: deixe a frase com inicial maiúscula sem mudar o resto do texto (o texto aprovado da UX em docs/ux/111-te-l3-textos.md manda), com teste que afirma o início; (A8) o comentário de packages/contratos/src/metricas.ts perto da linha 270 ainda fala de abas por tipo no EI-FL3, que passou a segmento único (decisão do dono Q-5): corrija o comentário. Rode typecheck, eslint e prettier nos tocados e o vitest de web/src/features/espera-invisivel com --maxWorkers=2. Sem commit (o assistente commita). Nunca o pronto, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/espera-invisivel/, packages/contratos/src/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.13` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd): `cd web && pnpm exec tsc --noEmit` · espera: rc=0
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k462-l3-textos/web/src/features/espera-invisivel/components/CartaoEI.tsx` · existe

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
