Agente destino: forge:tech-lead
Pedido: 111-taticas-estrategicas-e-telas
Tipo: review
Branch: feature/111-te-l5   Base: develop   Base-sha: e625462a2380a2160829fd037aebc00766cef8ce
Etapa: review   Cobre: E1.42
Revisar-sha: bf2b028871bf331061758d7286891e3f026ec0b3

## Objetivo
Delta do review do merge da develop no L5 e da troca de data da versão do E4.

## Entregar
- "E1.42 (tech-lead): delta do review do merge da develop no L5 e da data da versão do E4." (E1.42)
- (E1.42, E1) (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/te-l5 (repositório do back, branch feature/111-te-l5, head bf2b0288, merge da develop e625462a com o L1 a L3, o L4 e o K-462), leia o seu parecer docs/reviews/111-te-l5.md e revise só a resolução dos 5 conflitos (use git show --remerge-diff HEAD; o --cc sai vazio quando cada arquivo fica igual a um lado) e a troca do id e da data da versão do E4 para criterio-2026-11-21-e4-natureza-pelas-fatias-t3. Confira que o diff da branch contra a develop agora é só o L5 (git diff origin/develop...HEAD) e que o E4 continua fora do mapa real. Atualize o parecer com o head no campo commit, com Edit, citando o id novo da versão. Git só leitura, sem pnpm que escreva, sem commit, sem dangerouslyDisableSandbox, sem ler .env.

## Ler
- comece por `forge-check proximo 111-taticas-estrategicas-e-telas --etapa E1.42` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/111-taticas-estrategicas-e-telas.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- revalidação (H3, R-REVIEW): leia só o parecer delta do seu parecer de review do L5, rodando o forge-check parecer delta dentro da worktree te-l5; fora do domínio do parecer nada se relê

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 111-taticas-estrategicas-e-telas até 2fb838b1fa597b0d088a5503ee99ab3c8d65cca27b640a2fe5206c3f3d04ea0f (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/111-taticas-estrategicas-e-telas.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0003
- aplicáveis a E1.42 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-20 10:13): Q-5 (E1, E9, EI_FL3): um segmento só com todos os projetos, sem Iniciativa e Melhoria; revisto quando houver 20 projetos concluídos em 12 semanas → "A" · atributos: confere=seguro; forge=0.47.10
- Erro recorrente (30 dias): escopo em 17 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 16 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 11 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6 · outras delegações
- E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E4.19, E4.20, E4.21, E4.22, E4.23, E4.24, E4.25, E4.26, E4.27, E4.28, E4.29, E4.30, E4.31, E4.32, E4.33 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/te-l5/packages/metricas/src/core/criterios.ts` · existe
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
