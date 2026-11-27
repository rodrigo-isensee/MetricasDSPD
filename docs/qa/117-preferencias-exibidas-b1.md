---
tipo: qa
contrato: 1
pedido: 117-preferencias-exibidas
branch: feature/117-b1-exibicao-contrato
commit: 306c095adf569ed5f11951aa5ba25876c2006fc7
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---

# Parecer de QA - 117 B1 (contrato da marcação de exibição)

Escopo: `packages/contratos/src/exibicao.ts` e `exibicao.test.ts`. Os CA-1 a CA-12 da UX são de front e rota (B3b, F7, F8); o B1 só sustenta CA-5 e CA-11 pelo contrato. Sem bug de produção: o código se comporta como o desenho. O que reprova é teste que não prende comportamento (mutante sobrevivente).

## Critério -> teste -> resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| CA-5 vazio = catálogo | `lugarEfetivo` marcação vazia, todos os cartões | vazio | ok |
| CA-11 percepção fora (escrita) | `recusa id do grupo percepcao` | grupo percepcao | ok |
| Percepção fora (leitura, mesmo painel) | nenhum teste prende | grupo percepcao | falha: M8 sobrevive (A1) |
| id de outro painel, chave e lugar desconhecidos (escrita) | 3 testes | painel, chave extra, enum | ok |
| lugar desconhecido (leitura) | `lugar desconhecido descarta só a entrada` | valor fora do enum | falha: M9 sobrevive (A2) |
| revisão inválida (escrita) | negativa, fracionária, versão 2 | mínimo 0 | ok |
| revisão inválida (leitura) | nenhum | mínimo 0, inteiro | falha: M15 e M16 sobrevivem (A3) |
| retirado mapeado e sem destino | teste mutando `CARTOES_RETIRADOS` | mapa | ok (M10 equivalente) |
| corpo do PUT estrito | `corpoMarcacaoExibicaoSchema` | origem, percepção | ok |

## Execução
- `vitest run src/exibicao.test.ts --maxWorkers=1` no worktree: 15 passed (15).
- Vermelho antes do verde: não provado. O contrato novo não existe na base c41d51b9, então os testes só falham por import; `forge-testes --vermelho` é do repositório Forge e não se aplica aqui.
- Suíte inteira e `pronto`: não rodados (brief); vale o check-run do CI do PR.

## Mutação (cópia fora da árvore, 19 mutantes à mão em exibicao.ts)
Morreram 14: `.strict()` nos três pontos, cartão inexistente, percepção na escrita, `z.literal(1)`, `.int()` e `.min(0)` da revisão na escrita, versão na leitura, inversão de grupo e marcação ignorada em `lugarEfetivo`, `atualizadoEm`, id retirado.
Sobreviveram:
- M8: `cartao.grupo === 'percepcao'` removido da leitura.
- M9: `if (!lugarValido.success) continue` removido; grava `lugar[id] = undefined`, que falha o schema estrito.
- M11: bloco de painel vazio passa a ser gravado em `paineis`.
- M15: `revisao < 0` vira `< -5`.
- M16: `Number.isInteger(revisao)` removido.
- M10 (retirado sem destino mantém o id): equivalente; o id antigo não existe no catálogo e cai no `continue` seguinte.

## Revalidação (volta E2.5, 306c095ad)
Delta pelo `forge-check parecer delta`: `exibicao.ts` (`padrao()` devolve cópia), `exibicao.test.ts` (+5 testes), versões 0.8.0 e changelog.
- `vitest run src/exibicao.test.ts --maxWorkers=1`: 20 passed (20).
- Os mutantes sobreviventes, reaplicados em `exibicao.ts` e restaurados: M8 morre (2 falham), M9 morre (2), M11 morre (1), M15 morre (1), M16 morre (1). M10 segue equivalente.
- A1 a A4 resolvidos; sem achado aberto e sem bug.
- Vermelho antes do verde: igual ao parecer anterior (contrato novo, sem base); os mutantes provam que os testes novos falham sem a guarda.
