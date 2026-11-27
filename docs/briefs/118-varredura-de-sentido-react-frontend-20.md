Agente destino: forge:react-frontend
Pedido: 118-varredura-de-sentido
Tipo: codigo
Etapa: codigo   Cobre: E6.61

## Objetivo
Grupo FC: K-690, K-688 e K-685.

## Entregar
- "E6.61 (react-frontend): grupo FC, layout e rótulos do front: K-690, K-688 e K-685 (o K-686 fica para depois do K-621 na develop)." (E6.61)
- (E6.61) (E5) Worktree /home/rodrigoisensee/MetricasDSPD-wt/front-fc (branch fix/118-fc-layout-rotulos, saída da develop do front 0ac6217 (outro repositório), sem node_modules: use um link temporário para o de /home/rodrigoisensee/MetricasDSPD-wt/front-115-textos-tatico e remova no fim). Defeitos da triagem docs/qa/118-exploratorio-triagem.md (neste repositório MetricasDSPD; leia N7, N10 e N12 e as linhas S1-20, S1-21, S1-25 e S1-26), um commit por cartão: K-690 (N12) a 375 px o aviso Período de ajuste vira coluna de 57 px: o aviso tem de quebrar sem rolagem horizontal; K-688 (N10) rótulos cortados e com o id interno da coluna entre parênteses no O19, no O1 e no BLOQUEADOS: rótulo legível inteiro ou dica ao passar o mouse e ao focar, sem o número interno (se o número vier no nome dado pelo servidor, diga e não mexa no back); K-685 (N7) a regra tem cartão sem dado real é diferente em três lugares: o cabeçalho conta todos os cartões com o selo Sem dado real (núcleo e complementares) e o Operacional não diz Nada pede atenção quando há cartão sem dado real, como a Visão geral já faz (uma regra só, num lugar só). Teto de 150 linhas de produção por cartão. Teste por cartão que caia sem o conserto; rode os mutantes das guardas novas. Vitest só com load1 abaixo de 9, num laço, --maxWorkers=1 (lotes rodam na máquina à noite); typecheck, eslint e prettier no diff. Commits locais, sem push.
- (E6.61) O K-686 fica para depois do K-621. (E1) (E2) (E3) (E4) nada aqui.
- arquivos: web/src/

## Ler
- comece por `forge-check proximo 118-varredura-de-sentido --etapa E6.61` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/118-varredura-de-sentido.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 118-varredura-de-sentido até b7e4ab602805407467b2441dd55be3f7a669ad2931bf116403b27c72336e4f2c (21 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/118-varredura-de-sentido.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0020, ADR 0023, ADR 0029
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E2.1, E2.2, E3.1, E3.2, E3.3, E3.4, E3.5, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E4.7, E4.8, E4.9, E4.10, E4.11, E4.12, E4.13, E4.14, E4.15, E4.16, E4.17, E4.18, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14 · outras delegações
- E5.15, E5.16, E5.17, E5.18, E5.19, E5.20, E5.21, E5.22, E5.23, E5.24, E5.25, E5.26, E5.27, E5.28, E5.29, E5.30, E5.31, E5.32, E5.33, E5.34, E5.35, E5.36, E5.37, E5.38, E5.39, E5.40, E5.41, E6.1, E6.2, E6.3, E6.4, E6.5, E6.6, E6.7, E6.8, E6.9, E6.10, E6.11, E6.12, E6.13 · outras delegações
- E6.14, E6.15, E6.16, E6.16b, E6.17, E6.18, E6.19, E6.20, E6.21, E6.22, E6.23, E6.24, E6.25, E6.26, E6.27, E6.28, E6.29, E6.30, E6.31, E6.32, E6.33, E6.34, E6.35, E6.36, E6.37, E6.38, E6.39, E6.40, E6.41, E6.42, E6.43, E6.44, E6.45, E6.46, E6.47, E6.48, E6.49, E6.50, E6.51, E6.52 · outras delegações
- E6.53, E6.54, E6.55, E6.56, E6.57, E6.58, E6.59, E6.60 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): test -e /home/rodrigoisensee/MetricasDSPD-wt/front-fc/web/package.json · existe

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
