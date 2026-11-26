---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k649-data-motivo
commit: 17e2112b0ffb9831d403aa89fc9e1045f970804d
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---
# QA - K-649 dataEmDiaMesAno (faixa de mês e dia)

Mudança: `web/src/lib/fraseDoMotivo.ts` (mês 1 a 12, dia 1 ao último do mês, bissexto; inválido volta como veio) e `fraseDoMotivo.test.ts`.

| Caso | Teste | Resultado | Fronteira protegida |
|---|---|---|---|
| ISO válido, com hora, dd/mm/aaaa | `2026-11-16`, `...T00:00:00.000Z`, `16/11/2026` | passa | formato |
| 29/02 bissexto e comum | `2028-02-29`, `2024-02-29`; `2026-02-29` volta | passa | bissexto |
| Mês 13, mês 00 | `2026-13-01`, `2026-00-10`, `2026-13-45(T...)` | passa | mês fora de 1 a 12 |
| Dia 31 em mês de 30, dia 00 | `2026-04-31`, `2026-11-00` | passa | dia fora do mês |
| Último dia do ano | `2026-12-31` | passa | máximo |
| Sufixo depois da data | `... e mais texto`, `2026-11-161`, `x2026-11-16` | passa | âncora |

Tela: a frase com data só aparece em O12 (`MOTIVO_O12_RESPONSABILIDADE_SEM_DADO_REAL`, data `O12_INICIO_RESPONSABILIDADE`); O22 usa frase fixa sem data, sem impacto. Suítes `painel-sem-dado-real.test.tsx` e `componentes.test.tsx`: 73 passam; `tsc --noEmit` limpo.

## Evidência
- `vitest run src/lib/fraseDoMotivo.test.ts --maxWorkers=1`: 44 passam.
- Vermelho com o `.ts` da base 039a6ac2 e o teste novo: 8 falham (os 7 inválidos mais o bissexto/comum).
- Mutação à mão (cópia em $TMPDIR): sem checagem de mês, 2 falham; dia > 31 fixo, 3 falham; sem dia < 1, 1 falha. Todos mortos.
- CI: não rerrodado aqui; a suíte completa roda no CI do PR (`R-QA`).
