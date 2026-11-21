Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k446-web-desfazer   Base: develop   Base-sha: da6fc4b1f4238eb2477763c276526f99cb789fd7
Etapa: codigo   Cobre: E1.87

## Objetivo
K-504: no web do back o cartão oculto deixa um marcador no lugar com Mostrar, e o aviso Desfazer que some em 10 s sai, como no front.

## Entregar
- "E1.87 (react-frontend): K-504, portar ao web do back o marcador do cartão oculto do K-074 F2 e tirar o aviso Desfazer com cronômetro (decisão 1 do K-446)." (E1.87)
- (E1.87, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k446-web-desfazer (branch fix/112-k446-web-desfazer, com a metade do K-446 já commitada, install feito): porte ao web do back o K-074 F2 do front, que está no repositório do front (leia em /home/rodrigoisensee/MetricasDSPD-wt/front-k465, só leitura; procure no git log do front os commits do K-074 F2 e o c580e9e (outro repositório)): o MarcadorOculto no lugar do cartão oculto (botão Mostrar, foco, mostrarNoLugar) e o ocultar gravando no padrão. Depois aplique a Decisão 1 da especificação docs/ux/110-k446-desfazer-e-mostrar.md (na worktree): sai o aviso Desfazer com MS_AVISO = 10_000 e o fixed bottom-4 de web/src/features/preferencias/ProvedorPainelPreferencias.tsx, com os critérios CA-2 a CA-5 e CA-7. Copie a solução do front, adaptada ao web do back; se o front e a especificação divergirem, siga a especificação e me diga. Testes: os que travam o comportamento antigo mudam; escreva os que provam o novo, com o mutante que cada um mata. Ajuste os e2e de e2e/tests/preferencias.spec.ts perto das linhas 120 e 127 ao comportamento novo, sem rodar o e2e inteiro: rode só esse spec uma vez com o playwright direto na porta 4396 com E2E_SEM_ALT=1. Rode o vitest das pastas tocadas com 2 workers, o typecheck do web e o eslint dos arquivos tocados; sem cobertura completa e sem pg. Não faça git add nem commit (o sandbox não deixa gravar o índice das worktrees do back); liste os arquivos. Sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/, e2e/tests/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.87` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 522fa55869e553555343f0f96a578ed3d7feb3041542c7b3abcec33ea37801ae (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0032, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E1.57, E1.58, E1.59, E1.60, E1.61, E1.63, E1.69, E1.70, E1.71, E1.72, E1.73, E1.74, E1.75, E1.76, E1.77, E1.78, E1.79, E1.80, E1.81, E1.82, E1.83, E1.84, E1.85, E1.86, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9 · outras delegações
- E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49 · outras delegações
- E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k446-web-desfazer/web/src/features/preferencias/ProvedorPainelPreferencias.tsx` · existe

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
