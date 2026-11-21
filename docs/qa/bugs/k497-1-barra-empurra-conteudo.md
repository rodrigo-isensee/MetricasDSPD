---
tipo: bug
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k497-atualizando
severidade: media
estado: fechado
---

# K497-1 - a barra "Atualizando..." entra no fluxo e empurra o conteúdo do cartão

- Estado: fechado no head 96867ae. O texto virou selo na linha dos selos e o trilho voltou a `absolute`. O e2e novo mede a altura do cartão, e o mutante que devolve o bloco ao fluxo cai nele.
- Severidade: média
- Responsável sugerido: react-frontend
- Ambiente: fix/112-k497-atualizando, head bdcaf3a, chromium, `reducedMotion: 'reduce'`, mock, 1280x800

## Passos para reproduzir

1. Abrir `/operacional?cadencia=semanal` com movimento reduzido.
2. Reter a resposta do mock (como o spec `atualizando-contraste-k450`) e alternar o filtro de equipe.
3. Passados 150 ms a barra aparece; medir a altura do primeiro `[data-testid^="metrica-"]` antes e durante.

## Resultado esperado

Com movimento reduzido nada se move: a barra aparece sem deslocar o conteúdo (antes do K-497 ela era `absolute inset-x-0 top-0`, fora do fluxo).

## Resultado obtido

A barra virou `div` em fluxo (`mt-1 flex flex-col gap-1`, trilho de 2 px e texto `text-xs`). A altura do cartão passou de 1371 px para 1397 px (+26 px) quando a barra entra, e volta quando sai: o corpo salta em toda atualização acima de 150 ms. A animação do trilho some (`animationName: none`), mas o salto de layout fica.

## Evidência

Spec temporário (cópia descartável, não commitado): `ALTURA antes=1371 durante=1397 animationName=none`. Nenhum teste do diff mede a posição: o vitest só confere texto e a classe `motion-reduce:animate-none`; o e2e só confere visibilidade e axe.
