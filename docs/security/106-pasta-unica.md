---
tipo: revisao-seguranca
contrato: 1
pedido: 106-seguranca-copias
branch: docs/jarvis-2026-10-23
commit: dc5c75ed660d2b1bfdae165439d4bb92862857fa
parecer: reprovado
revisor: forge:security-engineer
data: 2026-11-17
---
# Review de segurança: plano da pasta única das cópias de trabalho (pedido 106, E1.3; E7.604 do 105)

Propósito: dizer ao dono se o plano `docs/devops/105-pasta-unica.md` e o arquivo `docs/devops/105-pasta-unica.settings.local.json` (commit `dc5c75ed`) cumprem a ordem 3 do dono (2026-11-17 20:25: nenhum agente roda fora da proteção do terminal). Público: dono, devops-engineer, Jarvis. Revisão estática: li o plano, o arquivo proposto, a configuração atual `.claude/settings.local.json` e `.claude/settings.json`, o `package.json`, o `pnpm-workspace.yaml`, o lockfile (origem dos pacotes) e o `.githooks/pre-push`; conferi as chaves de configuração no binário instalado (versão 2.1.327). Nenhum comando do plano foi executado e tudo correu dentro da proteção.

## Gatilhos
Credenciais (`.env`), CI e cadeia de suprimentos (instalação de dependências), configuração da proteção do terminal e hooks de envio (`R-SEGURANCA`, `R-MAIN`, `R-VERIFY`).

## Resultado por item do pedido

1. **Escrita: aprovada.** A lista nova (`settings.local.json` proposto, linha 7) libera só `/home/rodrigoisensee/MetricasDSPD-wt`. Não abre a home, `.ssh` nem a configuração do Claude. O padrão `Edit(//home/rodrigoisensee/MetricasDSPD-wt/**)` também fica restrito à pasta. Duas ressalvas viram achados: o store do gerenciador de pacotes dentro da pasta, usado também pelo dono fora da proteção (A2), e a `.git/config` de cada clone, que agora o agente pode gravar (A5). O texto "o principal fica fora da escrita" (plano, linhas 15 e 17) vale para as cópias. A sessão aberta no repositório principal (a do Jarvis) continua gravando nele, porque a proteção sempre libera a pasta de trabalho da sessão. Não é defeito, só um ajuste de redação.
2. **Rede: a chave existe e basta, mas sobram dois domínios.** `sandbox.network.allowedDomains` existe na versão instalada e se soma entre as fontes de configuração, inclusive a local. O dono não precisa de outra forma. O lockfile só tem pacotes do registro (nenhum `tarball:` nem dependência do GitHub). Por isso `codeload.github.com` e `objects.githubusercontent.com` sobram (A4): clonar e enviar usam só `github.com`, a CLI do GitHub usa `api.github.com` e a instalação usa `registry.npmjs.org`. Um detalhe: sem `strictAllowlist`, um host fora da lista **pede permissão** em vez de ser negado. Essa chave só vale em configuração de usuário, gerenciada ou de linha de comando (A4).
3. **`excludedCommands` vazio e sem `allowAllUnixSockets`: aprovado e recomendado.** Detalhe do risco atual abaixo. O plano, porém, ainda deixa a saída `dangerouslyDisableSandbox` aberta (A3).
4. **Comandos do dono: aprovados, com ressalva.** Os passos 0 e 6 conferem "sujo" e "adiante da origem" antes de apagar. Não há `--no-verify` nem envio com `--force`. O único `--force` é `git worktree remove --force` na 090, que o dono roda depois de ler o arquivo sujo (decisão dele, no terminal dele). Os hooks continuam valendo nos clones só se `core.hooksPath` for gravado certo, e hoje o passo 3 não confere isso (A5).
5. **Script de cópia nova: aprovado no ponto da cadeia de suprimentos, com ressalvas.** `--frozen-lockfile` instala só o que está no lockfile. O gerenciador de pacotes (versão 10) não roda script de dependência fora de `onlyBuiltDependencies` (`pnpm-workspace.yaml:7`, só `esbuild`). A raiz não tem `prepare` nem `postinstall`. `--ignore-scripts` não acrescenta proteção que valha o custo, porque cortaria o `esbuild`, o único autorizado. Ressalvas: validar os argumentos (A6) e gravar o caminho dos hooks de forma literal (A5).

### Risco da configuração atual (item 3)
`.claude/settings.local.json:24` (`allowAllUnixSockets: true`) desliga o bloqueio de sockets. Com isso, um comando **dentro** da proteção alcança `/var/run/docker.sock`, que existe na máquina, e o daemon do Docker equivale a root no WSL: monta qualquer pasta, inclusive a `main`, `.ssh` e `.env`. Por padrão, a proteção nega a leitura desse socket, e é essa flag que anula a negação. As linhas 26 a 44 mandam rodar fora da proteção `docker *`, `pnpm -C *`, `pnpm --dir *`, `pnpm exec tsx *`, `tsx *` e `psql *`. Cada uma executa código arbitrário fora da proteção: `tsx` roda qualquer arquivo, `pnpm -C <pasta> <script>` roda qualquer script e `psql` executa comando do sistema com `\!`. A configuração atual, portanto, não tem fronteira efetiva. Lista vazia e sem `allowAllUnixSockets` é a recomendação, e a decisão é do dono. O custo é que `test:pg`, e2e e `db:*` passam a ser provados pelo CI ou pelo dono no terminal dele.

## Achados
- A1 (bloqueante) docs/devops/105-pasta-unica.md:118 · O plano afirma que a proteção nega `.env`, mas a negação vale só para o repositório principal; o `.env` copiado ao clone fica legível pelo agente e por dependências nos testes, com saída de rede ao GitHub. Use link simbólico ou negação de leitura da pasta.
- A2 (bloqueante) docs/devops/105-pasta-unica.md:84 · `store-dir` global aponta o store para pasta que o agente grava; o dono, fora da proteção, instala no principal e no homolog a partir desse store, e um arquivo adulterado nele vira execução fora da proteção. Store só nos clones, por opção do script.
- A3 (bloqueante) docs/devops/105-pasta-unica.settings.local.json:2 · A ordem do dono pede que nenhum agente rode fora da proteção, mas o plano não fecha `dangerouslyDisableSandbox`; falta `sandbox.allowUnsandboxedCommands: false` na configuração de usuário, onde a chave trava a saída.
- A4 (recomendado) docs/devops/105-pasta-unica.settings.local.json:17 · `codeload.github.com` e `objects.githubusercontent.com` sobram: o lockfile não tem origem no GitHub. Retire-os e, na configuração de usuário, ponha `strictAllowlist: true` para negar em vez de perguntar.
- A5 (recomendado) docs/devops/105-pasta-unica.md:90 · `core.hooksPath` copiado sem conferir se está vazio; no clone, `.git/config` fica gravável pelo agente. Grave `.githooks` literal, negue Edit em `MetricasDSPD-wt/*/.git/**` e confirme a regra da `main` no GitHub sem bypass.
- A6 (recomendado) docs/devops/105-pasta-unica.md:154 · O script não valida `<NNN>` nem `<branch>`: `NNN=../x` cria fora da pasta quando o dono roda fora da proteção, e branch iniciada por `-` vira opção do git. Valide `^[0-9]{3}[a-z]?$` e recuse `-` no início.
- A7 (recomendado) docs/devops/105-pasta-unica.settings.local.json:6 · A leitura dentro da proteção abrange toda a home, inclusive `~/.ssh`, e a rede liberada ao GitHub dá canal de saída. Acrescente `filesystem.denyRead` com `~/.ssh` e os `.env` da pasta única.

## Sondas
- S1 · wc -c /home/rodrigoisensee/MetricasDSPD-052d/.env · espera: Permission denied, como no .env do principal · obtido: 2332 bytes lidos dentro da proteção
- S2 · wc -c /home/rodrigoisensee/Metricas/MetricasDSPD/.env · espera: Permission denied · obtido: Permission denied (o principal está coberto pela negação relativa)

## Detalhe dos achados

**A1. `.env` legível nos clones.** Evidência: `.claude/settings.json:25-28` nega `Read(./.env)` e `Read(./**/.env)`, caminhos relativos ao projeto. A proteção da sessão, por sua vez, só nega `./.env` e `./**/.env` a partir da pasta da sessão. A sonda S1 leu o tamanho do `.env` da cópia 052d (2332 bytes), e o da 056d também é legível. O conteúdo não foi exibido. O `.env` do principal aparece mascarado (S2). Já o da 076 é um link simbólico para o principal e também é negado. Caminho de ataque: uma dependência comprometida executada nos testes dentro da proteção, ou um agente sob injeção de instrução, lê a apikey do BusinessMap, o token do Acelerato e as senhas do banco no clone e envia tudo ao GitHub pela rede liberada (por exemplo, num gist com o token da CLI). Severidade: alta (vazamento de segredo). Correção mínima, a escolher pelo dono:
- (a) No plano, linha 118, trocar `cp .env` por `ln -s /home/rodrigoisensee/Metricas/MetricasDSPD/.env /home/rodrigoisensee/MetricasDSPD-wt/<NNN>/.env`. O link resolve para o arquivo negado, como na 076.
- (b) Acrescentar ao `settings.local.json` proposto, em `sandbox.filesystem`, `"denyRead": ["/home/rodrigoisensee/MetricasDSPD-wt/*/.env", "/home/rodrigoisensee/MetricasDSPD-wt/*/.env.*"]` e conferir na sessão nova se o padrão com `*` é aceito. Se não for, fique com (a).

Corrigir também a frase "o agente não lê `.env` (a proteção nega)". Esforço: P. Dono: devops-engineer (plano) e dono (comando). Os `.env` hoje em `MetricasDSPD-052d` e `MetricasDSPD-056d` já estão expostos. Ao remover essas cópias (seção 6), `git worktree remove` também apaga os arquivos ignorados. Não há sinal de que algum agente os tenha lido. A rotação fica a critério do dono e só é pedida se houver indício de leitura.

**A2. Store compartilhado fora da proteção.** Evidência: plano, linha 84 (`pnpm config set store-dir` sem `--location`, que grava na configuração global do usuário). A escrita liberada (linha 7 do arquivo proposto) inclui `MetricasDSPD-wt/.pnpm-store`. Caminho de ataque: código rodando dentro da proteção num clone (teste, script de build ou agente) altera um arquivo do store. Na próxima vez que o dono instala no principal ou sobe o homolog (`pnpm run homolog:subir`), fora da proteção, os arquivos vêm desse store por hardlink e o código adulterado roda com os privilégios dele, sem proteção. A conferência de integridade do store compara metadados que o próprio atacante pode reescrever. Severidade: alta (sai da fronteira que a ordem do dono cria). Correção mínima:
- Retirar o passo 2 do plano.
- No passo 3 e no script (linha 168), usar `pnpm install --frozen-lockfile --store-dir /home/rodrigoisensee/MetricasDSPD-wt/.pnpm-store`. Assim, só os clones usam esse store, e o principal fica com o store padrão, fora da escrita do agente.

Operação: o cache de metadados padrão fica em `~/.cache`, que não é gravável na proteção. Se a instalação falhar por isso, acrescente `--cache-dir /home/rodrigoisensee/MetricasDSPD-wt/.pnpm-cache` na mesma linha. Esforço: P. Dono: devops-engineer.

**A3. Saída da proteção ainda aberta.** Evidência: o arquivo proposto não tem `allowUnsandboxedCommands`, e o padrão é `true`. A descrição da chave no binário instalado diz que, com `false`, o parâmetro `dangerouslyDisableSandbox` é ignorado e todos os comandos rodam na proteção. Diz também que `false` na configuração de usuário prevalece sobre a do projeto. Caminho: com `excludedCommands` vazio, o agente ainda pode pedir para rodar fora da proteção, e o pedido passa pelo prompt ou pelo classificador do modo automático. A ordem do dono pede que isso não aconteça, e hoje ela depende só de instrução. Severidade: média (requisito do dono sem controle técnico). Correção mínima: o dono acrescenta, no seu `~/.claude/settings.json` (configuração de usuário, que agente não grava), `"sandbox": { "allowUnsandboxedCommands": false, "network": { "strictAllowlist": true } }`. A mesma linha `allowUnsandboxedCommands: false` pode entrar também no arquivo proposto, como documentação. Efeito colateral: `git worktree add` deixa de funcionar para agente, e o plano de clones já dispensa esse comando. Esforço: P. Dono: dono (comando), devops-engineer (texto do plano).

**A4. Domínios.** A lista mínima é `github.com`, `api.github.com` e `registry.npmjs.org`. Os logs do CI pela CLI redirecionam para hosts de armazenamento do GitHub fora da lista. Se um agente precisar baixá-los, o bloco de violações da proteção nomeia o host, e o dono decide se o acrescenta. Severidade: baixa. Esforço: P. Dono: devops-engineer.

**A5. Hooks nos clones.** Evidências:
- O passo 3 (linha 90) grava `core.hooksPath` com o valor lido do principal e não confere se ele está vazio. Um valor vazio desliga os hooks, e só o passo 4 mostraria isso.
- O script (linhas 160-161) executa, dentro da proteção, `git config ... core.hooksPath`. O `.claude/settings.json:34` nega esse comando ao agente, e o script faz a mesma coisa por outro caminho.
- No clone, `.git/config` fica dentro da escrita liberada, e a regra `Edit(//home/rodrigoisensee/MetricasDSPD-wt/**)` permite editá-lo. Com isso, o agente pode tirar o `pre-push`, que é o que bloqueia a `main`.

Correção mínima:
- Gravar `git -C <clone> config core.hooksPath .githooks`, valor literal, conforme `docs/engineering/guia-do-desenvolvedor.md:11`.
- O passo 4 recusar a cópia se `hooks` for diferente de `.githooks`.
- Acrescentar a `permissions.deny` do arquivo proposto `"Edit(//home/rodrigoisensee/MetricasDSPD-wt/*/.git/**)"` e `"Write(//home/rodrigoisensee/MetricasDSPD-wt/*/.git/**)"`.
- O dono confirmar no GitHub que a regra da `main` exige PR e não tem bypass para a conta que os agentes usam. O hook local é conveniência, não controle.

Severidade: média. Esforço: P. Dono: devops-engineer e dono (regra no GitHub).

**A6. Argumentos do script.** Correção mínima, logo depois da linha 154:
- `[[ "$n" =~ ^[0-9]{3}[a-z]?$ ]] || { echo "NNN inválido"; exit 1; }`
- `case "$b" in -*) echo "branch inválida"; exit 1;; esac`

Severidade: baixa. Esforço: P. Dono: devops-engineer.

**A7. Leitura da home.** A proteção nega a leitura de uma lista fixa (configuração do Claude e o `.env` do projeto). `~/.ssh` e o resto da home continuam legíveis dentro dela, e a rede liberada ao GitHub é um canal de saída. Correção mínima: acrescentar `"/home/rodrigoisensee/.ssh"` a `sandbox.filesystem.denyRead` (além dos padrões do A1) e conferir o efeito na sessão nova. Não negue `~/.config/gh`, porque os agentes usam a CLI do GitHub para PR. Severidade: baixa (sem caminho de ataque conhecido hoje além do A1). Esforço: P. Dono: devops-engineer e dono.

## Riscos aceitos e ferramentas
Nenhum risco aceito. O `excludedCommands` vazio e o `--force` da 090 são decisões do dono, já previstas no plano, e não riscos aceitos por este parecer.

Ferramentas: leitura estática; `strings` e `grep` no binário instalado para conferir as chaves `allowedDomains`, `strictAllowlist`, `allowUnsandboxedCommands`, `allowAllUnixSockets` e `denyRead`; `wc -c` para provar a leitura (S1, S2), sem exibir conteúdo. Não rodei `gitleaks`, `zizmor` nem `actionlint` porque não se aplicam a este plano: nenhum workflow nem código mudou. Nenhuma suíte foi rodada, porque o plano não tem código. Não executei nenhum comando do plano.
