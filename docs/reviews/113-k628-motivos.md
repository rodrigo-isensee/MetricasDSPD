---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k628-motivo-o22
commit: c469f6b658d406f861af69883bc7abe84333f944
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: K-628, frase para todo motivo de sem-dado (E18.295; revalidação E18.299)

Branch `fix/113-k628-motivo-o22` do repositório do front. O `Revisar-sha` do brief, `c0d86b03`, é a âncora no repositório do back; o campo `commit` acima traz o commit de código revisado aqui (`c469f6b6`, volta do K-628; o head `935fa99d` só soma os pareceres).

- ci: lote do assistente (sem pipeline no MR, P-110-42); este parecer não afirma CI verde.

## Revalidação (E18.299): delta lido

- `forge-check parecer delta docs/reviews/113-k628-motivos.md`: intervalo `9cfdb275..935fa99d`, no domínio só `web/src/lib/fraseDoMotivo.ts`, `web/src/lib/fraseDoMotivo.test.ts` e `web/src/features/complementares/k628-tela.test.tsx` (todos de `c469f6b6`). Lido só isso.
- Frases do O22 e do O12 idênticas às sugestões do parecer de UX (`docs/ux/revisoes/113-k628-motivos.md`, linhas 16 e 21), com a data interpolada por `dataEmDiaMesAno(O12_INICIO_RESPONSABILIDADE)`. No contrato 0.6.0 a constante já é `'16/11/2026'`, então o caminho de produção é o de passagem direta; o ramo ISO só protege uma mudança futura do contrato.
- `dataEmDiaMesAno`: função pura, sem `Date` (sem fuso nem hora atual), testada em ISO, ISO com hora e dd/mm/aaaa. Entradas inválidas: texto fora do padrão volta como veio (vazio, `2026-1-6`, `16-11-2026`); o padrão ISO não confere faixa (`2026-13-45` vira `45/13/2026`) e nenhum teste fixa a âncora `(?:$|T)` (A2). Como a entrada é constante do contrato, não texto do servidor, não há gatilho hoje.
- Nada afrouxou: o teste de cobertura do contrato, o piso de 12 motivos, `FORA_DO_MAPA` e o filtro por tipo seguem iguais; `FRASES_LITERAIS` só trocou o texto das duas entradas, ainda literal (sem a função como oráculo). O comentário agora cita `MOTIVO_ORIGEM_MOCK` saindo pelo tipo: A1 da 1.ª rodada resolvido.
- `k628-tela.test.tsx`: fonte que rejeita com `SemDadoRealErro` e cartões reais (`CartaoO22`, `CartaoO12`); afirma a frase nova na tela e a ausência da genérica, preserva os motivos vizinhos (alvos, O27) e cobre abuso (`rode o ac:ref-sync`, `constructor`, `__proto__`) caindo na genérica sem texto cru. `cleanup` entre as renderizações.
- Regras invioláveis: só texto de exibição; nenhum cálculo, nenhuma pessoa, nenhuma mistura de fontes.

## Ferramentas (na worktree, vitest 1 worker)

- `vitest run --maxWorkers=1 src/lib/fraseDoMotivo.test.ts src/features/complementares/k628-tela.test.tsx`: 2 arquivos, 35 de 35 verdes.
- `eslint` nos 3 arquivos do delta: rc=0.

## Mutantes (revisor, só na cópia por `git archive c469f6b6` em pasta de `mktemp -d`, removida no fim)

- M1 (1.ª rodada) linha da frase do O22 retirada do mapa: morto.
- M2 fallback de `dataEmDiaMesAno` devolve `''`: morto (3 falhas).
- M3 frase do O12 com a data em ISO, sem `dataEmDiaMesAno`: morto (2 falhas).
- M4 O22 fora do mapa (volta): morto (3 falhas, inclusive o teste de tela).
- M5 dia e mês trocados na conversão ISO: morto (2 falhas).
- M6 regex sem a âncora `(?:$|T)`: **sobrevive** (35 de 35); ver A2.

## Achados

- A2 (recomendado) web/src/lib/fraseDoMotivo.ts:22 · a âncora `(?:$|T)` não tem teste (mutante sem ela sobrevive) e o padrão não confere faixa (`2026-13-45` vira `45/13/2026`), contra o "sempre em dd/mm/aaaa" do comentário. Somar casos inválidos ao `it.each` (`2026-11-16x`, `2026-13-45`, vazio) ou ajustar o comentário.
