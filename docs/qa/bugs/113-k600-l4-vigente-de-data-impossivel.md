# 113-k600-l4 - `--vigente-de` aceita data que não existe no calendário (2026-02-30)

- Severidade: baixa
- Responsável sugerido: node-backend
- Ambiente: feature/113-k600-l4-carga, head a4ad2a6a9, Node 22+ (V8)

## Passos para reproduzir

1. `node -e "console.log(Date.parse('2026-02-30'))"` devolve `1772409600000` (V8 rola para 2 de março), e só `2026-13-01` dá `NaN`.
2. `analisarArgumentosPessoaSetor(['--arquivo','a','--vigente-de','2026-02-30'])` (`carga.ts:22`) aceita: a validação é `/^\d{4}-\d{2}-\d{2}$/` mais `Date.parse` não `NaN`.
3. Sem `--gravar` a simulação termina como se a data fosse boa (nenhuma consulta usa a data); com `--gravar`, o `$2::date` do PostgreSQL recusa dentro da transação (rollback, nada gravado) e o operador vê só `falhou: outro`.

## Resultado esperado

Recusa cedo, na análise dos argumentos, com a mensagem de uso (como `23/11/2026` e `2026-13-01`), em simulação e em gravação.

## Resultado obtido

Simulação "passa" com data impossível; gravação falha tarde, com categoria `outro`. Nada é gravado (a transação desfaz), então o dano é só o diagnóstico ruim e uma simulação que não prova a data.

## Evidência

Saída do `node -e` acima e leitura de `server/src/modulos/businessmap/pessoa-setor/carga.ts:22`. Sem teste novo meu: o caso falharia no head e o QA não commita teste vermelho; vai como cartão (baixa).
