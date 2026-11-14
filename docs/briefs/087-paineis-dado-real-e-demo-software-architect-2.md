Agente destino: forge:software-architect
Pedido: 087-paineis-dado-real-e-demo
Tipo: codigo
Branch: docs/087-k215-desenho   Base: develop   Base-sha: b57d68c8bfa1b84e14390a63ed690784d4cf07a5
Etapa: codigo   Cobre: E3.7

## Objetivo
O texto que explica o recorte da Sustentação (organização, tipo de chamado e equipes) deve vir do dado vigente, não de constantes. Desenhar o contrato e a divisão do trabalho antes de implementar.

## Entregar
- "E3.7 (software-architect): K-215, desenho do contrato do back-end para o texto do recorte da Sustentação (organização, tipo e equipes vigentes do ref_dominio do Acelerato, depois do K-287), com o que reaproveitar do front parcial da feature/087-k215-recorte-sust; na branch docs/087-k215-desenho." (E3.7)
- (E3.7, E3) K-215, desenho curto, na worktree /home/rodrigoisensee/Metricas/MetricasDSPD-041, branch docs/087-k215-desenho (da develop atual, só local). Hoje o texto do recorte da Sustentação (que organização, que tipo de chamado e que equipes o painel considera) é parte fixo na web e parte de uma constante do back-end; o cartão pede que venha do ref_dominio do Acelerato (o que está vigente). Depois do K-287 (ids da Sustentação por slug, PR 401) e do pedido 098 (todos os times), leia o que já existe: o ref_dominio do Acelerato e o ac:ref-sync, opcoesFiltro acelerato no server, a tela da Visão da Sustentação na web e o front parcial da branch feature/087-k215-recorte-sust (leia por git show origin/feature/087-k215-recorte-sust; não altere a branch). Desenhe: de onde vem cada parte do texto, o contrato (campo novo ou rota existente; compatível ou não; docs/contratos e packages/mock se tocar), o que do front parcial se aproveita, e a divisão entre node-backend e react-frontend com a ordem e as provas. A função textoEquipes do front parcial supõe a marca comum pela primeira palavra do primeiro nome: se o texto depender disso, escreva como pergunta ao dono, não decida. Nada de dado de pessoa. Grave em docs/architecture/087-k215-desenho.md. Seu papel não tem shell: grave o arquivo pela ferramenta Write e o Jarvis pede o commit a outro papel. Não implemente.
- arquivos: docs/architecture/087-k215-desenho.md

## Ler
- comece por `forge-check proximo 087-paineis-dado-real-e-demo` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/087-paineis-dado-real-e-demo.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 087-paineis-dado-real-e-demo até be10df0bf5c2c93c635e2a1ce28ff3ca65247e70d68ec2bb5a730fb8f49e4065 (3 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/087-paineis-dado-real-e-demo.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0013

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (tech-l…" · outra
- "E2.1 (node-b…" · outra
- "E2.2 (react-…" · outra
- "E2.3 (node-b…" · outra
- "E3.1 (react-…" · outra
- "E3.2 (node-b…" · outra
- "E3.3 (softwa…" · outra
- "E3.4 (tech-l…" · outra
- "E3.5 (qa-eng…" · outra
- "E3.6 (tech-l…" · outra
- "E4.1 (devops…" · outra
- "E4.2 (tech-l…" · outra
- "E4.3 (qa-eng…" · outra
- "E4.4 (securi…" · outra
- "E4.5 (tech-l…" · outra
- "E4.6 (node-b…" · outra
- "E4.7 (tech-l…" · outra
- "E4.8 (qa-eng…" · outra
- "E4.9 (securi…" · outra
- "E4.10 (devops…" · outra
- "E4.11 (tech-l…" · outra
- "E4.12 (tech-l…" · outra
- "E5.1 (tech-l…" · outra
- "E6.1 (dono…" · outra
- "E6.2 (agile-…" · outra
- "E7.1 (node-b…" · outra
- "E7.2 (securi…" · outra
- "E7.3 (tech-l…" · outra
- "E7.4 (qa-eng…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/Metricas/MetricasDSPD-041/docs/architecture/087-k215-desenho.md`

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
