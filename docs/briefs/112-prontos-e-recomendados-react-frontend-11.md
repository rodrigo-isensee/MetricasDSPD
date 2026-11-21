Agente destino: forge:react-frontend
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k480-visao-geral-segmento   Base: develop   Base-sha: 33037c51219a86a8c1cea92128edfab6c0a5eb1b
Etapa: codigo   Cobre: E2.50

## Objetivo
K-480 no front, volta única: o e2e do K-466 com a frase nova do motivo, o selo sem o código nu e o teste do caso atenção.

## Entregar
- "E2.50 (react-frontend): volta única do K-480 no front (frase no e2e do K-466, selo sem o código nu, caso atenção)." (E2.50)
- (E2.50, E2) (E1) nada aqui. (E3) nada aqui. (E2) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k480 (repositório do front, branch fix/112-k480-visao-geral-segmento, head 646ddccd (outro repositório)), volta única com o que os portões pediram (UX E2.49 em docs/ux/112-k480-visao-geral-recomendados-revisao.md, review E2.47 em docs/reviews/112-k480-visao-geral-segmento.md, QA E2.48 aprovado, todos na worktree): (1) UX A1, bloqueante: e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts perto da linha 11 guarda a frase antiga do motivo; faça o spec importar a frase de web/src/features/visao-geral/textos.ts (fraseDoMotivo ou a constante) em vez de repeti-la, se o projeto do e2e permitir importar do web; se não permitir, atualize a frase literal e relate; (2) UX A2: o selo diz sem o S1 com o código nu; troque pelo nome do indicador (o mesmo do catálogo, como no item da lista) ou por sem o indicador S1 com a dica de termo, o que a tela já usar para o S1; ajuste o teste; (3) review A1: teste do caso em que a API manda atencao com o S1 sem dado: o selo segue Atenção, sem a qualificação. Os pareceres na worktree não são seus. Rode o vitest de src/features/visao-geral, src/features/exportar e src/components com 2 workers, typecheck do web e do e2e, eslint e prettier; sem o pronto, sem cobertura completa e sem e2e. Commit seu na branch só dos seus arquivos, sem push. Sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: web/src/features/visao-geral/, e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E2.50` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 7bb72ccbfb0d6532bbc1ffffdaf4c78a8ee9bf2eac29703fb43164c18fea3a4b (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E1.30, E1.31, E1.32, E1.33, E1.34, E1.35, E1.36, E1.37, E1.38, E1.39, E1.40 · outras delegações
- E1.41, E1.42, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28, E2.29, E2.30, E2.31, E2.32, E2.33, E2.34, E2.35, E2.36, E2.37, E2.38 · outras delegações
- E2.39, E2.40, E2.41, E2.42, E2.43, E2.44, E2.45, E2.46, E2.47, E2.48, E2.49 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k480/e2e/tests-api/visao-geral-sem-dado-real-k466.spec.ts` · existe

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
