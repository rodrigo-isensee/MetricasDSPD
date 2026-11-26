Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.12

## Objetivo
Grupo FF: front do Apontamento.

## Entregar
- "E6.12 (react-frontend): grupo FF, front do Apontamento: K-730 (P-S4-1), K-721, K-723, K-724, K-725 e K-726." (E6.12)
- (E6.12) (E5) Ordem do dono coloque para fazer e plano em /home/rodrigoisensee/pedidos-assistente/plano-correcoes-118-jarvis.md (grupo FF). Decisão do dono P-S4-1 (bloco Decisões): com 3 pessoas ou menos no recorte, o cabeçalho diz Este recorte tem N pessoas: o que se vê é o apontamento delas, não esforço nem meta; só texto. Leia a seção S4 do arquivo de triagem 118 em docs/qa (N34, N36 a N39) e o KANBAN.md. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-ff (branch fix/118-ff-apontamento, base develop do front (outro repositório)), em série, um commit por cartão: K-730 o cabeçalho com 3 pessoas ou menos (a contagem de pessoas vem da resposta da API; se não vier, diga e pare esse cartão); K-721 a frase principal do AP-TIPO e do AP-SUBGRUPO nomeia a maior fatia, inclusive a sem classificação; K-723 campos De e Até preenchidos e máximo igual ao último dia com dado; K-724 Mostrando todos os N projetos não persiste ao trocar filtro ou Limpar; K-725 o parâmetro tipo usa o mesmo formato do Operacional; K-726 o botão Copiar link não fica ao lado do aviso de não compartilhar link (ou o aviso explica). O K-722 (lentidão de 10 a 12 s) fica para um diagnóstico à parte. Nenhum número calculado no front; nada de ranking nem comparação entre pessoas. Teste por cartão. node_modules próprio (pnpm install --offline --frozen-lockfile, fora do sandbox se preciso); use pnpm exec vitest, --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; pnpm run typecheck, eslint e prettier. Apague cópias isoladas que criar. Commits locais, sem push.
- (E6.12) O K-722 fica para diagnóstico. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/features/apontamento/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.12` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-ff/web/package.json · existe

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
