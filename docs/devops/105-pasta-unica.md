# 105 - Pasta única das cópias de trabalho, dentro da proteção (E7.602, volta E7.605, volta 2 E7.607)

Autor: devops-engineer. Data: 2026-11-17. Pedido: 105-melhorias-15-11. Revisão de segurança que reprovou a versão anterior: `docs/security/106-pasta-unica.md` (A1 a A3 bloqueantes, A4 a A7 recomendados) e a revalidação dele (A8 a A10 bloqueantes, A11 e A12 recomendados). A2, A4, A5, A6 e A7 ficaram resolvidos; esta volta 2 trata A8 a A12. Este documento é proposta: nada aqui foi executado (só leitura e escrita de documento, tudo dentro da proteção). A decisão é do dono (`R-CONFORMIDADE`). Quem roda os comandos é o assistente do app, com as exceções da seção 3 (as que a própria proteção impede).

## 1. Proposta

Pasta única `/home/rodrigoisensee/MetricasDSPD-wt/`, cada cópia como **clone independente** (`.git` próprio), nome `MetricasDSPD-wt/<NNN>`.

| | Worktree (hoje) | Clone independente (proposto) |
|---|---|---|
| `.git` | `.git/worktrees/<nome>` dentro do principal | próprio, dentro da cópia |
| `commit`, `fetch`, `switch` na proteção | falham: `.git/worktrees` do principal é somente leitura | funcionam: tudo que gravam está na pasta liberada |
| Lista de escrita | uma entrada por cópia (hoje 11) | uma entrada, a pasta |
| Disco | compartilha objetos | objetos próprios (repositório pequeno) |
| Risco | uma cópia mexe no `.git` do principal | isolamento; o principal fica fora da escrita das cópias |

Escolha: clone, com `origin` = GitHub. Redação: a sessão aberta no principal (a do Jarvis) continua gravando nele, porque a proteção sempre libera a pasta da sessão; "fora da escrita" vale para as cópias.

## 2. Configuração nova

Arquivo pronto: `docs/devops/105-pasta-unica.settings.local.json`. Mudanças em relação à versão anterior:
- **A3:** `sandbox.allowUnsandboxedCommands: false` (também no arquivo do projeto, como documentação; o que trava de fato é a do usuário, passo 2).
- **A4:** saem `codeload.github.com` e `objects.githubusercontent.com`. Ficam `github.com`, `api.github.com` e `registry.npmjs.org`. Log de CI baixado pela CLI pode redirecionar a host de armazenamento do GitHub: o bloco de violações nomeia o host e o dono decide acrescentar.
- **A1/A7:** `filesystem.denyRead` com `~/.ssh` e os `.env` da pasta única. O padrão com `*` **não foi testado** nesta versão; por isso a defesa principal do `.env` é o link simbólico (seção 3, passo 6), e o `denyRead` é a segunda camada. **A12:** o `.env` do principal entra no `denyRead` por caminho absoluto (`/home/rodrigoisensee/Metricas/MetricasDSPD/.env` e `.env.*`), no arquivo do projeto e no de usuário (passo 3), porque o link simbólico das cópias aponta para ele. `~/.config/gh` fica legível de propósito (a CLI do GitHub precisa).
- **A5:** `permissions.deny` de `Edit` e `Write` em `MetricasDSPD-wt/*/.git/**`. Limite honesto: isso barra as ferramentas de edição, não um `echo >> .git/config` no Bash. O controle real do envio à `main` é a regra da `main` no GitHub (exige PR, sem bypass para a conta dos agentes): o dono confirma no GitHub, o hook local é conveniência.
- Segue sem `allowAllUnixSockets` e com `excludedCommands: []`.

## 2.1 Agora, pelo assistente do app (esta noite, sem mexer em settings do dono)

Tira a exposição de credenciais hoje. Tudo dentro da proteção da sessão atual; nada aqui altera `~/.claude` nem `.claude/`. Limites verdadeiros da proteção: o `.env` do principal é negado à leitura (não dá para tirar o hash dele daqui) e só as cópias da lista de escrita (041, 041b, 052b a 052h, 056, 056d) aceitam `rm`; as demais voltam ao dono. Nunca se exibe conteúdo: só nome de arquivo e os 12 primeiros caracteres do hash.

1. **Varrer** todo `.env*` e arquivo de credencial nas cópias fora do principal (A8), só nome:
```bash
for d in /home/rodrigoisensee/MetricasDSPD-0* /home/rodrigoisensee/Metricas/MetricasDSPD-04*; do
  [ -d "$d" ] && find "$d" -path '*/node_modules' -prune -o -path '*/.git' -prune -o -type f \( -name '.env*' -o -name '*.pem' -o -name '*.key' -o -name '*.p12' -o -name '*.pfx' -o -name '.npmrc' -o -name '.netrc' -o -name '.pgpass' -o -name 'id_rsa*' -o -name 'id_ed25519*' -o -name 'credentials*' \) -print
done
```
   Conferência: lista só caminhos. O `.env.example` não é credencial (ignore). Entre eles deve aparecer `/home/rodrigoisensee/MetricasDSPD-052d/.env.antes-cert-20261031`.
2. **Hash de cada achado** (12 caracteres), agrupando iguais:
```bash
# LISTA = a saída do passo 1 salva em arquivo no scratchpad
while IFS= read -r f; do echo "$(sha256sum <"$f" | cut -c1-12)  $f"; done <"$LISTA" | sort
```
3. **O dono informa o hash do principal** (a proteção não o lê): no terminal dele, `sha256sum </home/rodrigoisensee/Metricas/MetricasDSPD/.env | cut -c1-12`, e cola só os 12 caracteres.
4. **Apagar as IGUAL** que estejam em pasta liberada para escrita, uma a uma (`rm -- "<caminho>"`), conferindo o hash antes. As IGUAL fora da lista de escrita (as outras 05x e 06x) ficam para o terminal do dono, com o laço da seção 3, passo 2.
5. **Voltam ao dono** (nunca se apaga aqui, nunca se exibe): todo achado DIFERENTE do principal, o backup `.env.antes-cert-20261031` se o hash não bater, e qualquer outro arquivo de credencial. Para cada um o dono escolhe: (a) mover para pasta fora de qualquer `allowWrite` e de qualquer cópia (por exemplo `~/segredos-antigos/`, modo 700), ou (b) apagar. Mover é do terminal dele (`mv`), porque as cópias fora da lista não são graváveis.
6. Conferência final: repetir o passo 1; deve sobrar só link simbólico, `.env.example` e o que o dono decidiu manter fora. As cópias 052d e 056d já expuseram o `.env`: rotacionar só com indício de leitura (critério do `security-engineer`).

## 3. Comandos (numerados, um por linha, com conferência)

Quem roda: o **assistente do app**, em sessão aberta **depois** do passo 4, dentro da proteção (A11). Os passos marcados **[TERMINAL DO DONO]** a proteção impede, de propósito (escrita em `~/.claude` e em `.claude/` do principal; `.env` do principal negado à leitura; `.git/worktrees` do principal somente leitura). Neles o dono cola o comando no terminal dele.

### Parte A: terminal do dono (uma vez)

1. **[TERMINAL DO DONO]** O que a seção 2.1 não alcança (cópias fora da lista de escrita e o hash do principal): conferir **todo `.env*`** (A8: inclui `.env.antes-*`, `.env.local` etc., não só `.env`) fora do principal, comparando só o hash, sem exibir conteúdo:
```bash
p=/home/rodrigoisensee/Metricas/MetricasDSPD/.env
for d in /home/rodrigoisensee/MetricasDSPD-0* /home/rodrigoisensee/Metricas/MetricasDSPD-04*; do
  for f in "$d"/.env*; do [ -f "$f" ] && [ ! -L "$f" ] || continue
    case "$f" in *.example) continue;; esac
    if [ "$(sha256sum <"$f")" = "$(sha256sum <"$p")" ]; then echo "IGUAL  $f"; else echo "DIFERENTE $f"; fi
  done
done
```
   Conferência: cada linha diz IGUAL ou DIFERENTE (nunca o conteúdo). As DIFERENTE ficam e o dono decide caso a caso: mover para fora de qualquer cópia e de qualquer `allowWrite` (ex.: `mkdir -m 700 ~/segredos-antigos && mv -- "$f" ~/segredos-antigos/`) ou apagar. Outros arquivos de credencial (`*.pem`, `*.key`, `.npmrc`, `.netrc`, `.pgpass`, `id_*`) entram pela varredura da seção 2.1, passo 1.
2. **[TERMINAL DO DONO]** Apagar as IGUAL (`p` do passo 1 precisa estar definido):
```bash
for d in /home/rodrigoisensee/MetricasDSPD-0* /home/rodrigoisensee/Metricas/MetricasDSPD-04*; do
  for f in "$d"/.env*; do [ -f "$f" ] && [ ! -L "$f" ] || continue
    case "$f" in *.example) continue;; esac
    [ "$(sha256sum <"$f")" = "$(sha256sum <"$p")" ] && rm -- "$f" && echo "apagado $f"
  done
done
```
   Conferência: `find /home/rodrigoisensee/MetricasDSPD-0* /home/rodrigoisensee/Metricas/MetricasDSPD-04* -maxdepth 2 -name '.env*' -type f ! -name '*.example'` só lista o que o dono decidiu manter (link simbólico, como o da 076, pode ficar). As cópias 052d e 056d já expuseram o `.env`; rotacionar só se houver indício de leitura (critério do `security-engineer`).
3. **[TERMINAL DO DONO]** A3 e A10: ligar a proteção e travar a saída na configuração de **usuário** (`~/.claude/settings.json`), preservando o que já existe (precisa de `jq`). Vale para toda sessão, inclusive as abertas dentro de um clone, que hoje rodam sem proteção porque o `settings.local.json` só existe no principal:
```bash
cp ~/.claude/settings.json ~/.claude/settings.json.antes
jq '.sandbox = ((.sandbox // {}) * {"enabled": true, "allowUnsandboxedCommands": false, "network": {"strictAllowlist": true}, "filesystem": {"denyRead": ["/home/rodrigoisensee/.ssh", "/home/rodrigoisensee/Metricas/MetricasDSPD/.env", "/home/rodrigoisensee/Metricas/MetricasDSPD/.env.*"]}})' ~/.claude/settings.json.antes > ~/.claude/settings.json.novo && jq -e . ~/.claude/settings.json.novo >/dev/null && mv ~/.claude/settings.json.novo ~/.claude/settings.json
```
   **Texto exato (opção 1, recomendada, usuário)** em `~/.claude/settings.json` (as outras chaves do arquivo permanecem; o `jq` substitui as listas `denyRead` que já existiam, então confira o `.antes` se houver uma):
```json
"sandbox": {
  "enabled": true,
  "allowUnsandboxedCommands": false,
  "network": { "strictAllowlist": true },
  "filesystem": { "denyRead": ["/home/rodrigoisensee/.ssh", "/home/rodrigoisensee/Metricas/MetricasDSPD/.env", "/home/rodrigoisensee/Metricas/MetricasDSPD/.env.*"] }
}
```
   **Texto exato (opção 2, alternativa, projeto)** em `.claude/settings.json` versionado do projeto (entra por branch e review; chega aos clones pelo `git`):
```json
{ "sandbox": { "enabled": true, "allowUnsandboxedCommands": false } }
```
   **Recomendo a opção 1.** O arquivo do projeto vive dentro de cada clone, que é gravável pelo agente (a regra de `Edit` bloqueia só `.git/**`), e uma sessão pode desfazê-lo para a seguinte; o de usuário fica fora de qualquer pasta liberada. Só a opção 1 impõe também `strictAllowlist` e o `denyRead` do principal nos clones. Não testado: a precedência entre usuário e projeto quando divergem; por isso a opção 2 sozinha não basta. As duas juntas não conflitam. A escolha é do dono.
   Conferência: `jq '.sandbox' ~/.claude/settings.json` mostra as quatro chaves; desfazer: `cp ~/.claude/settings.json.antes ~/.claude/settings.json`. Reinicie as sessões abertas.
   - **O que deixa de funcionar:** `dangerouslyDisableSandbox` é ignorado e todo comando roda na proteção; `strictAllowlist` nega (em vez de perguntar) host fora da lista. Perdem a saída: `docker`, `psql`, `test:pg`, `db:*`, coleta real, e2e, e qualquer comando que precise de host fora de `github.com`, `api.github.com`, `registry.npmjs.org`, de `~/.ssh` ou de escrita fora da pasta única.
   - **Regra do clone (A9): nada fora da proteção roda dentro de um clone.** O agente pode ter reescrito `.git/config`, os `.githooks` e o store, e um comando fora da proteção executaria isso.
     - `git push`: roda dentro da proteção (escreve em `.git` do clone; fala com `github.com`; `origin` HTTPS com a CLI como credencial, pois `~/.ssh` está negado). **Não testado** com a credencial do dono. Se falhar, o assistente não contorna: o dono, no terminal dele, busca do clone para o principal (`git -C /home/rodrigoisensee/Metricas/MetricasDSPD fetch /home/rodrigoisensee/MetricasDSPD-wt/<NNN> <branch>:<branch>`) e envia **dali**, nunca de dentro do clone.
     - Script à mão: só dentro da proteção ou a partir do principal; nunca no terminal do dono com o clone como diretório atual.
     - `test:pg`, `db:*`, coleta e e2e: só no CI ou no repositório principal; nunca no clone.
     - `gh`: dentro da proteção (fala com `api.github.com`, lê `~/.config/gh`).
4. **[TERMINAL DO DONO]** Instalar a configuração do projeto e reiniciar a sessão:
```bash
cp /home/rodrigoisensee/Metricas/MetricasDSPD/.claude/settings.local.json /home/rodrigoisensee/settings.local.json.antigo
cp /home/rodrigoisensee/Metricas/MetricasDSPD/docs/devops/105-pasta-unica.settings.local.json /home/rodrigoisensee/Metricas/MetricasDSPD/.claude/settings.local.json
mkdir -p /home/rodrigoisensee/MetricasDSPD-wt
```
   Conferência: `jq -e '.sandbox.allowUnsandboxedCommands == false' /home/rodrigoisensee/Metricas/MetricasDSPD/.claude/settings.local.json`. Reinicie a sessão do Claude Code (a configuração do sandbox só vale em sessão nova). Confirme no GitHub (A5) que a regra da `main` exige PR e não tem bypass para a conta dos agentes.

### Parte B: assistente do app (sessão nova, dentro da proteção)

5. Conferir que cada branch em uso está no GitHub (nada sem push se perde):
```bash
cd /home/rodrigoisensee/Metricas/MetricasDSPD && git fetch origin --prune
for n in 077 065 088 089 079 084 076 080 082 087 086 081; do d=/home/rodrigoisensee/MetricasDSPD-$n; b=$(git -C "$d" branch --show-current); echo "$n $b sujo=$(git -C "$d" status --porcelain | wc -l) adiante=$(git -C "$d" rev-list --count origin/$b..HEAD 2>/dev/null || echo SEM-ORIGEM)"; done
```
   Conferência: toda linha com `sujo=0 adiante=0`. Qualquer outra: parar e avisar o dono (commit e push antes de seguir).
6. Criar as 12 cópias com o script da seção 5, um comando por cópia (sequencial, 8 GB), na ordem:
```bash
cd /home/rodrigoisensee/Metricas/MetricasDSPD && scripts/nova-copia.sh 077 feat/105-tamanho-sprints
```
   Repita com: `065 feat/105-t8-sprint-real`, `088 test/105-k412-k414-t15-texto`, `089 ci/105-ci-economia`, `079 ci/105-k405-diagnostico`, `084 fix/105-e2e-habilitador`, `076 ci/105-esperas-explicitas`, `080 test/105-k406-iniciativa`, `082 docs/105-k410-roteiro-dono`, `087 docs/105-k411-roteiro-dono-texto`, `086 test/105-k413-slugs`, `081 docs/105-k407-roteiro-vm`. (Esse script só existe depois de entrar por branch e review; até lá, o dono roda a sequência equivalente do script à mão.) Cópias de revisão (059, 061, 067, 083, 085) nascem sob demanda; 090 é descartável.
   Conferência por cópia: a última linha é `pronta: <pasta> (<branch>)`.
7. `.env` das cópias (A1): o script já cria o link simbólico `<cópia>/.env` apontando para o do principal; o assistente **não copia** `.env` e não o lê. Conferência: `ls -l /home/rodrigoisensee/MetricasDSPD-wt/*/.env` mostra `->` para `/home/rodrigoisensee/Metricas/MetricasDSPD/.env`, e `find /home/rodrigoisensee/MetricasDSPD-wt -maxdepth 2 -name '.env*' -type f` não devolve nada.
8. Conferir o conjunto:
```bash
cd /home/rodrigoisensee/MetricasDSPD-wt && for d in */; do d=${d%/}; h=$(git -C $d config core.hooksPath); echo "$d $(git -C $d branch --show-current) sujo=$(git -C $d status --porcelain | wc -l) hooks=$h $([ "$h" = .githooks ] || echo HOOKS-ERRADO) node_modules=$([ -d $d/node_modules ] && echo ok || echo FALTA) env=$([ -L $d/.env ] && echo link || echo SEM-LINK)"; done
```
   Conferência (A5): toda cópia com `hooks=.githooks`, sem `HOOKS-ERRADO`, `node_modules=ok`, `env=link` ou `SEM-LINK` (sem `.env` regular). Recuse a cópia que falhar. Obs.: o hook do Forge barra o comando literal `git config --get core.hooksPath` em sessão de agente; se barrar o passo 8, o dono roda esse passo.
9. Só depois do passo 8 conferido: apagar as worktrees antigas (seção 6), que é **[TERMINAL DO DONO]** (`.git/worktrees` do principal é somente leitura na proteção).

Observações: o `pnpm install` roda cercado pela rede e pela escrita permitidas; o store fica só nas cópias (A2, abaixo); a configuração global do `pnpm` **não** é alterada.

## 4. `excludedCommands` vazio

Fatos da proteção: escrita só nas pastas liberadas; rede só nos domínios declarados; cada comando tem rede privada. A análise é de leitura dos scripts, a confirmar na primeira cópia nova.

| Tarefa | Dentro da proteção | Observação |
|---|---|---|
| `pnpm install --frozen-lockfile --store-dir ...` | funciona com o registro nos domínios | store só dos clones (A2) |
| `lint`, `format:check`, `typecheck`, `build`, `size` | funciona | só lê e grava na cópia |
| testes unitários (`vitest`) sem Postgres | funciona | cobertura do server com projeto `pg` quebra |
| `tsx` de script local | funciona | coleta real quebra (domínios e banco) |
| `test:pg`, `db:*`, `psql`, e2e | **quebram** | sem Docker nem banco; rodam no CI ou no repositório principal (A9) |

Recomendação: lista vazia. Manter `docker` ou `allowAllUnixSockets` equivale a root no WSL e anula a proteção; manter `pnpm` e `tsx` na lista roda código de terceiros fora dela. Custo aceito: o parecer do QA cita CI verde ou o dono rodando `test:pg`, `db:*`, coleta e e2e a partir do principal, nunca de um clone. Decisão do dono: (A) vazia (recomendado); (B) manter `pnpm run test:pg*` e `docker` não é recomendado e exige o dono assumir o risco por escrito.

## 5. Script `scripts/nova-copia.sh` (só o texto proposto)

Versionado e revisado como qualquer script; mudar `scripts/` é de branch própria com review. Corrige A1 (link do `.env`), A2 (`--store-dir` só no comando), A5 (`.githooks` literal, sem ler `.git/config` do principal) e A6 (validação).

```bash
#!/bin/bash
# Uso: scripts/nova-copia.sh <NNN> <branch> [<base>=develop]
# Cria /home/rodrigoisensee/MetricasDSPD-wt/<NNN> como clone independente, na branch, com dependências instaladas.
set -euo pipefail
n="${1:?uso: nova-copia.sh <NNN> <branch> [base]}"; b="${2:?branch}"; base="${3:-develop}"
[[ "$n" =~ ^[0-9]{3}[a-z]?$ ]] || { echo "NNN inválido (use 3 dígitos e, opcional, 1 letra)"; exit 1; }
case "$b$base" in -*|*[[:space:]]*|*..*) echo "branch ou base inválida"; exit 1;; esac
case "$b" in -*) echo "branch inválida"; exit 1;; esac
case "$base" in -*) echo "base inválida"; exit 1;; esac
raiz=/home/rodrigoisensee/MetricasDSPD-wt
principal=/home/rodrigoisensee/Metricas/MetricasDSPD
destino="$raiz/$n"
[ -e "$destino" ] && { echo "já existe: $destino"; exit 1; }
git clone --branch "$base" https://github.com/rodrigo-isensee/MetricasDSPD.git "$destino"
cd "$destino"
git config core.hooksPath .githooks
[ "$(git config core.hooksPath)" = ".githooks" ] || { echo "hooksPath não gravado"; exit 1; }
# branch existente no origin: usa; senão cria a partir da base
if git ls-remote --exit-code --heads origin "$b" >/dev/null 2>&1; then
  git fetch origin "$b" && git switch "$b"
else
  git switch -c "$b"
fi
# .env: só link para o do principal (negado à leitura do agente); nunca cópia
ln -s "$principal/.env" "$destino/.env"
pnpm install --frozen-lockfile --store-dir "$raiz/.pnpm-store"
[ -d node_modules ] || { echo "node_modules ausente: instalação falhou"; exit 1; }
echo "pronta: $destino ($b)"
```

Se a instalação falhar por cache de metadados (`~/.cache` não é gravável), acrescente `--cache-dir "$raiz/.pnpm-cache"` na mesma linha. O principal e o homolog continuam com o store padrão, fora da escrita do agente (o dono instala neles fora das cópias).

## 6. Apagar as worktrees antigas sem perder trabalho

**[TERMINAL DO DONO]**. Regra: só apaga o que está limpo e o que o GitHub já tem.

```bash
cd /home/rodrigoisensee/Metricas/MetricasDSPD && git fetch origin --prune
for d in /home/rodrigoisensee/MetricasDSPD-0* /home/rodrigoisensee/Metricas/MetricasDSPD-04*; do
  [ -e "$d/.git" ] || continue
  b=$(git -C "$d" branch --show-current)
  sujo=$(git -C "$d" status --porcelain --untracked-files=all | wc -l)
  if [ -n "$b" ]; then adiante=$(git -C "$d" rev-list --count "origin/$b..HEAD" 2>/dev/null || echo SEM-ORIGEM)
  else adiante=$(git -C "$d" rev-list --count HEAD --not --remotes 2>/dev/null); fi
  echo "$d branch=${b:-SOLTO} sujo=$sujo adiante=$adiante"
done
```

- Só entra na remoção a linha com `sujo=0` e `adiante=0`. `.env` regular que sobrou conta como sujo? Não (é ignorado): por isso os passos 1 e 2 vêm antes, e `git worktree remove` apaga os ignorados.
- Remover: `git worktree remove /home/rodrigoisensee/MetricasDSPD-NNN` (sem `--force`), depois `git worktree prune`.
- 085 e 090 têm 1 arquivo sujo cada: a 090 (prova local) é descartável por decisão do dono, e só leva `--force` depois de ele ler o arquivo; a 085, se for parecer, commite na branch revisada ou copie antes.
- `adiante>0` ou `SEM-ORIGEM`: push ou `git bundle` antes; nunca apague.
- Só depois do passo 8 conferido. Os `.log` soltos em `/home/rodrigoisensee/` não têm trabalho.

## 7. Pendências para o dono

- Escolher (A) ou (B) da seção 4.
- Confirmar que o padrão `*` do `denyRead` é aceito na sessão nova (senão vale o link do passo 7).
- Escolher a opção 1 (usuário, recomendada) ou 2 (projeto) do passo 3, ou as duas (A10).
- Confirmar o `git push` com credencial dentro da proteção (passo 3); sem ele, o push das cópias é do terminal do dono.
- Regra da `main` no GitHub sem bypass (A5).
