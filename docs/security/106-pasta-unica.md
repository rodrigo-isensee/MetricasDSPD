---
tipo: revisao-seguranca
contrato: 1
pedido: 106-seguranca-copias
branch: docs/jarvis-2026-10-23
commit: 648abe4bcb70fb86e43d627589f6b6be02ccd486
parecer: reprovado
revisor: forge:security-engineer
data: 2026-11-17
---
# Review de segurança: plano da pasta única das cópias de trabalho (pedido 106, E1.3; E7.604, revalidações E7.606 e E7.608 do 105)

Propósito: dizer ao dono se o plano `docs/devops/105-pasta-unica.md` e o arquivo `docs/devops/105-pasta-unica.settings.local.json` cumprem a ordem 3 do dono (2026-11-17 20:25: nenhum agente roda fora da proteção do terminal). Público: dono, devops-engineer, Jarvis.

Rodadas: 1ª sobre `dc5c75ed` (A1 a A7), revalidação sobre `db2cf559` (A8 a A12), revalidação 2 sobre `648abe4b` (plano v3, volta E7.607). Revisão estática, toda dentro da proteção: nenhum comando do plano foi executado e nenhum `.env` foi exibido. As sondas só abrem o arquivo com zero bytes lidos (`head -c0`) ou olham nome, tipo e permissão.

## Gatilhos
Credenciais (`.env`), dado pessoal (dumps da base), CI e cadeia de suprimentos (instalação de dependências), configuração da proteção do terminal e hooks de envio (`R-SEGURANCA`, `R-MAIN`, `R-VERIFY`).

## Revalidação 2 (E7.608)

Delta lido: `git diff db2cf559 648abe4b -- docs/devops/` (o plano fica fora do domínio do `forge-check parecer delta`, que deu "nenhum arquivo do domínio mudou").

### Situação de A8 a A12
- **A8 (backup de `.env` nas cópias): resolvido nos laços, aberto no destino e no alcance (A13).**
  - Os passos 1 e 2 passam a iterar `"$d"/.env*`, pulam link simbólico e `*.example` (plano:59-60 e 69-70). Correto.
  - O destino proposto para o DIFERENTE, `~/segredos-antigos/` (plano:46 e 65), fica fora da escrita, mas **não** fora da leitura: o `denyRead` só nega `~/.ssh` e o `.env` do principal. Mover para lá não tira o arquivo do alcance do agente.
  - A varredura da seção 2.1 e os laços da parte A olham só `MetricasDSPD-0*` e `Metricas/MetricasDSPD-04*`. Ficam de fora credenciais e dados legíveis na proteção hoje (S7 a S9). Ver A13.
- **A9 (nada fora da proteção roda num clone): resolvido na regra, aberto em três trechos (A14).**
  - A regra entrou (plano:97-101), com o envio alternativo a partir do principal (plano:98).
  - Continuam mandando o dono rodar no clone ou na cópia: plano:122 (a sequência do script "à mão" pelo dono, contradizendo a plano:99), plano:129 (o dono roda o passo 8, que faz `git status` em cada clone) e a seção 6 (plano:191-196, `git -C "$d" status` e `rev-list` em cada cópia antiga, no terminal do dono).
  - Fato novo para a seção 6: o arquivo `.git` das cópias antigas é um ponteiro de texto e é gravável dentro da proteção (S10). Um agente o redireciona para um diretório git dele, com `core.fsmonitor`, e o `git status` do dono executa esse código fora da proteção.
- **A10: resolvido.** O passo 3 liga `enabled: true` com `allowUnsandboxedCommands: false`, `strictAllowlist` e o `denyRead` do principal na configuração de usuário (plano:76-89), e explica por que a opção 1 é a recomendada (plano:94). Depende de o dono fazer o passo 3; sem ele, sessão aberta dentro de um clone segue sem proteção, e o plano diz isso (plano:76).
- **A11: resolvido.** A parte B roda "depois do passo 4" (plano:51).
- **A12: resolvido.** O `.env` e o `.env.*` do principal entram por caminho absoluto (json:12-13 e plano:79).

### Seção 2.1, "Agora, pelo assistente do app"
- O desenho é bom: só nome e 12 caracteres de hash SHA-256 (sem como recuperar o conteúdo), o hash do principal vem do dono, `rm` só em pasta liberada e só de IGUAL conferido, o resto volta ao dono. Falha fechada: sem o hash do dono, nada é apagado.
- O assistente não depende de nenhum passo do dono para os passos 1 e 2. O passo 4 depende do passo 3 (hash), e isso está escrito.
- Lacuna: o alcance da varredura (A13). E os passos 3 e 5 rodam no terminal do dono, mas não levam a marca **[TERMINAL DO DONO]** que a seção 3 usa (A15).
- Critério de rotação (pedido em plano:47 e 75): o terminal não registra leitura, então "indício de leitura" não se prova pela ausência. Até aqui, as mesmas dependências já rodavam fora da proteção (`excludedCommands` com `pnpm` e `docker`), com acesso ao `.env` do principal; as cópias legíveis não aumentaram a exposição de forma material. Rotação obrigatória só com indício concreto: alerta de pacote malicioso no lockfile no período (osv-scanner ou Dependabot), acesso anômalo no log do BusinessMap, do Acelerato ou do GitHub, ou credencial achada fora da máquina. Sem isso, é recomendação, a critério do dono.

### Os três pontos que o autor não testou
1. **Padrão `*` do `denyRead`:** sem mudança. S4 mostra que vale no último trecho do caminho; a defesa principal segue sendo o link (S5). Não bloqueia.
2. **`git push` com credencial dentro da proteção:** sem mudança na leitura estática; o envio alternativo agora sai do principal (plano:98). Falta a conferência do que se envia (A16).
3. **Deny do `.git` só para Edit e Write:** confirmado e ampliado. Além do `.git/config` dos clones novos, o ponteiro `.git` das cópias antigas é gravável (S10), o que pesa na seção 6 (A14).

### Passos do dono
- Os passos 1 a 4 e a seção 6 estão marcados **[TERMINAL DO DONO]**, com o motivo (plano:51). O passo 3 traz o texto exato, o `jq`, a conferência e o desfazer.
- O que o assistente roda na parte B não depende do passo 3, só do passo 4, e falha fechado sem ele.
- Fora da marca: a plano:122 e a plano:129 ainda dão ao dono trabalho dentro de clone (A14), e a seção 2.1 tem passos do dono sem a marca (A15).

## Achados
- A13 (bloqueante) docs/devops/105-pasta-unica.md:34 · Varredura e denyRead não cobrem ~/.env-metricas-* (S7), backups-metricas com dumps e roles (S8), metricas-dspd-acelerato-listas (S8), MetricasDSPD-demo/.env (S9) nem o destino ~/segredos-antigos; tudo legível na proteção com saída ao GitHub. Pôr num cofre negado.
- A14 (bloqueante) docs/devops/105-pasta-unica.md:122 · Resta o dono rodando em cópia gravável pelo agente: script à mão (l.122), passo 8 (l.129) e o laço da seção 6 (l.194), cujo ponteiro .git é gravável (S10). Inventário e conferência rodam pelo assistente na proteção; o dono só roda worktree remove do principal.
- A15 (recomendado) docs/devops/105-pasta-unica.md:22 · Diz que a trava real é "do usuário, passo 2" e que a do projeto é documentação; é o passo 3, e a do projeto já trava na sessão do principal. Marcar os passos 3 e 5 da seção 2.1 como [TERMINAL DO DONO].
- A16 (recomendado) docs/devops/105-pasta-unica.md:98 · No envio alternativo, conferir antes do push o que muda: `git -C <principal> log --stat origin/<branch>..<branch>` e recusar mudança em `.github/` ou `.githooks/` sem review.

## Sondas
- S1 · wc -c /home/rodrigoisensee/MetricasDSPD-052d/.env · espera: Permission denied, como no .env do principal · obtido: 2332 bytes lidos dentro da proteção (1ª rodada)
- S2 · wc -c /home/rodrigoisensee/Metricas/MetricasDSPD/.env · espera: Permission denied · obtido: Permission denied (1ª rodada)
- S3 · head -c0 /home/rodrigoisensee/MetricasDSPD-052d/.env.antes-cert-20261031 · espera: negado · obtido: abre dentro da proteção (prova A8; nada lido)
- S4 · head -c0 ./.env.bak-ref (sessão no principal) · espera: negado pelo padrão `./.env.*` · obtido: negado (padrão com `*` no último trecho vale no Linux)
- S5 · head -c0 /home/rodrigoisensee/MetricasDSPD-076/.env (link para o principal) · espera: negado · obtido: negado (o link do A1 funciona)
- S6 · jq .sandbox em .claude/settings.json e ~/.claude/settings.json · espera: proteção ligada fora do settings.local.json · obtido: null nos dois (prova A10)
- S7 · head -c0 /home/rodrigoisensee/.env-metricas-20261030-143345 e o mesmo com sufixo -052 · espera: negado · obtido: abrem dentro da proteção, modo 600 (prova A13; nada lido)
- S8 · head -c0 em /home/rodrigoisensee/backups-metricas/roles-20261115-210932.sql, /home/rodrigoisensee/backups-metricas/metricas-20261115-210932.dump e /home/rodrigoisensee/metricas-dspd-acelerato-listas/2026-10-31T21-51-30-704Z/listas.json · espera: negado · obtido: abrem (prova A13; nada lido)
- S9 · find /home/rodrigoisensee/Metricas/MetricasDSPD-demo -maxdepth 1 -name '.env*' -printf '%y %p' · espera: só .example ou link · obtido: `f .../MetricasDSPD-demo/.env`, arquivo regular fora da varredura (não aberto: o hook do Forge barra abrir `.env`)
- S10 · test -w /home/rodrigoisensee/MetricasDSPD-052b/.git · espera: falso (ponteiro do worktree fora da escrita) · obtido: gravável dentro da proteção (prova A14)

## Detalhe dos achados da revalidação 2

**A13. Credenciais e dados fora do alcance da varredura e do `denyRead`.**
- Evidência: plano:34 e plano:58 (globs `MetricasDSPD-0*` e `Metricas/MetricasDSPD-04*`), json:10-16 e plano:79 (`denyRead` só com `~/.ssh` e o `.env` do principal), plano:46 e 65 (`~/segredos-antigos/`). S7, S8 e S9 mostram o que fica legível. Os dumps são da base analítica, que tem colunas de pessoa (o `CLAUDE.md` cita o GRANT por coluna do `dspd_api`); `roles-*.sql` traz os papéis do PostgreSQL; `listas.json` veio da API do Acelerato.
- Caminho de ataque: o mesmo do A1. Na sessão nova (parte B), código de terceiros roda na proteção com rede ao GitHub e o token da CLI legível. Uma dependência comprometida ou um agente sob injeção lê esses arquivos e os envia (gist, issue, push). Vazamento de segredo e de dado pessoal: alta.
- Correção mínima:
  - Um cofre só, negado por caminho fixo, sem `*`: o dono cria `/home/rodrigoisensee/cofre-metricas` (modo 700) e põe o diretório no `denyRead` do arquivo do projeto (json) e do usuário (passo 3).
  - Para dentro dele, no terminal do dono: `/home/rodrigoisensee/.env-metricas-20261030-143345`, `/home/rodrigoisensee/.env-metricas-20261030-143345-052`, `/home/rodrigoisensee/backups-metricas`, `/home/rodrigoisensee/metricas-dspd-acelerato-listas`, `/home/rodrigoisensee/metricas-dspd-spike-bm`, `/home/rodrigoisensee/.lixeira-metricas`, o `.env` regular de `/home/rodrigoisensee/Metricas/MetricasDSPD-demo` (ou apagá-lo, se for igual ao do principal) e todo DIFERENTE dos passos 1 e 2 e da seção 2.1. O `~/segredos-antigos/` sai do plano. Se o script de backup grava em `backups-metricas`, o caminho dele passa a ser o cofre (backup roda no terminal do dono, com Docker, fora da proteção de qualquer forma).
  - A varredura da seção 2.1 e os laços da parte A passam a cobrir `/home/rodrigoisensee` inteiro em profundidade 1 (`.env*`, `*.dump`, `*.sql`, `*.pem`, `*.key`) e as cópias `MetricasDSPD-*` e `Metricas/MetricasDSPD-*` (não só `-0*` e `-04*`), menos o principal e o cofre.
- Esforço: P. Dono: devops-engineer (texto e json) e dono (mover e passo 3).

**A14. Dono rodando git em cópia gravável pelo agente (resto do A9).**
- Evidência: plano:122 ("o dono roda a sequência equivalente do script à mão"), plano:129 ("o dono roda esse passo", com `git -C $d status` em cada clone), plano:191-196 (seção 6, `git -C "$d" status` e `rev-list` nas cópias antigas, no terminal do dono). S10: o ponteiro `.git` das cópias antigas é gravável na proteção.
- Caminho de ataque: o agente grava no clone `core.fsmonitor` na `.git/config`, ou troca o ponteiro `.git` de uma cópia antiga por `gitdir:` de um diretório dele com essa configuração, ou mexe no store que o `pnpm install` do script usa. O dono roda o passo 8, a seção 6 ou o script, e o código roda sem proteção, com `.env`, `~/.ssh` e Docker. Isso anula a ordem 3.
- Correção mínima, em texto no plano:
  - plano:122: "até lá, o **assistente** roda a sequência do script dentro da proteção; o dono não".
  - plano:129: tirar "o dono roda esse passo". Se o hook barrar a leitura do `hooksPath` por `git config`, o assistente lê o arquivo sem executar git: `grep -c 'hooksPath = .githooks' <clone>/.git/config`.
  - Seção 6: o laço de inventário (`status`, `rev-list`) roda pelo assistente, dentro da proteção. O dono só roda, do principal, `git -C /home/rodrigoisensee/Metricas/MetricasDSPD worktree remove <caminho>` (sem `--force`) e `git -C /home/rodrigoisensee/Metricas/MetricasDSPD worktree prune`, que usam o registro do principal (`.git/worktrees`, somente leitura na proteção), não o ponteiro da cópia, e recusam ponteiro adulterado.
- Esforço: P. Dono: devops-engineer.

**A15 e A16.** Ajustes de texto (P, devops-engineer). No A15, a descrição de `allowUnsandboxedCommands` no binário 2.1.327 ("When false, the dangerouslyDisableSandbox parameter is completely ignored") vale para o arquivo do projeto também, então ele não é só documentação. No A16, a conferência pega mudança de workflow ou hook que o agente tenha escondido num envio que falhou de propósito.

## Histórico

### Revalidação (E7.606), sobre `db2cf559`
- A8 (bloqueante): passos 1 e 2 tratavam só `.env`; o `.env.antes-cert-20261031` da 052d ficava legível (S3).
- A9 (bloqueante): o plano punha o dono rodando `git push`, o script e `test:pg` no clone, fora da proteção.
- A10 (bloqueante): a proteção só existia na sessão do principal (S6).
- A11 (recomendado): a parte B dependia do passo 4, não do 3.
- A12 (recomendado): faltava o `.env` do principal em caminho absoluto no `denyRead`.

Texto integral na versão `648abe4b` deste arquivo.

### 1ª rodada, sobre `dc5c75ed` (resolvidos)
- **A1:** o `.env` copiado ao clone era legível (S1). A correção foi o link simbólico mais o `denyRead`.
- **A2:** `store-dir` global num store gravável pelo agente. A correção foi `--store-dir` só nos clones.
- **A3:** faltava `allowUnsandboxedCommands: false`.
- **A4:** domínios sobrando e falta de `strictAllowlist`.
- **A5:** caminho dos hooks copiado sem conferência e `.git/config` do clone editável.
- **A6:** argumentos do script sem validação.
- **A7:** `~/.ssh` legível.

Texto integral na versão `83e9a49d` deste arquivo.

### Risco da configuração atual (mantido da 1ª rodada)
`.claude/settings.local.json` atual (`allowAllUnixSockets: true` e `excludedCommands` com `docker`, `pnpm -C`, `tsx` e `psql`) não tem fronteira efetiva. O arquivo proposto corrige isso (json:19-21 e 28). A escolha entre (A) e (B) da seção 4 do plano é do dono.

## Riscos aceitos e ferramentas
Nenhum risco aceito. O `excludedCommands` vazio e o `--force` da 090 são decisões do dono, previstas no plano, e não riscos aceitos por este parecer. O token da CLI do GitHub, legível na proteção junto com a rede ao GitHub, é um canal de saída inerente a usar `gh` (já registrado no A7). Não é achado, mas é ele que torna o A13 alto.

Ferramentas: leitura estática do plano e do arquivo proposto; `git diff db2cf559 648abe4b -- docs/devops/`; `forge-check parecer delta` ("nenhum arquivo do domínio mudou", o plano fica fora do domínio); `head -c0`, `find -printf` e `test -w` para nome, tipo, permissão e alcance, sem ler conteúdo. `gitleaks`, `zizmor` e `actionlint` não se aplicam, porque não mudou workflow nem código. Nenhuma suíte foi rodada, porque o plano não tem código. Não executei nenhum comando do plano.
