# Diagnóstico: DNS do apt nos jobs com navegador (runner Ubuntu 26)

Pedido: 093-release-6b-homolog. Data: 2026-11-11. Autor: devops-engineer. Rascunho sem commit; não é parecer de revisão.

## Sintoma
- Portão da homolog (run 43042533708, workflow `homolog.yml`, merge do PR 313) e CI do PR de release 314 (run 43042964812, `ci.yml`).
- Falham só os jobs com navegador (`e2e-homolog-parte` 1 e 2, `perf-homolog`, `e2e-parte` 1 e 2, `perf`), no passo "Instala navegador e dependências do sistema" (`playwright install --with-deps chromium`, ou `install-deps` quando há cache).
- Erro: `Temporary failure resolving` para `azure.archive.ubuntu.com`, `archive.ubuntu.com` e `security.ubuntu.com`, com `Failed to install browser dependencies`.
- Os demais jobs passam. O `homolog-aprovada` do PR 314 está `fail`.

## Reexecução (E1.9)
- `gh run rerun --failed` nos dois runs (attempt 2): falharam de novo, pelo mesmo erro de DNS do apt, às 15:11 (tentativas do apt em 15:11:19 e 15:11:39), concluindo às 15:19.
- Imagem em ambos: `ubuntu-26.04` (release `ubuntu26/20261101.186`, build 2026-10-28). Os workflows usam `runs-on: ubuntu-latest` em todos os jobs (`ci.yml` e `homolog.yml`), que já aponta para a imagem Ubuntu 26.

## Causa provável
`ubuntu-latest` migrou para a imagem Ubuntu 26.04 (resolute), nova. Nela, a resolução de DNS dos espelhos do apt falha de forma persistente (não é intermitente: duas tentativas, seis falhas por tentativa). O Playwright pode ainda não suportar bem o Ubuntu 26 nas dependências do sistema. Causa não confirmada na imagem (sem acesso ao runner); a evidência é só o log.

## Correção proposta (PR e branch próprios, `melhoria/*`)
1. Preferida: fixar `runs-on: ubuntu-24.04` nos jobs com navegador (`e2e-parte`, `perf` em `ci.yml`; `e2e-homolog-parte`, `perf-homolog` em `homolog.yml`). Mantém o resto em `ubuntu-latest`, ou fixa todos por paridade (decisão do `tech-lead`).
2. Complementar: nova tentativa no passo de instalação (ex.: até 3 vezes com espera), sem `continue-on-error` (`R-VERIFY`).
3. Ao fixar `ubuntu-24.04`, a chave do cache do Playwright (`runner.os` + versão) segue válida; avaliar incluir a imagem na chave.
- Custo zero (`R-CUSTO`): mesmo runner gratuito.
- Envio do workflow: o token do bot não tem o escopo `workflow`; o dono executa o push. Arquivos protegidos de `.github/` pedem o rótulo `afrouxa-regra` no PR; avisar o `tech-lead`.
- Parecer de devops em `docs/devops/<pedido>.md` na branch da correção.

## Efeito no pedido
Enquanto o portão estiver vermelho, o `homolog-aprovada` do PR 314 fica reprovado e a release do 6b não vai à `main`. Depois da correção chegar à `develop` e à `homolog`, é preciso novo portão sobre o novo sha da ponta da `homolog`.
