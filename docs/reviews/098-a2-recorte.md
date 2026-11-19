---
tipo: review
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: feature/098-a2-recorte-todos-os-times
commit: da131a4392a5b3037b0d1da6a20eab75009891f3
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: 098 lote A2, recorte do Acelerato com as organizações 3 e 13 e 20 equipes (E1.20)

Escopo: `d6b64938..da131a43`, um commit, 9 arquivos (84 linhas a mais e 29 a menos). Código fora de testes e documentação: cerca de 60 linhas, dentro do teto H1. Comparei com o plano `docs/architecture/features/098-plano.md` (lote A2, §2.2, T-A2.1 a T-A2.3), com a decisão 6 do 098 (organizações 3 e 13; a 8 fica fora) e com a P-110-40 (sem REMOVER EQUIPE e 00. Geral).

**Ferramentas (citadas, sem rerrodar):** o autor registrou no histórico do pedido 110 (2026-11-19 09:05) os três vitest com rc 0 e tsc e eslint com rc 0. Ainda não há PR, então a suíte inteira fica para o CI do PR. Neste review não rodei pnpm, como o brief pede.

## O que confere

| Ponto | Situação |
|---|---|
| `acelerato-dominio.json` | `organizacao_recorte` = 3 e 13, e a 8 fica fora (decisão 6). `equipe` tem 20 chaves: são as 22 de `098-recorte-e-dicionario.md` sem a 10 (REMOVER EQUIPE) e a 1 (00. Geral), com os mesmos rótulos, sem nome de pessoa, e com o 103 sem o espaço do fim. `tipo_recorte` continua só com o 23. O `motivo` da versão de critério cita a data e a P-110-40. |
| Marca `098:recorte-todos-os-times` | A entrada nova está em `CRITERIOS_ACELERATO`, com a descrição do §2.2 e o motivo com P-098-1 (a), 6 e 11. As métricas são as 15 de `METRICAS_SUSTENTACAO` (`packages/contratos/src/metricas.ts:174`). O teste CT-49 afirma a 12ª entrada, a data recebida e as 15 linhas de métrica. A idempotência (T-A2.1) é coberta pelo teste que já existia ("o que já existe pela referência não é gravado de novo"). |
| `apoio-l9c` sem número fixo (T-A2.2) | `RECORTE_APOIO` saiu. As consultas A e B usam `organizacao_key IN (<organizacoes>)` com placeholders. O recorte entra como parâmetro tipado (`RecorteApoio`). O teste afirma que a consulta vem com `IN (?, ?)` e 20 placeholders de equipe, e que os valores vão na ordem certa. |
| Desvio: ler o JSON em vez do `ref_dominio` | **Decisão do review: aceito.** A entrada `ac:apoio-l9c` é só MySQL, de propósito: o teste da entrada proíbe `criarPool` e `PG_`. Ler o `ref_dominio` exigiria uma conexão PostgreSQL só para isso. O JSON versionado é exatamente o que o `ac:ref-sync` grava em `ref_dominio`, então os dois só divergem na janela entre o merge e o `ac:ref-sync` de cada ambiente. Antes, a divergência era permanente (o A3 do review do L9-c). O apoio é uma consulta pontual do recorte atual e não usa vigência. Rode o apoio depois do `ac:ref-sync`. |
| BusinessMap e Acelerato | Não se misturam. Nada do diff toca `businessmap/` nem a lista de métricas do fluxo. |
| Carga incremental e histórico | O coletor não mudou. Com `--reconhecer-mudanca` e o `recorte_sha256` mudado, a coleta passa à releitura completa (`coletor.ts:219-225`), que só acrescenta versões. O `ac:ref-sync` só insere vigência nova e fecha com `vigente_ate` (`dominio-acelerato.ts:9`). As equipes 7, 9 e 332 seguem no recorte, então nenhuma vigência é fechada. |
| Allow-list (T-A2.3) | Nenhuma coluna ou caminho JSON novo no coletor, e o teste de fronteira da allow-list ficou sem alteração. Em `coletor.ts` e `sql.ts` só mudaram comentários. |
| Regras invioláveis | Nenhuma visão por pessoa nem comparação entre times. A regra dos 20 itens continua na biblioteca. |

Checklist (leitura): **escopo**: o lote A2 do plano e nada além. O `FAMILIAS_D12` ficou intacto, como o plano manda enquanto a P-098-3 estiver aberta. O comentário de `entradas/coleta.ts` (o `:32` do plano, hoje a linha 39) já não citava "3 equipes". **Legibilidade e tipos**: as asserções `!` na entrada caem no `catch` como `erro-interno` se o domínio faltar, e isso é aceitável numa ferramenta de apoio. **Guardas**: o diff não muda nenhuma guarda (`if`, `throw`, `return` de erro), então não há mutante a declarar. **Commit**: um só, Conventional Commits em português, com as decisões citadas.

## Achados
- A1 (recomendado) docs/architecture/fontes/acelerato-dominio.json:7 · A `referencia` cita docs/analises/098-recorte-e-dicionario.md, que não existe na develop: está só na branch de documentação do Jarvis. A rastreabilidade só fecha quando essa branch entrar. Promova o arquivo à develop antes do merge do A2 ou cite só o pedido.
- A2 (recomendado) server/src/entradas/apoio-l9c.ts:12 · A montagem do recorte a partir do domínio está duplicada aqui e em server/tests/apoio-l9c.test.ts:64, então o teste não cobre a função que a entrada usa. Extraia `recorteDoDominio(dominios)` para apoio-l9c.ts e use-a nos dois lugares.

## Passo de operação depois do merge (runbook A4, em cada ambiente: homolog e depois produção)
1. Antes de tudo, o security-engineer revê a lista das 20 equipes (gatilho do plano). A P-098-3 segue aberta: time novo sem natureza, prioridade ou etapa mapeada entra com esses campos nulos e contados, e o painel não se publica antes de o dono ver essa contagem.
2. `ac:ref-sync`: grava as vigências novas (organização 13 e as 17 equipes novas) com a data do dia e a versão `056:ref-dominio:`.
3. `criterios-ac <data do ac:ref-sync>`: grava `098:recorte-todos-os-times` com essa data (o QA confere `vigente_desde`). Roda antes de qualquer outra execução do `criterios-ac`.
4. `coleta ac --reconhecer-mudanca`: o recorte mudou, então a coleta faz a releitura completa e só acrescenta. A projeção roda na mesma entrada.
5. Confira as contagens fora do domínio e o `foraOrganizacoes` (o aviso no stderr). Rode o `ac:apoio-l9c` só depois do passo 2.
