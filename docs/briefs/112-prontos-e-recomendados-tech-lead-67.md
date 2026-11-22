Agente destino: forge:tech-lead
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: docs/112-l4-readme-praticas   Base: develop   Base-sha: fece0281e3306cdf4ab3e7afcc4c730fa3aeb604
Etapa: codigo   Cobre: E1.156

## Objetivo
Lote L4: README com o passo a passo de computador novo, a regra de prova de banco nas práticas e a avaliação das branches antigas com a lista para o dono.

## Entregar
- "E1.156 (tech-lead): lote L4, K-137, K-331, K-125 e a parte de práticas do K-301." (E1.156)
- (E1.156, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/l4-docs-tl (branch docs/112-l4-readme-praticas, base fece0281), só documentação, um commit por cartão é do assistente: K-137, no README.md da raiz, o checklist de computador novo: Docker, .env (só o nome dos arquivos de exemplo, nunca valores), pnpm install, playwright install-deps (com sudo, feito pelo dono), entrar no grupo docker antes de abrir o Claude Code; confira cada passo nos scripts e docs do projeto. K-301, parte de documentação: registre em docs/engineering/praticas.md a regra do dono de 2026-11-12 10:09 (prova de banco é o CI do PR; teste de banco local fora do sandbox só por comando fixo do projeto autorizado uma vez pelo dono; nunca com .env nem base real); a regra de permissão do settings e o job de banco são do dono e não entram aqui, só ficam descritos como proposta. K-331 e K-125: examine sem alterar as branches fix/k313-k307-web, feature/077-l7-sust-real, fix/k174-docs-contratos-carga e feature/087-k215-recorte-sust (K-331) e feature/011-metricas-tambem-back e feature/011-fase2-back (K-125, que só existem em remotes/github), compare com a develop (git log e git diff contra origin/develop) e escreva em docs/engineering/112-branches-antigas.md, para cada uma, se o conteúdo já está na develop, se vira PR ou se pode ser descartada, com a prova; apagar é do dono. Não apague, não faça push nem merge de nenhuma delas. Rode o docs:check se houver node_modules; se não houver, diga. Sem commit (o assistente commita), sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: README.md, docs/engineering/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.156` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 5916a3eb07ec9fab84491fe13c2c8367e57f095d59b3d0df165e77e9fdf5e342 (6 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0032, ADR 0034
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 16 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E1.52, E1.53, E1.54, E1.55, E1.56, E1.57, E1.58, E1.59, E1.60, E1.61, E1.63, E1.69, E1.70, E1.71, E1.72, E1.73, E1.74, E1.75, E1.76, E1.77, E1.78, E1.79, E1.80, E1.81, E1.82, E1.83, E1.84, E1.85, E1.86, E1.87, E1.88, E1.89, E1.90, E1.91, E1.92, E1.93, E1.94, E1.95 · outras delegações
- E1.96, E1.97, E1.98, E1.99, E1.100, E1.101, E1.102, E1.103, E1.104, E1.105, E1.106, E1.107, E1.108, E1.109, E1.110, E1.111, E1.112, E1.113, E1.114, E1.115, E1.116, E1.117, E1.118, E1.119, E1.120, E1.121, E1.122, E1.123, E1.124, E1.125, E1.126, E1.127, E1.128, E1.129, E1.130, E1.131, E1.132, E1.133, E1.134, E1.135 · outras delegações
- E1.136, E1.137, E1.138, E1.139, E1.140, E1.141, E1.142, E1.143, E1.144, E1.145, E1.146, E1.147, E1.148, E1.149, E1.150, E1.151, E1.152, E1.153, E1.154, E1.155, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20 · outras delegações
- E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38, E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49, E2.50, E2.51, E2.52, E2.53, E2.54, E2.55, E2.56, E2.57, E2.58, E2.59, E2.60 · outras delegações
- E2.61, E2.62, E2.63, E2.64, E2.65, E2.66, E2.67, E2.68, E2.69 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/l4-docs-tl/README.md` · existe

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
