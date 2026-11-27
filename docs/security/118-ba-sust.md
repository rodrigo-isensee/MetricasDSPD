---
tipo: revisao-seguranca
contrato: 1
pedido: 118-varredura-de-sentido
branch: fix/118-ba-sustentacao
commit: 81733699f97e7471828b4faab5b1905b65d8a857
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-26
---
# Review de segurança: 118-varredura-de-sentido (BA, K-706 e K-712)

Escopo: E6.18, diff `95b19bafb..81733699f` (a5f467c24 K-706, 81733699f K-712).

## Gatilhos
Gatilhos: manifesto de dependências dos pacotes `contratos`, `metricas` e `mock` (só o campo `version`, 0.7.0 para 0.8.0).

## Detalhe
- Manifestos: `packages/contratos/package.json:3`, `packages/metricas/package.json:3`, `packages/mock/package.json:3` mudam só a versão; nenhuma dependência, script de instalação ou campo `files` muda; o lockfile não muda; todos os consumidores internos usam `workspace:*`, então a versão não abre resolução para o registro público (sem confusão de dependência).
- K-706 (`packages/metricas/src/acelerato/s4.ts:69`, `packages/contratos/src/schemas.ts:835`): só contagem e percentual por prioridade, com o mesmo mínimo de 20 dos níveis (`pctPequeno`); nenhum campo de pessoa nem texto livre; Acelerato só, sem mistura com o BusinessMap.
- K-712 (`packages/metricas/src/acelerato/comum.ts:73`): a expressão regular de `sistemaAgrupadoAC` tem custo quadrático em entrada longa de espaços (medido: 10 mil caracteres em 90 ms, 50 mil em 2,4 s), mas a coluna de origem é `varchar(80)` (`server/src/plataforma/db/ddl.ts:12` e `:103`), preenchida pelo coletor a partir de categoria configurada no Acelerato; com 80 caracteres o custo é desprezível. Sem caminho de ataque, não vira achado. O nome de sistema é dado de categoria, não de pessoa; a allow-list do coletor não muda.
- Mudança de critério registrada (`packages/metricas/src/core/criterios.ts:594`), atende T2.6; não é tema de segurança.

## Riscos aceitos e ferramentas
Nenhum risco aceito. Varredura de segredos com redação nos 2 commits: sem vazamento. Testes dos arquivos tocados (`sistema-inativo-junto.test.ts`, `acelerato.test.ts`, `complementares.test.ts`) com um worker: 3 arquivos, 64 testes passando. A suíte inteira fica com o CI do pedido; não há teste de abuso novo a rodar (sem caso de abuso para esta entrega).
