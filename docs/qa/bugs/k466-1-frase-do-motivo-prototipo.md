# K466-1 - fraseDoMotivo devolve função para chave do protótipo

- Severidade: baixa
- Responsável sugerido: react-frontend
- Ambiente: fix/112-k466-visao-geral-recom, f89e037b, vitest

## Passos para reproduzir

1. Chamar `fraseDoMotivo('constructor')` ou `fraseDoMotivo('toString')` (web/src/features/visao-geral/textos.ts:39).

## Resultado esperado

O motivo como veio (string).

## Resultado obtido

`typeof` igual a `function` (consulta no protótipo de Object); a tela renderizaria uma função.

## Evidência

Sonda temporária de vitest: `expected 'function' to be 'string'`. Improvável na prática (o motivo vem do servidor), por isso baixa.

## Resolução

Fechado em f35dd02c (E2.35): `FRASE_DO_MOTIVO` virou `Map` com `.get()`; o teste de constructor, toString, **proto** e hasOwnProperty cai quando o acesso por colchete volta.
