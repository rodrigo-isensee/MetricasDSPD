Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-dica-total   Base: develop   Base-sha: a7716db93f214c3dee78dccf3f34f4eab21ba01d
Etapa: codigo   Cobre: E17.1

## Objetivo
K-604, dica das barras empilhadas com o total primeiro.

## Entregar
- "E17.1 (react-frontend): K-604, dica das barras empilhadas com o total primeiro." (E17.1)
- (E17.1) (E17) aqui. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. (E18) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-dica (branch feature/113-dica-total) (outro repositório: o front, base gitlab-front/develop a46d8477 (outro repositório); links de node_modules para front-if-d5). Correção do dono (21:35): nos gráficos de barras empilhadas (O7 Entrada x saída por tipo, com E e S por mês; O4 empilhado; S3; e os demais empilhados), a dica ao passar o mouse, no toque e no foco do teclado mostra PRIMEIRO o total da coluna (exemplo: out/2026 - Entrada: 132 cards) e logo abaixo a quantidade de cada tipo como hoje, na ordem e nas cores da legenda. Na barra do mês em andamento, o total diz que o mês está em andamento. O mesmo conteúdo vai para o leitor de tela (rótulo acessível e tabela equivalente). O total é a soma dos valores já recebidos da API para aquela coluna (sem cálculo novo de métrica). Faça no componente comum de barras (web/src/components/charts/Barras.tsx ou a dica dele) para valer em todos os empilhados; unidade em palavras (cards, chamados). Testes de componente (total, ordem, em andamento, acessível) e dos cartões O4, O7 e S3; typecheck do web rc 0 e vitest --maxWorkers=2 com cobertura de components/charts antes de entregar. Não rode o pronto nem e2e. Não commite. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/components/charts/, web/src/features/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E17.1` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 772f507f9b5f96aad9a36462e4df444a4c0766a2ab7c91cd2b0cbd301a764cae (24 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0020, ADR 0039
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E8.8 · outras delegações
- E9.1, E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E10.6, E10.7, E10.8, E10.9, E10.10, E10.11, E10.12, E10.13, E10.14, E10.15, E10.16, E11.1, E11.2, E12.1, E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E13.11, E13.12 · outras delegações
- E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E15.7, E15.8, E15.9, E15.10, E15.11, E15.12, E15.13, E16.1, E16.2, E16.3 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-dica/web/src/components/charts/Barras.tsx` · existe
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
