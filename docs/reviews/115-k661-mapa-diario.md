---
tipo: review
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-k661-mapa-diario
commit: dfc28b1551eb8af2d9b36f2f791ba3897ee25ada
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-26
---
# Review: 115-bateria-de-testes-paineis, E2.26 item 2 (K-661, célula zero do mapa dia a dia)

Objeto: commit `683abd0c` do front, base develop `a8f62b82`, 2 arquivos, +16/-13. Lido contra `docs/qa/115-apontamento.md` A1 e a biblioteca (`diario.ts`, uma célula por dia com 0 s e faixa `zero`).

## Parecer
**Aprovado.**

O que confere:
- **O texto diz o que o cálculo faz:** a célula com faixa `zero` passa a valer como dia sem apontamento (`c = undefined`). Fim de semana e feriado sem horas ficam neutros (`data-faixa="neutro"`, sem "0,0"), e dia útil vazio fica com a faixa zero e sem número, como a legenda promete. Dia não útil com horas continua com a faixa e o motivo (A-5).
- **Nenhum número muda:** o total da linha (`lin.segundos`) e as faixas vêm da biblioteca como antes. Só a apresentação da célula zero muda.
- **A fixture segue a biblioteca:** uma célula por dia, com 0 s e faixa `zero` em fim de semana, feriado e dia útil sem horas. Agora o teste "fim de semana e feriado ficam neutros" (apontamento.test.tsx:488) passa pela tela real. Nenhum teste foi alterado nem afrouxado.

Provas (vitest com `--maxWorkers=1`, numa cópia em pasta `mktemp -d`; arquivos `apontamento.test.tsx`, `mapa-diario.test.tsx`, `vazio-e-mapa.test.tsx` e `revisao-ux.test.tsx`):
- Base: 117 testes, todos passaram.
- M1 (`const c = bruta`, sem a guarda da faixa zero): morto, "fim de semana e feriado ficam neutros e distintos de dia útil sem apontamento" falhou.
- M2 (`.filter(() => true)` na tabela): sobreviveu (A1 da 1.ª rodada, resolvido na revalidação abaixo).
- ci: pendente (não há CI do head no GitLab do front lido daqui).

## Revalidação (E2.32, volta E2.31)

Delta lido: `forge-check parecer delta docs/reviews/115-k661-mapa-diario.md`, intervalo `683abd0c..dfc28b15`, no domínio `CartaoDiario.tsx`, `mapa-diario.test.tsx` e `textos.ts` (+41/-2 fora dos pareceres).

- **A1 da 1.ª rodada, resolvido:** o teste novo "a tabela alternativa lista só os dias com apontamento" conta as linhas do corpo da tabela contra as células sem faixa `zero` da fixture e afirma que a fixture tem células zero (o teste não passa vazio). O mutante M2 agora morre: "expected …(208) to have a length of 139 but got 208".
- **Rótulo acessível:** o dia útil vazio passa a ser lido como "sem apontamento", não como "0,0 horas, faixa 0 h". O dia neutro continua só com o motivo. O mutante M3 (rótulo antigo no ramo sem apontamento) morre: "o dia útil vazio é lido como 'sem apontamento'" falhou.
- **Como ler:** a faixa "0 h" saiu da lista de faixas. A frase seguinte já diz que o dia útil sem apontamento é a célula vazia com borda, então o texto continua igual ao que a tela mostra.
- Nenhum teste existente foi alterado. Nenhum número muda.

Provas da revalidação (vitest com `--maxWorkers=1`, com 3 a 4 GB disponíveis):
- `mapa-diario.test.tsx` e `apontamento.test.tsx` no head `dfc28b1`: 2 arquivos, 72 testes, todos passaram.
- M2 e M3, numa cópia fora da worktree: os dois morreram, cada um com 1 falha em 10 testes de `mapa-diario.test.tsx`.
- ci: pendente (não há CI do head no GitLab do front lido daqui).
