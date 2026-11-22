---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k551-trava-versao
commit: e06c1e55124dd0fef7cc8eae363afccc253c97fc
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-551, trava de versão dos contratos

Classe C. Sem especificação de UX nem contrato de API: as obrigações vêm do cabeçalho de `scripts/trava-versao-contratos.sh` e do brief (rc 0 passa, 1 mudou sem subir, 2 ref ou versão ausente; `*.test.ts` fora da conta; conta contra a primeira publicação da versão na homolog).

## Achados

- A2 (recomendado) scripts/trava-versao-contratos.test.sh:55 · mutante sobrevivente: comparar só major.minor (laço `i<2`) não cai; falta caso de bump só de patch (0.5.0 para 0.5.1), que a trava deve aceitar.
- A3 (recomendado) scripts/trava-versao-contratos.sh:29 · mutante sobrevivente: sem o teste de version vazia, o rc 2 de version ilegível não tem caso; falta um package.json sem version ou inválido esperando rc 2.
- A4 (recomendado) scripts/trava-versao-contratos.sh:38 · mutante sobrevivente: `break` virar `continue` (histórico com a mesma version em commits não contíguos) e o argumento `[commit]` ignorado (linha 14) não caem; o teste passa só `homolog`, que dá o mesmo resultado que HEAD.

## Critério → teste → resultado

| Critério                                                       | Teste                                                                 | Fronteira protegida            | Resultado                 |
| -------------------------------------------------------------- | --------------------------------------------------------------------- | ------------------------------ | ------------------------- |
| Src igual à publicada passa (rc 0)                             | test.sh caso 1; clone: `347dd5b14`                                    | igualdade com a publicada      | passou                    |
| Src mudou sem subir falha (rc 1) e nomeia arquivo              | test.sh caso 2; repo real                                             | limite logo acima da publicada | passou                    |
| Push posterior na homolog com a mesma version não zera a conta | test.sh caso 3                                                        | primeira publicação da versão  | passou                    |
| Version nova passa e informa as duas versões                   | test.sh casos 4 e 5; clone com 0.6.0 e 0.5.1                          | subida de minor e patch        | passou                    |
| Só `*.test.ts` mudou passa                                     | test.sh caso 6                                                        | exclusão de teste              | passou                    |
| Ref ausente rc 2, sem passar em silêncio                       | test.sh casos 7 e 8; clone com `origin/naoexiste`; commit inexistente | ref e commit ausentes          | passou                    |
| Version abaixo da publicada ou rc.1, src mudado, falha         | test.sh caso 0.4.9 (e06c1e55); clone (0.4.9 e 0.5.0-rc.1 dão rc 1)    | downgrade e pré-release        | passou (mutante M2 morto) |

## Cenários e resultado real

Carga: iniciei com 6,2 e esperei até 3,75 (`uptime` 04:11:44); rodei só os scripts da entrega, sem pronto, pg nem suíte.

- `shellcheck scripts/trava-versao-contratos*.sh`: rc 0, sem avisos.
- `bash scripts/trava-versao-contratos.test.sh`: 8 de 8 `ok`, rc 0.
- `pnpm run trava:versao` no repositório real (origin/homolog = aa973827b, publicada 0.5.0): rc 1, lista `cartoes.ts`, `origem.ts`, `schemas.ts`, `tambem.ts`; é o K-485 esperado.
- Clone temporário com a ref real (`real/homolog`): `347dd5b14` rc 0; HEAD rc 1; version 0.6.0 rc 0; 0.5.1 rc 0; 0.4.9 rc 1; 0.5.0-rc.1 rc 1; src com arquivo removido sem subir rc 1; commit inexistente rc 2; ref inexistente rc 2 com a mensagem pedindo `git fetch`.
- Observação: no clone, `origin/homolog` aponta para a homolog local do worktree (0.1.0), não a real; por isso usei ref própria. Não é defeito do script.
- Mutantes (14, numa cópia por `git archive` em `$TMPDIR`, rodando o teste do repositório com `SCRIPT_SOB_TESTE`): mortos M1, M3, M5, M6, M7, M8, M9, M11 (inversão de `maior`, sentido do `>`, `break` por parada precoce, exclusão de teste, ref ausente, inversão e remoção do rc 1, diff contra a ref). Sobreviveram M2 (`maior` por `!=`), M4 (`break` por `continue`), M10 (checagem de version vazia), M12 (argumento commit ignorado), M14 (compara só major.minor); M13 (remover checagem de commit ausente) é equivalente, pois a version vazia já dá rc 2. Viram A1 a A4 (recomendados): o script se comporta certo em todos os cenários, a lacuna está no teste.
- Vermelho antes do verde: não se aplica (script novo, sem base anterior). Mutação cobre a prova.

## Revalidação (delta bfbc7188..e06c1e55)

`forge-check parecer delta`: mudou só `scripts/trava-versao-contratos.test.sh` (caso da 0.4.9 abaixo da publicada). Carga: iniciei com 5,2, esperei e rodei com 3,6.

- A1 resolvido: o caso "version menor que a publicada com src mudado falha (rc 1)" cobre o downgrade.
- `shellcheck scripts/trava-versao-contratos*.sh`: rc 0, sem avisos.
- `bash scripts/trava-versao-contratos.test.sh`: 9 `ok`, 0 falha, rc 0.
- Mutante M2 (`maior` trocado por `!=`, linha 31), cópia por `git archive` em `mktemp -d`, teste do repositório com `SCRIPT_SOB_TESTE`: `FALHOU - version menor que a publicada com src mudado falha (rc 1)`, rc 1. Morto.
- A2, A3 e A4 seguem abertos (recomendados), fora do delta.

## Parecer

Aprovado: nenhum defeito do script; comportamento correto nos cenários reais e em clone. As lacunas de teste (A1 a A4) são recomendadas e viram cartão depois do merge. O rc 1 do repositório real é esperado (K-485).
