---
tipo: revisao-seguranca
contrato: 1
pedido: 106-seguranca-copias
branch: docs/jarvis-2026-10-23
commit: db2cf559deea510afb1dc761c04ccad1a4cdff25
parecer: reprovado
revisor: forge:security-engineer
data: 2026-11-17
---
# Review de segurança: plano da pasta única das cópias de trabalho (pedido 106, E1.3; E7.604 e revalidação E7.606 do 105)

Propósito: dizer ao dono se o plano `docs/devops/105-pasta-unica.md` e o arquivo `docs/devops/105-pasta-unica.settings.local.json` cumprem a ordem 3 do dono (2026-11-17 20:25: nenhum agente roda fora da proteção do terminal). Público: dono, devops-engineer, Jarvis.

Primeira rodada sobre `dc5c75ed`, com A1 a A7. Esta é a revalidação sobre `db2cf559`. O plano não muda desde `83e9a49d`. Revisão estática, toda dentro da proteção: nenhum comando do plano foi executado e nenhum `.env` foi exibido. As sondas só abrem o arquivo com zero bytes lidos (`head -c0`).

## Gatilhos
Credenciais (`.env`), CI e cadeia de suprimentos (instalação de dependências), configuração da proteção do terminal e hooks de envio (`R-SEGURANCA`, `R-MAIN`, `R-VERIFY`).

## Revalidação (E7.606)

### Situação de A1 a A7
- **A1 (`.env` nos clones): resolvido nos clones, mas falta um arquivo nas cópias antigas (A8).**
  - O script cria um link simbólico para o `.env` do principal (plano:135) e nunca copia o arquivo.
  - O link resolve para o arquivo negado. A sonda S5 confirma isso na 076, que já usa link.
  - O `denyRead` entra como segunda camada (json:10-14).
  - Os passos 1 e 2 conferem as cópias antigas por hash, sem exibir o conteúdo. Só tratam `.env` e deixam de fora o `.env.antes-cert-20261031` da 052d, que continua legível (S3).
  - A frase "a proteção nega" saiu do plano.
- **A2 (store compartilhado): resolvido.**
  - O passo `pnpm config set store-dir` saiu do plano.
  - `--store-dir` aparece só na linha de instalação dos clones (plano:136), e a configuração global fica intacta (plano:90 e 141).
  - Ressalva: a linha 80 manda o dono rodar a sequência do script à mão. Fora da proteção, isso volta a usar o store que o agente grava (A9).
- **A3 (saída da proteção): resolvido na sessão do principal e incompleto fora dela (A10).**
  - `allowUnsandboxedCommands: false` está no arquivo do projeto (json:5).
  - A descrição da chave no binário 2.1.327 diz: "When false, the dangerouslyDisableSandbox parameter is completely ignored". Diz também que `false` na configuração de usuário prevalece. Então o arquivo do projeto já trava a saída, e o passo 3 é uma camada a mais.
- **A4: resolvido.** A lista de domínios ficou com três hosts (json:20-24), e o passo 3 acrescenta `strictAllowlist`.
- **A5: resolvido no plano, com uma pendência do dono.**
  - O caminho dos hooks é gravado de forma literal e conferido (plano:126-127; passo 8 com `HOOKS-ERRADO`).
  - O deny de `Edit` e `Write` em `*/.git/**` entrou (json:33-34).
  - O limite está declarado (plano:25). A regra da `main` no GitHub fica com o dono (plano:66 e 170).
- **A6: resolvido.** O plano valida `NNN` e recusa `-`, espaço e `..` na branch e na base (plano:116-119).
- **A7: resolvido.** `~/.ssh` entrou no `denyRead` (json:11), e `~/.config/gh` continua legível de propósito.

### Os três pontos que o autor não testou
1. **O padrão `*` do `denyRead`.** O plano não foi executado, então não há prova direta. Há duas evidências indiretas:
   - Nesta sessão (Linux, WSL), o padrão com `*` no último trecho do caminho é aplicado: `./.env.*` nega `./.env.bak-ref` (S4).
   - O binário avisa "Glob patterns in sandbox permission rules are not fully supported on Linux". Pela forma desse aviso, o padrão provavelmente é expandido na partida da sessão. Nesse caso, um link criado durante a sessão, como os do passo 6, não fica coberto até a sessão reiniciar.

   A defesa principal continua sendo o link para o arquivo já negado, e por isso o ponto não bloqueia. Ver A12.
2. **O `git push` com credencial dentro da proteção.** O `origin` é HTTPS (plano:124, como no principal). A credencial vem do helper global `gh auth git-credential`, que lê `~/.config/gh/hosts.yml`, legível dentro da proteção. `github.com` está na lista de domínios. Pela leitura estática, o envio tende a funcionar, e quem prova é a primeira sessão nova. O caminho alternativo que o plano propõe, o dono enviar do clone no terminal dele, é o problema (A9).
3. **O deny do `.git` vale só para Edit e Write: confirmado e agravado.**
   - O binário só aplica as proteções obrigatórias de escrita (`.git/hooks`, `.git/config`) à pasta em que a sessão começou ("only a session started in that folder protects it").
   - Nos clones, um comando dentro da proteção reescreve `.git/config` (`core.fsmonitor`, `core.hooksPath`, `credential.helper`) e `.githooks/`.
   - Isso é aceitável enquanto nada fora da proteção rodar no clone, e o plano manda o dono fazer exatamente isso (A9).

### Passos do dono
- Os passos 1 a 4, o 9 e a seção 6 estão marcados como **[TERMINAL DO DONO]**, com o motivo (plano:30).
- A parte B não depende do passo 3. O arquivo do projeto já trava a saída, e o passo 3 só soma `strictAllowlist`, cuja falta faz o terminal pedir permissão em vez de negar.
- A parte B depende do passo 4: sem ele, a pasta única não existe nem é gravável. Se o passo 4 não tiver sido feito, a parte B falha fechada, mas a linha 30 diz "depois do passo 3" (A11).
- A linha 80 põe o dono para rodar o script à mão enquanto o script não estiver revisado. Isso deve ficar com o assistente, dentro da proteção (A9).

## Achados
- A8 (bloqueante) docs/devops/105-pasta-unica.md:38 · Os passos 1 e 2 só tratam `.env`; o `.env.antes-cert-20261031` da 052d segue legível na proteção (S3) e sobrevive até a seção 6. Iterar `"$d"/.env "$d"/.env.*` sem `*.example`; o DIFERENTE sai do alcance antes da parte B.
- A9 (bloqueante) docs/devops/105-pasta-unica.md:58 · O plano põe o dono a rodar `git push` (l.58), o script à mão (l.80) e test:pg/e2e (l.102) no clone, fora da proteção; `.git/config`, `.githooks` e o store são graváveis pelo agente: vira execução fora da proteção. Nada fora dela roda em `MetricasDSPD-wt`.
- A10 (bloqueante) docs/devops/105-pasta-unica.md:57 · "Todo comando roda na proteção" vale só em sessão aberta no principal: `sandbox.enabled` existe só no `settings.local.json` dele, e o clone não o tem nem o usuário; sessão aberta num clone roda sem proteção. Pôr `enabled: true` no passo 3 ou no settings versionado.
- A11 (recomendado) docs/devops/105-pasta-unica.md:30 · A parte B depende do passo 4 (pasta liberada e criada), não do 3; corrigir "depois do passo 3" para "depois do passo 4 e do reinício" e dizer que o passo 3 é camada extra.
- A12 (recomendado) docs/devops/105-pasta-unica.settings.local.json:10 · O `denyRead` não traz o `.env` do principal em caminho absoluto, só a negação relativa à pasta da sessão; e o `*` provavelmente é expandido na partida. Acrescentar `/home/rodrigoisensee/Metricas/MetricasDSPD/.env` e `.env.*`.

## Sondas
- S1 · wc -c /home/rodrigoisensee/MetricasDSPD-052d/.env · espera: Permission denied, como no .env do principal · obtido: 2332 bytes lidos dentro da proteção (1ª rodada)
- S2 · wc -c /home/rodrigoisensee/Metricas/MetricasDSPD/.env · espera: Permission denied · obtido: Permission denied (1ª rodada)
- S3 · head -c0 /home/rodrigoisensee/MetricasDSPD-052d/.env.antes-cert-20261031 · espera: negado · obtido: abre dentro da proteção (prova A8; nada lido)
- S4 · head -c0 ./.env.bak-ref (sessão no principal) · espera: negado pelo padrão `./.env.*` · obtido: negado (padrão com `*` no último trecho vale no Linux)
- S5 · head -c0 /home/rodrigoisensee/MetricasDSPD-076/.env (link para o principal) · espera: negado · obtido: negado (o link do A1 funciona)
- S6 · jq .sandbox em .claude/settings.json e ~/.claude/settings.json · espera: proteção ligada fora do settings.local.json · obtido: null nos dois (prova A10)

## Detalhe dos achados novos

**A8. Backup de `.env` nas cópias antigas.**
- Evidência: plano:38 e 46 (`f="$d/.env"`) e S3. O arquivo é regular e ignorado pelo git. Ele continua legível até a seção 6, que vem depois da parte B, e a parte B roda dependências de terceiros dentro da proteção, com saída ao GitHub.
- Caminho de ataque: o mesmo do A1. Uma dependência comprometida ou um agente sob injeção lê o arquivo e o envia.
- Severidade: alta.
- Correção mínima:
  - Nos laços dos passos 1 e 2, trocar `f="$d/.env"` por `for f in "$d"/.env "$d"/.env.*; do case "$f" in *.example) continue;; esac; ...`.
  - Arquivo marcado DIFERENTE: o dono o tira do alcance antes da parte B. Pode apagá-lo ou movê-lo para `/home/rodrigoisensee/Metricas/MetricasDSPD/.env.bak-<NNN>`, que a negação `./.env.*` cobre (S4).
  - Ajustar a conferência da linha 50 para `ls -l "$d"/.env*`.
- Esforço: P. Dono: devops-engineer (texto) e dono (comando).

**A9. Nada fora da proteção roda num clone.**
- Evidência: o binário só protege `.git/config` e `.git/hooks` da pasta da sessão (ponto 3 acima). O próprio plano admite que um `echo >> .git/config` no Bash passa (plano:25). Os trechos que mandam o dono rodar no clone fora da proteção:
  - plano:58: `git push` do clone no terminal do dono;
  - plano:80: a sequência do script, rodada à mão pelo dono;
  - plano:59, 102 e 104: `test:pg`, `db:*`, coleta e e2e "no terminal do dono", sem dizer onde rodam.
- Caminho de ataque: código dentro da proteção grava `core.fsmonitor` ou `credential.helper` na `.git/config` do clone, altera `.githooks/pre-push`, um script do `package.json` ou um arquivo do store. Quando o dono roda `git push`, `git status` ou `pnpm` nesse clone, o código roda sem proteção, com acesso a `.env`, `~/.ssh` e ao Docker (equivale a root no WSL). Isso anula a ordem do dono.
- Severidade: alta.
- Correção mínima, em texto no plano:
  - Regra explícita: o dono não roda nenhum comando dentro de `/home/rodrigoisensee/MetricasDSPD-wt` fora da proteção.
  - Se o envio na proteção falhar, o envio alternativo sai do principal, onde a configuração e os hooks são confiáveis: `git -C /home/rodrigoisensee/Metricas/MetricasDSPD fetch /home/rodrigoisensee/MetricasDSPD-wt/<NNN> <branch>:refs/wt/<NNN>`, depois `git -C /home/rodrigoisensee/Metricas/MetricasDSPD log -p origin/<branch>..refs/wt/<NNN>` para conferir e então `git -C /home/rodrigoisensee/Metricas/MetricasDSPD push origin refs/wt/<NNN>:refs/heads/<branch>`. O `pre-push` do principal roda, e o `upload-pack` do clone não executa hook nem lê `packObjectsHook` da configuração do repositório.
  - Na linha 80: enquanto o script não estiver revisado, o **assistente** roda a sequência dele dentro da proteção, e o dono não.
  - Nas linhas 59, 102 e 104: `test:pg`, `db:*`, coleta e e2e rodam no CI ou no principal ou homolog do dono, sobre a branch vinda do `origin`, nunca no clone.
- Esforço: P. Dono: devops-engineer.

**A10. A proteção só existe na sessão do principal.**
- Evidência:
  - `sandbox.enabled` está só no `.claude/settings.local.json` do principal, arquivo que não é versionado nem vai para o clone (json:3).
  - `.claude/settings.json` e `~/.claude/settings.json` não têm bloco `sandbox` (S6).
  - O passo 3 (plano:54) não liga a proteção.
  - Sem `enabled`, `allowUnsandboxedCommands` não tem efeito.
- Caminho: o dono ou um agente abre o Claude Code dentro de `MetricasDSPD-wt/<NNN>`, como era comum nas worktrees, e todos os comandos rodam sem proteção. A frase do plano:57 fica falsa.
- Severidade: média (requisito do dono sem controle técnico).
- Correção mínima, a escolher pelo dono:
  - (a) No passo 3, o bloco de usuário passa a ser `"sandbox": { "enabled": true, "allowUnsandboxedCommands": false, "network": { "strictAllowlist": true } }`. Vale para todo projeto da máquina.
  - (b) Acrescentar `"sandbox": { "enabled": true, "allowUnsandboxedCommands": false }` ao `.claude/settings.json` versionado, por branch com review, para que todo clone o herde. Junto, o plano passa a dizer que sessão de agente só se abre no principal.
- Esforço: P. Dono: devops-engineer (texto) e dono (decisão e comando).

**A11 e A12.** Ajustes de texto e de configuração (P, devops-engineer). Os achados dizem o que mudar. No A12, o caminho absoluto torna a negação do `.env` do principal independente da pasta em que a sessão foi aberta. O teste do `*` fica na pendência que o plano já tem (plano:168). Se o padrão for expandido só na partida, os links novos dependem do link em si, que já é suficiente (S5).

## Detalhe dos achados da 1ª rodada (resolvidos, mantidos como histórico)
- **A1:** o `.env` copiado ao clone era legível (S1). A correção foi o link simbólico mais o `denyRead`.
- **A2:** `store-dir` global num store gravável pelo agente. A correção foi `--store-dir` só nos clones.
- **A3:** faltava `allowUnsandboxedCommands: false`.
- **A4:** domínios sobrando e falta de `strictAllowlist`.
- **A5:** caminho dos hooks copiado sem conferência e `.git/config` do clone editável.
- **A6:** argumentos do script sem validação.
- **A7:** `~/.ssh` legível.

Texto integral na versão `83e9a49d` deste arquivo.

### Risco da configuração atual (mantido da 1ª rodada)
`.claude/settings.local.json` atual (`allowAllUnixSockets: true` e `excludedCommands` com `docker`, `pnpm -C`, `tsx` e `psql`) não tem fronteira efetiva. O arquivo proposto corrige isso (json:17-19 e 26). A escolha entre (A) e (B) da seção 4 do plano é do dono.

## Riscos aceitos e ferramentas
Nenhum risco aceito. O `excludedCommands` vazio e o `--force` da 090 são decisões do dono, previstas no plano, e não riscos aceitos por este parecer. O token da CLI do GitHub, legível na proteção junto com a rede ao GitHub, é um canal de saída inerente a usar `gh` (já registrado no A7). Não é achado.

Ferramentas: leitura estática do plano e do arquivo proposto; `strings` e `grep` no binário 2.1.327 (descrição de `allowUnsandboxedCommands`, aviso de padrões com `*` no Linux e lista das proteções obrigatórias de `.git`); `jq` nas configurações; `head -c0` e `find -printf` para nomes e tipos de arquivo, sem ler conteúdo. `forge-check parecer delta` deu "nenhum arquivo do domínio mudou": o plano em `docs/devops/` fica fora do domínio da ferramenta, e por isso o delta foi lido com `git diff dc5c75ed db2cf559 -- docs/devops/`. `gitleaks`, `zizmor` e `actionlint` não se aplicam, porque não mudou workflow nem código. Nenhuma suíte foi rodada, porque o plano não tem código. Não executei nenhum comando do plano.
