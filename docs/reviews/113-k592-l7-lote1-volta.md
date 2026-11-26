---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: feature/113-k592-l7-amostra
commit: 753b0b25888d31261822d7cbe92703bbc95d4aa6
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review, revalidação: K-592 L7 lote 1, textos de amostra pequena (E10.57)

Volta única sobre o parecer reprovado `docs/reviews/113-k592-l7-lote1.md` (head `edfc0995`). Branch `feature/113-k592-l7-amostra` do repositório do front, head `753b0b25`. O `Revisar-sha` do brief, `1f85438e`, é do repositório do back; o campo `commit` acima traz o head revisado aqui. Delta lido: `forge-check parecer delta docs/reviews/113-k592-l7-lote1.md` (intervalo `edfc0995..753b0b25`, só o commit `753b0b2` além dos pareceres de `c1c69bd`): 15 arquivos, +101 -23; código fora de teste: 7 arquivos, cerca de 20 linhas, dentro do teto H1. Sem PR: a suíte inteira fica para o CI; este parecer não afirma CI verde e cita a cobertura de 100% medida pelo autor.

## Achados do parecer anterior

- A1 (bloqueante) resolvido: `AmostraInsuficiente.tsx:84` passa a "Aqui há {n itens}. {OQue}: ainda sem valor calculado; com tão poucos itens, mudaria muito de uma semana para outra. Use com cuidado.", sem concordância de gênero e número; `maiuscula` só capitaliza o `oQue` (ou "esta estatística"). Teste novo em `ui.test.tsx:347` com `oQue` plural ("os percentuais"), feminino ("a proporção") e ausente, e afirma que "ainda não foi calculada" sumiu; o teste CA-13 deixou de fixar o erro.
- A2 resolvido: `usePedirNota` sai de `CelulaInsuficiente` e vai para `CelulaSemValor` (`AmostraInsuficiente.tsx:131`), chamado só sem valor do servidor; o hook continua incondicional dentro do seu componente (regra dos hooks intacta). A nota (`NotaAmostraTabela.tsx:4`) não fala mais em "o servidor ainda não calculou". Teste em `nota-amostra-tabela.test.tsx:38`: sem valor há travessão e nota; com valor, a nota some no `rerender`.
- A3 resolvido: o texto antigo "amostra insuficiente" sai das regex de `e2e/tests/b3-sust-ei-vg.spec.ts:260`, `e2e/tests/apontamento-qa.spec.ts:230` e `estados.test.tsx:130`. As alternativas "menos de 20", "20 apontamentos" e "de 20 itens mínimos" que ficam servem ao Apontamento (regra o3, decisão 18a) e aos lotes seguintes.
- A4 resolvido: `visao-geral/textos.ts:78` diz "Amostra pequena" sem amostra declarada; `ramos.test.tsx:70` atualizado.
- A5 resolvido no texto: `TendenciaSustentacao.tsx:53` deixa de citar `MINIMO_AMOSTRA` e diz que conta só as prioridades com valor calculado, o que vale com o servidor atual e com o lote do Resumo; `VisaoGeralPage.tsx:410` idem. Teste novo `AjudaPage.test.tsx:73` afirma que a Ajuda, o termo `minimo-20` (rótulo e curto) e a seção do Resumo não citam mínimo nem 20 itens.

## Lido no delta

- Nenhum cálculo novo no front; nenhuma guarda nova (`valor !== undefined && valor !== null` e o ternário de `textoIndicador` são os do parecer anterior). A mudança é de texto e da posição do `usePedirNota`, coberta pelo teste do `rerender` acima, que falha se o pedido da nota voltar ao ramo com valor; por isso sem mutante executado.
- Testes novos de singular e plural: `BadgeBase` (`ui.test.tsx:49`) e `TextoInsuficiente` (`sustentacao/ramos.test.tsx:285`).
- Fora do delta, textos visíveis com "amostra insuficiente" seguem em `SeletorLocal.tsx:85`, `SerieLinhas.tsx:124` e `complementares/sustentacao.tsx:333`: são dos lotes seguintes do K-592 L7 (já anotado no parecer anterior), sem achado aqui.
- Rodado: `npx vitest run` nos 8 arquivos de teste do delta com `--maxWorkers=1` · 8 files, 329 passed. `git diff --check c1c69bd 753b0b2` limpo.
