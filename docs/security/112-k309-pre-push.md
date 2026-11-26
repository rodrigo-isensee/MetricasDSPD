---
tipo: revisao-seguranca
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/k309-pre-push
commit: 6577bb8243df987511727652bf89720bd24358c6
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-22
---

# Review de segurança: K-309, trava de envio aplicada (E1.344)

## Parecer

Aprovado. O commit `6577bb82` só muda `.githooks/pre-push` (blob `5b890746`, modo 100755). O arquivo é idêntico, byte a byte, ao bloco da seção 1 de `docs/devops/102-k309-pre-push-proposto.md`: sha256 `a1f8417fa4271ac7db18356087eafeb33d5a34f6d308ff61b634f4cc59abccc0`, o mesmo que foi revisado e aprovado na volta 3 de `docs/security/102-k309.md` (commit `0910f63a`). Vale aqui a análise e as sondas daquele parecer. Esta rodada conferiu estaticamente os quatro pontos do brief.

- **Injeção por nome de ref.** Não há `eval`, `source` nem expansão sem aspas no laço de política (`.githooks/pre-push:7-82`). `remote_ref`, `local_sha` e `remote_sha` entram só como padrão de `case`, como argumento entre aspas de `git` (`:21`, `:25`) e dentro de `echo` entre aspas. Um nome de ref não pode conter espaço, caractere de controle nem DEL (`git check-ref-format`), então não quebra o `read` (`:7`) nem injeta sequência de terminal na mensagem. Os SHAs vêm do próprio git pela entrada padrão do hook.
- **Variáveis herdadas do ambiente.** Os três contadores são zerados antes do laço (`:6`). O `while read` não roda em subshell (sem pipe), então os valores lidos em `:86` são os do laço. `ref_nome` é atribuído antes do uso (`:14`). O bash não importa `IFS` do ambiente. `trace_py` e `alvo` são atribuídos no próprio hook (`:104`, `:106`).
- **`git --no-replace-objects`.** Está nas duas checagens de ancestralidade: `cat-file -e` (`:21`) e `merge-base --is-ancestor` (`:25`). É a mitigação do A5 de `102-k309`.
- **A trava não fica vazia em caso de falha.** Toda falha das checagens recusa o envio. Objeto remoto ausente: `exit 1` em `:22-23`. Erro no `merge-base`: rc diferente de zero, recusa em `:25-27`. Ref fora de `refs/heads/` e `refs/tags/`: `:48-49`. O atalho de remoção (`:86-88`) só sai com rc=0 depois de toda a política, e só quando nenhum ref leva commit. O comando de aplicar grava em `.novo`, confere o sha256, faz `bash -n` e só então o `mv`; na falha, apaga o `.novo` (S1 a S4 de `102-k309`). O arquivo aplicado tem o hash revisado.

Gatilhos: controle do Forge no repositório (trava de envio, `R-MAIN` e `R-VERIFY`). Não há dado pessoal, credencial nem rede.

## Achados

- A1 (recomendado) .githooks/pre-push:57 · Segue aberto o A6 de docs/security/102-k309.md: a tag refs/tags/origin/develop é aceita e, num clone novo, origin/develop resolve para a tag. Recusar refs/tags/origin/* na lista de tags com nome de branch.

## Sondas

## Detalhe dos achados

**A1, recomendado (baixa; esforço P; dono: devops-engineer, que propõe; o dono do repositório aplica, decisão 5a).** É o A6 de `102-k309`, ainda aberto: a evidência e a sonda S5 estão naquele parecer. O hook aplicado é o bloco revisado, então o A6 veio junto. Correção mínima: acrescentar `refs/tags/origin/*` ao `case` de `:57`, atualizar o hash da seção 3 da proposta e o caso 28 do roteiro.

**Informativo, sem cartão: enxertos (`info/grafts`, `GIT_GRAFT_FILE`).** `--no-replace-objects` desliga `refs/replace`, mas não desliga os enxertos legados. Quem escreve em `.git/info/grafts`, ou exporta `GIT_GRAFT_FILE`, poderia fazer um envio não fast-forward parecer fast-forward em `:25`. Isso não foi sondado nesta rodada, porque a carga da estação estava em 11,9 e o brief manda não rodar teste acima de 4. Não abre cartão porque o atacante não ganha nada novo. Nas branches de trabalho, o mesmo atacante já reescreve a história apagando e recriando a branch, limite declarado na seção 3 da proposta. Em `develop` e `homolog`, a proteção do GitHub recusa o envio forçado. Se o dono quiser fechar o caso: `GIT_GRAFT_FILE=/dev/null` nos dois comandos de `:21` e `:25`. O mesmo vale para o modelo do Forge.

**Informativo, sem cartão: `BASH_ENV`.** O hook roda como bash não interativo, que executa o arquivo de `BASH_ENV`. Quem controla o ambiente de quem envia também pode desligar o hook com `core.hooksPath`, limite já declarado. Não há ganho novo.

**Informativos de `102-k309` mantidos.** Nome de branch com caractere bidirecional; sem `unset GIT_DIR GIT_INDEX_FILE GIT_WORK_TREE` antes do lint; `siegard.json` lido sem aspas (`:106`, sem mudança). Fora do delta deste commit.

## Riscos aceitos e ferramentas

Riscos aceitos: nenhum.

Suíte: a entrega muda só o hook, que a suíte do CI não cobre. Revisão estática, como pede o brief. Não rodei o roteiro da proposta nem as sondas, porque a carga de 1 minuto estava em 11,89 (`uptime`). A equivalência com o bloco revisado foi provada por hash (`sha256sum` do arquivo na árvore e de `git show 6577bb82:.githooks/pre-push`) e por `diff` com o bloco extraído da proposta, sem diferença.

Ferramentas: `shellcheck` sem aviso no hook aplicado. `gitleaks`, `semgrep` e `osv-scanner` não estão no PATH, o que fica registrado como lacuna; o diff não tem segredo nem credencial. Nenhuma ferramenta foi instalada.
