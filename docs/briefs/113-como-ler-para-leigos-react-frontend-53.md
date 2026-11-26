Agente destino: forge:react-frontend
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: feature/113-eifl1-textos   Base: develop   Base-sha: 8e92fa74731b35d086bb2aae4ae28acc43e08402
Etapa: codigo   Cobre: E18.86

## Objetivo
volta única dos textos do EI-FL1 (review, QA e UX).

## Entregar
- "E18.86 (react-frontend): volta única dos textos do EI-FL1 (review, QA e UX)." (E18.86)
- (E18.86) (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E9) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. (E16) nada aqui. (E17) nada aqui. (E18) aqui, EI-FL1, volta única. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-113-eifl1 (branch feature/113-eifl1-textos, outro repositório). Repositório do front. Volta única com os três pareceres desta worktree (docs/reviews/113-eifl1-textos.md, docs/qa/113-eifl1-textos.md, docs/ux/113-eifl1-textos-revisao.md). Bloqueantes: review A1, e2e/tests/espera-invisivel-nos-paineis.spec.ts:6 com o título antigo da seção do Operacional (o e2e cai em 1280 e 375); review A2, a frase-resumo usa foi para qualquer número: foi só com 1, foram com mais (ajuste o regex de espera-invisivel.test.tsx:89); QA A1, web/src/content/termos.test.ts (lista fechada de arquivos que citam P50) falha com o (P50) novo em CartaoEI.tsx: inclua o arquivo na lista se o termo for explicado ali, ou tire o termo da frase; QA A2, o teste do QA web/src/features/espera-invisivel/qa-fl1-frase.test.tsx já mata os mutantes: mantenha-o. Recomendados de texto da UX, que entram porque o item é texto para leigo: A1 explicar uma vez coluna de compromisso; A2 e A6 devolver à nota do FL1 a regra de amostra e a leitura do limite de 50%, e trocar Exemplo inventado por Exemplo (números de ilustração); A3 escrever dias úteis com a unidade nos dois lugares da frase; A5 rótulo parte do tempo total da demanda. Review A4 (D calculado sem arredondar): calcule D com os números já arredondados que aparecem na tela. Review A3 (título no pacote de contratos do back) vira cartão. Rode vitest de src/features/espera-invisivel, src/content e semanal.test (1 worker), tsc -b do web e o e2e espera-invisivel-nos-paineis (playwright, chromium, 1 worker). Se a worktree não tiver node_modules, use os de /home/rodrigoisensee/MetricasDSPD-wt/front-113-l4 por link temporário e tire depois. Carga: a máquina é compartilhada com lotes de integração; o dono liberou a máquina: não espere a carga baixar, rode já; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Use a worktree indicada (não crie cópia nem clone). Sem commit e sem push (regra do dono neste projeto: o assistente commita o parecer e o código), sem git stash, sem dangerouslyDisableSandbox, sem ler .env, nunca abra a lista privada de colaboradores.
- arquivos: web/src/ e2e/tests/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E18.86` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até e25567a796c3e6c1ebb7ccedb928f27ac181857e386284379b4b65b583d297a7 (49 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0036, ADR 0039, ADR 0023, ADR 0020, ADR 0003, ADR 0033
- Erro recorrente (30 dias): escopo em 7 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- Erro recorrente (30 dias): base em 5 · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente (30 dias): forma em 2 · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E3.20, E3.21, E3.22, E3.23, E3.24, E3.25, E3.26, E3.27, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E5.13, E5.14, E5.15 · outras delegações
- E8.1, E8.2, E8.3, E8.4, E8.5, E8.6, E8.7, E8.8, E9.1, E9.2, E10.1, E10.2, E10.3, E10.4, E10.5, E10.6, E10.7, E10.8, E10.9, E10.10, E10.11, E10.12, E10.13, E10.14, E10.15, E10.16, E10.17, E10.18, E10.19, E10.20, E10.21, E10.22, E10.23, E10.24, E10.25, E10.26, E10.27, E10.28, E10.29, E10.30 · outras delegações
- E10.31, E10.32, E10.33, E10.34, E10.35, E10.36, E10.37, E10.38, E10.39, E10.40, E10.41, E10.42, E10.43, E10.44, E10.45, E10.46, E10.47, E10.48, E10.49, E10.50, E10.51, E10.52, E10.53, E10.54, E10.55, E10.56, E10.57, E10.58, E10.59, E10.60, E10.61, E10.62, E10.63, E10.64, E10.65, E11.1, E11.2, E11.3, E11.4, E11.5 · outras delegações
- E11.6, E11.7, E11.8, E11.9, E11.10, E11.11, E11.12, E11.13, E11.14, E11.15, E11.16, E11.17, E11.18, E11.19, E11.20, E11.21, E11.22, E11.23, E11.24, E11.25, E11.26, E11.27, E11.28, E11.29, E11.30, E11.31, E11.32, E11.33, E11.34, E11.35, E12.1, E12.2, E12.3, E12.4, E12.5, E12.6, E12.7, E12.8, E12.9, E12.10 · outras delegações
- E12.11, E12.12, E12.13, E12.14, E12.15, E12.16, E12.17, E12.18, E12.19, E12.20, E12.21, E12.22, E12.23, E12.24, E12.25, E12.26, E12.27, E12.28, E12.29, E12.30, E12.31, E12.32, E13.1, E13.2, E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E13.11, E13.12, E13.20, E13.21, E13.22, E13.23, E13.24, E13.25 · outras delegações
- E13.26, E13.27, E13.28, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E15.7, E15.8, E15.9, E15.10, E15.11, E15.12, E15.13, E15.14, E15.15, E15.16, E15.17, E15.18, E15.19, E15.20, E15.21, E15.22, E15.23, E15.24, E15.25, E15.26, E15.27, E16.1, E16.2, E16.3, E16.4, E16.5, E16.6, E16.7 · outras delegações
- E16.8, E16.9, E16.10, E16.11, E16.12, E16.13, E16.14, E16.15, E16.16, E16.17, E16.18, E16.19, E16.20, E16.21, E16.22, E16.23, E16.24, E16.25, E16.26, E16.27, E16.28, E16.29, E16.30, E16.31, E16.32, E16.33, E16.34, E17.1, E17.2, E17.3, E17.4, E17.5, E17.6, E17.7, E17.8, E17.9, E17.10, E17.11, E17.12, E18.1 · outras delegações
- E18.2, E18.3, E18.4, E18.5, E18.6, E18.7, E18.8, E18.10, E18.11, E18.12, E18.13, E18.14, E18.16, E18.17, E18.18, E18.19, E18.20, E18.21, E18.22, E18.23, E18.24, E18.25, E18.26, E18.27, E18.28, E18.29, E18.30, E18.31, E18.32, E18.33, E18.34, E18.35, E18.36, E18.37, E18.38, E18.39, E18.40, E18.41, E18.42, E18.43 · outras delegações
- E18.44, E18.45, E18.46, E18.47, E18.48, E18.49, E18.50, E18.51, E18.52, E18.53, E18.54, E18.55, E18.56, E18.57, E18.58, E18.59, E18.60, E18.61, E18.62, E18.63, E18.64, E18.65, E18.66, E18.67, E18.68, E18.69, E18.70, E18.71, E18.72, E18.73, E18.74, E18.75, E18.76, E18.77, E18.78, E18.79, E18.80, E18.81, E18.82, E18.83 · outras delegações
- E18.84, E18.85 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-113-eifl1/web/src/features/espera-invisivel/notas.ts` · existe
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
