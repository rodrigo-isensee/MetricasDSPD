---
tipo: qa
contrato: 1
pedido: 117-preferencias-exibidas
branch: feature/117-b2-c4-marcacao
commit: e07f5a8ad3d3f9dfbd66c2bb77d29ff8543e5756
parecer: aprovado com leitura de C4 pendente
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---
# Parecer de QA - 117 B2 (C4 pela marcação)

Links: desenho `docs/architecture/117-preferencias-exibidas.md` seção 8; ADR 0040 Decisão 5; review do desenho.

## Critério → teste → resultado
| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Marcação padrão = ids de hoje, byte a byte (B2) | `cartoes.test.ts` "marcação padrão: igual byte a byte" (4 painéis x 2 cadências x fechada/aberta) e `orcamentoC4.test.ts` (`toEqual` por painel/cadência) | padrão do catálogo | verde |
| Pior caso: toda complementar em `painel` entra na fechada (B2, R1) | `cartoes.test.ts` "pior caso" | máximo gravável | verde; vermelho na base |
| Núcleo movido para complementares sai da fechada | idem (tático) | núcleo movido | verde |
| Percepção fica fora | idem | grupo percepção | verde |
| Pior caso medido e bloqueia no limite da C4-fechada (R1) | `orcamentoC4.test.ts`: `expect(p).toBeLessThan(limite)` por painel, cadência e período | limite de CI 900 ms x fator | verde (11/11); leitura de orçamento pendente |

## Provas
- Vermelho antes do verde: com `cartoes.ts` da base 306c095ad numa cópia em `$TMPDIR`, `cartoes.test.ts` dá 1 falha, no "pior caso" (18 passam). O teste "marcação padrão" passa na base de propósito: é a guarda de regressão do "sem `lugar`, igual a hoje".
- Mutação em `idsDoC4` (cópia, um mutante por linha de guarda mudada), todos mortos: complementar com `lugar` removida (1 falha); `noPainel` com `'painel'` trocado por `'complementares'` (3); `naCadencia` tirada do núcleo (1); `noPainel(c) &&` removido (2); `naCadencia` invertida no Operacional (1).
- Verde local: `vitest run src/cartoes.test.ts --maxWorkers=1`, 19/19; `orcamentoC4.test.ts`, 11/11, com `--maxWorkers=1` e available de 5-6 GB.
- Suíte inteira: no CI do PR, sem rerrodar aqui.

## Julgamento da decisão do autor
Complementar em `painel` entrar nas duas cadências do Operacional: aceito. É o pior caso conservador, a mesma composição da aberta, e contém qualquer marcação gravável. Consequência: o pior caso do Operacional (18 e 24 ids) mede quase o mesmo que a aberta, e o limite bloqueia igual.

## Leitura de C4 (orçamento): PENDENTE
Não houve leitura válida. Condição: load de 1 min baixo e fator de calibração <= 1,2. A máquina estava ocupada por outras sessões (load de 5,5 a 33 durante a rodada) e o fator ficou entre 1,12 e 2,00. Leituras inválidas, só para registro (pior caso, orçamento 300 ms): operacional diária 148 e 190 ms, semanal 170 e 256 ms (fator 2,00, load 10,2), tático 156 e 159 ms, estratégico 45 e 54 ms. Mesmo carregada, a máquina deu valores abaixo do orçamento, mas isso não vale como leitura. Refazer com load < 2 e fator <= 1,2 antes do merge, ou aceitar o CI (limite 900 ms) como bloqueio.

## Achados
- A1 (recomendado) packages/mock/src/orcamentoC4.test.ts:151 · leitura de orçamento do pior caso pendente (load e fator acima da condição); refazer com máquina ociosa e registrar fator <= 1,2
