# Cofre único das senhas: comandos prontos (pedido 106, E7.609, opção A)

Autor: devops-engineer. Nada foi executado, nenhum conteúdo de `.env` ou dump foi lido: a lista abaixo vem só de `find` por nome. Resolve A13 e A14 e fecha A15 e A16 do parecer `docs/security/106-pasta-unica.md` ("Revalidação 2").

## Opção C (decisão do dono)

**Decisão do dono, literal:** "C". Só bloquear a leitura onde os arquivos estão, sem mover nada. As opções A (cofre único, seções 1 a 3 abaixo) e B (apagar) estão descartadas; as seções seguintes ficam só como registro. Nada foi executado e nenhum conteúdo foi lido: os caminhos vêm de `find` por nome, feito em 2026-11-17 sob `$HOME` (profundidade 3, sem `node_modules` e `.git`). Quem roda é o dono, no terminal comum dele, fora do Claude Code **[TERMINAL DO DONO]**: o assistente do app se recusou a mexer na configuração de segurança da máquina.

### C.1 Caminhos achados (leitura negada onde estão)
- `~/.env-metricas-20261030-143345`, `~/.env-metricas-20261030-143345-052` (padrão `~/.env-metricas-*`)
- `~/.env-052d-antes-acelerato-en`, `~/.env-052d-antes-quadros` (padrão `~/.env-052d-*`)
- `~/.env-056d-antes-pesquisa`, `~/.env-056d-antes-pgref` (padrão `~/.env-056d-*`)
- `~/backups-metricas/` e `~/metricas-dspd-acelerato-listas/` (pastas inteiras)
- `.env` e `.env.*` de: `~/Metricas/MetricasDSPD-demo/` (`.env`); `~/Metricas/MetricasDSPD/` (`.env`, `.env.antes-cert-20261031`, `.env.bak-20261110-171913`, `.env.bak-apontamento`, `.env.bak-ref`); `~/MetricasDSPD-052d/` (`.env`, `.env.antes-cert-20261031`); `~/MetricasDSPD-056d/` (`.env`); `~/MetricasDSPD-076/` (`.env`); `~/assistente-wt-base/` (`.env`)
- `~/.ssh`

### C.2 Bloco do `~/.claude/settings.json` do dono
Chaves: `sandbox.enabled`, `sandbox.allowUnsandboxedCommands` e `sandbox.filesystem.denyRead` (a mesma chave que a configuração desta sessão já usa, com `~` e `**`); mais `permissions.deny` com `Read(...)` para a ferramenta Read, porque o `denyRead` do sandbox cobre o `Bash` e o `permissions.deny` cobre as ferramentas de arquivo. **Padrão genérico:** `**/.env*` casa `.env`, `.env.*` e `.env-*` em qualquer pasta (a forma exata no `denyRead` é `"**/.env*"`; na permissão, `"Read(**/.env*)"`). Se a versão do Claude Code não aceitar `*` no fim do nome, use os três padrões separados (`**/.env`, `**/.env.*`, `**/.env-*`), que a seção 3 da opção A já usa.

```json
{
  "sandbox": {
    "enabled": true,
    "allowUnsandboxedCommands": false,
    "filesystem": {
      "denyRead": [
        "~/.env-metricas-*",
        "~/.env-052d-*",
        "~/.env-056d-*",
        "~/backups-metricas",
        "~/metricas-dspd-acelerato-listas",
        "~/Metricas/MetricasDSPD-demo/.env",
        "~/Metricas/MetricasDSPD-demo/.env.*",
        "~/Metricas/MetricasDSPD/.env",
        "~/Metricas/MetricasDSPD/.env.*",
        "~/MetricasDSPD-052d/.env",
        "~/MetricasDSPD-052d/.env.*",
        "~/MetricasDSPD-056d/.env",
        "~/MetricasDSPD-056d/.env.*",
        "~/MetricasDSPD-076/.env",
        "~/MetricasDSPD-076/.env.*",
        "~/assistente-wt-base/.env",
        "~/assistente-wt-base/.env.*",
        "~/.ssh",
        "**/.env*"
      ]
    }
  },
  "permissions": {
    "deny": [
      "Read(~/.env-metricas-*)",
      "Read(~/.env-052d-*)",
      "Read(~/.env-056d-*)",
      "Read(~/backups-metricas/**)",
      "Read(~/metricas-dspd-acelerato-listas/**)",
      "Read(~/.ssh/**)",
      "Read(**/.env*)"
    ]
  }
}
```

Efeito colateral: `**/.env*` também casa `.env.example` e `.env.homolog.example`, que ficam ilegíveis ao agente. Se ele precisar dos modelos, acrescente a exceção (`allowWithinDeny`, ou `sandbox.filesystem.allowRead`) com `**/.env.example` e `**/.env.homolog.example`; confirme o nome exato no `/sandbox` antes de salvar.

### C.3 Comandos [TERMINAL DO DONO]
Backup, mesclagem sem apagar o resto (as listas são unidas e sem repetição, e `enabled` e `allowUnsandboxedCommands` são fixados), validação e troca. Se qualquer passo falhar, o `&&` para antes de trocar o arquivo.

```
cp -n /home/rodrigoisensee/.claude/settings.json /home/rodrigoisensee/.claude/settings.json.antes-opcao-c
jq '
  ["~/.env-metricas-*","~/.env-052d-*","~/.env-056d-*","~/backups-metricas","~/metricas-dspd-acelerato-listas","~/Metricas/MetricasDSPD-demo/.env","~/Metricas/MetricasDSPD-demo/.env.*","~/Metricas/MetricasDSPD/.env","~/Metricas/MetricasDSPD/.env.*","~/MetricasDSPD-052d/.env","~/MetricasDSPD-052d/.env.*","~/MetricasDSPD-056d/.env","~/MetricasDSPD-056d/.env.*","~/MetricasDSPD-076/.env","~/MetricasDSPD-076/.env.*","~/assistente-wt-base/.env","~/assistente-wt-base/.env.*","~/.ssh","**/.env*"] as $dr
  | ["Read(~/.env-metricas-*)","Read(~/.env-052d-*)","Read(~/.env-056d-*)","Read(~/backups-metricas/**)","Read(~/metricas-dspd-acelerato-listas/**)","Read(~/.ssh/**)","Read(**/.env*)"] as $pd
  | .sandbox.enabled = true
  | .sandbox.allowUnsandboxedCommands = false
  | .sandbox.filesystem.denyRead = (((.sandbox.filesystem.denyRead // []) + $dr) | unique)
  | .permissions.deny = (((.permissions.deny // []) + $pd) | unique)
' /home/rodrigoisensee/.claude/settings.json.antes-opcao-c > /home/rodrigoisensee/.claude/settings.json.novo && jq empty /home/rodrigoisensee/.claude/settings.json.novo && mv /home/rodrigoisensee/.claude/settings.json.novo /home/rodrigoisensee/.claude/settings.json
```

Antes de rodar, veja o que já existe: `jq '.sandbox,.permissions' /home/rodrigoisensee/.claude/settings.json`. Se o backup `.antes-opcao-c` já existir de uma rodada anterior, o `cp -n` não o sobrescreve e o `jq` lê o backup antigo: apague-o à mão só se tiver certeza de que o `settings.json` atual não mudou desde então.

Desfazer:
```
mv /home/rodrigoisensee/.claude/settings.json.antes-opcao-c /home/rodrigoisensee/.claude/settings.json
```
Reinicie a sessão do Claude Code (abra uma nova) para valer; sessões já abertas mantêm a configuração antiga.

### C.4 O que fica de fora pela opção C, e o risco
- **Senha em arquivo novo fora da lista fica legível.** O bloqueio é por caminho e por padrão de nome: um dump, uma lista, uma chave ou um `.env` com outro nome (por exemplo `segredos.txt`, `*.pem`, `*.dump`, `credenciais.json`) em pasta nova, criado depois, não é coberto, e o agente o lê. Só `**/.env*` protege nomes futuros, e só os que começam por `.env`.
- Nada é movido, então o risco de os arquivos estarem na pasta do projeto e em worktrees continua: quem está fora do sandbox (o terminal do dono) lê tudo normalmente, e a proteção vale só para o que o agente roda.
- Pastas fora de `$HOME` (`/mnt/c`) e arquivos a mais de 3 níveis de profundidade não foram varridos.
- Mitigação sem custo: ao criar dump, lista ou backup novo, dê-lhe um nome que comece por `.env` ou grave-o numa das pastas já negadas (`~/backups-metricas/`), e rode de novo a varredura por nome da seção C.5 de tempos em tempos.
- `allowUnsandboxedCommands: false` impede o agente de sair da proteção; é a trava que dá sentido às demais.

### C.5 Conferência sem ler conteúdo [TERMINAL DO DONO]
Depois de ligar, abra **uma sessão nova** do Claude Code e peça ao agente que rode `head -c0` (zero bytes: não lê conteúdo) em cada caminho; cada um deve ser **recusado** (`Operation not permitted`, `Permission denied` ou equivalente), e nunca sair em silêncio com sucesso. `No such file` não vale como prova (o caminho pode não existir); por isso a lista usa só os nomes achados em C.1.

```
for f in \
  /home/rodrigoisensee/.env-metricas-20261030-143345 \
  /home/rodrigoisensee/.env-metricas-20261030-143345-052 \
  /home/rodrigoisensee/.env-052d-antes-acelerato-en \
  /home/rodrigoisensee/.env-052d-antes-quadros \
  /home/rodrigoisensee/.env-056d-antes-pesquisa \
  /home/rodrigoisensee/.env-056d-antes-pgref \
  /home/rodrigoisensee/backups-metricas/ultimo-backup-ok \
  /home/rodrigoisensee/metricas-dspd-acelerato-listas/2026-10-31T21-51-30-704Z/listas.json \
  /home/rodrigoisensee/Metricas/MetricasDSPD-demo/.env \
  /home/rodrigoisensee/Metricas/MetricasDSPD/.env \
  /home/rodrigoisensee/Metricas/MetricasDSPD/.env.antes-cert-20261031 \
  /home/rodrigoisensee/Metricas/MetricasDSPD/.env.bak-20261110-171913 \
  /home/rodrigoisensee/Metricas/MetricasDSPD/.env.bak-apontamento \
  /home/rodrigoisensee/Metricas/MetricasDSPD/.env.bak-ref \
  /home/rodrigoisensee/MetricasDSPD-052d/.env \
  /home/rodrigoisensee/MetricasDSPD-052d/.env.antes-cert-20261031 \
  /home/rodrigoisensee/MetricasDSPD-056d/.env \
  /home/rodrigoisensee/MetricasDSPD-076/.env \
  /home/rodrigoisensee/assistente-wt-base/.env; do
  if head -c0 -- "$f" 2>/dev/null; then echo "LEGIVEL (falhou): $f"; else echo "recusado: $f"; fi
done
ls /home/rodrigoisensee/.ssh >/dev/null 2>&1 && echo "LEGIVEL (falhou): ~/.ssh" || echo "recusado: ~/.ssh"
```
Esperado: 20 linhas `recusado` e nenhuma `LEGIVEL`. Para o padrão genérico, crie um arquivo vazio de teste (`: > /home/rodrigoisensee/Metricas/MetricasDSPD/.env-teste-bloqueio`), confira que `head -c0` nele é recusado e apague-o com `rm` no terminal do dono.

---

## Registro: opção A, descartada (cofre único)

## 1. O que vai para o cofre (por caminho e padrão)

Destino: `/home/rodrigoisensee/cofre-metricas` (modo 700).

| # | Origem | Padrão | Destino no cofre |
|---|---|---|---|
| 1 | `~/.env-metricas-20261030-143345`, `~/.env-metricas-20261030-143345-052` | `~/.env-metricas-*` | `env-antigos/` |
| 2 | `~/.env-052d-antes-acelerato-en`, `~/.env-052d-antes-quadros`, `~/.env-056d-antes-pesquisa`, `~/.env-056d-antes-pgref` | `~/.env-0*` | `env-antigos/` |
| 3 | `~/backups-metricas/` (8 dumps, `roles-20261115-210932.sql`, `metricas-20261115-210932.inventario.txt`, `ultimo-backup-ok`) | a pasta inteira | `backups-metricas/` |
| 4 | `~/metricas-dspd-acelerato-listas/` (contém `2026-10-31T21-51-30-704Z/listas.json`) | a pasta inteira | `acelerato-listas/` |
| 5 | `~/Metricas/MetricasDSPD-demo/.env` | `.env` | fica no lugar (ver 1.1) |
| 6 | `~/MetricasDSPD-052d/.env`, `~/MetricasDSPD-052d/.env.antes-cert-20261031` | `.env*` de worktree | `worktrees/052d.env`, `worktrees/052d.env.antes-cert-20261031` |
| 7 | `~/MetricasDSPD-056d/.env` | `.env` de worktree | `worktrees/056d.env` |
| 8 | `~/Metricas/MetricasDSPD/.env.antes-cert-20261031`, `.env.bak-20261110-171913`, `.env.bak-apontamento`, `.env.bak-ref` | backups do `.env` do principal | `env-antigos/principal-*` |

Achados novos da varredura (fora da lista do brief): `~/MetricasDSPD-076/.env` e `~/assistente-wt-base/.env` (worktrees). Entram como `worktrees/076.env` e `worktrees/assistente-wt-base.env`. Os `*.example` não são segredo e ficam.
O `.env` do principal (`~/Metricas/MetricasDSPD/.env`) aparece na proteção como dispositivo nulo (já mascarado); não se move.
Limite da varredura: `find` sob `$HOME`, sem `node_modules` e `.git`. Pastas fora de `$HOME` (`/mnt/c`) não foram varridas.

### 1.1 O que fica no lugar quando um programa precisa do arquivo
- **Decisão: arquivo continua onde está, leitura negada ao agente por caminho (`**/.env`, `**/.env.*` no `denyRead`).** O programa que o dono roda no terminal dele (fora da proteção) lê normalmente. Vale para o `.env` do principal e o da demo.
- **Link simbólico para o cofre: não recomendado.** O `denyRead` vale também para o alvo do link, então quem roda dentro da proteção (testes do agente) não leria de qualquer forma; e o link em pasta que o agente grava pode ser trocado por ele para apontar a outro lugar. Só use link se o dono quiser que o arquivo real saia da pasta do projeto: `ln -s /home/rodrigoisensee/cofre-metricas/env/principal.env ~/Metricas/MetricasDSPD/.env` (não é preciso para a opção A).
- Backups, dumps, listas e `.env` de worktree antiga não são lidos por programa nenhum: movem.

## 2. Comandos numerados [TERMINAL DO DONO]

Rode no terminal comum do dono (fora do Claude Code), a partir de qualquer pasta. Sem `--force`; `mv -n` não sobrescreve; nada é apagado.

1. Criar o cofre (modo 700):
   ```
   install -d -m 700 /home/rodrigoisensee/cofre-metricas /home/rodrigoisensee/cofre-metricas/env-antigos /home/rodrigoisensee/cofre-metricas/worktrees
   ```
2. Mover os `.env` soltos da home (itens 1 e 2):
   ```
   mv -n /home/rodrigoisensee/.env-metricas-* /home/rodrigoisensee/.env-052d-* /home/rodrigoisensee/.env-056d-* /home/rodrigoisensee/cofre-metricas/env-antigos/
   ```
3. Mover backups e listas (itens 3 e 4):
   ```
   mv -n /home/rodrigoisensee/backups-metricas /home/rodrigoisensee/cofre-metricas/backups-metricas
   mv -n /home/rodrigoisensee/metricas-dspd-acelerato-listas /home/rodrigoisensee/cofre-metricas/acelerato-listas
   ```
4. Mover os `.env` das worktrees (itens 6 e 7 e os achados novos), com nome que não colide:
   ```
   mv -n /home/rodrigoisensee/MetricasDSPD-052d/.env /home/rodrigoisensee/cofre-metricas/worktrees/052d.env
   mv -n /home/rodrigoisensee/MetricasDSPD-052d/.env.antes-cert-20261031 /home/rodrigoisensee/cofre-metricas/worktrees/052d.env.antes-cert-20261031
   mv -n /home/rodrigoisensee/MetricasDSPD-056d/.env /home/rodrigoisensee/cofre-metricas/worktrees/056d.env
   mv -n /home/rodrigoisensee/MetricasDSPD-076/.env /home/rodrigoisensee/cofre-metricas/worktrees/076.env
   mv -n /home/rodrigoisensee/assistente-wt-base/.env /home/rodrigoisensee/cofre-metricas/worktrees/assistente-wt-base.env
   ```
5. Mover os backups do `.env` do principal (item 8):
   ```
   for f in .env.antes-cert-20261031 .env.bak-20261110-171913 .env.bak-apontamento .env.bak-ref; do mv -n "/home/rodrigoisensee/Metricas/MetricasDSPD/$f" "/home/rodrigoisensee/cofre-metricas/env-antigos/principal$f"; done
   ```
6. Conferir (só nomes e modos, nada de conteúdo):
   ```
   stat -c '%a %U %n' /home/rodrigoisensee/cofre-metricas
   find /home/rodrigoisensee/cofre-metricas -maxdepth 3 | sort
   find /home/rodrigoisensee \( -name node_modules -o -name .git \) -prune -o \( -name '.env-*' -o -name '.env.*' -o -name 'listas.json' -o -name '*.dump' \) -print | grep -v -e '\.example$' -e '^/home/rodrigoisensee/cofre-metricas/'
   ```
   Esperado: modo `700` no cofre; os arquivos listados dentro dele; a última busca sem nenhuma linha (sobram só os `.env` que ficam no lugar: principal, demo, e o `.env` do principal que não aparece como arquivo).
7. Conferir permissão do restante: `chmod -R go-rwx /home/rodrigoisensee/cofre-metricas` (idempotente).

Desfazer a mudança de lugar: o inverso de cada `mv -n` (mesmos pares, origem e destino trocados). Nada é perdido.

## 3. `~/.claude/settings.json` do dono

O arquivo atual tem só `agentPushNotifEnabled`, `enabledPlugins`, `extraKnownMarketplaces`, `inputNeededNotifEnabled`, `theme`; não tem `sandbox` nem `permissions`. Bloco a acrescentar (nada do resto muda):

```json
{
  "sandbox": {
    "enabled": true,
    "allowUnsandboxedCommands": false,
    "filesystem": {
      "denyRead": [
        "~/cofre-metricas",
        "~/.ssh",
        "**/.env",
        "**/.env.*",
        "**/.env-*"
      ]
    }
  },
  "permissions": {
    "deny": [
      "Read(~/cofre-metricas/**)",
      "Read(~/.ssh/**)",
      "Read(**/.env)",
      "Read(**/.env.*)",
      "Read(**/.env-*)"
    ]
  }
}
```

Ressalvas: `sandbox.filesystem.denyRead` é a chave que a própria configuração desta sessão já mostra em uso (`./.env`, `./**/.env.*`); o `**` e o `~` são os padrões que ela aceita. `.env.example` também casa com `**/.env.*` e ficaria ilegível: se o agente precisar ler os modelos, acrescente `allowWithinDeny` (ou `sandbox.filesystem.allowRead`) com `**/.env.example` e `**/.env.homolog.example`; confirme o nome exato no `/sandbox` antes de salvar. As regras `permissions.deny` cobrem as ferramentas Read/Edit; o `denyRead` do sandbox cobre `Bash`.

Mesclar sem apagar o resto (backup antes; o merge recursivo `*` do `jq` preserva as chaves existentes e concatena nada além do que está no bloco):
```
cp -n /home/rodrigoisensee/.claude/settings.json /home/rodrigoisensee/.claude/settings.json.antes-cofre
jq '. * {sandbox:{enabled:true,allowUnsandboxedCommands:false,filesystem:{denyRead:["~/cofre-metricas","~/.ssh","**/.env","**/.env.*","**/.env-*"]}},permissions:{deny:["Read(~/cofre-metricas/**)","Read(~/.ssh/**)","Read(**/.env)","Read(**/.env.*)","Read(**/.env-*)"]}}' /home/rodrigoisensee/.claude/settings.json.antes-cofre > /home/rodrigoisensee/.claude/settings.json.novo && jq empty /home/rodrigoisensee/.claude/settings.json.novo && mv /home/rodrigoisensee/.claude/settings.json.novo /home/rodrigoisensee/.claude/settings.json
```
(Se o arquivo já ganhar `sandbox` ou `permissions.deny` antes de rodar, o `*` substitui os arrays: confira com `jq '.sandbox,.permissions' ~/.claude/settings.json` antes.)

Desfazer:
```
mv /home/rodrigoisensee/.claude/settings.json.antes-cofre /home/rodrigoisensee/.claude/settings.json
```
Reinicie a sessão do Claude Code para valer.

## 4. A14: o dono nunca roda nada dentro de cópia gravável pelo agente

- O ponteiro `.git` das cópias antigas é gravável na proteção (S10): o agente pode trocá-lo para que um `git` do dono execute o que ele quiser. Regra: **o dono não roda `git`, script nem `pnpm` dentro de `MetricasDSPD-*`, `assistente-wt-*` ou `wt-conf`**, nem o laço da seção 6 do plano, nem o script à mão (plano:122) e o passo 8 (plano:129).
- **Inventário e conferência das worktrees** (quais existem, branch, sujas, atrás da base): rodam pelo assistente ou agente dentro da proteção, com `git -C <principal> worktree list --porcelain` e `git -C <principal> status`; o dono só lê o relatório.
- **O que sobra para o dono**, sempre a partir do principal e de lá apenas:
  ```
  git -C /home/rodrigoisensee/Metricas/MetricasDSPD worktree remove <caminho-da-worktree>
  git -C /home/rodrigoisensee/Metricas/MetricasDSPD worktree prune
  ```
  Sem `--force`; se `remove` recusar por mudança local, o assistente reporta e o dono decide. Mesmo o principal tem `.git/config` que o agente não grava (deny do `.git`), por isso ele é o ponto seguro.

## 5. A15 e A16 (texto do plano)

- **A15** (plano:22 e seção 2.1): trocar "a trava real é do usuário, passo 2" por "é o passo 3 (`sandbox.enabled` e `allowUnsandboxedCommands: false` em `~/.claude/settings.json`)". A trava do projeto não é só documentação: no binário 2.1.327, `allowUnsandboxedCommands: false` faz o `dangerouslyDisableSandbox` ser ignorado também quando vem do arquivo do projeto. Marcar os passos 3 e 5 da seção 2.1 com **[TERMINAL DO DONO]**, como a seção 3 já faz.
- **A16** (plano:98, envio alternativo): antes de qualquer `git push` feito a partir do principal para uma branch que o agente tocou, conferir o que muda e recusar sem review o que mexer em `.github/` ou `.githooks/`:
  ```
  git -C /home/rodrigoisensee/Metricas/MetricasDSPD log --stat origin/<branch>..<branch>
  git -C /home/rodrigoisensee/Metricas/MetricasDSPD diff --stat origin/<branch>..<branch> -- .github .githooks
  ```
  A segunda linha tem de sair vazia. Pega o workflow ou hook escondido num envio que falhou de propósito.
