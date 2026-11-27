Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.42

## Objetivo
K-711: versão de critério do S12.

## Entregar
- "E6.42 (node-backend): K-711, versão de critério datada (T2.6) para o S12 que passa a publicar reincidência." (E6.42)
- (E6.42) (E3) O K-711 (worktree /home/rodrigoisensee/MetricasDSPD-wt/k711, branch fix/118-k711-reincidencia-s12, head 09beb2ed9) passa a entregar a reincidência ao S12, e o número publicado do S12 muda. Regra inviolável do projeto: mudança de critério é registrada com data e marcada nos gráficos (T2.6). Acrescente a versão de critério datada no lugar em que o projeto registra as versões do Acelerato (siga o padrão das versões recentes do S12 e da Sustentação), com afeta S12 (e S8, se o texto do S8 também muda), descrição em linguagem simples e teste da marca. Pacotes em 0.8.0 se tocar metricas (suba os três se a develop estiver em 0.7.0) e trava de versão depois do commit. Antes de cada vitest confira uptime e só rode com o load1 abaixo de 6; --maxWorkers=1; typecheck. Apague o store temporário /home/rodrigoisensee/MetricasDSPD-wt/.pnpm-store-k711 se não for mais necessário. Commit local, sem push.
- (E6.42) Os textos do S8 e do S12 ficam para o front. (E1) (E2) (E4) nada aqui.
- arquivos: packages/metricas/src/, server/src/, changelog.d/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.42` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16 · outras delegações
- E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13, E6.14, E6.15 · outras delegações
- E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/k711/package.json · existe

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
