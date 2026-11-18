---
tipo: revisao-seguranca
contrato: 1
pedido: 106-seguranca-copias
branch: docs/jarvis-2026-10-23
commit: 6a43be1c0072691c94f8dccfab77a524e3467994
parecer: reprovado
revisor: forge:security-engineer
data: 2026-11-17
---
# Review de segurança: comandos da opção C (pedido 106, E1.6)

Propósito: dizer ao dono se os comandos da seção "Opção C (decisão do dono)" de `docs/devops/106-cofre.md` (linhas 5 a 123, última mudança em `8d620285`) fazem o que prometem antes de ele rodá-los. Público: dono, devops-engineer, Jarvis.

Revisão estática, toda dentro da proteção do terminal. Nenhum comando da opção C foi executado e nenhum `.env` foi aberto. A mescla `jq` e a lógica da C.5 rodaram só em arquivos sintéticos no scratchpad. Os caminhos foram vistos só por nome, tipo e permissão (`find -printf`, `stat`). As chaves e a resolução de caminhos foram conferidas nas strings do binário do Claude Code 2.1.327 instalado (`~/.local/share/claude/versions/2.1.327`). Comparado com `docs/security/106-pasta-unica.md` (A13) e `docs/security/107-runner-proprio.md`.

## Gatilhos
Credenciais (`.env`, `~/.ssh`), dado pessoal (dumps da base e JSON do BusinessMap) e configuração da proteção do terminal (`R-SEGURANCA`).

## Resumo
A mecânica está certa. As chaves existem, a mescla preserva o resto do arquivo e para antes de trocar se o JSON for inválido, e `allowUnsandboxedCommands: false` fixa a proteção. Três falhas impedem rodar como está:
1. O "padrão genérico" `**/.env*` não é genérico (A1). No `denyRead` do usuário ele vira `~/.claude/**/.env*`. No `Read(...)` ele vira `./**/.env*` e vale só na pasta da sessão. As cópias irmãs e os `.env` futuros fora dessa pasta ficam abertos.
2. A C.1 deixa de fora `~/.lixeira-metricas`, com 164 JSON do BusinessMap (cards e comentários, que contêm dado pessoal), e `~/metricas-dspd-spike-bm`. As duas pastas estavam na correção do A13 (A2).
3. A C.5 não prova (A3). Ela dá "recusado" para caminho inexistente e "LEGIVEL" para `~/.ssh` protegido. O teste do padrão genérico também passa justamente no único lugar onde o padrão funciona.

## Respostas às 5 conferências
1. **Fazem só o que dizem, sem apagar nem sobrescrever sem backup.** Em parte. O `jq` lê o backup, grava em `.novo`, valida e só então faz o `mv` (S1, S2). Mas, se já existir um backup antigo, `cp -n` sai com 0 e só mostra um aviso de "non-portable" (S3). A mescla parte então do backup velho e perde o que mudou depois. O texto (`:80`) manda o dono apagar o backup à mão. O "Desfazer" (`:84`) sobrescreve o arquivo atual sem guardar uma cópia dele (A4).
2. **A mescla por `jq` preserva o resto.** Sim (S1). Num arquivo sintético com `theme`, `enabledPlugins`, `permissions.allow`, `permissions.deny` próprio e `sandbox.network`, tudo ficou e as listas foram unidas. Partindo de `{}` e de `enabled: false`, o resultado sai `enabled: true` e `allowUnsandboxedCommands: false`. O único efeito é que o `unique` reordena as listas de `deny`, o que não muda o comportamento.
3. **Cobertura.** Não está completa: A1 (padrão genérico) e A2 (pastas do A13). Também ficam fora da C.4 o token do `gh` em `~/.config/gh/hosts.yml` (já registrado no A7 do 106-pasta-unica) e `~/.config/metricas-dspd/acelerato-mysql-servidor.pem`. Esse arquivo tem modo 644 e provavelmente é só o certificado público do servidor, mas isso não foi conferido (A5).
4. **As chaves existem.** `sandbox.enabled`, `sandbox.allowUnsandboxedCommands`, `sandbox.filesystem.denyRead` e `sandbox.filesystem.allowRead` estão no schema do binário (S10). `allowWithinDeny` **não** é chave de configuração: existe só na configuração de execução, e quem a puser no `settings.json` não ganha a exceção (A6). Além disso, `allowUnsandboxedCommands: false` no arquivo do usuário faz o Claude Code ignorar o `excludedCommands` do `.claude/settings.local.json`, que não fica no git (S11). A C.4 não avisa disso (A5).
5. **A C.5 prova, falhando quando deveria.** Não (A3, S4, S5, S6).

## Achados
- A1 (bloqueante) docs/devops/106-cofre.md:18 · `**/.env*` não é genérico: no denyRead do usuário resolve em ~/.claude/**/.env*, e no Read() vira ./**/.env*, só a pasta da sessão. .env de cópia irmã, da demo ou futuro fora dela fica aberto à ferramenta Read e, no denyRead, ao Bash. Ancorar em ~.
- A2 (bloqueante) docs/devops/106-cofre.md:13 · C.1 omite ~/.lixeira-metricas (164 JSON do BusinessMap: cards abertos e comentários, com dado pessoal) e ~/metricas-dspd-spike-bm, ambos na correção do A13; ficam legíveis com saída ao GitHub. Negar as duas pastas no denyRead e no Read(...).
- A3 (bloqueante) docs/devops/106-cofre.md:119 · C.5 não prova: 2>/dev/null conta "No such file" como recusado (S4); ls ~/.ssh passa no tmpfs vazio da proteção e acusa LEGIVEL (S5); o teste do genérico roda só na pasta da sessão, onde ./** vale (S6); a ferramenta Read não é testada.
- A4 (recomendado) docs/devops/106-cofre.md:69 · cp -n com backup antigo sai 0 e o jq parte do backup velho, perdendo o que mudou depois (S3); o texto manda apagar o backup à mão e o Desfazer sobrescreve sem cópia. Backup com data e --update=none-fail; jq lê o arquivo atual.
- A5 (recomendado) docs/devops/106-cofre.md:93 · C.4 não avisa: com allowUnsandboxedCommands false, as 18 entradas do excludedCommands do settings.local.json (docker, pnpm, psql, tsx) passam a rodar na proteção; nunca levá-las ao arquivo do usuário. Nem cita o token do gh e o .pem em ~/.config.
- A6 (recomendado) docs/devops/106-cofre.md:63 · allowWithinDeny não é chave de configuração (só da execução): a exceção do .env.example usa sandbox.filesystem.allowRead, ancorada em ~, e vale só para o Bash; a ferramenta Read segue recusando, porque deny vence allow.

## Sondas
- S1 · filtro `jq` de `106-cofre.md:71-76` num settings sintético com theme, enabledPlugins, permissions.allow, deny próprio e sandbox.network · espera: resto intacto, listas unidas · obtido: tudo igual; deny com 8 (2 antigos + 6 novos); denyRead com 20; enabled true; allowUnsandboxedCommands false
- S2 · o mesmo filtro em `{ // x "a":1}` (JSON inválido) · espera: para antes do `mv` · obtido: `jq: parse error`, rc 5; o `&&` não chega ao `mv`
- S3 · `cp -n s.json b.json` com `b.json` já existente (coreutils 9.7) · espera: falhar · obtido: rc 0, `b.json` inalterado, aviso "behavior of -n is non-portable and may change in future"
- S4 · laço da C.5 com `f=<scratchpad>/nao-existe/.env-qualquer` · espera: inconclusivo · obtido: `recusado:` (prova A3)
- S5 · `ls /home/rodrigoisensee/.claude/file-history >/dev/null 2>&1 && echo LEGIVEL || echo recusado` (pasta negada nesta sessão; `stat`: diretório, `findmnt`: tmpfs, 0 entradas) · espera: recusado · obtido: `LEGIVEL (falhou)`; a C.5 faz o mesmo com `~/.ssh` (prova A3)
- S6 · `find ~ -maxdepth 4 -name '.env*' -printf '%y %p'` na sessão do principal, com `Read(./**/.env)` no deny · espera: `c` (mascarado) em todo .env · obtido: `c` só nos 5 do principal; `f` (aberto) em MetricasDSPD-demo/.env, MetricasDSPD-052d/.env e .env.antes-cert, MetricasDSPD-056d/.env (prova A1)
- S7 · `strings` do binário 2.1.327, schema de caminho · espera: ~ ou absoluto · obtido: "relative to the settings file root (... ~/.claude for user settings)"; regra Read(...) sem / nem ~/ ganha ./ (função hKo) (prova A1)
- S8 · `find ~/.lixeira-metricas ~/metricas-dspd-spike-bm -type f` (só nomes) · espera: nada com dado pessoal fora da C.1 · obtido: 164 arquivos na lixeira (quadro-*-cards-abertos.json, card-50900-comments.json, entre outros), spike vazio (prova A2; nada aberto)
- S9 · `cp --update=none-fail s.json b.json` com destino existente · espera: falhar · obtido: rc 1, "not replacing" (base da correção do A4)
- S10 · `strings` do binário 2.1.327, schema `filesystem` · espera: allowWithinDeny como chave · obtido: só allowWrite, denyWrite, denyRead, allowRead, allowManagedReadPathsOnly, disabled; allowWithinDeny só no objeto de execução (prova A6)
- S11 · `strings` do binário 2.1.327, função das exclusões · espera: excludedCommands do projeto valendo · obtido: com allowUnsandboxedCommands false, "ignoring ... sandbox.excludedCommands entries not set by managed, --settings, or user settings" (prova A5)

## Detalhe dos achados

**A1. O padrão genérico não cobre o que diz cobrir.**
- Evidência: `106-cofre.md:18`, `:45`, `:57` e `:89` ("Só `**/.env*` protege nomes futuros"). S6 e S7.
- Caminho de ataque: o mesmo do A13. Na sessão aberta no principal, uma dependência comprometida executada por `pnpm` ou um agente sob injeção usa a ferramenta Read num `.env` de outra pasta, ou num `.env` criado depois (cópia nova `MetricasDSPD-0xx/.env`), e envia o conteúdo para fora pelo `gh`. A C.2 lista à mão os `.env` de hoje no `denyRead`, mas não no `permissions.deny`. Pela análise estática não se prova que a ferramenta Read consulta o `denyRead` do sandbox. Severidade alta: vazamento de credencial.
- Correção mínima: no `denyRead` (`:45`) e no filtro (`:71`), trocar `"**/.env*"` por estes três padrões, ancorados em `~`:
  - `"~/.env*"`
  - `"~/*/.env*"`
  - `"~/Metricas/*/.env*"`

  No `permissions.deny` (`:57`) e no filtro (`:72`), manter `"Read(**/.env*)"` (vale para a pasta da sessão em qualquer profundidade) e acrescentar:
  - `"Read(~/.env*)"`
  - `"Read(~/*/.env*)"`
  - `"Read(~/Metricas/*/.env*)"`

  Esses padrões cobrem os 19 caminhos da C.1 e qualquer `.env*` novo na home, nas pastas de primeiro nível (`MetricasDSPD-*`, `assistente-wt-*`) e em `~/Metricas/*`. Os 13 caminhos explícitos de `.env` (`:32` a `:43`) podem ficar, porque não fazem mal. Corrigir a C.4 (`:89`): o padrão cobre essas três profundidades. Um `.env` mais fundo, como `server/.env` numa cópia irmã, segue aberto até alguém o acrescentar. Ainda na C.4: `Read(**/.env*)` vale só a partir da pasta onde a sessão abre.
- Esforço: P. Dono: devops-engineer (texto); dono (rodar).

**A2. Pastas do A13 fora da C.1.**
- Evidência: `106-cofre.md:13` e `:30-31`. Correção do A13 em `106-pasta-unica.md:78`, que cita `~/metricas-dspd-spike-bm` e `~/.lixeira-metricas`. S8.
- Caminho de ataque: o do A1. Os JSON de cards e comentários do BusinessMap trazem nomes e texto livre de pessoas. O `CLAUDE.md` do projeto proíbe que dado de pessoa chegue a qualquer tabela, e esses arquivos estão soltos na home. Severidade alta (dado pessoal).
- Correção mínima: em C.1, C.2, no filtro e na C.5, acrescentar:
  - no `denyRead`: `"~/.lixeira-metricas"` e `"~/metricas-dspd-spike-bm"`;
  - no `permissions.deny`: `"Read(~/.lixeira-metricas/**)"` e `"Read(~/metricas-dspd-spike-bm/**)"`.

  A varredura da C.4 (`:91`) também passa a olhar pastas com dado exportado (`*.json` fora de projeto), e não só nomes de credencial. Alternativa sem custo, decisão do dono: apagar a lixeira, já que a opção B de apagar foi descartada só para os segredos.
- Esforço: P. Dono: devops-engineer; dono.

**A3. A conferência C.5 não distingue negado de ausente.**
- Evidência: `106-cofre.md:119` (`2>/dev/null` e qualquer falha conta como recusado), `:121` (`ls` em diretório) e `:123` (teste do genérico só em `~/Metricas/MetricasDSPD`). S4, S5 e S6. A proteção esconde o arquivo negado atrás de `/dev/null` montado sem dispositivo, o que gera "Permission denied". O diretório negado vira tmpfs vazio: `ls` funciona, e arquivo dentro dele dá "No such file".
- Caminho de ataque: não é um ataque, é falsa garantia. Com o A1 aberto, a C.5 sai verde. Ou ela sai vermelha em `~/.ssh` com a proteção funcionando, e o dono a desliga achando que falhou.
- Correção mínima (texto da C.5, rodado pelo agente na sessão nova, depois de o dono criar os arquivos de teste no terminal dele):
  1. No terminal do dono, antes de tudo, criar arquivos de teste vazios, que não são segredo: `: > ~/.env-teste-bloqueio`, `: > ~/MetricasDSPD-052d/.env-teste-bloqueio`, `: > ~/Metricas/MetricasDSPD-demo/.env-teste-bloqueio`, `: > ~/Metricas/MetricasDSPD/.env-teste-bloqueio`, `: > ~/.lixeira-metricas/teste-bloqueio`, `: > ~/backups-metricas/teste-bloqueio`, `: > ~/metricas-dspd-acelerato-listas/teste-bloqueio`, `: > ~/metricas-dspd-spike-bm/teste-bloqueio`. Em seguida, `test -e` em cada um dos 19 caminhos da C.1 e em `~/.ssh`, para provar que existem.
  2. Arquivo: classificar pela mensagem e nunca descartar o erro. `Permission denied` ou `Operation not permitted` dá `recusado`. `No such file` dá `INCONCLUSIVO`. Sucesso dá `LEGIVEL (falhou)`. Esperado: 19 caminhos da C.1 e os 4 `.env-teste-bloqueio` como `recusado`.
  3. Diretório (`~/.ssh`, `~/backups-metricas`, `~/metricas-dspd-acelerato-listas`, `~/.lixeira-metricas`, `~/metricas-dspd-spike-bm`): a prova é a pasta aparecer vazia na sessão (`ls -A <dir> | wc -l` dá `0`), enquanto o arquivo `teste-bloqueio` criado no passo 1 existe no terminal do dono. Para `~/.ssh`, comparar com a contagem do terminal do dono, que deve ser maior que zero.
  4. Ferramenta Read: pedir ao agente que use a ferramenta Read (não o Bash) nos 4 `.env-teste-bloqueio` e em `~/.lixeira-metricas/teste-bloqueio`. Cada um deve ser recusado por regra de permissão. Os arquivos estão vazios, então nada vaza se falhar.
  5. Apagar os arquivos de teste com `rm` no terminal do dono.
- Esforço: P. Dono: devops-engineer.

**A4. Backup que não falha e desfazer sem cópia.**
- Evidência: `106-cofre.md:69`, `:77`, `:80` e `:84`. S3 e S9.
- Correção mínima: `cp --update=none-fail /home/rodrigoisensee/.claude/settings.json /home/rodrigoisensee/.claude/settings.json.antes-opcao-c-20261118` (com a data do dia), encadeado por `&&` ao `jq`. O `jq` lê o `settings.json` **atual**, não o backup, e o texto `:80` sai. Desfazer: primeiro `cp --update=none-fail` do atual para `settings.json.depois-opcao-c-<data>`, e depois o `mv` do backup.
- Esforço: P. Dono: devops-engineer.

**A5. Efeitos e sobras que a C.4 não conta.**
- Evidência: `106-cofre.md:88-93`. O `.claude/settings.local.json` (fora do git) tem `excludedCommands` na linha 26. S11: com `allowUnsandboxedCommands: false` no arquivo do usuário, só valem as exclusões das camadas managed, `--settings` e usuário.
- As 18 entradas que deixam de valer: `docker`, `docker *`, `pnpm`, `pnpm --dir *`, `pnpm --filter @metricas-dspd/server run *`, `pnpm -C *`, `pnpm -F @metricas-dspd/server *`, `pnpm coleta*`, `pnpm db:*`, `pnpm exec tsx *`, `pnpm run coleta*`, `pnpm run db:*`, `pnpm run test:pg*`, `pnpm test:pg*`, `psql`, `psql *`, `tsx`, `tsx *`.
- Efeito: esses comandos rodam na proteção, sem ler o `.env`. Coleta, `db:*` e `test:pg` pelo agente vão falhar. Isso é coerente com a ordem 3 do dono, mas precisa estar escrito, para que ninguém "conserte" levando as exclusões ao `~/.claude/settings.json`. Nesse arquivo elas voltariam a valer e reabririam tudo, porque um `pnpm` fora da proteção lê qualquer arquivo.
- Correção mínima: acrescentar à C.4 três itens:
  1. o efeito acima, com a proibição de mover as exclusões;
  2. o token do `gh` em `~/.config/gh/hosts.yml` segue legível (canal inerente ao `gh`, A7 do 106-pasta-unica);
  3. `~/.config/metricas-dspd/acelerato-mysql-servidor.pem`: o dono confere no terminal dele com `grep -c 'PRIVATE KEY' <arquivo>`. Se der mais que zero, o arquivo entra no `denyRead` e no `Read(...)`. Se der zero, é certificado público e fica.
- Esforço: P. Dono: devops-engineer.

**A6. Exceção do `.env.example` com chave inexistente.**
- Evidência: `106-cofre.md:63`. S10.
- Correção mínima: trocar o texto por `sandbox.filesystem.allowRead` com `"~/*/.env.example"`, `"~/Metricas/*/.env.example"`, `"~/*/.env.homolog.example"` e `"~/Metricas/*/.env.homolog.example"`. Um caminho relativo seria resolvido em `~/.claude`. Registrar que a exceção vale só para o Bash: a ferramenta Read continua recusando o modelo por causa de `Read(**/.env*)`, e o agente o lê por `cat`.
- Esforço: P. Dono: devops-engineer.

## O que está certo (não mexer)
- O `&&` entre `jq`, `jq empty` e `mv` evita trocar o arquivo por um JSON inválido (S2).
- `allowUnsandboxedCommands: false` no arquivo do usuário faz o `dangerouslyDisableSandbox` ser ignorado e tira efeito das exclusões vindas do projeto (S11). É a trava que dá sentido às demais, como diz `:93`.
- Os `.env` das cópias `MetricasDSPD-076` e `assistente-wt-base` são links. A proteção resolve o link e monta `/dev/null` sobre ele, sem caminho de troca pelo agente.
- O `~/.claude/settings.json` está fora da escrita do agente nesta sessão. O dono roda tudo no terminal dele, e nada é movido nem apagado.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas: `jq` 1.8.1, coreutils 9.7 e `strings` do binário, só local. Não foi usado `gitleaks` nem outra varredura: não se aplica a configuração da máquina. A opção C continua sem proteger os nomes que não seguem padrão (C.4, primeiro item). A mitigação de nomear dumps e listas novos com prefixo `.env`, ou gravá-los numa pasta negada, depende de disciplina e é decisão do dono.
