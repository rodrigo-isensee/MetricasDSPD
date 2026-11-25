---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k599-tipo-passado
commit: 0bf32054bb49ae802cc5a9c4257c394b19bd118b
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Review: K-599 texto, linha "Sem tipo no BusinessMap" (E18.161)

- Branch `fix/113-k599-tipo-passado`, base `develop` em `a72295a1` (já contida em `origin/develop`), head `4f6a201b` (1 commit; não há outro commit da branch fora da develop). Diff: 3 arquivos, +7 −4. Código de produção: 1 linha (`server/src/modulos/apontamento/servico.ts:130`), dentro do teto H1. Merge com `origin/develop` limpo (`git merge-tree`).
- Os 4 arquivos modificados e não commitados do modo `--diagnostico` na worktree ficam fora deste review, por decisão do time (histórico 13:41 e 13:50); não foram tocados.
- Suíte: não há pipeline de CI nem PR para a branch; este parecer não afirma CI verde. Rodado aqui (vitest, 1 worker): `server/tests/apontamento-rota.test.ts`, 121 de 121 verdes.

## Conferência contra o brief

- **Rótulo.** Só o texto muda: `{ id: TIPO_SEM_ID, rotulo: 'Sem tipo no BusinessMap' }`. O `id` (`TIPO_SEM_ID`) e a regra que decide a linha (`typeId === null || tipo === null`) seguem iguais; nada se infere nem se preenche, como a causa fechada em 13:41 (1132 cards com `type_id` nulo em todas as versões).
- **Testes.** O caso K-272 (A2) agora filtra pelo rótulo novo e prova a linha à parte, com 900 s, fora das opções; o comentário da linha 541 acompanha. Mutante abaixo prova que o teste pega a volta do texto antigo.
- **Texto antigo na base.** `git grep -i "sem tipo"` em `server/` e `packages/`: nenhum código ou teste fixa mais `'Sem tipo'` como rótulo. Os demais acertos são comentários sobre "sem tipo" no sentido comum (`gravacao.ts:62`, `tipo-passado.ts`, `spike-lista.ts:41`, migração 0029, `businessmap.test.ts:234`). Fora do código, a documentação ainda fixa o texto antigo: A1 e A3.
- **Fragmento antigo.** `changelog.d/feature-113-apontamento-tipo-passado.md` não contradiz o rótulo novo, mas a ação do dono promete que o "Sem tipo" cai depois do `--aplicar`, o que o E18.143 desmentiu (0 preenchíveis de 5397): A2.
- Regras invioláveis: nenhuma fonte misturada, nenhum dado de pessoa, nenhuma escrita em banco; o cálculo não muda (só rótulo de resposta).
- Commit: Conventional Commits em português, escopo e pedido na mensagem.

## Mutantes (cópia por `git archive` de `4f6a201b` em pasta de `mktemp -d`)

- M1 · `servico.ts:130` rótulo volta a `'Sem tipo'` · espera: vermelho · obtido: 1 falha de 121 (`K-272 (A2): a linha "Sem tipo no BusinessMap" fica à parte em porTipo, sem opção`). Morto.

## Achados

- A1 (bloqueante) docs/api/apontamento.md:41 · O contrato da rota ainda diz que o apontamento sem `type_id` aparece na distribuição como "Sem tipo"; a resposta agora traz "Sem tipo no BusinessMap". Documentação afetada vai na mesma entrega (definição de pronto): trocar o texto e dizer que o card não tem tipo no BusinessMap.
- A2 (recomendado) changelog.d/feature-113-apontamento-tipo-passado.md:7 · A ação do dono promete que o "Sem tipo" cai depois do `--aplicar`; o E18.143 achou 0 preenchíveis (cards sem tipo no BusinessMap). Ajustar para não prometer queda nem citar o rótulo antigo, antes da release.
- A3 (recomendado) docs/architecture/server.md:271 · Mesma promessa ("o 'Sem tipo' das horas do Apontamento cai") com o rótulo antigo; alinhar ao achado do E18.143 e ao rótulo novo.

## Revalidação (E18.171): volta 4f6a201b..0bf32054

Delta lido por `forge-check parecer delta docs/reviews/113-k599-sem-tipo-no-businessmap.md` (intervalo 4f6a201b..bc3455f2, domínio código e testes): `changelog.d/feature-113-apontamento-tipo-passado.md`, `docs/api/apontamento.md` e `docs/architecture/server.md` (commit dfde46e5, só texto, +3 −3) e `server/tests/qa.k599-texto.test.ts` (commit 0bf32054, do QA, que fica com ele). Nenhuma linha de código de produção mudou.

- **A1 resolvido.** `docs/api/apontamento.md:41` diz agora que o apontamento sem `type_id` aparece na distribuição como "Sem tipo no BusinessMap", igual ao rótulo da resposta (`servico.ts:130`).
- **A2 resolvido.** `changelog.d/feature-113-apontamento-tipo-passado.md:7` não promete mais a queda: diz que a linha "Sem tipo no BusinessMap" não cai pelo `--aplicar`, porque as consultas do dono acharam os cards sem tipo no BusinessMap, e que ela só diminui quando o tipo for posto no card. A ação de rodar a contagem e o `--aplicar` continua. Não faz mal: a segunda execução preenche zero.
- **A3 resolvido.** `docs/architecture/server.md:271` traz o mesmo texto que o changelog, com o rótulo novo.
- **Texto antigo.** `git grep '"Sem tipo"'` em `docs/api`, `docs/architecture` e `changelog.d` no 0bf32054: nenhum acerto.
- O modo `--diagnostico` saiu do escopo com o OK do dono. A worktree está limpa.

### Execução da volta

- Suíte: não rodei (regra). Não há pipeline nem PR para a branch, e este parecer não afirma CI verde. O delta é só documentação: não há teste nem mutante novo a rodar.

## Parecer

A1, A2 e A3 foram resolvidos na volta dfde46e5, sem achado novo. Parecer: **aprovado**.
