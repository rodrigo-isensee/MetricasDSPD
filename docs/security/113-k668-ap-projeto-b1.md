---
tipo: revisao-seguranca
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k668-ap-projeto-b1
commit: d37c790dd4e70e7c1d54d2589d6824bcbdb3730c
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-26
---

# Review de segurança: 113-como-ler-para-leigos, K-668 B1 (projeto = tipo Projeto no quadro do Gerente, SQL da coleta; E18.424)

Gatilhos: SQL da coleta (`R-SEGURANCA`). Desenho em `docs/architecture/113-k668-ap-projeto.md` e review do desenho em `docs/reviews/113-k668-ap-projeto.md` (repositório principal), decisão do dono de 2026-11-26 13:38.

## Resumo

Aprovado. Diff lido inteiro (`d37c790dd` contra `c41d51b99`).

- **Consulta parametrizada:** o nome do tipo vai por `$1` (`server/src/modulos/businessmap/apontamento/gravacao.ts:187`, valor fixo `NOME_TIPO_PROJETO`, `server/src/modulos/businessmap/referencia.ts:14`). O resto do SQL novo não tem entrada externa: `sqlUltimaVersaoDoCard` (`gravacao.ts:24-26`) só interpola o nome do esquema da configuração, como o SQL que já existia. O UPDATE do fato (`gravacao.ts:211-217`) muda só o `CASE` sobre valores calculados no próprio SQL. O projeto é decidido em memória (`gravacao.ts:193-196`) contra `QUADRO_PROJETOS` e o id lido da referência, sem id fixo no código.
- **GRANT por coluna intacto:** sem migração e sem mudança em `server/src/plataforma/db/grants.ts` (`git diff HEAD~1 --quiet` limpo). A coleta lê `stg_card`, `dim_card` e `ref_tipo_card`, como já fazia (`sqlEscopoDoWorklog`, `dicionario.ts:190`). O papel da API do Apontamento continua no `COLUNAS_API_APONTAMENTO` sem coluna de pessoa nova. Do `payload` da staging saem só `type_id` e `workflow_id`, nunca título nem pessoa.
- **Aviso novo no stderr:** `coleta.ts:367` grava `{ nivel, evento, projetos, coletaId }`. O tipo de `avisar` (`gravacao.ts:183`) só tem `evento` e `projetos` (uma contagem), e a única chamada (`gravacao.ts:197`) passa em `evento` um de dois literais fixos. Não sai nome, id de pessoa, título nem id de card. O teste `server/tests/apontamento-sql.test.ts` confere o objeto exato nos dois ramos.
- **Falha fechada:** sem o tipo Projeto na referência, ninguém vira projeto e o evento sai como `warn`. Não volta ao predicado antigo.
- **Histórico:** nada é apagado. Card sem raiz de projeto fica com `iniciativa_card_id` NULL e as horas continuam no fato. A mudança de critério está datada em `server/src/modulos/referencia/criterios-apontamento.ts:48-54` (T2.6).

Suíte: a branch está em `origin/fix/113-k668-ap-projeto-b1`, e a suíte inteira fica com o CI desse push. Rodei os testes novos e os que tiravam dúvida: `tests/apontamento-sql.test.ts` e `tests/criterios-apontamento.test.ts`, 14 de 14 passaram.

## Achados

## Sondas

## Detalhe dos achados

Nenhum achado de segurança. Fora do escopo deste parecer (fica com o code review): a comparação do nome do tipo é exata (`nome = $1`), e o dicionário compara sem acento e sem diferença de caixa.

## Riscos aceitos e ferramentas

Nenhum risco aceito. Varredura de segredos com a redação ligada no commit revisado: nada encontrado. Análise estática e auditoria de dependências não se aplicam a este lote, que não muda manifesto nem trava.
