---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/k309-pre-push
commit: 6577bb8243df987511727652bf89720bd24358c6
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: trava de envio do K-309 aplicada (E1.343)

Classe C, decisão do dono 16a. Diff: só `.githooks/pre-push` (modo 100755). O hook não foi alterado por este parecer.

## Ambiente

- Carga de 1 minuto no início da rodada: 3,26 (abaixo do limite 4 do brief; esperei a carga cair de 17 para menos de 4). Rodei só o roteiro e o shellcheck, sem pronto, pg nem suíte.
- sha256 de `.githooks/pre-push`: `a1f8417fa4271ac7db18356087eafeb33d5a34f6d308ff61b634f4cc59abccc0`, igual ao hash publicado na seção 3 do documento `docs/devops/102-k309-pre-push-proposto.md`.

## Execução

- Roteiro da seção 2.1, extraído com `awk` para pasta própria (`mktemp -d`) e rodado contra o hook aplicado, com o documento como 3º argumento (caminho absoluto). Remoto bare descartável criado pelo próprio roteiro em `mktemp -d`; nenhum envio ao remoto real. Resultado: 47 linhas `ok`, nenhuma `FALHOU`, `TUDO OK`.
- Observação de execução (não é defeito do hook): com o 3º argumento relativo (`docs/devops/...`), o roteiro entra em outra pasta e o caso 30 (30, 30a, 30c, 30d) falha por não achar o documento. Com caminho absoluto passa. O comando da seção 3 do documento passa caminho relativo e só funciona porque lá o documento é aberto antes do `cd`; vale o roteiro aceitar caminho relativo (cartão baixo, sem bloqueio).
- `shellcheck -S style .githooks/pre-push`: limpo, sem aviso.
- `git status` da worktree depois da rodada: só os pareceres novos; nada no hook.

## Critério (pedido) → teste → resultado

| Obrigação                                     | Teste do roteiro                                                                   | Fronteira protegida                   | Resultado |
| --------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------- | --------- |
| Recusa não fast-forward                       | 03 (amend + force), 04 (+refspec), 24 (remoto avançou), 29 (refs/replace)          | histórico reescrito, remoto intacto   | ok        |
| Recusa remoto ausente localmente              | 05                                                                                 | objeto remoto inexistente: pede fetch | ok        |
| Recusa apagar develop e homolog               | 26a, 26b, 32a (com erro de lint na árvore)                                         | remoção de ref de integração          | ok        |
| Recusa apagar main e enviar à main            | 06, 32b                                                                            | main                                  | ok        |
| Recusa mover tag                              | 14, 27a (leve), 27b (anotada)                                                      | tag existente, mesmo para descendente | ok        |
| Recusa tag com nome de branch                 | 28 (main, develop, homolog, HEAD, feature/t, test/t, forge/upgrade-9)              | nome ambíguo                          | ok        |
| Recusa nome de branch fora do padrão          | 08 (`melhoria/x`), 07 (refs/notes)                                                 | prefixo fora da lista                 | ok        |
| Recusa mais de uma branch / remoção por envio | 09, 11                                                                             | limite de 1 por envio                 | ok        |
| Passagem feature, fix, docs, chore            | 01, 02, 10                                                                         | prefixos permitidos                   | ok        |
| Passagem test e integracao (decisão 6a)       | 18-22 (`test/k1`, `integracao/2026-11-14`), também hotfix, refactor, forge/upgrade | prefixos aceitos pelo dono            | ok        |
| Passagem develop e homolog (fast-forward)     | 17a, 17b                                                                           | integração                            | ok        |
| Tag nova e remoção única passam               | 13, 12, 31a                                                                        | limite inferior                       | ok        |
| Lint (K-317) preservado                       | 15, 16, 31b                                                                        | lint no envio com código              | ok        |
| Aplicação por comando e hash                  | 30, 30a-d                                                                          | documento ausente ou adulterado       | ok        |

## Mutação (cópia por `git archive` em pasta própria; apagada no fim)

Mutantes sobre o hook, rodando o roteiro inteiro contra cada um. A guarda mudada no diff é a política de refs; cada condição abaixo tem um mutante.

| Mutante                                             | Resultado                                                                                                                     |
| --------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| M1 tag existente deixa de ser recusada              | morreu (14, 27a, 27b)                                                                                                         |
| M2 `is-ancestor` aceito sempre                      | morreu (6 falhas, entre elas 02 e 05)                                                                                         |
| M3 apagar develop/homolog deixa de ser recusado     | morreu (26a, 26b, 32a)                                                                                                        |
| M4 `integracao/*` fora da lista                     | morreu (18-22)                                                                                                                |
| M5 branch fora do padrão: `true;` antes da mensagem | sobreviveu, **equivalente**: o `exit 1` do ramo continua, o efeito observável é o mesmo; o ramo de recusa já é provado por 08 |
| M6 limite de remoções 1 para 9                      | morreu (11)                                                                                                                   |
| M7 `test/*` fora da lista                           | morreu (18-22)                                                                                                                |
| M8 `docs/*` fora da lista                           | morreu (09, 10)                                                                                                               |
| M9 `feature/*` fora da lista                        | morreu (12 falhas)                                                                                                            |
| M10 `chore/*` fora da lista                         | morreu (10, 12)                                                                                                               |
| M11 `fix/*` fora da lista                           | morreu (09, 10)                                                                                                               |

10 de 10 mutantes não equivalentes morreram. Vermelho antes do verde: o pedido não traz teste novo (aplica um hook já provado em `docs/qa/102-k309.md`); o vermelho está provado pelos mutantes. Não rodei `forge-mutante` nem `forge-testes --vermelho` (não há spec de mutantes `tests/mutantes/` nem teste novo neste pedido).

## Não coberto

- Bloco do Siegard (depende de plugin instalado; trecho inalterado) e `pre-push.local` (não existe no projeto), como já declarado em `102-k309`.
- Limites conhecidos do hook, sem estado: apagar e recriar branch de trabalho em dois envios; `--no-verify`; `core.hooksPath` alterado. A barreira que sobra é a proteção de branch no GitHub.
- Suíte inteira e CI: fora da minha passada; cito o check `bateria` do PR quando houver.

## Achados

- A1 (recomendado) docs/devops/102-k309-pre-push-proposto.md:168 · roteiro 2.1 aceita o 3º argumento só em caminho absoluto; relativo derruba o caso 30 após o `cd`. Normalizar com `cd "$(dirname ...)" && pwd`.

## Parecer

Aprovado. Todos os casos de recusa e de passagem pedidos passam contra o hook aplicado; o hook é byte a byte o bloco revisado.
