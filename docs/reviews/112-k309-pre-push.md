---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/k309-pre-push
commit: 6577bb8243df987511727652bf89720bd24358c6
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: trava de envio do K-309 aplicada (E1.342)

- Branch `chore/k309-pre-push`, base `develop` em `18d40e5a`, head `6577bb82`. Diff: 1 arquivo, `.githooks/pre-push` (+82 −2), modo `100755` mantido. Classe C, decisão do dono 16a (pedido 112, 2026-11-22 06:39): aplicar a trava que o devops preparou.
- O arquivo é do dono: este parecer não muda o hook.
- Sem roteiro nem suíte nesta revisão: carga de 1 minuto entre 12 e 17 (`uptime`), acima do limite 4 do brief. O roteiro automático (seção 2.1 do documento) foi rodado no review anterior sobre o mesmo bloco, byte a byte (ver "Identidade").

## Identidade com o bloco publicado

- Bloco da seção 1 de `docs/devops/102-k309-pre-push-proposto.md` (cerca `bash pre-push`) extraído com `awk` para o scratchpad: `cmp` com `.githooks/pre-push` sem diferença.
- sha256 dos dois: `a1f8417fa4271ac7db18356087eafeb33d5a34f6d308ff61b634f4cc59abccc0`.
- O documento em `6577bb82` é idêntico ao do commit `0910f63a` (`git diff --quiet`), o que tem review, QA e segurança aprovados (`docs/reviews/102-k309.md`, `docs/qa/102-k309.md`, `docs/security/102-k309.md`). Então o hook aplicado é o mesmo código que passou pelos três portões e pelo roteiro (casos 1 a 30).

## Nada do hook anterior se perdeu

- O diff remove só 2 linhas: o comentário do topo e o cabeçalho do `while read` (de `local_ref` para `_`, variável não usada).
- Bloqueio da `main`: o `if` com a mesma mensagem segue dentro do laço (`:31-34`). A remoção da `main` também cai nele, porque a checagem não olha `local_sha`.
- Lint e typecheck dos alterados, com a regra da árvore suja, e o desvio do Siegard: as linhas 10 a 30 do hook antigo são idênticas às linhas 90 a 110 do novo (`diff` sem saída).
- O laço lê o stdin direto, sem pipe, então o `exit 1` dentro dele encerra o hook, como antes.

## Política de refs nova

- Recusa de não fast-forward e de tag existente movida, com `--no-replace-objects` (`:9-29`). Remoto ausente localmente pede `git fetch`.
- `develop` e `homolog` não se apagam (`:36-44`). Só `refs/heads/` e `refs/tags/` (`:46-50`), o que barra o envio espelho.
- Tag com nome de branch é recusada (`:56-59`). Nomes de branch com código: `feature/`, `fix/`, `docs/`, `chore/`, `hotfix/`, `refactor/`, `forge/upgrade-`, `test/`, `integracao/`, `develop` e `homolog` (`:61-67`). Apagar ref não passa pela lista.
- No máximo uma branch com código e uma remoção por envio (`:71-81`).
- Envio só de remoções sai antes do lint (`:86-88`). O contador `refs_outros` conta todo `local_sha` não zerado, tag inclusive, então envio misto (tag e remoção) segue para o lint.
- Ferramenta: `shellcheck .githooks/pre-push` sem avisos.

## Parecer

Aprovado, sem bloqueante. O arquivo é o bloco publicado e revisado, e nada do hook anterior se perdeu. A1 é impacto de adoção e cabe ao dono, não ao código.

## Achados

- A1 (recomendado) .githooks/pre-push:62 · A lista recusa código em `feat/*` e `ci/*`; o remoto tem 5 branches assim, 2 ativas (`feat/112-k530-varredura-reconciliacao`, `ci/112-k472-test-trava`). Pergunta ao dono: incluir os prefixos ou fechar essas branches antes do merge.

## Detalhe do A1

- Branches no remoto fora da lista: `feat/112-k530-varredura-reconciliacao` (último commit em 2026-11-22), `ci/112-k472-test-trava` (2026-11-21), `feat/105-k412-k414-k415-porte`, `feat/105-t15-porte` e `feat/105-tamanho-sprints`.
- A decisão 6a de 14/11 aceitou só `test/*` e `integracao/*`. Depois do merge, o próximo envio de código para uma dessas branches é recusado.
- A escolha é do dono, pelo Jarvis, sem decidir no código. Até a resposta, integrar o K-309 depois que as 2 ativas entrarem na `develop` evita travar trabalho em curso.
