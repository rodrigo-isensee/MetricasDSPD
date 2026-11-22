---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k515-motivo-comum
commit: b925d810de3616d2eb7f4384dbfa027bc1cc44f5
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-515 (motivo de sem dado real em linguagem do usuário em todos os cartões)

Plano: `docs/ux/112-k508-k510.md` (CA-1 a CA-5 do K-508, mais a seção atualizada pelo K-515: todo chamador de `EstadoSemDadoReal` passa o motivo por `fraseDoMotivo`). Diff conferido contra a base 9084c835: 16 arquivos; `fraseDoMotivo` saiu de `visao-geral/textos.ts` para `web/src/lib/fraseDoMotivo.ts` (mapa ampliado com O8, O27, O17, O26, S11 e os do K-508) e seis chamadores foram trocados (NumeroChave, TendenciaFluxo, TendenciaSustentacao, CartaoMetrica, O8, O17). O12 monta frase própria e fica de fora, como a UX diz. Conferi por grep que nenhum outro `EstadoSemDadoReal` recebe motivo cru. Escopo não mudou.

## Critério → teste → resultado

| Critério            | Teste                                                                                                                                                            | Fronteira protegida              | Resultado                  |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------- | -------------------------- |
| CA-1                | `origem.test.tsx` (página inteira, alvos não carregados: texto exato) e `sem-dado-real.test.tsx`                                                                 | motivo mapeado                   | passou                     |
| CA-2                | `sem-dado-real.test.tsx` (mapa da parte/página para a escala P1 a P5)                                                                                            | segundo motivo do mapa           | passou                     |
| CA-3                | `sem-dado-real.test.tsx` "(CA-3) motivo fora do mapa na página inteira..."                                                                                       | motivo desconhecido              | passou; M8 mata            |
| CA-4                | `origem.test.tsx`: `not.toHaveTextContent(/ref_alvo_prioridade\|ac:ref-sync/)`, sem selo e recorte                                                               | texto técnico fora da tela       | passou                     |
| CA-5                | `sem-dado-real.test.tsx` "(CA-5) o mesmo motivo dá a mesma frase..." e `componentes.test.tsx`/`ramos.test.tsx` do K-515 (todos os cartões chamam a mesma função) | um único mapa                    | passou; M1 a M6 e M8 matam |
| K-515 NumeroChave   | `resumo/componentes.test.tsx` (3 testes: mapeado, fora do mapa, sem motivo)                                                                                      | motivo cru, vazio e desconhecido | passou; M1 mata            |
| K-515 Tendências    | `resumo/componentes.test.tsx` "sem dado real mostra o estado com o motivo..."                                                                                    | motivo cru                       | passou; M2 e M3 matam      |
| K-515 CartaoMetrica | `ui/componentes.test.tsx` "K-515..." (Z4 mapeado, Z5 desconhecido)                                                                                               | mapeado e fora do mapa           | passou; M4 e M8 matam      |
| K-515 O8            | `ramos.test.tsx` (motivo do contrato e motivo desconhecido)                                                                                                      | mapeado e desconhecido           | passou; M5 mata            |
| K-515 O17           | `ramos.test.tsx` (sem motivo, desconhecido, do contrato)                                                                                                         | vazio, desconhecido, mapeado     | passou; M6, M8, M9 matam   |

## Execução (local, sem pronto e sem pg; carga de 1 min abaixo de 4 ao iniciar cada rodada)

- Suíte web inteira (`web/src`, vitest `--maxWorkers=2`), no head b925d810: Test Files 123 passed (123), Tests 1973 passed (1973), 446 s. Fecha a lacuna que o autor deixou (não rerodou depois do último ajuste).
- Mutantes (cópia `git archive` em pasta `mktemp -d`, `--cache=false`, 4 arquivos de teste, 2 workers). Canário sem mutante: 138 passed.
  - M1 NumeroChave volta ao motivo cru: morto (3 falhas).
  - M2 TendenciaFluxo cru: morto (1 falha). M3 TendenciaSustentacao cru: morto (1 falha).
  - M4 CartaoMetrica cru: morto (1 falha).
  - M5 O8 cru (`fluxo.tsx`): morto (2 falhas).
  - M6 O17 cru (`sustentacao.tsx`): morto (2 falhas).
  - M7 O17 com o padrão trocado por texto técnico dentro de `fraseDoMotivo`: sobrevive, equivalente (texto desconhecido sempre cai na frase genérica; o comportamento observável é idêntico). Aceito.
  - M8 fallback do mapa repete o texto recebido: morto (6 falhas, 4 arquivos).
  - M9 mapa sem a entrada do O17: morto (1 falha).
  - Nenhum sobrevivente que não seja equivalente.
- Vermelho antes do verde: M1 a M6 reproduzem a base no código de produção (motivo cru) e derrubam os testes novos do K-515; passam no head. Não rodei `forge-testes --vermelho` (projeto, não Forge).
- E2E e suíte completa de todos os pacotes: ficam para o CI do PR (check-run `bateria` do mesmo sha).

Acessibilidade: a mudança é só de texto dentro das regiões existentes (`role="status"` e blocos já presentes); sem novo controle, foco ou contraste.
