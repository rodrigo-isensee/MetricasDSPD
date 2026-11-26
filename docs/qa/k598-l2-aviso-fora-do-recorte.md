---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k598-aviso-sssc
commit: 9d6cf5feea607b404889bfe9363454288361b5b0
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# Parecer de QA - K-598 L2, aviso dos chamados fora do recorte na Sustentação (E18.135)

Diff `9680140..9d6cf5f`: `AvisoForaDoRecorte.tsx` (novo), uma linha em `VisaoSustentacao.tsx` e o teste do autor `aviso-fora-do-recorte.test.tsx`. Obrigações vêm da decisão 8a do pedido (o painel diz quantos chamados ficaram fora do recorte); não há especificação de UX com `CA-n`. Teste do autor lido depois do código, sem independência.

- ci: sem PR para a branch; o CI do head não existe. Review e QA não aprovam sem o CI do head verde: o PR em rascunho é pedido ao autor. Local, rodei só os testes afetados e os mutantes.

## Execução

- vitest `src/features/sustentacao` e `src/features/coleta`, 2 workers: 10 arquivos, 128 testes, todos passam.
- Teste novo do QA `web/src/features/sustentacao/aviso-fora-do-recorte-qa.test.tsx` (4 testes: erro, carregando, milhar, data inválida): passam. Arquivo não commitado (sem commit nesta rodada); vai num commit próprio do assistente.
- Playwright, `E2E_PORTA=4398 E2E_SEM_ALT=1`, projeto `chromium`, 1 worker, `tests/sustentacao-no-operacional.spec.ts`: 42 passam. `sustentacao-no-operacional-qa.spec.ts` não terminou dentro do prazo (540 s) numa primeira tentativa e não foi repetido: sem veredito. `a11y.spec.ts` não rodou.

## E2E que citam a Sustentação

`a11y.spec.ts` (A11Y-04, rota `/operacional?cadencia=sustentacao`), `sustentacao-no-operacional.spec.ts` e `sustentacao-no-operacional-qa.spec.ts`. O mock devolve `foraDoRecorte: null` (`nucleoMock.ts:303`), então o aviso nunca aparece nos e2e: nenhum quebra por ele, e nenhum cobre o aviso no navegador.

## Obrigação -> teste -> resultado

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Diz quantos chamados, o que são e quando foi medido | autor: "com o número..." (628) | número 628, data 24/11/2026 | ok (M5, M8 derrubam) |
| Singular com 1 chamado | autor: "singular com 1 chamado" | 1 | ok (M2 derruba) |
| Zero não mostra | autor: `it.each` zero | 0 | ok (M1 derruba) |
| `null` e campo ausente não mostram | autor: `it.each` null e undefined | null / ausente | ok (M3 derruba) |
| Erro da coleta não mostra nem quebra a aba | QA: "erro" | falha da API | ok |
| Carregando não mostra | QA: "carregando" | promessa pendente | ok |
| Milhar em pt-BR; data ilegível sem "Medido em" | QA: "milhar..." | 1234; data inválida | ok (M5, M9 derrubam) |
| Leitor de tela: `role="note"` | autor e QA (`findByRole('note')`, um só) | n/a | ok (M4 derruba) |
| Aviso montado na aba | todos (M6 derruba 4 testes) | n/a | ok |
| 375 px | não provado no navegador (sem e2e com o aviso) | n/a | não verificado; o `<p>` é bloco com quebra de linha, sem largura fixa |

## Mutantes (cópia por `git archive` em `mktemp -d`, 2 workers)

M1 `<= 0` para `< 0`: morre. M2 singular removido: morre. M3 guarda `!fora` removida: morre. M4 `role` removido: morre. M5 `toLocaleString` removido: morre. M6 componente fora da visão: morre. M7 domínio `'acelerato'` para `'businessmap'`: **sobrevive** (9 passam). M8 "Medido em" removido: morre. M9 guarda da data inválida removida: morre.

## Achados

- A1 (recomendado) web/src/features/sustentacao/components/AvisoForaDoRecorte.tsx:18 · o mutante que troca o domínio de `useEstadoColeta('acelerato')` sobrevive: nenhum teste prova que o aviso lê o estado do Acelerato e não o do BusinessMap (regra de não mistura). Teste com fonte que só dá `foraDoRecorte` ao domínio `acelerato` mata o mutante.
- A2 (recomendado) web/src/features/sustentacao/aviso-fora-do-recorte.test.tsx:1 · o aviso não tem caso e2e nem verificação a 375 px; o mock tem `foraDoRecorte: null`. Sugestão: e2e com o aviso visível (axe AA e sem rolagem horizontal a 375 px).
