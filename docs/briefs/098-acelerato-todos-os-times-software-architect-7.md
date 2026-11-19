Agente destino: forge:software-architect
Pedido: 098-acelerato-todos-os-times
Tipo: codigo
Branch: fix/098-vocabulario-times-novos   Base: develop   Base-sha: 35f819b8ee4a333d73206370d865afca28bf5a26
Etapa: codigo   Cobre: E1.35

## Objetivo
A1 do plano 098, parte de documentos: a população da Sustentação passa a ser todos os times do Acelerato, com as decisões do dono de hoje.

## Entregar
- "E1.35 (software-architect): A1 documentos: ADR 0031, support-team, linguagem ubíqua e acelerato-listas." (E1.35)
- (E1.35, E2) (E1) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/098-vocabulario (head 409cca1b; não toque em código, em acelerato-dominio.json nem nos testes). Pelo plano docs/architecture/features/098-plano.md (linha A1) e /home/rodrigoisensee/Metricas/MetricasDSPD/docs/architecture/098-d3-vocabulario.md (passo 4) e 098-de-para-categorias-etapas.md: (1) ADR 0031 (docs/architecture/adr/0031-sustentacao-todos-os-times.md), revê a D-8 e a população 'DSPD-SSSC' do briefing: todos os times das organizações 3 e 13 (decisão 6), com as decisões de hoje: PADRÃO = P4, classes das etapas (Q1, Q2), regra de incidente do dono ('incidente é só o chamado da organização DSPD Sustentação com a categoria do time e a subcategoria INCIDENTE; fora isso não é incidente'); (2) docs/especificacao/domain/support/support-team.md e docs/architecture/ddd/01-linguagem-ubiqua.md (linha Equipe de sustentação); (3) docs/architecture/fontes/acelerato-listas.md §4 a §8, §10 e §12 coerentes com o arquivo de domínio novo. Linguagem objetiva, sem nome de pessoa. Só Write e Edit, sem commit. (E3) e (E4) ficam fora. Sem commit.
- arquivos: docs/architecture/ docs/especificacao/

## Ler
- comece por `forge-check proximo 098-acelerato-todos-os-times --etapa E1.35` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/098-acelerato-todos-os-times.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 098-acelerato-todos-os-times até a82b96ed17c4dc9af246f841893a2e62d303b613fdcfc21e3965e7a0fe53e4c9 (18 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/098-acelerato-todos-os-times.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0031, ADR 0032, ADR 0023

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/fix/098-vocabulario-times-novos` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 098-acelerato-todos-os-times --branch fix/098-vocabulario-times-novos --base develop --base-sha 35f819b8ee4a333d73206370d865afca28bf5a26 --etapa codigo` · espera: rc=0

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
