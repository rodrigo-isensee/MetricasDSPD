Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.6

## Objetivo
Grupo FE: front da Sustentação.

## Entregar
- "E6.6 (react-frontend): grupo FE, front da Sustentação: K-717, K-709, K-710, K-715 e K-716." (E6.6)
- (E6.6) (E5) Ordem do dono coloque para fazer e plano em /home/rodrigoisensee/pedidos-assistente/plano-correcoes-118-jarvis.md (grupo FE). Leia a seção S3 do arquivo de triagem 118 em docs/qa (N25, N26, N31, N32), o diagnóstico docs/tecnica/118-k705-diagnostico.md (P-705-4) e o KANBAN.md. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-fe (branch fix/118-fe-sustentacao, base develop do front (outro repositório)), em série, um commit por cartão: K-717 tirar do EI-SUST a frase 100% fora da nossa gestão / a discussão é de fila (o resto do K-705 vem depois); K-709 o S1 mostra o primeiro atendimento numa unidade legível e o eixo sem 22.000%; K-710 a Visão geral da Sustentação diz a janela que mostra; K-715 a âncora do Resumo abre o S1 quando ele está recolhido; K-716 chamados contra incidentes e a frase todas as naturezas do S7 alinhados ao que o cartão conta. O K-714 (equipes vazias no filtro) fica de fora até o diagnóstico. Só apresentação e texto, nenhum número calculado no front; Acelerato e BusinessMap nunca se misturam. Teste por cartão. node_modules próprio (pnpm install --offline --frozen-lockfile, fora do sandbox se preciso; limpe node_modules/.cache/eslint se o lint acusar tipo não resolvido). Vitest dos arquivos tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; pnpm run typecheck, eslint e prettier. Commits locais, sem push.
- (E6.6) O K-714 e o resto do K-705 ficam para depois. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/features/sustentacao/, web/src/features/visao-geral/, web/src/features/espera-invisivel/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.6` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-fe/web/package.json · existe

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
