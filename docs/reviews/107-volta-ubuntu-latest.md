---
tipo: review
contrato: 1
pedido: 107-ci-sem-gasto
branch: ci/107-volta-ubuntu-latest
commit: 7712403073c6f7b00f7c6cb2f1ed0fe95c1a5358
parecer: aprovado
revisor: tech-lead
data: 2026-11-18
---

# Code review: CI de volta ao `ubuntu-latest` (PR #555, E1.28)

Branch `origin/ci/107-volta-ubuntu-latest`, head `77124030`, sobre a develop `269f105f` (ref local; `git fetch` recusado pela rede do terminal). Dois commits: `050b1b9c` (workflows, action do Playwright e `artefatos.test.ts`) e `77124030` (formato do changelog). Lido só com `git diff`, `git show`, `git log` e `git grep`.

Pareceres citados, sem refazer: devops aprovado (`docs/devops/107-runner-v2.md`, seção "Parecer do #555") e segurança aprovada (`docs/security/107-runner-proprio.md`, A17, S15 e S16).

## O que conferi

- **Volta exata.** `git diff --stat acb62951 origin/ci/107-volta-ubuntu-latest -- .github tools/homolog/src/artefatos.test.ts` sai vazio: `.github/` inteiro e o teste ficam idênticos ao pai do #551 (`a597ef39`). O `--workers=3` do #551 sai junto.
- **Só o necessário muda.** `git log origin/develop..origin/ci/107-volta-ubuntu-latest` lista os 2 commits; `git diff --stat origin/develop...origin/ci/107-volta-ubuntu-latest` toca 6 arquivos: os 5 da volta e `changelog.d/ci-107-volta-ubuntu-latest.md` (novo, "Alterado"; o texto descreve o que o diff faz). O #550 e os docs do 107 ficam.
- **Regras.** `git grep -nE 'self-hosted|continue-on-error|pull_request_target|workers'` em `.github/` da branch acha só `ci.yml:290 continue-on-error: true` do job `seguranca`, que já existia em `acb62951` (informativo, fora da proteção) e não entra por este PR (`R-VERIFY`). Nada na `main` (`R-MAIN`); runner hospedado de repositório público sem custo (`R-CUSTO`, decisão do dono das 08:46).
- **Tamanho e teste.** Reversão de estado já revisado e já verde antes do 107; sem lógica nova nem guarda nova, então sem mutante. O teto H1 não se aplica a uma volta exata: o patch é o inverso do #551, que já passou pelos portões.
- **Commits.** Conventional Commits em português, mensagem diz o que desfaz e por quê. Recomendo squash no merge (padrão da develop).

## Pode mesclar?

Sim, **com o CI do PR verde no head `77124030`**. Não li o CI (sem rede no terminal): quem mescla confere `gh pr checks 555` antes. Se o e2e mostrar rc 137 no hospedado, o passo é `--workers=2` explícito, nunca runner pago (parecer do devops). Depois do merge, o plano de desligar as vagas é do dono, na ordem do parecer do devops.

## Rótulo `afrouxa-regra`

Justificado. O diff mexe em arquivo protegido (`.github/workflows/`, action do Playwright), e a decisão do dono de 2026-11-18 08:46 (P-107-PUBLICO = A, "CI no GitHub de novo") manda exatamente esta mudança no PR #555. A autorização de 21:06 (rótulo pelo assistente) foi dada para o PR do runs-on; para o #555 a base é a frase das 08:46, que deve estar num comentário do PR junto do rótulo. A mudança não afrouxa regra de fato: restaura o estado revisado anterior e tira o risco de fork nas vagas (A17 da segurança).

## Achados

Nenhum bloqueante nem recomendado.
