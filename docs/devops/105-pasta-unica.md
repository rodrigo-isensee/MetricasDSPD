# 105 - Pasta única das cópias de trabalho, dentro da proteção (E7.602)

Autor: devops-engineer. Data: 2026-11-17. Pedido: 105-melhorias-15-11. Este documento é proposta: nada aqui foi executado (só leitura e escrita de documento, sem `git worktree`, `clone`, `pnpm install` nem `push`, tudo dentro da proteção). Quem roda os comandos é o dono, no terminal dele. A decisão é do dono (`R-CONFORMIDADE`).

## 1. Proposta

Pasta única `/home/rodrigoisensee/MetricasDSPD-wt/`, com cada cópia como **clone independente** (`.git` próprio), nome `MetricasDSPD-wt/<NNN>`.

| | Worktree (hoje) | Clone independente (proposto) |
|---|---|---|
| `.git` | `.git/worktrees/<nome>` dentro do repositório principal | próprio, dentro da cópia |
| `commit`, `fetch`, `switch` na proteção | falham: `.git/worktrees` do principal é somente leitura ("Read-only file system" em `index.lock`) | funcionam, pois tudo que gravam está dentro da pasta liberada |
| Lista de escrita | uma entrada por cópia (hoje 11) | uma entrada só, a pasta |
| Disco | compartilha objetos | objetos próprios (o repositório é pequeno; custo aceitável) |
| Risco | uma cópia mexe no `.git` do principal | isolamento total; o principal fica fora da escrita |

Escolha: clone. A worktree só serviria se liberássemos escrita em `.git/worktrees` e em partes do `.git` do principal, o que abre a porta para o repositório da `main`. O clone mantém a fronteira: o agente só escreve na pasta única. O clone usa `origin` = GitHub (não o caminho local), para `fetch` e a base `origin/develop` serem as reais.

Ressalva: `.git/hooks` e `core.hooksPath` do clone. O projeto usa `.githooks` (pre-push contra a `main`); o script de criação (seção 5) ativa os hooks do clone com o mesmo caminho do repositório principal. Não verifiquei o valor aqui: o hook do Forge bloqueia a leitura de `core.hooksPath` por agente. O dono confere (passo 4).

## 2. `.claude/settings.local.json` novo

Arquivo pronto: `docs/devops/105-pasta-unica.settings.local.json` (mesmo texto abaixo). O dono instala com um único comando (seção 3, passo 1).

```json
{
  "sandbox": {
    "enabled": true,
    "autoAllowBashIfSandboxed": true,
    "filesystem": {
      "allowWrite": [
        "/home/rodrigoisensee/MetricasDSPD-wt"
      ]
    },
    "network": {
      "allowUnixSockets": [
        "/tmp/claude-1000"
      ],
      "allowedDomains": [
        "github.com",
        "api.github.com",
        "codeload.github.com",
        "objects.githubusercontent.com",
        "registry.npmjs.org"
      ]
    },
    "excludedCommands": []
  },
  "permissions": {
    "allow": [
      "Edit(//home/rodrigoisensee/MetricasDSPD-wt/**)"
    ]
  }
}
```

O que mudou em relação ao atual:
- `allowWrite`: as 11 entradas viram a pasta única. O cache do pnpm vai para dentro dela (`store-dir`, passo 3); `node_modules/.cache` já fica dentro de cada cópia. Nada precisa de escrita em `~/.local/share/pnpm`.
- `network.allowedDomains`: GitHub e registro do npm. O nome da chave (`allowedDomains`) é o que o campo `allowed_domains` do sandbox usa; **não consegui testar** se a sua versão do Claude Code lê a chave dentro de `settings.local.json`. Se o `pnpm install` falhar com host negado, o bloco `<sandbox_violations>` nomeia o host; acrescente-o aqui.
- `allowAllUnixSockets: true` sai (abria qualquer socket, inclusive o do Docker, ou seja, root na máquina); fica só `/tmp/claude-1000`.
- `excludedCommands`: vazio (item 4).
- `permissions.allow`: duas entradas viram uma. O padrão antigo `Edit(//home/rodrigoisensee/Metricas/MetricasDSPD-*/**)` sai.

## 3. Comandos para o dono (terminal dele, nesta ordem)

Antes, o estado que levantei (leitura): as 12 cópias da tabela estão limpas (`git status` vazio); a 090 e a 085 têm 1 arquivo sujo cada; 059, 061, 067 e 083 estão com HEAD solto e limpas.

```bash
# 0. confira que cada branch em uso está no GitHub (nada sem push se perde ao apagar)
cd /home/rodrigoisensee/Metricas/MetricasDSPD && git fetch origin --prune
for n in 077 065 088 089 079 084 076 080 082 087 086 081; do
  d=/home/rodrigoisensee/MetricasDSPD-$n
  b=$(git -C "$d" branch --show-current)
  echo "$n $b sujo=$(git -C "$d" status --porcelain | wc -l) adiante=$(git -C "$d" rev-list --count origin/$b..HEAD 2>/dev/null || echo SEM-ORIGEM)"
done
# Se algum mostrar sujo>0, adiante>0 ou SEM-ORIGEM: commite e dê push (ou me avise) ANTES de seguir.

# 1. pasta única e configuração nova
mkdir -p /home/rodrigoisensee/MetricasDSPD-wt
cp /home/rodrigoisensee/Metricas/MetricasDSPD/.claude/settings.local.json /home/rodrigoisensee/settings.local.json.antigo
cp /home/rodrigoisensee/Metricas/MetricasDSPD/docs/devops/105-pasta-unica.settings.local.json /home/rodrigoisensee/Metricas/MetricasDSPD/.claude/settings.local.json

# 2. cache do pnpm dentro da pasta (uma vez; os hardlinks funcionam no mesmo disco)
pnpm config set store-dir /home/rodrigoisensee/MetricasDSPD-wt/.pnpm-store

# 3. clonar as 12 cópias em uso, na branch certa, e instalar
cd /home/rodrigoisensee/MetricasDSPD-wt
while read -r n b; do
  git clone --branch "$b" https://github.com/rodrigo-isensee/MetricasDSPD.git "$n" &&
  git -C "$n" config core.hooksPath "$(git -C /home/rodrigoisensee/Metricas/MetricasDSPD config --get core.hooksPath)" &&
  (cd "$n" && pnpm install --frozen-lockfile)
done <<'EOF'
077 feat/105-tamanho-sprints
065 feat/105-t8-sprint-real
088 test/105-k412-k414-t15-texto
089 ci/105-ci-economia
079 ci/105-k405-diagnostico
084 fix/105-e2e-habilitador
076 ci/105-esperas-explicitas
080 test/105-k406-iniciativa
082 docs/105-k410-roteiro-dono
087 docs/105-k411-roteiro-dono-texto
086 test/105-k413-slugs
081 docs/105-k407-roteiro-vm
EOF
# Cópias de revisão (059, 061, 067, 083, 085): não clone agora; nascem sob demanda pelo script (seção 5), na branch revisada.
# 090 (prova local): descartável (item 6).

# 4. conferir
cd /home/rodrigoisensee/MetricasDSPD-wt
for d in */; do d=${d%/}
  echo "$d $(git -C $d branch --show-current) sujo=$(git -C $d status --porcelain | wc -l) hooks=$(git -C $d config core.hooksPath) node_modules=$([ -d $d/node_modules ] && echo ok || echo FALTA)"
done
```

Observações:
- O passo 3 é sequencial de propósito (8 GB): um `pnpm install` por vez, com o store compartilhado, é rápido a partir da segunda cópia.
- `.env` não é versionado: se a cópia precisar de `.env`, o dono copia o do principal à mão (`cp .env ../MetricasDSPD-wt/<NNN>/.env`); o agente não lê `.env` (a proteção nega).
- O `git config --get core.hooksPath` acima roda no terminal do dono, não de agente.
- Depois de tudo conferido, reinicie a sessão do Claude Code (a configuração do sandbox só vale em sessão nova).

## 4. `excludedCommands`: o que acontece sem `pnpm`, `docker`, `psql`, `tsx`

Fatos da proteção: escrita só nas pastas liberadas; rede só pelos domínios declarados; cada comando tem rede privada (localhost de um Postgres subido fora não é alcançável). **Não rodei nada disso**: a análise é de leitura dos scripts, a confirmar na primeira cópia nova.

| Tarefa | Dentro da proteção sem a lista | Observação |
|---|---|---|
| `pnpm install --frozen-lockfile` | funciona se o registro do npm estiver nos domínios e o store estiver na pasta única | `store-dir` do passo 3 |
| `pnpm run lint`, `format:check`, `typecheck`, `build`, `size` | funciona | só lê e grava na cópia |
| testes unitários (`vitest`, `cobertura`) do server e do web | funciona, se não tocarem em Postgres | `pronto` do server = typecheck + lint + cobertura; o do web = typecheck + cobertura + build + size. Se a cobertura do server incluir o projeto `pg`, quebra |
| `tsx` (scripts, coleta) | funciona se só ler/gravar na cópia | coleta real fala com BusinessMap/Acelerato e Postgres: quebra (domínios e banco) |
| `pnpm run test:pg` (`scripts/test-pg.sh`) | **quebra**: chama `docker compose up` (socket do Docker) e conecta em `127.0.0.1:5432` | |
| `pnpm run db:*`, `psql` | **quebra**: sem banco alcançável | |
| e2e (Playwright) | **quebra** em geral: sobe servidor, web e Postgres e abre navegador; rede privada por comando | |

Recomendação: **lista vazia**, como no arquivo proposto. Os testes de Postgres e e2e rodam no CI (a suíte completa já é do CI) e, quando for preciso local, no terminal do dono, fora do agente.

Risco de cada lado:
- Manter `docker` na lista (ou `allowAllUnixSockets`): o agente passa a falar com o daemon do Docker, o que equivale a root no WSL e anula a proteção (pode montar qualquer pasta, inclusive a `main` e `.ssh`). É o que a ordem do dono quer eliminar.
- Manter `pnpm` e `tsx` na lista: executam fora da proteção, e `pnpm install` roda scripts de pacotes de terceiros (cadeia de suprimentos) sem isolamento. Sem a lista, o `pnpm install` roda cercado pela rede e pela escrita permitidas.
- Esvaziar: o custo é o agente não rodar `test:pg` e e2e localmente; o parecer do QA e a "prova" desses passam a citar o CI verde ou o dono rodando. Mais lento por rodada, mais seguro.

Decisão do dono: (A) lista vazia (recomendado), ou (B) manter só `pnpm run test:pg*` e `docker` por um tempo (não recomendado; reabre a saída da proteção). Ainda assim, o `docker` fica fora de (B) sem o dono assumir o risco por escrito.

## 5. Script de criação de cópia nova (só o texto proposto)

Mora em `scripts/nova-copia.sh` no repositório (versionado, revisado como qualquer script). Quem o roda: o **dono** ou o Jarvis, dentro da proteção (só precisa de rede para GitHub e npm e de escrita na pasta única). Nenhum agente de código o executa por conta própria. O `tech-lead`/Jarvis o roda **antes** de emitir o brief, de modo que nenhuma cópia nasce sem `node_modules`.

```bash
#!/bin/bash
# Uso: scripts/nova-copia.sh <NNN> <branch-nova> [<base>=develop]
# Cria /home/rodrigoisensee/MetricasDSPD-wt/<NNN> como clone independente, na branch, com dependências instaladas.
set -euo pipefail
n="${1:?uso: nova-copia.sh <NNN> <branch> [base]}"; b="${2:?branch}"; base="${3:-develop}"
raiz=/home/rodrigoisensee/MetricasDSPD-wt
destino="$raiz/$n"
[ -e "$destino" ] && { echo "já existe: $destino"; exit 1; }
git clone --branch "$base" https://github.com/rodrigo-isensee/MetricasDSPD.git "$destino"
cd "$destino"
hooks="$(git -C /home/rodrigoisensee/Metricas/MetricasDSPD config --get core.hooksPath || true)"
[ -n "$hooks" ] && git config core.hooksPath "$hooks"
# branch existente no origin: usa; senão cria a partir da base
if git ls-remote --exit-code --heads origin "$b" >/dev/null 2>&1; then
  git fetch origin "$b" && git switch "$b"
else
  git switch -c "$b"
fi
pnpm install --frozen-lockfile
[ -d node_modules ] || { echo "node_modules ausente: instalação falhou"; exit 1; }
echo "pronta: $destino ($b)"
```

Mudar `scripts/` é do dev da stack ou do devops em branch própria, passando por review; este texto é só a proposta. Os agentes não leem `.git/config` do principal dentro da proteção? Ler é permitido; o hook do Forge só barra o comando literal `git config --get core.hooksPath` em sessão de agente, então o script deve ser executado pelo dono ou o valor do `hooksPath` fixado no script (`.githooks`), se o dono preferir. Ponto a confirmar com o dono.

## 6. Apagar as worktrees antigas sem perder trabalho

Regra: só apaga o que está limpo e o que o GitHub já tem. Na máquina do dono:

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

- Só entra na remoção a linha com `sujo=0` e `adiante=0` (HEAD solto sem commits fora do remoto também conta como `adiante=0`).
- Remover: `git worktree remove /home/rodrigoisensee/MetricasDSPD-NNN` (sem `--force`: ele próprio recusa cópia suja). Depois `git worktree prune`.
- Com `sujo>0`: 085 e 090 têm 1 arquivo sujo cada. A 090 (prova local, `integra/105-prova-local`) é descartável por decisão do dono: veja `git -C ... status` e apague com `git worktree remove --force` só depois de ler o arquivo. A 085 (revisão): ver o arquivo; se for parecer, commite na branch revisada ou copie antes.
- Com `adiante>0` ou `SEM-ORIGEM`: dê push ou salve com `git bundle` antes; nunca apague.
- Só apague as worktrees depois do passo 4 da seção 3 mostrar as 12 cópias novas conferidas, para não ficar sem cópia de trabalho.
- Os `.log` soltos em `/home/rodrigoisensee/` (`MetricasDSPD-*-push.log`, `*-pronto.log`) não têm trabalho; apague junto ou deixe.
