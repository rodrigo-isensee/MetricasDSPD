---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-o1-sem-limite
commit: 28debbd6e63f3bf5164249a49284fc5d298b7bf7
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA - O1 sem limite definido no front (K-622, E3.29)

Diff `4bcb89d..243e9fc` (1 commit: `CartaoO1.tsx` e `diaria.test.tsx`). Sem PR: a suíte inteira fica para o CI; não afirmo CI verde. Tudo rodou numa cópia por `git archive` do head (em `mktemp -d`, `node_modules` por link dos de `front-113-l4`), com 2 workers; a worktree não foi tocada.

## Execução

- `vitest run src/features/operacional --maxWorkers=2`: 19 arquivos, 255 testes, todos passam.
- Sonda descartável (não entra no repositório) com 5 situações, lendo o texto do cartão:
  - limite 0, sem filtro (48 equipes): número grande 5, frase "Sem limite definido para todas as equipes do recorte" visível, sem "Dias dentro do limite", sem "Dias acima do limite", sem série "Limite" nem faixa; resumo de leitor de tela: "Hoje há 5 itens em progresso. Sem limite definido para todas as equipes do recorte, 0 deles bloqueados."
  - limite 0, filtro de uma equipe (com `porColuna`): mesma frase; colunas dizem "(limite não definido)". Ver A1.
  - limite ausente (`undefined`): cai no mesmo ramo sem limite, sem quebrar (o contrato exige número; só a fonte fixa de teste deixa passar).
  - limite 0 com `statusMeta: fora`: o cartão mostra a frase de sem limite; nenhuma contradição de status no texto.
  - limite 13 (com limite): continua "limite 13", "Dias dentro do limite", série e faixa; sem regressão.
- Leitor de tela: a frase aparece no resumo (`leitura-O1`), no texto completo do número grande e no parágrafo visível; o rótulo visível não repete "limite 0". Ver A2 (repetição).
- e2e que citem o O1 (não rodei: exige servidor e navegador; análise do que a mudança pode quebrar):
  - `b12-fluxo.spec.ts` OP-09 exige "Dias dentro do limite: k de n": só quebra se o mock devolver limite 0; o gerador do `@metricas-dspd/mock` usa limite 14 por equipe, então não quebra.
  - OP-07 exige "Limite somado de N equipes" sem filtro: o ramo sem filtro não mudou; não quebra.
  - OP-01, NAV-07, FIL-12, ST-03, `atualizando-contraste-k450`, `catalogo-busca-k074-f6b` e `bloqueio-sem-dado-065` (Q65-02): só ordem, âncora, presença ou bloqueados; não dependem do texto de limite. Nenhum quebra pela análise; o CI confirma.

## Mutantes (cópia, só `CartaoO1.tsx`, rodando `diaria.test.tsx` e `ramos.test.tsx`)

| Mutante | Resultado |
| --- | --- |
| M1 `limite > 0` vira `>= 0` | morreu |
| M6 "Dias acima do limite" sempre visível | morreu |
| M7 / M9 tira a frase do resumo / do texto completo | morreu |
| M8 troca o texto da frase | morreu |
| M2 parágrafo `o1-sem-limite` sempre visível (também com limite) | sobreviveu |
| M3 série traz o ponto `limite` mesmo sem limite | sobreviveu |
| M4 série "Limite" sempre desenhada | sobreviveu |
| M5 faixa "WIP acima do limite" sempre desenhada | sobreviveu |

## Critério -> teste -> resultado

| Obrigação (pedido, E3.27, K-622) | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| Sem limite: frase "Sem limite definido para todas as equipes do recorte", nunca "limite 0" nem "0 de 0" | `diaria.test.tsx` "sem limite configurado..." | limite = 0 | ok |
| Sem limite: sem "Dias dentro" nem "Dias acima do limite" | mesmo teste | limite = 0 | ok |
| Leitor de tela diz a frase | mesmo teste (`leitura-O1`, `o1-wip-hoje`) | limite = 0 | ok |
| Com limite: nada muda | "com limite..." e `ramos.test.tsx` | limite > 0 | ok |
| Sem limite: sem linha "Limite" nem faixa no gráfico | nenhum (M3 a M5 sobrevivem) | limite = 0 | sem teste |
| Com limite: frase de sem limite ausente | nenhum (M2 sobrevive) | limite > 0 | sem teste |
| Limite ausente / filtro de uma equipe com limite 0 | só a sonda descartável | limite ausente; 1 equipe | sem teste no repositório |

Vermelho antes do verde: o teste mudado já falha no código anterior por construção (exige `o1-sem-limite` e a frase nova, que `4bcb89d` não tem); não rodei `4bcb89d` à parte.

## Revalidação da volta (E3.32): `243e9fc6..28debbd6`

Delta: `CartaoO1.tsx` e `diaria.test.tsx`. Cópia por `git archive 28debbd6` em `mktemp -d`, `node_modules` por link, 2 workers; a worktree não foi tocada. Sem PR: não afirmo CI verde. As tabelas e a execução acima são da 1.ª rodada (head `243e9fc6`); valem hoje as de abaixo.

- `vitest run src/features/operacional --maxWorkers=2`: 19 arquivos, 257 testes, todos passam.
- Achados da 1.ª rodada:
  - A1 (frase "para todas as equipes" com uma equipe; "Limite somado" ao lado de "Sem limite"): resolvido. Com `porColuna` a frase diz "Sem limite definido para esta equipe"; "Limite somado" só aparece com limite > 0.
  - A2 (frase 3 vezes para leitor de tela): resolvido. Passa a 2 (resumo `leitura-O1` e parágrafo visível); o texto completo do número grande não a traz.
  - A3 (mutantes M2 a M5 vivos): resolvido, ver tabela.
- Mutantes (cópia, só `CartaoO1.tsx`, rodando `diaria.test.tsx` e `ramos.test.tsx`):

| Mutante | Resultado | Teste que mata |
| --- | --- | --- |
| M2 parágrafo `o1-sem-limite` sempre visível | morreu | "com limite: o número grande é o WIP de hoje..." |
| M3 série traz o ponto `limite` sem limite | sobreviveu, equivalente | `SerieLinhas` só lê `valores[s.chave]` das séries e faixas; sem série nem faixa `limite`, o valor extra não chega à tela nem à tabela |
| M4 série "Limite" sempre desenhada | morreu | "sem limite configurado..." (`queryAllByText('Limite')` vazio) |
| M5 faixa "WIP acima do limite" sempre desenhada | morreu | "sem limite configurado..." |
| M10 "Limite somado" sem exigir `temLimite` | morreu | "sem limite e sem filtro..." |
| M11 frase "esta equipe" some | morreu | "sem limite com uma equipe..." |

- Sonda das 5 situações (teste descartável na cópia, apagado; lê o texto do cartão):
  - limite 0, sem filtro (48 equipes): resumo "Hoje há 5 itens em progresso, 0 deles bloqueados. Sem limite definido para todas as equipes do recorte."; sem "Dias dentro", "Dias acima", "Limite somado", série "Limite" nem faixa; sem "limite 0" nem "0 de 0".
  - limite 0, uma equipe (`porColuna`): "Sem limite definido para esta equipe", demais igual. O texto "(limite não definido)" por coluna não apareceu no `textContent` desta sonda (rótulo do gráfico de barras); não é do delta e não foi tema da volta.
  - limite ausente (`undefined`): mesmo ramo sem limite, sem quebrar.
  - limite 0 com `statusMeta: fora`: frase de sem limite; sem contradição de status.
  - limite 13 com 48 equipes: "limite 13", "Dias dentro do limite", "Limite somado de 48 equipes", série "Limite" e faixa presentes; sem regressão.

Parecer: aprovado. A1 a A3 resolvidos; nenhum achado aberto.
