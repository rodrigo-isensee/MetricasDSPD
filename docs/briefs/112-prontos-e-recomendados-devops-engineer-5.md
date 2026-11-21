Agente destino: forge:devops-engineer
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k484-checar-pacotes-faixas   Base: develop   Base-sha: d4339d3879967616f57ad3b22652ae4868c4fe20
Etapa: codigo   Cobre: E1.35

## Objetivo
K-484: o comparador de faixas do checar-pacotes sem falso em 0.4, ^0 e pré-release com ^, e o eslint passando a olhar os .mjs de scripts/.

## Entregar
- "E1.35 (devops-engineer): K-484, faixas do checar-pacotes e eslint nos scripts do front." (E1.35)
- (E1.35, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k484 (repositório do front, branch fix/112-k484-checar-pacotes-faixas, a partir da develop do front com o K-479): os recomendados A1, A2 e A4 do review E1.27 do K-479 (parecer docs/reviews/k479-pronto-pacotes.md na develop do front): (A1) faixa parcial 0.4 declarada com 0.4.0 instalada dá falso; (A2) ^0 com 0.4.0 e ^1.0.0-rc.1 com 1.0.0-rc.2 dão falso; corrija o comparador de scripts/checar-pacotes.mjs para essas formas, sem afrouxar as que já funcionam, com testes em scripts/checar-pacotes.test.mjs para cada uma; (A4) o eslint.config.js perto da linha 135 ignora **/scripts: acrescente um bloco leve para os .mjs de scripts/ (ambiente node, regras recomendadas) e corrija o que ele apontar nos scripts existentes sem mudar comportamento. Rode node --test scripts/checar-pacotes.test.mjs, node scripts/checar-pacotes.mjs (rc 0), o eslint do repositório e o prettier; sem o pronto e sem e2e (a fila do assistente usa a máquina). Commit seu na branch, sem push. Sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: scripts/, eslint.config.js

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.35` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): ambiente em 3 · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente (30 dias): escopo em 3 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6 · outras delegações
- E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k484/scripts/checar-pacotes.mjs` · existe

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
