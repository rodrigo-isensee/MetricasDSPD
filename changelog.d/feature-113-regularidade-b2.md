### Mudanças de critério de cálculo

- Capacidade da aba Apontamento (2026-11-25, pedido 113, E18.163, decisão 46c): passa a usar 8 h 48 min (31.680 s) por dia útil, no lugar das 8 h do calendário, a partir da data da versão de critério `criterio-2026-11-25-apontamento-capacidade-8h48`; antes dela vale a jornada do calendário. A utilização cai nos mesmos períodos porque o denominador sobe. A marca T2.6 chega à resposta da aba (`criterios`, família `calendario-`) e a API a devolve sempre (não lê `DSPD_AMBIENTE`); a ocultação na homologação (42a) é do front, que esconde todo aviso de critério sem `VITE_MARCAS_CRITERIO`. Data provisória: o dono confirma a da release.

### Adicionado

- `regularidadeMensal` (pedido 113, E18.163): cálculo puro da regularidade do apontamento por pessoa, versão de critério `criterio-2026-11-25-apontamento-regularidade` (jornada 31.680 s, tolerância 60 s). Sem rota, contrato nem tela (lotes B3 e F1).
