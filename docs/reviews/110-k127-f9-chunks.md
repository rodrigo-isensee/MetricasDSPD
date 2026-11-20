---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k127-f9-chunks
commit: 21913f8d3b05fcd83ca53a890cd6b28ce72a2f3f
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: K-127 do front, F9 sem somar os chunks do Worker e do fallback (E2.451, volta E2.460)

## Volta (E2.460): delta `983ecac3..21913f8d`

Lido só pela saída de `forge-check parecer delta docs/reviews/110-k127-f9-chunks.md`: domínio "código e testes", intervalo `983ecac3eca084d16fc022b1a2124e89742557b4..21913f8d3b05fcd83ca53a890cd6b28ce72a2f3f`, no domínio `web/package.json`, `web/scripts/size-f9.mjs` e `web/scripts/size.test.mjs` (commit `21913f8` `test(web): teste do F9 no pronto, caso sobre dist de fixture e comentário conforme a ADR 0021 (K-127)`). Fora do domínio só os pareceres (`dd28340`). Sem `pnpm`; git só leitura.

- **A1 resolvido.** `web/package.json:14` ganha `test:size` (`node --test scripts/size.test.mjs`) e `web/package.json:22` o encadeia no fim do `pronto`, depois do `size`. O teste passa a rodar em portão.
- **Achado A1 do QA (mutante M3) resolvido.** O caso novo `size.test.mjs:30-63` copia `size.mjs` e `size-f9.mjs` para uma pasta temporária, monta um `dist` de fixture (inicial, Worker e dois chunks de fallback), roda o script de verdade e confere Worker, fallback e pior caminho na linha impressa, além de afirmar que o pior não é a soma. O esperado sai do gzip do próprio conteúdo, então o resultado não depende do conteúdo aleatório; a pasta é removida no `finally`. Sonda S6: o mutante M3 agora cai.
- **A2 resolvido.** `web/scripts/size-f9.mjs:2-3` diz que o fallback vale só em ambiente sem `Worker` e que Worker que falha ao subir vira erro visível, como a ADR 0021, seção 4 (linhas 66 e 69 da ADR).
- **Formatação.** `prettier --check` nos 3 arquivos: "All matched files use Prettier code style!".
- Suíte: sem PR nem CI de head no front (como na rodada anterior); a suíte fica para o CI do PR. Rodei só o teste do item (S5).

## Rodada anterior (E2.451, commit `983ecac3`): reprovado por A1

Intervalo `gitlab-front/develop...983ecac3` (1 commit, 3 arquivos, +37 -2). Correção do F9 certa: `limites.mock` segue `120` (`size.mjs:12`), F6, F8 e F11 sem mudança, `medirF9` mede o maior caminho porque os dois nunca são baixados juntos (ADR 0021, seções 1 e 4). Achados de então: A1 (bloqueante) o teste não rodava em portão; A2 (recomendado) comentário do fallback contra a ADR 0021, seção 4. Os dois foram resolvidos na volta acima.

## Achados

- A3 (recomendado) web/scripts/size.test.mjs:13 · nenhum caso tem Worker maior que o fallback (unidade: 70 contra 85; fixture: ~30 contra ~40 KB), e o build mock real tem Worker 75 contra fallback 49 (S1). O mutante `pior: fallback` sobrevive (S7). Acrescentar um caso com Worker maior. Fora do delta; vira cartão.

## Sondas

- S1 · `web/scripts/size.mjs` de `983ecac3`, apontado para o build mock de `MetricasDSPD-041b/web/dist` · espera: Worker e fallback separados, F9 = maior · obtido: `Worker 75.03 KB ou fallback 49.22 KB, nunca os dois): 75.03 KB (< 120 ...) ok`, rc 0
- S2 · mutante `Math.max(worker, fallback)` → `worker + fallback` em `size-f9.mjs` · espera: teste vermelho · obtido: `pass 1, fail 1`
- S3 · mutante regex do Worker `/^nucleoMock\.worker-/` → `/nucleoMock/` · espera: teste vermelho · obtido: `pass 1, fail 1`
- S4 · `grep` de `size.test`/`node --test` em `package.json`, `web/package.json` e `.gitlab-ci.yml` em `983ecac3` · espera: alguma chamada · obtido: nenhuma
- S5 · `node --test scripts/size.test.mjs` em `web/` no head `21913f8d` · espera: verde · obtido: `tests 3, pass 3, fail 0`
- S6 · mutante M3 do QA, `const m = f9.pior` → `const m = soma('mock')` em cópia de `web/scripts` fora da worktree · espera: caso da fixture vermelho · obtido: `pass 2, fail 1` (`actual: '70.39', expected: '40.23'`)
- S7 · mutante `pior: Math.max(worker, fallback)` → `pior: fallback` na mesma cópia · espera: teste vermelho · obtido: `pass 3, fail 0` (sobrevive; A3)

## Parecer

Aprovado no head `21913f8d`: o teste do F9 roda no `pronto`, o caso sobre `dist` de fixture liga `size.mjs` a `medirF9` e mata o mutante M3, e o comentário segue a ADR 0021. A3 é recomendado e vira cartão depois do merge.
