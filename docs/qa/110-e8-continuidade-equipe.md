---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-e8-equipe-apontamento
commit: 84b88249429fdcf92b73d0f2bc9e6583adb7b311
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# Parecer de QA - E8 A1: a equipe do fluxo segue para o Apontamento e volta (E2.372, delta E2.376)

Primeira passada no head `5e6cb512` (reprovada: A1 a A4); delta no head `84b88249` (seção final), aprovada. Worktree `e8-apontamento`, repositório do front. Sem PR nem check-run `bateria` (o front não tem CI com jobs): a suíte inteira não foi rodada; só os arquivos citados, um de cada vez, `TZ=UTC`, `--maxWorkers=2`. Mutação feita em arquivo da árvore, restaurada com `cp` do original e conferida com `git status`.

## Critério -> teste -> resultado (head `84b88249`)
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| CA-110-E8-17 equipe do fluxo segue ao Apontamento | continuidade "CA-110-E8-17 e 18" | equipe só da memória | ok |
| CA-18 só a equipe, nenhum outro filtro (período) | o mesmo (`keys` = `['equipe']`) | período na URL do fluxo não segue | ok; mutante (a) cai |
| CA-19 equipe inexistente: sem erro de página, com aviso | continuidade "CA-110-E8-19" | equipe fora das opções | ok; mutantes (b1) e (b2) caem |
| Aviso acessível ao leitor de tela (`role="status"`) | continuidade "CA-110-E8-19" | leitor de tela | ok; mutante (e) cai no delta |
| CA-20 a escolha na aba vale na volta; limpar também | continuidade "CA-20" e "CA-20 e 23" (pela memória do fluxo) | memória de sessão | ok; mutante (c) cai no delta |
| CA-21 Resumo, Diária e Semanal recebem só a equipe | continuidade "CA-21" | projeto, anomalos, tipo, de, ate, ordem fora | ok |
| Q-E8-1 "Sem time" não é levado | continuidade "Q-E8-1" (dois testes) | equipe só do Apontamento | ok; mutantes (c) e (c2) caem no delta |
| CA-22 a Sustentação não leva equipe | continuidade "CA-110-E8-22" | BusinessMap e Acelerato separados | ok; mutante (d) cai |
| CA-24 sem equipe na memória, abre sem equipe | continuidade "CA-110-E8-24" | vazio | ok |

## Mutação da primeira passada (head `5e6cb512`)
(a), (b1), (b2) e (d) morreram; (c), (c2) e (e) sobreviveram e geraram A1, A2 e A3. Vermelho antes do verde (`forge-testes --vermelho`) não se aplica: repositório do front, sem a ferramenta; o vermelho vem dos mutantes.

## Delta (E2.376): head `84b88249`
Mudança desde `5e6cb512`: `ApontamentoPage.tsx` (equipe validada só na chegada), `filtros.ts` (`guardarEquipe` grava `null` sem a lista do fluxo), `equipesDoFluxo.ts` (comentário) e `continuidade-equipe.test.tsx` (8 para 12 testes).

| Execução | Resultado |
|---|---|
| continuidade-equipe | 12/12, rc=0 |
| apontamento | 62/62, rc=0 |

| Mutante antes sobrevivente | Resultado no head `84b88249` |
|---|---|
| (c) `guardarEquipe` grava todos os ids na memória | morre: "Q-E8-1: Sem time e nome antigo ficam só no Apontamento..." cai (1 falhou, 11 passaram) |
| (c2) `equipesLevaveis` devolve todos os ids (a ponte leva `sem-time`) | morre: dois testes caem, incluindo "a ponte não leva Sem time... em nenhum instante da navegação" (2 falharam, 10 passaram) |
| (e) tira o `role="status"` do aviso "Valor inválido ignorado" | morre: "CA-110-E8-19..." cai (1 falhou, 11 passaram) |

Cada mutante foi restaurado com `cp` do original e conferido com `git status` (só o parecer de review, de outro autor, aparece modificado). A1, A2 e A3 resolvidos; A4 (título do teste do Tático) coberto pelos testes pela memória do fluxo. Sem achado aberto.
