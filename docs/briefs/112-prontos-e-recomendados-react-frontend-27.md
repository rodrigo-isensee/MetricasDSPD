Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k516-k458-k518-preferencias   Base: develop   Base-sha: d41f972f38ba854c75cba6d6adf7b575b66ce7d4
Etapa: codigo   Cobre: E1.151

## Objetivo
Lote do front das preferências: os recomendados do K-514 e do K-445 e a decisão do dono sobre o Restaurar padrão.

## Entregar
- "E1.151 (react-frontend): lote do front K-516, K-458 e a parte do front do K-518 (preferências e marcadores)." (E1.151)
- (E1.151, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree do front /home/rodrigoisensee/MetricasDSPD-wt/front-k516-k458 (branch fix/112-k516-k458-k518-preferencias, base b37587f1 (outro repositório), install feito), três cartões nos mesmos arquivos de preferências, um commit por cartão com os seus testes. K-516 (recomendados do K-514; leia os pareceres do K-514 em docs/reviews, docs/qa e docs/ux do front): o Mostrar nesta visita da FaixaAtencao leva o foco ao link Ver código do item, com teste, e ganha as classes [@media(any-pointer:coarse)]:min-h-11 e min-w-11; o anúncio é limpo ao mostrar e fica correto com os marcadores escondidos; teste do CA-8 com cartão visível em outra seção; um e2e de teclado do Mostrar métricas da seção e a medida de 44 px com toque emulado; o timeout do beforeAll de percepcao.test.tsx sob carga; o e2e da altura do selo Atualizando a 375 px com muitos selos; o addInitScript repetido no e2e atualizando-contraste-k450. K-458 (recomendados do review E2.2 e da UX E2.4 do K-445; leia os pareceres do K-445 no front): item no fim da página e com peso de painel; rótulo dos radios de Mostrar marcadores com objeto; foco depois de ocultar com marcadores escondidos; faixa só com códigos nesse modo; âncora do cartão oculto para o link direto (CartaoMetrica.tsx perto da linha 471); teste do .catch do provedor; o teste que grava lixo passa a ler; texto de ajuda que diz que o lugar fica vazio. K-518, parte do front (decisão do dono de 21/11 19:48): o Restaurar padrão também volta a mostrar os marcadores dos cartões ocultos. Se algum recomendado pedir texto novo que a UX não deu, use o dos pareceres e diga qual escolheu. Para cada teste, o mutante que ele mata numa cópia (git archive do head numa pasta temporária, vitest --cache=false, canário), apagada no fim. Rode o vitest das pastas tocadas com 2 workers, typecheck, eslint e prettier dos arquivos tocados, e os e2e tocados uma vez com o playwright direto na porta 4399 com E2E_SEM_ALT=1. Commit na branch, sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/, e2e/tests/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.151` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 5916a3eb07ec9fab84491fe13c2c8367e57f095d59b3d0df165e77e9fdf5e342 (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0032, ADR 0034
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E1.57, E1.58, E1.59, E1.60, E1.61, E1.63, E1.69, E1.70, E1.71, E1.72, E1.73, E1.74, E1.75, E1.76, E1.77, E1.78, E1.79, E1.80, E1.81, E1.82, E1.83, E1.84, E1.85, E1.86, E1.87, E1.88, E1.89, E1.90, E1.91, E1.92, E1.93, E1.94, E1.95 · outras delegações
- E1.96, E1.97, E1.98, E1.99, E1.100, E1.101, E1.102, E1.103, E1.104, E1.105, E1.106, E1.107, E1.108, E1.109, E1.110, E1.111, E1.112, E1.113, E1.114, E1.115, E1.116, E1.117, E1.118, E1.119, E1.120, E1.121, E1.122, E1.123, E1.124, E1.125, E1.126, E1.127, E1.128, E1.129, E1.130, E1.131, E1.132, E1.133, E1.134, E1.135 · outras delegações
- E1.136, E1.137, E1.138, E1.139, E1.140, E1.141, E1.142, E1.143, E1.144, E1.145, E1.146, E1.147, E1.148, E1.149, E1.150, E1.152, E1.153, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23 · outras delegações
- E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60, E2.61, E2.62, E2.63 · outras delegações
- E2.64, E2.65, E2.66, E2.67, E2.68, E2.69 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k516-k458/web/src/features/preferencias/ProvedorPainelPreferencias.tsx` · existe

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
