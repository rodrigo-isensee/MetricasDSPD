---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k628-motivo-o22
commit: 9cfdb2757e10b80f708bba8cac403662b5b6c5b1
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-25
---

# QA: K-628, frase para todo motivo de sem-dado (E18.296)

Branch do repositório do front, head `9cfdb275` (um commit sobre `develop`); o `Revisar-sha` `c0d86b03` do brief é do repositório do back. Mudança: `web/src/lib/fraseDoMotivo.ts` (2 entradas novas no mapa e o export `MOTIVOS_COM_FRASE`) e `fraseDoMotivo.test.ts`.

- ci: sem pipeline no MR (repositório GitLab, `gh` não se aplica); este parecer não afirma CI verde do head. Rodei só os testes que o diff toca, a tela e os mutantes.

## Critério → teste → resultado

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| O cartão do O22 sem dado mostra a frase nova, não "Ainda não foi definido" | tela (mock rejeita com `SemDadoRealErro`): `CartaoO22` real, `motivo-sem-dado-real-O22` | motivo novo do contrato | passou |
| O cartão do O12 sem dado mostra a frase nova (com 16/11/2026) | tela: `CartaoO12` real, `motivo-sem-dado-real-O12` | motivo novo do contrato | passou |
| Demais motivos seguem iguais | tela (alvos, O27) e literais de `fraseDoMotivo.test.ts` (12 motivos) | frase literal por motivo | passou |
| Abuso: motivo desconhecido cai na genérica | tela com `rode o ac:ref-sync`, `constructor`, `__proto__`; unitário de `fraseDoMotivo` | texto cru e protótipo | passou |
| Todo `MOTIVO_` do contrato tem frase (K-628) | `cobertura do contrato`: lê os exports do pacote, piso de 12 | lista vazia (piso 12) | passou |

## Execução

- `vitest run src/lib/fraseDoMotivo.test.ts`: 28 passaram.
- Teste de tela novo (`k628-tela.test.tsx`, 4 testes): 4 passaram. Guardado fora da árvore, em `/tmp/claude-1000/-home-rodrigoisensee-Metricas-MetricasDSPD/7932c089-4cc2-481d-98ea-dd0c3bdd2a75/scratchpad/k628-tela.test.tsx`; não commitei nem o deixei na worktree (o assistente decide se entra em `web/src/features/complementares/`).
- Regressão nos consumidores da frase (`componentes.test.tsx`, `origem.test.tsx`, `resumo/componentes.test.tsx`, `painel-sem-dado-real.test.tsx`, `complementares/ramos.test.tsx`): 5 arquivos, 167 passaram.
- Vitest com 1 worker; `node_modules` por link temporário para o do `front-113-k637` (mesmo lock), removido ao fim.

## Vermelho antes do verde

Cópia por `git archive HEAD~1` (base, sem as entradas novas): o teste de tela falha em 2 de 4 (O22 e O12 mostram a genérica); os de motivo já existente e o de abuso passam.

## Mutação (cópias por `git archive` em pasta `mktemp -d`)

| Mutante | Morreu por |
|---|---|
| frase do O22 trocada pela genérica | literal O22 de `fraseDoMotivo.test.ts` e tela O22 |
| entrada do O22 removida do mapa | cobertura do contrato, literal O22 e tela O22 |

Nenhum sobrevivente.

## Observações (sem achado)

- O O12 tem também textos fixos dentro do cartão quando a resposta traz dado ("Aguardando o campo de responsabilidade do atraso..."); não passam pelo motivo do servidor e estão fora do K-628.
- Acessibilidade: o motivo segue na região `role=status` existente; sem mudança de marcação.
