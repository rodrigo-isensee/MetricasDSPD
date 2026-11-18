---
tipo: revisao-seguranca
contrato: 1
pedido: 106-seguranca-copias
branch: docs/jarvis-2026-10-23
commit: 52a2fab83864ea733343ab6bc6e26c7b9f28283c
parecer: reprovado
revisor: forge:security-engineer
data: 2026-11-17
---
# Review de segurança: comandos da opção C (pedido 106, E1.6, revalidações E1.8 e E1.10)

Propósito: dizer ao dono se os comandos da seção "Opção C (decisão do dono)" de `docs/devops/106-cofre.md` fazem o que prometem antes de ele rodá-los. Público: dono, devops-engineer, Jarvis.

Primeira rodada sobre `6a43be1c` (seção nas linhas 5 a 123). Revalidação 1 sobre `bb873d68`: seção reescrita em `a0f97dd9` ("Revisão 2"), linhas 5 a 228. Revalidação 2 sobre `52a2fab8`: só A7 e A8, mais a instrução de `:227` diante de `INCONCLUSIVO`.

Revisão estática, toda dentro da proteção do terminal. Nenhum comando da opção C foi executado e nenhum `.env` foi aberto ou lido. Rodaram em arquivos sintéticos no scratchpad: a mescla `jq`, o "Desfazer" e a lógica da C.5. Os caminhos foram vistos só por nome, tipo, permissão e número de dispositivo (`find -printf`, `stat`, `mount`). As chaves e a resolução de caminhos foram conferidas nas strings do binário do Claude Code 2.1.327 instalado (`~/.local/share/claude/versions/2.1.327`).

## Gatilhos
Credenciais (`.env`, `~/.ssh`), dado pessoal (dumps da base e JSON do BusinessMap) e configuração da proteção do terminal (`R-SEGURANCA`).

## Resumo
A7 e A8 estão resolvidos (detalhes na seção Revalidação 2). Ao conferir a instrução de `:227`, achei uma falha nova, da mesma família do A7. Ela também impede rodar a opção C como está:
- **A9.** Na proteção do Linux, um arquivo negado não dá `Permission denied`: ele é trocado pelo `/dev/null` (dispositivo de caractere 1:3, vazio e legível). O `head -c0` do passo 2 da C.5 tem sucesso nesse arquivo. Com a proteção funcionando, o passo 2 imprime 21 vezes `LEGIVEL (falhou)`, e `:227` manda desfazer. A minha sonda S16 da revalidação 1 tinha usado um arquivo com modo 000 como modelo. O mecanismo real é outro, e o erro do esperado ("Permission denied") é meu.

Há também a recomendação A10: desfazer a opção C nunca aumenta a proteção, então `:227` não deve mandar desfazer quando a prova falha ou fica inconclusiva.

## Revalidação 2 (2026-11-17, sobre `52a2fab8`)
| Achado | Situação | Evidência |
|---|---|---|
| A7 passo 2 com arquivos em pasta negada | resolvido | `ultimo-backup-ok` e `listas.json` saíram do laço do passo 2 (`:178-199`). O laço tem 21 caminhos: os 17 arquivos da C.1 (6 soltos na home, 1 da demo, 5 do principal, 2 da 052d, 1 da 056d, 1 da 076, 1 da assistente-wt-base) e os 4 `.env-teste-bloqueio`. `:20` diz 17 e `:211` espera 21 `recusado`. Os dois arquivos seguem no `test -e` do passo 1 (`:148-149`), e as duas pastas são provadas no passo 3 (`:215`). |
| A8 curinga expandido ao abrir a sessão | resolvido | `:118` (C.4) diz que cada padrão com curinga do `denyRead` vale para o que existe ao montar a proteção, que arquivo criado com a sessão aberta fica legível ao Bash até a próxima sessão, e que a regra `Read(...)` não muda. Bate com S17. |
| `:227` desfazer diante de `INCONCLUSIVO` | não faz sentido como está (A9, A10) | Sem o A7, `INCONCLUSIVO` só sai de caminho que falta na sessão ou de erro inesperado. Mas, por causa do A9, o resultado real com a proteção funcionando é `LEGIVEL` em todo o passo 2, e `:227` manda desfazer. E, mesmo corrigido o A9, desfazer pela C.3 só tira proteção (ver A10). |

O que segue certo, sem mudança desde a revalidação 1: a mescla `jq`, o backup com `cp --update=none-fail`, o "Desfazer" (S12 a S15), o passo 3 (pasta negada vira tmpfs vazio, S5) e o passo 4 (ferramenta Read, regra de permissão).

## Achados
- A7 (bloqueante) docs/devops/106-cofre.md:184 · Resolvido em 52a2fab8: o passo 2 tem 21 caminhos (:178-199), :20 diz 17 arquivos e :211 espera 21 recusado. Os dois arquivos ficam no test -e do passo 1 e as pastas no passo 3.
- A8 (recomendado) docs/devops/106-cofre.md:118 · Resolvido em 52a2fab8: a C.4 diz que o curinga do denyRead vale para o que existe ao abrir a sessão e manda abrir sessão nova depois de criar arquivo.
- A9 (bloqueante) docs/devops/106-cofre.md:200 · Arquivo negado vira /dev/null (char 1:3) na sessão (S18): head -c0 tem sucesso (S19), o passo 2 dá 21 LEGIVEL com a proteção valendo e :227 manda desfazer. Classificar pelo tipo do arquivo (stat), não pela leitura.
- A10 (recomendado) docs/devops/106-cofre.md:227 · Desfazer pela C.3 só tira proteção. Diante de LEGIVEL ou INCONCLUSIVO, manter a configuração e voltar ao devops; a C.3 fica para quando a configuração quebrar o uso da sessão.

## Sondas
- S1 · filtro `jq` de `106-cofre.md:71-76` (1ª rodada) num settings sintético · espera: resto intacto, listas unidas · obtido: tudo igual, listas unidas
- S2 · o mesmo filtro em `{ // x "a":1}` · espera: para antes do `mv` · obtido: `jq: parse error`, rc 5
- S3 · `cp -n s.json b.json` com `b.json` existente (coreutils 9.7) · espera: falhar · obtido: rc 0, aviso "non-portable"
- S4 · laço antigo da C.5 com caminho inexistente · espera: inconclusivo · obtido: `recusado:`
- S5 · `ls /home/rodrigoisensee/.claude/file-history` (pasta negada nesta sessão, tmpfs, 0 entradas) · espera: recusado · obtido: `LEGIVEL (falhou)` no laço antigo; a pasta negada aparece vazia
- S6 · `find ~ -maxdepth 4 -name '.env*' -printf '%y %p'` com `Read(./**/.env)` · espera: todo .env mascarado · obtido: só os 5 do principal mascarados
- S7 · `strings` do binário 2.1.327, schema de caminho · espera: ~ ou absoluto · obtido: relativo resolvido em ~/.claude; Read(...) sem / nem ~/ ganha ./
- S8 · `find ~/.lixeira-metricas ~/metricas-dspd-spike-bm -type f` (só nomes) · espera: nada fora da C.1 · obtido: 164 JSON na lixeira
- S9 · `cp --update=none-fail s.json b.json` com destino existente · espera: falhar · obtido: rc 1, "not replacing"
- S10 · `strings` do binário, schema `filesystem` · espera: allowWithinDeny como chave · obtido: só allowWrite, denyWrite, denyRead, allowRead, allowManagedReadPathsOnly, disabled
- S11 · `strings` do binário, função das exclusões · espera: excludedCommands do projeto valendo · obtido: ignorado com allowUnsandboxedCommands false
- S12 · `106-cofre.md:96-104` num settings sintético (theme, enabledPlugins, allow, 2 deny, enabled false, network, denyRead `~/x`) · espera: resto intacto, listas unidas · obtido: rc 0; resto igual; deny 13; denyRead 24; enabled true; allowUnsandboxedCommands false; backup `antes-opcao-c-20261117` criado
- S13 · os mesmos comandos de novo no mesmo dia, depois de mudar `theme` para `light` · espera: o `cp` recusa e nada muda · obtido: "cp: not replacing", rc 1; theme segue `light`; backup igual ao original (`cmp`)
- S14 · `106-cofre.md:111-112` com `<DATA-DO-BACKUP>` = 20261117 · espera: guardar o atual e restaurar o backup · obtido: rc 0; `settings.json` igual ao original; `settings.json.depois-opcao-c-20261117` com theme `light`
- S15 · `106-cofre.md:96-104` em `{ // x "a":1}` · espera: para antes do `mv` · obtido: `jq: parse error`, rc 5; `settings.json` inalterado
- S16 · laço do passo 2 (`:201-208`, rev. 1) em arquivo vazio, arquivo modo 000, caminho inexistente e `~/.claude/file-history/qualquer` (pasta negada) · espera: LEGIVEL, Permission denied, No such file, No such file · obtido: os quatro como esperado; arquivo em pasta negada dá No such file (prova A7)
- S17 · bytes do binário 2.1.327, funções `b0`, `xR`, `_O` · espera: quando o curinga do denyRead é resolvido no Linux · obtido: `if($E()==="linux"&&...&&Zc(E))for(let R of yield*xR(...))`, expandido nos caminhos que existem ao montar a proteção (prova A8)
- S18 · `stat -c '%F %t:%T' /home/rodrigoisensee/Metricas/MetricasDSPD/.env /dev/null` nesta sessão (arquivo negado; só metadado, sem leitura) · espera: recusa de acesso · obtido: `character special file 1:3` nos dois; `mount` mostra o `.env` montado sobre devtmpfs ro (prova A9)
- S19 · `head -c0 -- /dev/null; echo rc=$?` · espera: o teste de leitura do passo 2 (`:200`) falhar num arquivo negado · obtido: `rc=0`, ou seja, `LEGIVEL (falhou)` no laço (prova A9)

## Detalhe dos achados abertos

**A9. O passo 2 da C.5 dá falso negativo em todos os arquivos.**
- Evidência: `106-cofre.md:200` testa com `head -c0`. `:204` só conta `Permission denied` ou `Operation not permitted` como recusado. Pelo S18, a proteção do Linux monta o `/dev/null` sobre cada arquivo negado (dispositivo de caractere 1:3, modo 666). Pelo S19, `head -c0` nesse dispositivo tem rc 0. `:227` manda desfazer se aparecer `LEGIVEL`.
- Caminho de ataque: não é um ataque. A proteção funciona e o arquivo é lido como vazio. A conferência diz `LEGIVEL` nos 21 caminhos, e o dono desfaz a opção C seguindo `:227`. Os segredos voltam a ficar legíveis ao agente. O esperado errado veio do meu A3 e da minha S16, que usaram modo 000 como modelo; o mecanismo real é o de S18.
- Correção mínima:
  1. No passo 2, trocar o teste de leitura (`:200-208`) pelo tipo do arquivo, sem ler conteúdo:
     ```
     for f in <os mesmos 21 caminhos>; do
       if [ ! -e "$f" ]; then echo "INCONCLUSIVO (nao existe na sessao): $f"
       elif [ "$(stat -c '%F:%t:%T' -- "$f")" = "character special file:1:3" ]; then echo "recusado (mascarado): $f"
       else echo "LEGIVEL (falhou): $f"; fi
     done
     ```
  2. No passo 1, para os 21 caminhos de arquivo do passo 2, trocar `test -e` por `test -f`. Assim o dono prova no terminal dele que cada um é arquivo comum, e o dispositivo 1:3 na sessão só pode vir da proteção. `~/.ssh` e os arquivos das pastas seguem com `test -e`.
  3. Reescrever `:176`: a classificação passa a ser pelo tipo, e um arquivo negado aparece como `/dev/null`. Não é mais pela mensagem de erro.
  4. `:211` segue com 21 `recusado`.
- Esforço: P. Dono: devops-engineer.

**A10. Desfazer não é a reação certa a uma prova que falhou.**
- Evidência: `:227` diz "desfaça pela C.3 ou volte ao devops". A C.3 (`:109-112`) restaura o `settings.json` de antes, sem `denyRead` nem `Read(...)`.
- Caminho de ataque: diante de `LEGIVEL`, a proteção de algum caminho não está valendo. Desfazer tira também a de todos os outros. Diante de `INCONCLUSIVO`, nada está provado, nem que falhou. Nos dois casos, desfazer aumenta a exposição. Severidade baixa: depende de a prova falhar.
- Correção mínima: trocar `:227` por "Se algum passo der `LEGIVEL` ou `INCONCLUSIVO`, não conte com a proteção daquele caminho: mantenha a configuração e volte ao devops com a saída. Desfaça pela C.3 só se a configuração impedir o uso da sessão."
- Esforço: P. Dono: devops-engineer.

## Achados das rodadas anteriores (registro)
A1 padrão genérico, A2 pastas do A13, A3 C.5 que não provava, A4 backup sem falha, A5 efeitos não ditos e A6 chave inexistente foram resolvidos na revalidação 1. A evidência e a correção estão em `git show 88349509:docs/security/106-opcao-c.md`, e a tabela da revalidação 1 está em `git show f6da8b98:docs/security/106-opcao-c.md`. A7 e A8 foram resolvidos na revalidação 2 (tabela acima).

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas: `jq` 1.8.1, coreutils 9.7 (`stat`, `head`), `mount` e `strings` do binário (com leitura dos bytes dele por `python3 -I`), tudo local. Não rodou `gitleaks` nem outra varredura, porque não se aplicam a configuração da máquina. A opção C continua sem proteger nomes fora do padrão (C.4, primeiro item). A mitigação depende de disciplina e é decisão do dono.
