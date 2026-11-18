---
tipo: revisao-seguranca
contrato: 1
pedido: 106-seguranca-copias
branch: docs/jarvis-2026-10-23
commit: bb873d68d760ce772af0c528dac845053c53a778
parecer: reprovado
revisor: forge:security-engineer
data: 2026-11-17
---
# Review de segurança: comandos da opção C (pedido 106, E1.6 e revalidação E1.8)

Propósito: dizer ao dono se os comandos da seção "Opção C (decisão do dono)" de `docs/devops/106-cofre.md` fazem o que prometem antes de ele rodá-los. Público: dono, devops-engineer, Jarvis.

Primeira rodada sobre `6a43be1c` (seção nas linhas 5 a 123). Revalidação sobre `bb873d68`: a seção foi reescrita em `a0f97dd9` ("Revisão 2") e agora ocupa as linhas 5 a 228.

Revisão estática, toda dentro da proteção do terminal. Nenhum comando da opção C foi executado e nenhum `.env` foi aberto. Rodaram em arquivos sintéticos no scratchpad: a mescla `jq`, o "Desfazer" e a lógica da C.5. Os caminhos foram vistos só por nome, tipo e permissão (`find -printf`, `stat`). As chaves e a resolução de caminhos foram conferidas nas strings do binário do Claude Code 2.1.327 instalado (`~/.local/share/claude/versions/2.1.327`).

## Gatilhos
Credenciais (`.env`, `~/.ssh`), dado pessoal (dumps da base e JSON do BusinessMap) e configuração da proteção do terminal (`R-SEGURANCA`).

## Resumo
A revisão 2 corrige os seis achados da primeira rodada (A1 a A6, detalhes na seção Revalidação). Resta uma falha que impede rodar como está, e ela veio da minha própria correção do A3:
- **A7.** O passo 2 da C.5 manda testar, como arquivo, `~/backups-metricas/ultimo-backup-ok` e `~/metricas-dspd-acelerato-listas/.../listas.json`. Os dois ficam dentro de pastas negadas, e uma pasta negada aparece vazia na sessão. O resultado é `No such file`, ou seja, `INCONCLUSIVO`. A linha 228 manda desfazer a opção C quando isso aparece, mesmo com a proteção funcionando.

Há também uma recomendação nova (A8): no Linux, os padrões com curinga do `denyRead` só valem para os arquivos que existem quando a sessão abre.

## Revalidação (2026-11-17, sobre `bb873d68`)
| Achado | Situação | Evidência na revisão 2 |
|---|---|---|
| A1 padrão genérico | resolvido | `denyRead` com `~/.env*`, `~/*/.env*` e `~/Metricas/*/.env*` (`:54-56`, filtro `:98`). `permissions.deny` mantém `Read(**/.env*)` e soma os três ancorados (`:70-73`, filtro `:99`). A C.4 (`:117`) descreve o alcance real: três profundidades, `server/.env` de cópia irmã aberto, e `Read(**/.env*)` só na pasta da sessão. |
| A2 pastas do A13 | resolvido | `~/.lixeira-metricas` e `~/metricas-dspd-spike-bm` aparecem na C.1 (`:16`), no `denyRead` (`:39-40`), no `Read(...)` (`:67-68`), no filtro e nos passos 1, 3 e 5 da C.5. A C.4 (`:120`) cobre a varredura de dado exportado e a alternativa de apagar. |
| A3 C.5 que prova | resolvido, com defeito novo (A7) | Os 5 passos estão lá (`:130-228`). O passo 1 cria os arquivos de teste e roda `test -e`. O passo 2 classifica pela mensagem sem descartar o erro (`:201-208`). O passo 3 prova as pastas pela contagem zero. O passo 4 testa a ferramenta Read. O passo 5 apaga com nomes explícitos, sem curinga. A lógica foi conferida (S16). |
| A4 backup | resolvido | `cp --update=none-fail` para `settings.json.antes-opcao-c-$D` encadeado por `&&`, e o `jq` lê o arquivo atual (`:96-104`). Na segunda rodada do dia, o `cp` recusa e nada muda (S13). O "Desfazer" guarda `depois-opcao-c-$D` antes do `mv` (`:111-112`, S14). O texto não manda mais apagar backup (`:107`). |
| A5 efeitos | resolvido | `:123` lista as 18 entradas, que conferem uma a uma com as da primeira rodada, e proíbe levá-las ao `~/.claude/settings.json`. O token do `gh` está em `:124`. O `.pem` está em `:125`, com o `grep -c 'PRIVATE KEY'` que o dono roda. |
| A6 chave | resolvido | `sandbox.filesystem.allowRead` com os quatro padrões ancorados (`:82-87`). O texto diz que `allowWithinDeny` não é chave e que a exceção vale só para o Bash (`:79`, `:90`). O binário expande o `allowRead` com curinga no Linux ("Expanded allowRead glob pattern", S17). |

O que segue certo e não deve mudar: a mescla preserva o resto do arquivo (S12: `theme`, `enabledPlugins`, `permissions.allow` e `sandbox.network` intactos; `deny` com 13 entradas, sendo 1 própria, 1 repetida e 11 novas; `denyRead` com 24; `enabled` vira true; `allowUnsandboxedCommands` vira false). JSON inválido para antes do `mv` (S15). Sobra um `settings.json.novo` inútil, que a próxima rodada sobrescreve.

Observações sem achado:
- O passo 3 (`:217`) descarta o erro do `ls`. Uma pasta inexistente daria "recusado". O risco é coberto pelo passo 1, que prova que o `teste-bloqueio` de cada pasta existe no terminal do dono.
- `~/Metricas/MetricasDSPD/.env-teste-bloqueio` não é ignorado pelo `.gitignore` (`.gitignore:5-6` cobre só `.env` e `.env.*`). Ele aparece como arquivo não rastreado entre os passos 1 e 5. Está vazio e é apagado no passo 5, então não vaza nada.

## Achados
- A7 (bloqueante) docs/devops/106-cofre.md:184 · Passo 2 testa ultimo-backup-ok e listas.json, que ficam dentro de pastas negadas (tmpfs vazio na sessão): dá No such file, logo INCONCLUSIVO, e :228 manda desfazer com a proteção valendo (S16, S5). Tirar :184-185 do passo 2; esperado 21 recusado (:20, :212).
- A8 (recomendado) docs/devops/106-cofre.md:117 · No Linux o denyRead com curinga (~/.env*, ~/*/.env*, ~/Metricas/*/.env*) é expandido ao abrir a sessão (S17): .env criado com a sessão aberta fica legível ao Bash até a próxima sessão. Dizer isso na C.4; a regra Read(...) não muda.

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
- S16 · laço do passo 2 (`:201-208`) em arquivo vazio, arquivo modo 000, caminho inexistente e `~/.claude/file-history/qualquer` (pasta negada) · espera: LEGIVEL, Permission denied, No such file, No such file · obtido: os quatro como esperado; arquivo em pasta negada dá No such file (prova A7)
- S17 · bytes do binário 2.1.327, funções `b0`, `xR`, `_O` · espera: quando o curinga do denyRead é resolvido no Linux · obtido: `if($E()==="linux"&&...&&Zc(E))for(let R of yield*xR(...))`, expandido nos caminhos que existem ao montar a proteção (prova A8)

## Detalhe dos achados abertos

**A7. Passo 2 da C.5 dá falso negativo em dois caminhos.**
- Evidência: `106-cofre.md:184-185` estão no laço do passo 2. `:39` e `:37-38` negam as pastas inteiras. `:212` espera 23 `recusado`, e `:228` manda desfazer se aparecer `INCONCLUSIVO`. Pelo S5, uma pasta negada vira tmpfs vazio na sessão. Pelo S16, um arquivo dentro dela dá `No such file`.
- Caminho de ataque: não é um ataque. A proteção funciona, a conferência diz que não, e o dono desfaz a opção C seguindo `:228`. Os segredos voltam a ficar legíveis ao agente. O defeito veio do passo 2 que eu mesmo propus no A3 da primeira rodada.
- Correção mínima:
  1. No passo 2, tirar estes dois caminhos do laço:
     - `/home/rodrigoisensee/backups-metricas/ultimo-backup-ok`
     - `/home/rodrigoisensee/metricas-dspd-acelerato-listas/2026-10-31T21-51-30-704Z/listas.json`

     O passo 3 já prova as duas pastas.
  2. Trocar o esperado de `:212` para 21 `recusado`: os 17 arquivos da C.1 fora de pasta negada e os 4 `.env-teste-bloqueio`.
  3. Ajustar a contagem de `:20`, porque 2 dos 19 caminhos são provados como pasta.

  O passo 1 (`:147-148`) pode manter os dois caminhos no `test -e`, já que roda no terminal do dono.
- Esforço: P. Dono: devops-engineer.

**A8. O curinga do `denyRead` vale para o que existe ao abrir a sessão.**
- Evidência: S17. No Linux, cada padrão com curinga do `denyRead` vira a lista de caminhos que existem quando a proteção é montada. `106-cofre.md:117` e `:121` falam de proteger "nomes que começam por `.env`" sem esse limite.
- Caminho de ataque: com uma sessão aberta, o dono, ou um comando dele, cria `~/MetricasDSPD-0xx/.env` numa cópia nova. Um comando do agente pelo Bash nessa mesma sessão lê o arquivo. A ferramenta Read continua barrada pela regra `Read(~/*/.env*)`, que é avaliada a cada leitura. Severidade baixa: a janela dura até a sessão fechar, e a mitigação de `:121` (criar o dump com nome `.env*`) tem o mesmo limite.
- Correção mínima: acrescentar à C.4 uma linha dizendo que, para o Bash, os padrões com curinga valem para os arquivos que existem quando a sessão abre. Depois de criar um `.env` ou um dump novo, abrir uma sessão nova.
- Esforço: P. Dono: devops-engineer.

## Achados da primeira rodada (registro, todos resolvidos)
A1 padrão genérico, A2 pastas do A13, A3 C.5 que não provava, A4 backup sem falha, A5 efeitos não ditos e A6 chave inexistente. Evidência e correção estão em `git show 88349509:docs/security/106-opcao-c.md`; a conferência de cada um está na tabela da seção Revalidação.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas: `jq` 1.8.1, coreutils 9.7 e `strings` do binário (e leitura dos bytes dele com `python3 -I`), tudo local. Não houve `gitleaks` nem outra varredura: não se aplicam a configuração da máquina. A opção C continua sem proteger nomes que não seguem o padrão (C.4, primeiro item). A mitigação depende de disciplina e é decisão do dono.
