---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-front-prepush
commit: 92ae74fdbe9a95c952d370074f1d162619a72b37
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-18
---

# Parecer de QA - pre-push do front sem scripts do back-end (E2.71, MR !4)

Intervalo lido (só leitura): `ca063160..92ae74fd`, 1 arquivo (`.githooks/pre-push`, 11 linhas removidas, 0 adicionadas). Decisão P-110-26 = A. Sem pnpm e sem push de verdade; o script foi exercitado com entrada simulada no stdin. Não há check-run `bateria` do sha nesta etapa: a suíte fica para o CI do MR !4; a medida do assistente (`fila405`) cita `pnpm run pronto` rc 0, citada e não reproduzida.

## Critério -> teste -> resultado
| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Hook bloqueia envio à main | stdin `refs/heads/x aaa refs/heads/main bbb`: mensagem de bloqueio, rc=1 | permissão (main é do usuário) | ok |
| Envio a outra branch passa | stdin com `refs/heads/develop`: rc=0, sem saída | ramo não protegido | ok |
| Caso normal sai 0, inclusive sem entrada | stdin vazio (`</dev/null`): rc=0 | vazio | ok |
| Não chama nada inexistente no front | `git ls-files scripts` vazio; `grep 'scripts/\|pnpm\|npm \|node '` no hook sem ocorrência; `bash -n` ok | dependência órfã | ok |
| Diff não toca outro ponto | `git diff --name-only`: só `.githooks/pre-push`; bloco do Siegard intacto (ausente o plugin ou o `siegard-trace.json`, segue em silêncio, rc=0) | escopo | ok |

## Achados
Nenhum bloqueante. Observação sem custo: resta uma linha em branco dupla onde o bloco saiu (cosmético, não vira cartão).

## Provas
- PQ-1 (push): não aplicável, sem commit e sem push por restrição do brief.
- A suíte inteira fica para o CI do MR !4 (sem PR mesclado nem check-run do sha aqui).
