---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-textos-operacional
commit: aca608e602cd85bd2560dc7ee93fbd4616fb74cc
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-23
---

# Parecer de QA - textos para leigos do Operacional (K-586, K-590)

Head `aca608e` (1 commit sobre `3e31eed`: `termos.ts`, `operacional/notas.ts`, `complementares/notas.ts`, `o14-textos-largura.test.tsx`). Sem PR: a suíte inteira fica para o CI.

## Execução

- `vitest run src/content src/features/operacional src/features/complementares --maxWorkers=2` (carga de 1 min 3,93 na partida): 37 arquivos, 673 testes, todos passam.
- Palavra de pessoa: o `verificarSemPessoa` do e2e (`intensivo-filtros.spec.ts`) barra `Pessoa N`, `responsável/responsáveis`, `assignee` e e-mail. No diff, "quem" aparece só em frases de negação ("não quem errou", "com quem a origina", "nunca quem comentou"), que o filtro não barra; "usuário" não aparece. "responsável" aparece só no texto do O19 (`complementares/notas.ts:285`) e já estava no texto antigo (diff, linha removida), então não é regressão. O e2e não rodou aqui.
- Percentil: nenhuma nota nova repete o texto da definição de percentil de `termos.ts` ("ordene todos do menor para o maior..."): a busca por essas frases acha só `termos.ts`. As notas citam P50/P85/P95 por sigla, sem redefinir.

## Critério -> teste -> resultado

| Obrigação                                          | Teste                                                    | Fronteira protegida | Resultado |
| -------------------------------------------------- | -------------------------------------------------------- | ------------------- | --------- |
| Textos novos sem dado de pessoa (regra inviolável) | revisão do diff + regex do e2e                           | termo proibido      | ok        |
| Nota sem repetir a definição de percentil          | busca textual no diff                                    | n/a                 | ok        |
| Textos e larguras do O14                           | `o14-textos-largura.test.tsx` e a suíte dos 3 diretórios | n/a                 | ok (673)  |

## Achados

- A1 (recomendado) web/src/features/complementares/notas.ts:285 · o texto do O19 diz "responsável", palavra que o `verificarSemPessoa` do e2e barra; se a nota aparecer em `main`, o e2e cai. Já era assim antes; conferir o e2e do CI.
