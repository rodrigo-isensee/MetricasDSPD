Agente destino: forge:qa-engineer
Pedido: 098-acelerato-todos-os-times
Tipo: review
Branch: fix/110-bl5-diag-trava   Base: develop   Base-sha: d6b64938bd2c9b52e734432ce198a1215f6154f4
Etapa: review   Cobre: E1.42
Revisar-sha: e678068882bde4ec0451f15dde526bbcee9824e2

## Objetivo
QA do B1 (o A7 da 0042 do T8 já resolvido pela develop).

## Entregar
- "E1.42 (qa-engineer): QA do B1 (o A7 da 0042 do T8 já resolvido pela develop)." (E1.42)
- (E1.42, E2) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) A branch testada é feature/098-b1-nomes-times, head d6d823fa (outro repositório), na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-b1 (a branch deste selo é só carimbo; a worktree tem node_modules). Leia o seu parecer anterior do B1 em docs/qa/ (reprovado só pelo A7: faltava a 0042 do T8, que agora está na develop) e teste o delta. Rode, um de cada vez, em server/: migracoes.estatico.test.ts, nomes-times.test.ts e cli.test.ts; os pg nomes-times.pg e referencia-times.pg já deram rc 0 pelo assistente (19 e 12 testes). Prove por mutante (restaurado com git show HEAD:<arquivo> > <arquivo> e conferido com git status; nunca git stash) que voltar a migração para o número 0043 faz o teste de ordem cair. Atualize o parecer na worktree com o head no campo commit. Write, git só leitura, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.42` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até fd2b54254d936ecc947b76fa0a7f5f4d09359b3e2019d40251ec9e0b9bc66651 (19 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0031, ADR 0032, ADR 0023
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/110-bl5-diag-trava` igual ao head local
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
