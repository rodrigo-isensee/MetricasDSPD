### Alterado

- Cruzamento C5 (Administrativo sem melhora) passa a testar "Prazos cumpridos" da Evolução de negócio, em vez do custo administrativo; o contrato exporta `LINHA_DO_INDICADOR_CRUZAMENTO` e o `superRefine` procura o indicador do BusinessMap só nessa linha. Sem Prazos na Evolução o C5 fica `sem-dado`; forma do contrato inalterada. Pacotes @metricas-dspd/contratos, @metricas-dspd/metricas e @metricas-dspd/mock sobem para 0.39.1, os três na mesma versão, sobre a 0.39.0 do K-529 B3 (ADR 0034) (pedido 119, CRZ-2, E1.201, E1.230).
