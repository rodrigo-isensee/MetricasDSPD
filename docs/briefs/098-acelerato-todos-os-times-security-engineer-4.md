Agente destino: forge:security-engineer
Pedido: 098-acelerato-todos-os-times
Tipo: review
Branch: fix/098-a2-rotulos-origem   Base: develop   Base-sha: 5c3135314bb867afbf72ecf1a99aaab1bb6ed683
Etapa: review   Cobre: E1.33
Revisar-sha: c3cba39dc78fb5e60b596eb5a06287df91fd1594

## Objetivo
Segurança do vocabulário dos times novos: lista de nomes de domínio (gatilho dados-pessoais do plano 098).

## Entregar
- "E1.33 (security-engineer): segurança do vocabulário dos times novos." (E1.33)
- (E1.33, E2) (E1) nada aqui. (E2) A branch revisada é fix/098-vocabulario-times-novos, head 409cca1b (outro repositório), na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-vocabulario (a branch deste selo é só carimbo). Revise a lista nova de docs/architecture/fontes/acelerato-dominio.json (categorias, prioridades, etapas) contra a regra do CLAUDE.md e do plano 098: nenhum valor é nome de pessoa, e-mail ou nome de cliente; a allow-list segue fechada; nada de credencial. Grave docs/security/098-vocabulario-times-novos.md na worktree com o commit 409cca1b (outro repositório). Só leitura e Write, sem commit, sem ler .env. (E3) e (E4) ficam fora. Sem commit.

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.33` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até a82b96ed17c4dc9af246f841893a2e62d303b613fdcfc21e3965e7a0fe53e4c9 (18 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032, ADR 0023
- Erro recorrente (30 dias): forma em 6 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente (30 dias): base em 4 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): escopo em 2 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)
- bloco `## Achados`: uma linha por achado, `- A<n> (bloqueante|recomendado) <arquivo>:<linha> · <texto>`, texto até 300 caracteres; sem achado, sem o bloco (nada de "nenhum"); não há gravidade "informativo"

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.34 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/098-a2-rotulos-origem` igual ao head local
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR
- PQ-N (cmd): `forge-check docs` · espera: rc=0

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
