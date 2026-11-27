---
tipo: qa
contrato: 1
pedido: 118-varredura-de-sentido
branch: feature/118-w2-f7-pacotes
commit: 4058683a77a5a7442fef732faaa11653a1e410f1
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---

# Parecer de QA - W2-F7 parte 1 (E6.439, E6.458, revalidado em E6.469)

Revalida o parecer E6.458 (head `ec694bda`, reprovado por A1 e A2) depois da volta E6.467 (`e9258155`, `4058683a`: só testes). Delta `f36b718a..4058683a`: 5 arquivos de teste, nenhum de produção. As obrigações são as do parecer anterior (decisões do pedido e `docs/ux/revisoes/118-w2f7-parte1.md`); o resto do parecer E6.458 segue valendo, pois o código de produção não mudou. Testes do autor lidos depois do código, sem independência.

- ci: não verificado. Sem PR nem pipeline do GitLab do front para este head; rodada local e leve (ordem do dono de 27/11), sem a suíte nem playwright.
- Develop: a develop do front avançou (`7ea4f672`, W2-F8 notas, 19 arquivos) e ainda não está dentro da branch (`git merge-tree` sobre `4058683a`: merge limpo, sem conflito). A junção é do autor antes de entregar; o parecer vale para o head `4058683a`.

## Obrigação, teste, resultado

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Testes sem texto antigo do S8 (A1) | `vazio-nota-exclusao.test.tsx` regex "sem resposta à pergunta dos 90 dias" | texto | passa |
| E2E COMP-12 com a legenda nova (A2) | `complementares.spec.ts:326` "com resposta à pergunta dos 90 dias" | texto | leitura do diff; playwright não rodado (ordem do dono) |
| O1 uma equipe com aviso: "Sem limite de itens em progresso para esta equipe" (A3) | `k751-aviso-piso.test.tsx` "a leitura fala esta equipe" | ramo `porColuna` com aviso | passa |
| O1 piso 1: "1 pessoa" (A3) | `k751-aviso-piso.test.tsx` "usa 1 pessoa no singular" | plural do piso 1 | passa |
| S8 resumo e legenda da tabela (A4) | `k753-campo-nao-informado.test.tsx` "o resumo e a legenda da tabela falam da pergunta dos 90 dias" | texto | passa |
| Título do S12 em `ramos.test.tsx:360` com o texto novo | `ramos.test.tsx` | texto | passa |

## Execução (local, leve)

- vitest em 2 lotes: `k751-aviso-piso`, `k753-campo-nao-informado`, `vazio-nota-exclusao` (3 arquivos, 37 testes passam); `ramos`, `diaria` (2 arquivos, 61 testes passam).
- grep em `web/src` e `e2e` de "no campo de reincidência", "resposta no campo", "Campo sem resposta nesta janela", "sem resposta no campo": zero ocorrências. "Sem limite definido para esta equipe" ainda existe, e é o ramo sem aviso do piso (`CartaoO1.tsx:54`, guardado por `diaria.test.tsx:188`), correto.
- `tsc --noEmit -p tsconfig.app.json` em `web`: sem erro. prettier e eslint nos 5 arquivos do diff: limpos.
- Não rodei pronto, suíte, playwright nem cobertura (ordem do dono).

## Mutação (cópia em subpasta do scratchpad `E6.469/cp`, um mutante por vez, só o teste afetado)

Os mutantes sobreviventes do parecer anterior (M14, M15, M16) agora morrem.

| Mutante | Resultado |
|---|---|
| M14 O1: leitura com aviso volta a "Sem limite definido para esta equipe" | morto (`k751` "a leitura fala esta equipe") |
| M15 O1: aviso sem o plural de "pessoa" (piso 1) | morto (`k751` "1 pessoa" no singular) |
| M16a S8: legenda da tabela volta a "no campo de reincidência" | morto (`k753` resumo e legenda) |
| M16b S8: resumo volta a "com resposta no campo" | morto (`k753`) |
| M16c S8: nota de exclusão volta a "no campo" | morto (`vazio-nota-exclusao`) |

M7 (`tiposDe`, provável equivalente) segue como no parecer anterior, sem mudança.

## Bug

`docs/qa/bugs/w2f7-1-testes-com-texto-antigo.md`: fechado (A1 e A2 corrigidos no head `4058683a`).

Sem achados abertos.
