---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-regularidade-b1
commit: aa09fced3bb556add881b14232620396c0d7f217
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---

# Parecer de QA: regularidade B1, subgrupo Ausência no dicionário do apontamento (E18.222, revalidação E18.244)

Head 7745fb49 (revalidação do delta 3cab5c94..7745fb49; a 1.ª rodada foi em 3cab5c94), base 6e85bc67 (develop). Obrigações: decisões 49a (termos), 53b (marca genérico), 54a, 58a (estreitamento), Q-R9 (forma do termo) e 51b/AB-R5 (comentário não chega à base), todas do pedido 113.

## Ambiente e limite desta rodada

- Sem PR para a branch: **não afirmo CI verde**; não há linha `ci:` e a suíte inteira fica para o CI do PR (o `forge-check pr` não aceitará este parecer sem ela). Rodei só os meus cenários e os testes que o diff toca, vitest com 1 worker, na worktree, e os mutantes numa cópia por `git archive` em `mktemp -d`.
- Dado só sintético; nenhum nome de pessoa; `.env` não lido.
- Teste do QA: `server/tests/qa-regularidade-b1.test.ts` (99 casos, nomes `qa.regularidade-b1.*`). O arquivo já está no head 7745fb49 na versão v5 do autor; os acréscimos desta rodada (abaixo) estão **sem commit** (regra do dono: quem commita é o assistente), então o `commit:` acima não os inclui.

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
| --- | --- | --- | --- |
| 49a + 58a: cada termo e plural (férias, folga, afastamento, licença maternidade/paternidade/médica, atestado sozinho ou médico, abono de falta e de horas, feriado, compensação de horas, ponte, ausência) cai em Ausência, com e sem acento, maiúscula e minúscula | `qa.regularidade-b1.termos` (dicionário real v5) | plural, caixa, acento, pontuação, hífen, preposição `de` entre as duas palavras | verde |
| Falsos positivos fora (ponteiro, licença de software, medição, folgados, abono salarial, compensação financeira, atestado de capacidade técnica, emitir atestado) | `qa.regularidade-b1.falsos-positivos` | palavra inteira (`=`), só a palavra (`==`) e par de palavras vizinhas, em ordem | verde |
| Ausência vence as outras regras | `qa.regularidade-b1.prioridade` (3) e `classificarApontamento.test.ts` do autor | prioridade 0 contra regra por tipo "sempre" e termo de trabalho; sem ausência, regras de antes iguais | verde |
| Comentário não chega à base | `qa.regularidade-b1.dado` (resultado só com 4 chaves) e AB-R5 do autor (`apontamento-ausencia.test.ts`) | marcador único no comentário não aparece em resultado nem na linha | verde |
| 53b: hora de ausência com comentário curto segue com a marca genérico | `qa.regularidade-b1.dado` | 3 palavras recebe, 5 não | verde |
| v5 abre linhas e não fecha nada | `qa.regularidade-b1.versao` e AB-R8/AB-R10 do autor | 29 termos no subgrupo, sem termo repetido entre subgrupos, versão v5 | verde |

Rodados nesta rodada (vitest, 1 worker, worktree): `qa-regularidade-b1`, `apontamento-ausencia` e `apontamento-dicionario` (server): 158 passam, com os acréscimos; `classificarApontamento.test.ts` (pacote metricas): 95 passam.

## Revalidação do delta 3cab5c94..7745fb49 (E18.244)

O delta muda o classificador (`==atestado`: só a palavra sozinha; preposição `de` entre as duas palavras do par), o dicionário (v5, 29 termos: saem `atestad`, `=abono(s)` e `compensac`; entram `==atestado(s)`, `atestado(s) medico(s)`, `abono(s) falta(s)` e `hora(s)`, `compensacao/compensacoes horas`), a migração 0049 (a regex da forma aceita `==`) e os testes do autor.

**Ajustes do autor no meu teste (v5, contagem 29), conferidos contra a 58a** (compensação só "compensação de horas"; atestado só sozinho ou "atestado médico"; abono só "abono de falta" e "abono de horas"): `abono`, `abonos`, `abono salarial`, `compensação` e `compensação financeira` foram para fora da ausência; `abono de falta`, `abono de horas` e `abonos de faltas` seguem dentro. Nada foi afrouxado: nenhuma expectativa de "fora" virou "dentro" sem a 58a mandar, e os falsos positivos antigos continuam todos fora.

**Casos pedidos, todos verdes.** Casam: `licença de maternidade` (e `Licença de Maternidade`; a observação da rodada anterior sobre "com de" não vale mais), `compensação de horas`, `abono de falta`, `atestado`, `Atestado!`. Não casam: `compensação financeira`, `atestado de capacidade técnica`, `abono salarial`, `emitir atestado`. Faltavam no arquivo do autor `licença de maternidade`, `Atestado!` e `emitir atestado`; **acrescentei** esses, mais ` atestado. ` (dentro), `atestado de comparecimento` e `abono de salário` (fora).

## Mutação no código alterado (cópia por git archive, mktemp -d)

Rodada 1 (v4): 12 mutantes; todos mortos, exceto M12, equivalente aceito (palavra nunca contém `=` nem espaço, então o termo de forma nova jamais casa por prefixo).

Revalidação (v5): mutantes só no delta de `classificarApontamento.ts`, numa cópia própria (`node_modules` copiados com `cp -a`, para o servidor resolver o pacote da cópia e não o da worktree), contra meus testes e os do autor no servidor (base 158 verdes). Cópia apagada ao fim.

| Mutante | Resultado |
| --- | --- |
| N1 `==termo` aceita comentário com várias palavras (`length >= 1`) | morreu (4 falham) |
| N2 `==atestado` tratado como `=atestado` | morreu (6) |
| N3 qualquer palavra entre o par vale como preposição | morreu (2) |
| N4 sem o laço da preposição | morreu (11) |
| N5 preposição `de` trocada por `do` | morreu (11) |
| N6 `==` casa quando a palavra é diferente | morreu (32) |
| N7 `length <= 1` | sobreviveu; equivalente: com zero palavras `palavras[0]` é indefinido e nunca iguala o termo |
| N8 par com preposição na ordem invertida | morreu (11) |

N7 aceito como equivalente. O vitest do pacote `metricas` saiu "no tests" na cópia (preparação da cópia, sem veredito), então os mutantes ficam provados só pelo servidor; o teste do autor do pacote passa na worktree.

## Vermelho antes do verde

Os meus testes nascem do dicionário (hoje v5). Sem a implementação, N4 e N5 (a preposição some) derrubam 11 casos e N2/N6 (o `==` some) derrubam 6 e 32; na rodada 1, M1 e M2 derrubaram 21 e 17. Não rodei o `git archive` da base completa com o dicionário v5: a base rejeita a forma `=termo` na leitura do dicionário, o que já derruba a carga.

## Observações sem bloqueio

- `licença de maternidade` agora casa (par com a preposição `de`); `licença e médica` e `médica licença` seguem fora.
- Aceita `licença-maternidade` e `licença, medica` (pontuação separa palavra).
- O risco que sobra da 58a (ponte, feriado, ausência) é o aceite escrito complementar do dono, fora do meu domínio.
- Fronteira de entrada: termo com mais de 40 caracteres ou forma fora da regra é recusado pelo esquema; `==termo` entra na regex da migração e do dicionário (teste do autor).

## Revalidação do delta 7745fb49..aa09fced (E18.380)

Head aa09fced (merge da develop em `feature/113-regularidade-b1`; a migração do dicionário passou de 0049 para 0050), worktree `reg-b1`, vitest com 1 worker, sem commit meu. O delta no meu domínio é migração, SQL gerado, checksums e `migracoes.ts`; nenhum teste nem código de classificação mudou além do merge.

| Obrigação | Verificação | Resultado |
| --- | --- | --- |
| 0050 sobe depois da 0049 dos relógios | `server/migrations`: 0049 `bm_dim_card_saiu_backlog` (ADD COLUMN em `dim_card`), 0050 `bm_ref_apontamento_termo_forma` (CHECK em `ref_apontamento_termo`); `migracoes.ts` registra as duas nessa ordem; `consolidado.sql` grava 0049 e 0050 em sequência, sem 0049 duplicada; o `deploy/sql/0049_bm_ref_apontamento_termo_forma.sql` antigo saiu | ok; tabelas diferentes, sem dependência entre elas |
| Checksums e `deploy/sql` regerados | `checksums.json` traz 0049 e 0050; `migracoes.estatico.test.ts` (checksum de cada migração, SQL por migração, consolidado registra a última) | verde |
| `9000_grants.sql` | `saiu_backlog_em` entra no GRANT por coluna de `dim_card` para `dspd_api`, igual no `consolidado.sql` (instante, sem pessoa) | ok |
| Classificador e dicionário intactos pelo merge | `qa-regularidade-b1`, `apontamento-ausencia`, `apontamento-dicionario` | verde |

Execução: `vitest run --maxWorkers=1 migracoes.estatico qa-regularidade-b1 apontamento-ausencia apontamento-dicionario` (server) -> 4 arquivos, 184 testes passam.

### Limite: esquema igual nos dois caminhos

A prova de que o runner e o `consolidado.sql` dão o mesmo esquema é do `pnpm run db:sql` (Postgres descartável em Docker) e do job `banco` do CI. Não rodei: a regra de `praticas.md` proíbe subir Postgres local por conta própria. Conferi o que se prova sem banco: o corpo de 0049 e 0050 no `consolidado.sql` é o do `.ts` e dos `deploy/sql/<nome>.sql`, a ordem é a mesma e o CHECK `ck_ref_apontamento_termo_forma` aparece uma vez. O "pg 451 verde" é do autor; a prova a citar é o job `banco` e o `bateria` do mesmo sha no PR (sem GitHub aqui, sem linha `ci:`).
