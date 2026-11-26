Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.25

## Objetivo
Volta única do grupo FE.

## Entregar
- "E6.25 (react-frontend): volta única do grupo FE pelo review E6.19, QA E6.20 e UX E6.21." (E6.25)
- (E6.25) (E5) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-fe (branch fix/118-fe-sustentacao, head 42ee92e (outro repositório)), leia o review docs/reviews/118-fe.md e o QA docs/qa/118-fe.md (na worktree) e a UX docs/ux/revisoes/118-fe.md (neste repositório MetricasDSPD). Volta única: review A1 (bloqueante) 6 erros TS18048 de tipo em sustentacao.test.tsx:462-470 (o pnpm run typecheck tem de sair 0); review A2 (bloqueante) reverter o commit do K-716 (git revert 42ee92e (outro repositório), sem reescrever histórico): a frase todas as naturezas do S7 está certa pela DECISÃO DO DONO 15b de 23/11 (pedido 113) e pelo cálculo do back (s7.ts); o erro foi do brief do Jarvis; QA A1 (bloqueante) a Visão geral não pode pôr o Estratégico sob Fluxo (últimas 12 semanas): a janela dele é de 12 meses (visaoGeral.ts f12m); dê a cada nível o rótulo da sua janela; QA A2 teste da fronteira de 999% contra 1.000% e do eixo em vezes o alvo no S1; UX A1 o Como ler do EI-SUST não pode dizer que o cartão não separa fila de espera do solicitante, se a composição já separa; review A3 testes do ramo da âncora com o cartão já aberto e de hash que não é cartão grande. Use pnpm exec vitest das pastas tocadas e dos testes que usam Recolhidos, --maxWorkers=1 (3 GB ou mais livres); pnpm run typecheck, eslint e prettier --check no diff inteiro contra a develop do front b4c8465 (outro repositório). Apague cópias isoladas. Commits locais, sem push.
- (E6.25) O K-716 sai do grupo; chamados contra incidentes vira cartão do back. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/features/sustentacao/, web/src/features/visao-geral/, web/src/features/espera-invisivel/, web/src/components/ui/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.25` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até a7c7998f09a8a4c93c9a078566b336664a30b7182d5374ec2ade833eac11c600 (17 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21 · outras delegações
- E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13, E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19 · outras delegações
- E6.20, E6.21, E6.22, E6.23, E6.24 · outras delegações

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
