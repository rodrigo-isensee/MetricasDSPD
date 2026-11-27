---
tipo: qa
contrato: 1
pedido: 118-varredura-de-sentido
branch: feature/118-tendencia-11a
commit: 17787693c1dc7ca756382736293d18bcee0bcf2d
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---

# Parecer de QA - tendência da Sustentação, S2 e Pede atenção pela 11a, revalidação (E6.548)

Head `17787693` (merge da develop atual sobre a volta `dbeda164`, E6.541; `HEAD..gitlab-front/develop` vazio). Especificação: `docs/ux/118-tendencia-sustentacao-11a.md` (CA-1 a CA-8; a tabela completa está no parecer anterior, E6.537, escopo completo). Aqui só o delta da volta: os dois achados anteriores e o aviso de amostra pequena no cartão S2.

- ci: não verificado. Sem PR nem pipeline do GitLab do front para este head; rodada local e leve (ordem do dono de 27/11), sem pronto, suíte, cobertura, playwright nem eslint do repositório.

## Critério, teste, resultado (delta)

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| A1 anterior: regra "uma célula pequena basta para a prioridade entrar em p" (UX item 3) | `atencao.test.ts` "caso misto: célula grande dentro e pequena fora..." (`contarAvaliadasS2` 1, `contarForaS2` 1, `prioridadesPequenasS2` P2 n 6) | prioridade com uma célula grande e a outra pequena | passa; M12 morre (abaixo) |
| A2 anterior: texto de vazio sem a regra dos 20 | `componentes.test.tsx:542` (texto exato do vazio com janela incompleta); grep de "chamados suficientes" em `web/src`: resta só `NENHUMA` do S1, fora do escopo | texto do vazio | passa |
| Cartão S2 traz o aviso de amostra pequena (CA-1, CA-8) | `modelo.test.ts` "SLA pela 11a..." (`card.pequena` com P3 4, P4 12, P5 1 no plural e no singular) e `numeroS2(...).pequena` indefinido sem pequena | n de 1 a 19; sem pequena, sem aviso | passa; M13 morre |

## Execução (local, leve)

- vitest dos 3 arquivos (`atencao.test.ts`, `modelo.test.ts`, `componentes.test.tsx`): 3 arquivos, 75 testes, todos passam.
- `tsc --noEmit -p web/tsconfig.json`: rc 0, sem saída. eslint e prettier dos 5 arquivos do delta: limpos.
- Mutação em cópia em subpasta do scratchpad (`e6548/t/c`), asserção no nó:
  - M13 (cartão sem o aviso): `modelo.ts`, `...(m > 0 && pequenas.length ? { pequena: ... } : {})` trocado por `...{}`. Cai `modelo.test.ts > SLA pela 11a ...`: `expected undefined to be 'Amostra pequena em 3 prioridades: P3 …'`. Morto.
  - M12 (caso misto): `atencao.ts`, `usados.find((v) => v.n !== null)` trocado por `usados.every(...) ? usados[0] : undefined`. Cai `atencao.test.ts > caso misto ...`: `expected [] to deeply equal [ { prioridade: 'P2', n: 6 } ]`. Morto (era o sobrevivente do parecer anterior).
- Vermelho antes do verde: o teste do caso misto e a asserção `card.pequena` são novos; ambos falham sob o mutante que remove a implementação correspondente, e passam no código real.
- Os arquivos do K-714 que vieram da develop (`VisaoSustentacao.tsx`, `k714-*.test.tsx`) não são desta branch; seu QA é o do `118-k714`.

## Veredito

Aprovada. A1 e A2 do parecer anterior resolvidos, M12 e M13 mortos, nenhum achado novo.
