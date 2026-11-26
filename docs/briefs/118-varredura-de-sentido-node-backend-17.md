Agente destino: forge:node-backend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.5

## Objetivo
Grupo BA: S4 Sem nível e sistema inativo junto.

## Entregar
- "E6.5 (node-backend): grupo BA, back da Sustentação: K-706 linha Sem nível no S4 (P-S3-1) e K-712 sistema inativo junto (P-S3-2)." (E6.5)
- (E6.5) (E5) Ordem do dono coloque para fazer e plano em /home/rodrigoisensee/pedidos-assistente/plano-correcoes-118-jarvis.md (grupo BA). Decisões do dono no bloco Decisões: P-S3-1 = 1a (S4 mantém a regra de etapa para nível, ganha a linha Sem nível com o número; os níveis publicados não mudam) e P-S3-2 (sistema marcado (inativo) e a versão ativa do mesmo nome somam numa linha só, pelo nome sem o (inativo); destaque e top 10 mudam, com versão de critério datada). Leia a seção S3 do arquivo de triagem 118 em docs/qa (N22 e N28). Na worktree /home/rodrigoisensee/MetricasDSPD-wt/ba-sust (branch fix/118-ba-sustentacao, base develop (outro repositório)), em série, um commit por cartão: K-706 o S4 devolve a linha Sem nível (chamados sem nível) com a contagem, sem mudar N1, N2, N3 e Fornecedor (contrato aditivo, pela política de mudança); K-712 a biblioteca do Acelerato junta o sistema (inativo) ao ativo do mesmo nome antes de agrupar, com versão de critério datada (T2.6) e afeta das métricas por sistema que mudam. Acelerato nunca se mistura com BusinessMap. Testes por cartão. Pacotes em 0.8.0 (suba os três se a develop estiver em 0.7.0) e trava de versão depois do commit. node_modules próprio (pnpm install --offline --frozen-lockfile, fora do sandbox se preciso; limpe node_modules/.cache/eslint se o lint acusar tipo não resolvido). Vitest dos pacotes tocados com --maxWorkers=1 e só com 3 GB ou mais na coluna available do free -g; typecheck, docs:check, prettier; não rode o pronto. Commits locais, sem push.
- (E6.5) O mês parcial das séries (K-656, K-732) fica com o B1a do 115. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: packages/metricas/src/acelerato/, packages/contratos/src/, changelog.d/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.5` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 15 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 8 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 4 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/ba-sust/package.json · existe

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
