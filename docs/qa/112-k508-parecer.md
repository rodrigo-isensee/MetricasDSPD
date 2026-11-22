---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k508-motivo-visao-geral-impl
commit: 9c8bd3b46a6056739bf7d51f0b69681b3a8f724c
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# QA: K-508 (motivo da Visão geral inteira sem dado real, CA-1 a CA-5)

Plano: `docs/qa/112-k508-k510.md` (CA-1 a CA-5 do K-508; CA-6 a CA-16 são do K-510, fora deste head). Diff conferido contra a base 12cd9f3e: `VisaoGeralPage.tsx` (uma troca: o motivo passa por `fraseDoMotivo`), `origem.test.tsx` e `sem-dado-real.test.tsx`. Escopo não mudou.

## Achados

- A1 (recomendado) web/src/features/visao-geral/sem-dado-real.test.tsx:65 · CA-2 (motivo MOTIVO_ESCALA_NAO_PROJETADA na página inteira, "A escala de prioridade (P1 a P5)...") não tem teste na página; só existe o da parte. Somar caso à página, junto do CA-3.
- A2 (recomendado) web/src/features/complementares/fluxo.tsx:242 · outros chamadores de `EstadoSemDadoReal` (fluxo, sustentação, O12, tendências) ainda passam o motivo cru. Fora do CA-1 a CA-5; vira cartão se a regra de linguagem do usuário valer para eles.

## Critério → teste → resultado

| Critério | Teste                                                                                                                                                                                      | Fronteira protegida                | Resultado              |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- | ---------------------- |
| CA-1     | `origem.test.tsx` "sem os alvos de prazo carregados mostra o estado sem dado real com o motivo..." (texto exato "Motivo: Os prazos combinados por prioridade ainda não foram carregados.") | motivo mapeado                     | passou; M1 e M3 matam  |
| CA-2     | sem teste na página (ver A1); o mapa da parte cobre a frase em `sem-dado-real.test.tsx`                                                                                                    | segundo motivo do mapa             | cobertura parcial (A1) |
| CA-3     | `sem-dado-real.test.tsx` "(CA-3) motivo fora do mapa na página inteira..." e o de função já existente                                                                                      | motivo desconhecido                | passou; M2 mata        |
| CA-4     | `origem.test.tsx`: `not.toHaveTextContent(/ref_alvo_prioridade\|ac:ref-sync/)` no estado e no body; sem `selo-ficticio` nem `recorte-visao-geral`                                          | texto técnico, selo e recorte fora | passou; M1 mata        |
| CA-5     | `sem-dado-real.test.tsx` "(CA-5) o mesmo motivo dá a mesma frase na página inteira e na parte"                                                                                             | mesma saída nos dois caminhos      | passou; M1 e M3 matam  |

## Execução (local, sem pronto e sem pg)

- PQ-1: `web/src/features/visao-geral/sem-dado-real.test.tsx` existe.
- Vitest, `visao-geral` e `coleta`, 2 workers: Test Files 7 passed (7), Tests 88 passed (88).
- E2E (Playwright direto, porta 4398, `E2E_SEM_ALT=1`, chromium; specs `shell`, `estados`, `intensivo-sistemico`, as que tocam a Visão geral): 88 passed (5.6m). Nenhum e2e do mock exibe a Visão geral inteira sem dado real; esse caso só se prova no vitest.
- Mutantes (cópia `git archive` do head, `vitest --cache=false`, 2 arquivos de teste): canário sem mutante, 29 passed.
  - M1 página volta ao motivo cru (`VisaoGeralPage.tsx:343`): morto (3 falhas: CA-5, CA-3, CA-1/4).
  - M2 `fraseDoMotivo` repete o texto recebido no fallback (`textos.ts:141`): morto (2 falhas).
  - M3 página usa sempre a mesma frase (`fraseDoMotivo("x")`): morto (2 falhas).
  - Nenhum sobrevivente.
- Vermelho antes do verde: M1 reproduz a base no código de produção (motivo cru); os testes novos (CA-3, CA-5) e o `origem.test.tsx` alterado falham nele e passam no head. Não rodei `forge-testes --vermelho` (projeto, não Forge).
- A suíte inteira e o e2e completo ficam para o CI do PR (sem PR ainda).

Acessibilidade: a mudança é só de texto dentro de região existente; sem novo controle, foco ou contraste.
