---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k456-k448-preferencias
commit: 633041726557815362a82f66d7aa47347b8bf565
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-21
---

# Parecer de QA - Preferências, anúncio do Desfazer (K-456, E2.61)

Head testado: `eeeabd1` (repositório do front, worktree `front-k456`; base develop `17b3aa28`). O `commit:` acima é o `Revisar-sha:` do brief (repositório do back); o código revisado é o do front. Só leitura exceto este arquivo; sem commit. Sem o pronto, sem cobertura completa do web e sem e2e (ficam para o lote do assistente e o CI do PR); não afirmo CI verde. K-448 já estava na develop.

Diff: `PreferenciasPage.tsx` perdeu o `aoRestaurar` redundante; `preferencias.test.tsx` ganhou o teste "entrar em /preferencias, ou editar sem Desfazer na tela, não anuncia o sumiço" e a asserção "Padrão restaurado. O botão Desfazer segue nesta tela." no teste do meio.

## Critério -> teste -> resultado

| Obrigação                                                                                                                          | Evidência                       | Fronteira protegida            | Resultado |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------- | ------------------------------ | --------- |
| Entrar em /preferencias ou editar sem Desfazer na tela não anuncia o sumiço                                                        | teste novo K-074 F5 (volta)     | Desfazer nunca existiu         | ok        |
| Restaurar de novo com Desfazer na tela anuncia "Padrão restaurado. O botão Desfazer segue nesta tela." e não deixa o anúncio velho | teste do meio, asserção trocada | região entre dois Restaurar    | ok        |
| Edição que solta o Desfazer anuncia o sumiço                                                                                       | mesmo teste, trecho final       | Desfazer presente, depois some | ok        |

## Execução

`npx vitest run src/features/preferencias --maxWorkers=2`: 3 arquivos, 84/84 passaram.

## Mutantes (E2.709 do pedido 110), arquivo restaurado de cópia após cada um

- M1, tirar `podiaDesfazer.current &&` do efeito: `× entrar em /preferencias, ou editar sem Desfazer na tela, não anuncia o sumiço do Desfazer`; `Tests 1 failed | 58 passed (59)`. Morreu.
- M2, `aoRestaurar`: já removido pelo K-456 (o código atual é o mutante). O que ele garantia (anúncio velho não fica) é guardado pelo ramo `podeDesfazerRestaurar` do JSX. Mutante do ramo (trocar o texto fixo por `{anuncioDesfeito}`): `× "Restaurar padrão": o novo Restaurar anuncia que o Desfazer segue na tela...`; `Tests 1 failed | 58 passed (59)`. Morreu.
  Árvore conferida: `git diff HEAD` sem mudança em `PreferenciasPage.tsx`.

## Observações

- Nenhum achado.
- Limite: a releitura real no leitor de tela não é verificável aqui.
