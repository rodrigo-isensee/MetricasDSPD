---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-bl5-diag-trava
commit: e678068882bde4ec0451f15dde526bbcee9824e2
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Review do lote 5 do backlog: K-186, K-175 e K-176 (E2.278)

Objeto: `d6b64938..e6780688` (um commit, `fix: diagnóstico do BusinessMap zera limite429 no erro de rede e trava da suíte única com retorno do flock, fd fechado no filho, teto de espera e registro (K-186, K-175, K-176)`), lido por `git diff` na worktree `~/MetricasDSPD-wt/bl5-diag-trava`. Quatro arquivos, 103 linhas a mais e 8 a menos; cerca de 39 linhas de código fora testes, abaixo do teto H1. Só leitura: sem pnpm, sem commit. A suíte inteira fica para o CI do PR.

## Conferência contra os cartões
- **K-186** (`server/src/modulos/businessmap/diagnostico.ts`): `limite429 = false` no `catch` (l.165): a mensagem final cita a última falha, não um 429 anterior. Teste novo com 6 respostas 429 e 2 erros de rede: segui o laço à mão (5 esperas, 6.ª conta falha com `limite429=true`, 7.ª e 8.ª no `catch`), e sem a linha a mensagem seria "limite de 429 esgotado": o teste mata o mutante. Nó raiz sem campos sai como `(raiz, sem campos permitidos)` (l.245): só a chamada de topo usa `nivel === 0`, pois a recursão passa `nivel + 2`. O teste do cabeçalho afirma a frase de só leitura, como pedia o QA A1 do 052.
- **K-175** (`scripts/suite-unica.sh`): `flock -n -E 99` separa vaga ocupada (99) de erro (recusa com rc=1, l.69-74); o filho recebe o fd 9 fechado (`9>&-`, l.107); `METRICAS_DSPD_SUITE_SEGURA` só no ambiente do filho, sem `export`; teto `METRICAS_DSPD_SUITE_ESPERA_MAX` validado (só dígitos, sem zero à esquerda, de 1 a 86400) e conferido a cada volta do laço (l.95).
- **K-176**: espera concluída registrada em `<prefixo>-esperas.log` (data, pid, segundos, quem segurava cada vaga, comando), só acrescentando e sem derrubar a suíte se a gravação falhar.

## Decisão: teto padrão da espera
Fica **3600 s**, o padrão escolhido pelo autor. Motivo: o teto existe para que uma vaga presa (processo travado) não deixe uma espera infinita, não para limitar fila normal; com 2 vagas e um `pronto` de minutos, uma hora cobre várias suítes à frente sem desistência falsa, e quem precisa de menos passa a variável. O registro do K-176 dá a medida para rever o número: se as esperas registradas ficarem muito abaixo disso, o teto pode descer.

## Ferramentas e testes
- `bash scripts/suite-unica.test.sh` na worktree: `suite-unica.test: tudo certo` (11 verificações novas da seção 8, todas `ok`), 21 s.
- `vitest run tests/diagnostico-businessmap.test.ts` (binário local, sem pnpm): 33 passaram de 33.
- `shellcheck scripts/suite-unica.sh scripts/suite-unica.test.sh`: rc=1, mas todos os avisos (SC2174 em l.52 do script; SC2319 e SC2016 no teste, l.48 a l.144) estão em linhas fora do diff; nenhum aviso nas linhas novas.
- Mutantes na trava, em cópias fora da worktree: M1 (`*)` do flock passa a `return 0`) morto pelo 8c; M4 (tira `0*` da validação) morto por "0" e "01"; M6 (tira `9>&-`) morto pelo 8a (fd e órfão); **M5 (tira a guarda `[ -L "$LOG_ESPERAS" ]`) sobrevive** (A1).

## Achados
- A1 (recomendado) scripts/suite-unica.sh:100 · a guarda que recusa log de esperas que é link simbólico não tem teste: o mutante que a retira sobrevive à suíte do script. Teste sugerido: criar `<prefixo>-esperas.log` como link para um arquivo e conferir que ele não recebe linha.
- A2 (recomendado) scripts/suite-unica.sh:95 · a espera que estoura o teto sai sem registro (o teste 8e afirma isso), mas o K-176 pede cada espera para medir o efeito, e a desistência é a espera mais longa. Sugestão: gravar também essa linha, marcada `desistiu`.
- A3 (recomendado) scripts/suite-unica.sh:107 · com o fd 9 só no script, se só o script morrer (sinal ao pid dele e não ao grupo), a vaga se solta com o comando ainda rodando. É a troca aceita pelo K-175 (órfão não segura a vaga); vale dizer isso no comentário da l.105.
