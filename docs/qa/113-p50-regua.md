---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-p50-regua
commit: 2ff08ea2be6929d492dddfe68deffb45bad11b08
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA - P50 na mesma régua do P85 e do P95 (E2.3)

Head `2ff08ea` (`fix(textos): P50 na mesma regua do P85 e do P95`, 16 arquivos em `web/src`). Sem PR: a suíte inteira fica para o CI.

## Execução

- `vitest run src/content src/features/operacional src/features/sustentacao src/features/complementares src/components/ui --maxWorkers=2` (carga de 1 min 3,74 na partida): 50 arquivos, 888 testes, todos passam.
- Palavra de pessoa: as 33 linhas adicionadas pelo commit passam pelos 4 padrões do `PROIBIDO_PESSOA` e pelo teste de "ranking" do `verificarSemPessoa` (`e2e/tests/intensivo-filtros.spec.ts:304`): zero achados. O e2e não rodou aqui.
- Frases que ainda descrevem o P50 como metade, fora do commit (busca em `web/src`, sem testes): 3 locais, em Achados.

## Achados

- A1 (recomendado) web/src/features/complementares/notas.ts:129 · "O P50 é uma chance de meio a meio" descreve o P50 como metade sem o "50 de cada 100"; mesma frase em previsao.tsx:112.
- A2 (recomendado) web/src/features/operacional/notas.ts:53 · a mediana da vazão é explicada com "metade das semanas acima e metade abaixo"; nos outros textos a leitura é "50 de cada 100".
- A3 (recomendado) web/src/features/complementares/notas.ts:388 · "85% dos projetos" fica na régua antiga; o P85 virou "85 de cada 100" no resto.

## Notas

Os três achados já estavam antes do commit e a régua nova não é regra com teste; viram cartão depois do merge. `termos.ts:74` ("ou seja, metade") é intencional e fica.

## Critério → teste → resultado

| Critério                     | Teste                                                                 | Fronteira protegida | Resultado    |
| ---------------------------- | --------------------------------------------------------------------- | ------------------- | ------------ |
| E2.3 P50 em "50 de cada 100" | testes dos 16 arquivos ajustados (termos, resumo, sustentação, ramos) | n/a                 | passa        |
| Sem palavra de pessoa        | `verificarSemPessoa` aplicado às linhas novas                         | pessoa              | zero achados |
