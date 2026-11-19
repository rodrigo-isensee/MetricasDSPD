Agente destino: forge:qa-engineer
Pedido: 098-acelerato-todos-os-times
Tipo: review
Branch: fix/098-vocabulario-times-novos   Base: develop   Base-sha: 35f819b8ee4a333d73206370d865afca28bf5a26
Etapa: review   Cobre: E1.34
Revisar-sha: 8b85819fdcf6528158c4e0c386f1268e76afc36d

## Objetivo
QA do vocabulário dos times novos do Acelerato (partes 1 e 2 e a volta).

## Entregar
- "E1.34 (qa-engineer): QA do vocabulário dos times novos." (E1.34)
- (E1.34, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-vocabulario (head 8b85819f). Decisões do dono de hoje no pedido 098: PADRÃO igual a NORMAL (P4, fora do S1), Q1 A, Q2 A, Q3 A, etapas parecidas A, regra de incidente. Rode um de cada vez: server/tests/acelerato-normalizador.test.ts, dominio-acelerato.test.ts, dominio-acelerato-real.test.ts, dominio-acelerato.qa.test.ts, criterios-acelerato.test.ts e packages/metricas/src/acelerato/ei-sust.test.ts (a volta acrescentou 5 chaves de categoria sem rodar dominio-acelerato.test.ts: confira a contagem). Prove por mutante (mutação temporária restaurada e conferida com git status) que: (a) PADRÃO deixar de virar P4 faz um teste cair; (b) PADRÃO entrar no S1 (escala_p verdadeiro) faz um teste cair; (c) uma espera da Q2 pausar o prazo faz um teste cair; (d) Nova GMUD deixar de ser fila inicial faz um teste cair; (e) TESTADEV444 entrar no domínio faz um teste cair. Grave docs/qa/098-vocabulario-times-novos.md na worktree com o commit 8b85819f e rode forge-check docs (cole o rc). Pode usar pnpm só para esses testes; nunca a suíte inteira. Write, git só leitura, sem commit, sem dangerouslyDisableSandbox, sem ler .env. (E3) e (E4) ficam fora. Sem commit.

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.34` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)
- revalidação (H3, R-REVIEW): na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-vocabulario leia só a saída de forge-check parecer delta sobre o seu parecer anterior (citado no Entregar); fora do domínio do parecer nada se relê

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até fd2b54254d936ecc947b76fa0a7f5f4d09359b3e2019d40251ec9e0b9bc66651 (19 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0031, ADR 0032, ADR 0023
- Erro recorrente (30 dias): etapa em 7 · evita: confira a ordem das etapas do pedido e `forge-check pr <pedido>`; marque toda etapa de outra instância do mesmo agente (D-ETAPAS)
- Erro recorrente (30 dias): base em 7 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 7 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.35, E1.36 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/098-vocabulario-times-novos` igual ao head local
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
