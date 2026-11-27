---
tipo: qa
contrato: 1
pedido: 118-varredura-de-sentido
branch: feature/113-k600-l5b3b-notas
commit: 848e74f22f50c8b1d3ec5c4479f2af055a8aeab3
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---

# Parecer de QA - tela dos dois modos do Apontamento (K-600 L5b3b), revalidação nos pacotes 0.12.0 (E6.548)

Head `848e74f2` (merge da develop do front atual e dos pacotes 0.12.0 sobre a L5b3b `ac1d13d0`; `HEAD..gitlab-front/develop` vazio, A1 do parecer anterior resolvido). Obrigações: `docs/ux/113-k600-modos.md`, CA-1 a CA-16 (cobertos nos pareceres `113-k600-l5a-l5b` e na revalidação E6.411); aqui só o delta: conflitos resolvidos pelo lado da develop (`web/package.json`, lock, `taticas.tsx`, `BarraFiltros.tsx`) e `consultaApontamentoSchema` da 0.12.0, que aceita `modo` (era o único bloqueio do A3 original).

- ci: não verificado. Sem PR nem pipeline do GitLab do front para este head; rodada local e leve (ordem do dono de 27/11), sem pronto, suíte, cobertura, playwright nem eslint do repositório.

## Critério -> teste -> resultado (delta)

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| Pacotes em 0.12.0 com o contrato aceitando `modo` | `web/package.json` (contratos, metricas e mock em 0.12.0); `tsc --noEmit -p web` | `modo` no schema da consulta | passa (rc 0) |
| Conflito de `BarraFiltros.tsx` e `taticas.tsx` resolvido sem perder `idDoTipo` nem `criterios` | `modo-barra.test.tsx`, `modo.test.tsx`, `filtros/codec.test.ts` | id do tipo na URL; marca em `fim` | passa (51 testes) |
| Filtros da develop convivem com o recorte por modo | `useFiltros.test.tsx`, `filtros-componentes.test.tsx`, `filtros-url.test.tsx` | URL escrita e lida | passa (115 testes) |
| CA-16 `criterios` e período na barra (marca só no modo equipe e dentro do período) | `modo-barra.test.tsx` (4 casos CA-16) | marca em `fim` (incluída), fora do período | passa; M2 morre |

## Execução (local, leve)

- vitest em 2 lotes de 3 arquivos: apontamento e codec (`modo.test.tsx`, `modo-barra.test.tsx`, `codec.test.ts`) = 51 passam; filtros (`useFiltros.test.tsx`, `filtros-componentes.test.tsx`, `filtros-url.test.tsx`) = 115 passam.
- `tsc --noEmit -p web/tsconfig.json`: rc 0, sem saída. prettier e eslint de `BarraFiltros.tsx`, `ModoRecorte.tsx`, `codec.ts`: limpos.

## Mutação (cópia em subpasta do scratchpad `e6548/k`, fora da árvore)

- M2 (união de criterios e período, o mutante do modo): `components/ModoRecorte.tsx:138`, `m.data <= fim` trocado por `m.data < fim`. `modo-barra.test.tsx` cai em 2 testes (CA-16 com o período cruzando a data; CA-16 marca depois do fim): `Unable to find an element with the text: /o setor segue o setor da pessoa/`. Morto, com asserção no nó.
- Vermelho antes do verde: sem teste novo nesta revalidação; o mutante prova que os testes aprovados falham sem o código.

## Veredito

Aprovada. Os conflitos do merge não perderam comportamento (testes do apontamento e dos filtros verdes), o contrato 0.12.0 aceita `modo` e o tsc passa. Nenhum achado.
