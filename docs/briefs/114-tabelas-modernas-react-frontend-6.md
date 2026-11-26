Agente destino: forge:react-frontend
Pedido: 114-tabelas-modernas
Tipo: codigo
Branch: feature/114-l1-linhas-visiveis   Base: develop   Base-sha: c41d51b99a0e2d76c700210be6b91851851d5e7b
Etapa: codigo   Cobre: E2.11

## Objetivo
L3 das tabelas: visual moderno, com recomendados do L2.

## Entregar
- "E2.11 (react-frontend): L3 das tabelas, visual moderno, na mesma branch do L1 e do L2, com os recomendados baratos do L2." (E2.11)
- (E2.11) Siga a linha L3 da tabela de lotes de docs/architecture/114-tabelas-modernas.md e a seção 11 (regra nova de tamanho: F6 sem variação, chunk ui até 16,5 KB no fim do L3, não tocar módulos do carregamento inicial: termos.ts, Dica, Botao, ErroPagina, shell), e a especificação de UX docs/ux/114-tabelas-modernas.md (neste repositório MetricasDSPD). Decisões do dono P-114-1 = 1b com as condições do time: nas tabelas com pessoa (comPessoa) nada de barra, posição nem destaque (CA-15), com teste. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1 (branch feature/114-l1-linhas-visiveis, head c924748 (outro repositório), com o L1 e o L2 aprovados em review, QA e UX). Inclua os recomendados baratos do L2 no mesmo arquivo: review A1 célula vazia em coluna numérica vai ao fim, A2 documentar que data deve ser ISO, A3 teste do sufixo ordenada por X do rodapé (igual ao QA A2 e à UX A3); UX A1 aviso no anúncio do leitor de tela, A2 aria-label do botão, A4 ordem volta ao padrão se a coluna sair; QA A1 teste nomeado do CA-14. Traga o size antes e depois (F6 e chunk ui), medido. Vitest só dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; typecheck, eslint e prettier dos arquivos tocados; não rode a suíte inteira nem o pronto. Commit local na branch, sem push.
- (E2.11) L4 e L5 ficam para depois. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/components/ui/, docs/tecnica/tabela-dados.md

## Ler
- comece por `forge-check proximo 114-tabelas-modernas --etapa E2.11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/114-tabelas-modernas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- cópia só sua (novo) (CLONE-NOME-UNICO): `/home/rodrigoisensee/Metricas/MetricasDSPD/.forge/wt/114-l1-linhas-visiveis-react-frontend`, criada com `forge-copia clone /home/rodrigoisensee/Metricas/MetricasDSPD/.forge/wt/114-l1-linhas-visiveis-react-frontend --branch feature/114-l1-linhas-visiveis --papel react-frontend` e o --origem do repositório (no Forge, worktree no lugar de clone); nunca a cópia de outro agente

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 114-tabelas-modernas até 0bdff321f7f4e38ab8747c441ab36892fbd56c9a36f904e3a9a81a27946ffc03 (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/114-tabelas-modernas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-114-l1/web/package.json · existe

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
