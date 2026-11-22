---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k528-l5-textos
commit: 7967cb550206aa98cd4b15758c811fceb6900269
parecer: aprovado
revisor: tech-lead
data: 2026-11-21
---

# Review: recomendados A1 a A5 do lote L5 em `112-l5-conciliacoes.md` (K-528; E1.175)

- Branch `docs/112-k528-l5-textos`, base `develop` em `91f7cea0`, head `7967cb55`. Diff: 1 arquivo, `docs/architecture/112-l5-conciliacoes.md` (+16 −13), um commit `docs(arquitetura)`.
- Só documentação: sem código, sem guarda, sem mutante; fora do teto H1. Classe T. Sem pronto e sem banco, como o brief pede; suíte fica para o CI do PR.
- `forge-check docs` nesta worktree: rc=0 (só o aviso de outra branch, `forge/upgrade-0.47.13`, alheio a este item).

## Conferência por achado do parecer `docs/reviews/112-l5-conciliacoes.md`

Fonte do front: `git log` em `gitlab-front/develop` do `front-e2e-develop` (ponta `3073f70`), só leitura, sem `fetch`. Fonte do back: o head desta branch.

- **A1 (F7b).** Linha da tabela virou "sim, MR !62" com `00a5fa8` e merge `8fa51d0`; a F7b saiu de "O que resta" e da conclusão. Conferido: `00a5fa8` "avisos de contexto agrupados... (K-074 F7b)", pai do merge `8fa51d0`, cujo corpo diz `!62`, contido em `gitlab-front/develop`. Resolvido.
- **A2 (citações vivas).** Não sobra nenhuma citação a `KANBAN.md` nem a `112-prontos-e-recomendados.md:<linha>` (grep vazio). Trocas conferidas: F8 `14c65cf`, merge `bdec22a`, `!64`; F10a `7546a94`, merge `28bd2ee`, `!68`; F13 `4272479`, merge `feff7b0`, `!66`; F0/F1 do 052: `a4823bb9` (#178) e `64644b10` (#179), ancestrais do head. F1 e F9 passam a citar os cartões K-458, K-516 e K-444, que seguem no quadro. As citações ao pedido 110 e 111 ficaram, fora do alcance do A2. Resolvido.
- **A3 (load).** O texto agora diz que nenhuma execução do pronto teve load abaixo de 2 e que a mais limpa foi a 3, com 0,80 antes; confere com `docs/qa/037-c6-operacional.md:26` e a tabela do item 1. A conclusão (`vigente` não exige load; reversão não disparou, mediana 0 ms) não mudou. Resolvido.
- **A4 (listas fechadas).** Tabela cita `listas-fechadas.ts:41-44`; o parágrafo novo aponta `:41` `motivo_escalacao`, `:42` `motivo_encerramento`, `:44` `motivo_pendencia` gravado em `motivo_pendencia_atual` (`normalizador.ts:217`). Conferido no head. Resolvido.
- **A5 (F5).** Coluna virou "sim, MR !71, por merge commit" com `ab2c20c` e merge `ab891ba`; o merge tem dois pais (`199367d`, `ab2c20c`) e o corpo cita `!71`. Resolvido.

O resto do diff é alinhamento de tabela do prettier. Nenhuma conclusão do documento mudou: K-074 segue para fechar e virar cartões de fatia, com a lista do que resta só sem a F7b, como o parecer anterior apontou.
