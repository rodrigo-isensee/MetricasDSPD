Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.51

## Objetivo
Volta única do grupo FD.

## Entregar
- "E6.51 (react-frontend): volta única do grupo FD pelo QA E6.39 e pelo review E6.38." (E6.51)
- (E6.51) (E5) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-fd (branch do grupo FD, head 645dd6d (outro repositório) sobre a develop do front b4c8465 (outro repositório)). Leia o QA docs/qa/118-fd.md e o review docs/reviews/118-fd.md (na worktree, sem commit: leve os dois no seu commit). Volta única: QA A1 (bloqueante) teste do texto da faixa Atenção do K-729 em web/src/features/tatico/TaticoPage.tsx:42 (voltar para com escopo crescido tem de derrubar um teste); QA A2 (bloqueante) teste do prefixo N projetos com frentes no escopo do K-736 no T9 (CartaoT9.tsx:31; remover o prefixo tem de derrubar um teste); review A1 o Como ler do E4 (complementares/notas.ts:166) ainda diz projetos abertos, troque pela palavra da ES5; review A2 o e2e intensivo-sistemico.spec.ts:323 conta só as linhas com o escopo cresceu N% e deixa de fora o projeto sem frente original: alinhe a contagem e os textos do comentário e da mensagem. O A3 do review (T2 esconde o SLE abaixo de 20) fica fora: é o cartão K-756. Decisões do dono que valem: P-S2-1 = 1a (texto só) e 7a. Rode os mutantes dos dois testes novos antes de entregar. Vitest só com load1 abaixo de 9, num laço de espera, --maxWorkers=1; typecheck, eslint e prettier --check no diff contra b4c8465 (outro repositório). Commit local, sem push.
- (E6.51) O K-756 fica fora. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/features/tatico/, web/src/features/complementares/, e2e/tests/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.51` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até 8c3ea1f1f6a03ffda55cc8a7efddb40caecf73ce6816767958921c4cfae1c845 (20 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0023, ADR 0029
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45, E6.46, E6.47, E6.48, E6.49, E6.50, E6.52 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-fd/web/package.json · existe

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
