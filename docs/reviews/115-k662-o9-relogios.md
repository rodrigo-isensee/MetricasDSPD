---
tipo: review
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-k662-o9-relogios
commit: 42c60f36b5feaf4dd1cf5d95813a3951ee29651a
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-26
---
# Review: 115-bateria-de-testes-paineis, E2.26 item 1 (K-662, O9 com os relógios da decisão 32a e pacotes 0.6.0)

Objeto: commits `2054d401` (metricas e mock 0.6.0) e `b3c5da56` (textos do O9 e testes da 0.6.0) do front, base develop `039a6ac2`, 8 arquivos, +43/-39. Lido contra `docs/qa/115-operacional.md` (D1 e D10), a decisão 32a (pedido 113) e `packages/metricas/src/businessmap/relogios.ts` na develop do back.

## Achados
- A1 (bloqueante) web/src/data/http/contrato-0-6-0.test.ts:84 · A troca do mock para 0.6.0 deixou a suíte vermelha: o mock 0.6.0 já devolve `foraDoCalculo` no O22, e o caso "ausente" recebe `{ leituraIncompleta: 0, origemPendente: 0 }` no lugar de `undefined`. No caso ausente, tire `foraDoCalculo` da base antes de montar o corpo.
- A2 (bloqueante) web/src/content/catalogo-metricas.ts:90 · A pergunta do O9, que aparece no cartão pelo CartaoMetrica.tsx:388, continua com "quanto de fato trabalhamos?". O Ciclo agora conta do compromisso, e o D1 pede pergunta e meta corrigidas. Escreva algo como "quanto passa depois do compromisso".
- A3 (recomendado) web/src/content/termos.ts:201 · O glossário "Lead time da equipe" ainda diz "do compromisso da equipe até a entrega"; pela 32a a Equipe parte da saída do backlog. A meta do O9 ("cycle time", catalogo-metricas.ts:94 e notas.ts:76) usa o termo que o glossário define como início efetivo (termos.ts:198). Vira cartão.
- A4 (recomendado) web/src/data/mock/nucleoMock.paridade.test.ts:199 · A paridade só roda com a API mock (`scripts/com-api-mock.sh`) e não rodou aqui. O comentário e os hashes ainda citam os pacotes 0.5.0: confirme a paridade contra a 0.6.0 antes da volta.

## Parecer
**Reprovado** por A1 (teste vermelho provado, efeito direto do `2054d401`) e A2 (parte do D1 sem correção).

O que confere:
- **Mapeamento dos relógios:** na develop do back, `relogiosDe` calcula `equipe = saidaBacklog → entrega` e `ciclo = compromisso → entrega` (menos o intervalo entregue dos reabertos). Os rótulos ("Da saída da fila (backlog) à entrega (Equipe)", "Do compromisso à entrega (Ciclo)"), a frase, o selo e a nota (`notas.ts:73-75`) dizem isso. `distanciaClienteCicloP50 = cliente − ciclo` é o tempo antes do compromisso, então "Antes do compromisso" e "passam antes do compromisso" estão certos. O "Como ler" novo (cliente − equipe = espera na fila; equipe − ciclo = entre sair da fila e o compromisso) segue o cálculo.
- **O3 fica de fora (32a):** `resumo/modelo.ts:166` continua "do início do trabalho à entrega", que é o certo para o O3.
- **D10:** `web/package.json` agora pede metricas e mock 0.6.0, e o instalado é 0.6.0 (`web/node_modules/@metricas-dspd/metricas/package.json`).
- **Números mudam com motivo e os testes não afrouxaram:** S1, S2 e calibração passam a ter os números do mock 0.6.0. O S4 ganhou uma afirmação (P2 com 13 itens, "Amostra pequena", sem tempo) e a afirmação de tempo foi para o P3. Nenhuma asserção foi removida.

Provas (vitest com `--maxWorkers=1`):
- `o9-o10-qa.test.tsx`, `semanal.test.tsx`, `sustentacao.test.tsx`, `calibracao.test.tsx`: 4 arquivos, 75 testes, todos passaram.
- `src/data/http/contrato-0-6-0.test.ts`: 1 de 8 falhou (A1) neste head. Na worktree do K-661 (base `a8f62b82`, mock 0.5.0), os 8 passam.
- Suíte inteira: não rodei (fica com o CI). Como achei um teste vermelho fora dos arquivos tocados, o autor roda `pnpm --dir web test` inteiro antes da volta.
- ci: pendente (não há CI do head no GitLab do front lido daqui).

## Revalidação (volta E2.30, delta `b3c5da5..42c60f3`, E2.35)

Delta lido por `forge-check parecer delta docs/reviews/115-k662-o9-relogios.md` (intervalo `b3c5da56..42c60f36`): `catalogo-metricas.ts`, `termos.ts`, `notas.ts`, `contrato-0-6-0.test.ts`, `nucleoMock.paridade.test.ts` e o teste novo `notas-o9.test.ts`. Cerca de 8 linhas de código fora de testes, dentro do H1.

- **A1 fechado.** No caso "ausente", o corpo sai sem `foraDoCalculo` (`contrato-0-6-0.test.ts:81-82`); os outros casos seguem com o valor injetado. A asserção não afrouxou.
- **A2 fechado.** A pergunta do O9 fala em "desde que o item saiu da fila" e "depois do compromisso da equipe" (`catalogo-metricas.ts:90`); a meta do catálogo e a da nota dizem "tempo do pedido (Cliente)" e "do compromisso (Ciclo)", sem "lead time" nem "cycle time". O "Como ler" diz que o selo mostra só cliente menos ciclo, que é o `distanciaClienteCicloP50`.
- **A3 fechado.** "Lead time da equipe" agora parte da saída da fila (32a); "Cycle time" diz que no O9 parte do compromisso e nos demais painéis do início do trabalho, o que confere com o O3 (`notas.ts:41` e `resumo/modelo.ts:166` seguem com "início").
- **A4 fechado, e o extra do hash está certo.** Rodei `gerarBaseMock` e `gerarExtensaoTambemMock` direto nos pacotes instalados: o mock 0.6.0 (esta worktree) dá base `1e620137`, Acelerato `797abc95` e extensões `24ebdd3a`; o mock 0.5.0 (worktree do Tático) dá `1e620137`, `797abc95` e `fac7c94b`. Só a extensão muda, e muda pela versão do pacote, como diz o comentário novo (`nucleoMock.paridade.test.ts:200`). A regravação não esconde regressão do front.
- **Teste novo:** `notas-o9.test.ts` fixa os três pontos de partida, o selo, a pergunta e a meta sem o jargão antigo e os dois verbetes do glossário. Se qualquer um desses textos voltar ao antigo, o teste fica vermelho.

Provas (vitest com `--maxWorkers=1`, 4 GB livres):
- `contrato-0-6-0.test.ts`, `notas-o9.test.ts`, `nucleoMock.paridade.test.ts`: 3 arquivos, 20 testes verdes (a paridade rodou, com o hash `24ebdd3a`).
- Busca por "de fato trabalhamos", "cliente e o cycle time" e "compromisso da equipe até a entrega" em `web/src`: sobram só as negações do teste novo.
- Suíte inteira: não rodada aqui (fica com o CI e o autor).
- ci: pendente (não há CI do head no GitLab do front lido daqui).

Parecer da revalidação: **aprovado** no head `42c60f3`.
