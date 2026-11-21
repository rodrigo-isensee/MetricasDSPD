---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: feature/ux-indice-com-resumo
commit: 18c39f85a274d9ba2eeded665ee990bfc34c3a71
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# QA: F8 do K-074, índice "Ir para" com resumo por seção

Escopo: `IndiceDeSecoes.tsx` (resumo "N pede atenção · N ocultas"), `AtencaoFluxo.tsx` (`IndiceSemanal`), `VisaoSustentacao.tsx`, pares O10/O7 e O15/O18 em 2 colunas a partir de 1280 px (`xl:col-span-6`). Ambiente: worktree `front-f8`, chromium, build do mock, porta própria. Suíte inteira e `pronto` não rodados (ficam para o CI do PR).

## Critério, teste, resultado

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| CA-F8-1 link com resumo, só contagem, sem rolagem horizontal, axe | `indice-com-resumo-f8.spec` a 1280 e 375 px | nada pede atenção (sem resumo); sem nota, % ou equipe | passou (2) |
| Número do resumo = Pede atenção e cartões ocultos | temporário, 3 cenários (nenhum oculto; o9/o7/o15/o18 ocultos; o3/o10/o4 ocultos): "Tempo · 1 pede atenção · 1 oculta", "Backlog · 1 pede atenção · 1 oculta", "Compromissos · 1 pede atenção"; seção toda oculta (Qualidade, Fluxo) sai do índice | seção parcial e totalmente oculta; alerta de cartão oculto continua contando | passou (3) |
| CA-F8-2 pares lado a lado só a partir de 1280 px | spec a 1280 (dy=0, dx=624); temporário a 1279 (dy=948 e 970, empilhados); spec a 1024 e 375 | 1279 / 1280 px | passou |
| CA-F8-3 fixação do índice inalterada | spec (position não sticky no Operacional) | n/a | passou |
| Visões semanal e sustentação que usam o índice | `responsivo`, `sustentacao-no-operacional`(-qa) (93), `b12-fluxo`, `estados`, `espera-invisivel-nos-paineis`, `apontamento-qa` (112) | regressão | passou |
| Acessibilidade axe WCAG 2.2 AA | temporário na semanal a 375x667 e 1280x800 | n/a | 0 violações críticas ou sérias nos dois (0 informativas) |

## Execuções

- De dentro de `e2e/`, chromium: `indice-com-resumo-f8`: `6 passed`; `responsivo` + `sustentacao-no-operacional`: `93 passed`; `b12-fluxo` + `estados` + `espera-invisivel-nos-paineis` + `apontamento-qa`: `112 passed`.
- Temporário `tmp-qa-f8.spec.ts` (apagado no fim): `7 passed`. A primeira versão falhou por minha espera insuficiente (faixa ainda carregando, sem aguardar coleta); corrigida no próprio temporário, não é defeito do produto.

## Mutante

Mutante: em `IndiceDeSecoes.tsx`, `resumoDaSecao(ids, atencao, ocultos)` virou `resumoDaSecao(secoes[0][2], atencao, ocultos)` (toda seção soma os cartões da primeira). Resultado: `indice.test.tsx` `2 failed | 6 passed` (os testes "mostra Tempo · 1 pede atenção…" e "conta as métricas ocultas…"). Mutante morto. Arquivo restaurado (`cp` do backup); `git status` sem `IndiceDeSecoes.tsx` modificado; unitário volta a `8 passed`.
Os E2E rodados sob o mutante também falharam, mas com a máquina lenta (timeouts); não atribuo a queda ao mutante.

## Observações

- O spec E2E do F8 só confere o formato do resumo (regex) e não a soma por seção: sob o mutante ele não prova nada por si. A soma é guardada pelo unitário e pela minha conferência temporária. Não bloqueia; fica como sugestão de um teste E2E que oculte um cartão e confira o número.
- Vermelho antes do verde: o repositório do front está fora do Forge (`forge-testes --vermelho` não se aplica); a prova de que o teste falha é o mutante acima.
- WebKit/Firefox só no CI.

## Reteste no head final 18c39f8 (hook useItensPublicados, índice em lista, "métrica" no resumo)

- Unitários: itensPublicados.test, indice.test, indicePublicados.test: 21 passed.
- Mutante A, filtro de calibração do hook invertido (`!emCalibracao(...)` virou `emCalibracao(...)`): morto, 5 failed (4 em itensPublicados.test, 1 em indicePublicados.test). Restaurado.
- Mutante B, `emCalibracao(i.codigo ?? i.id)` virou `emCalibracao(i.id)`: sobrevive (157 passed). Equivalente hoje: `idDeMetrica` faz toUpperCase e todo `id` de atencao.ts é o `codigo` em minúsculas; na Sustentação não há `codigo`. Deixa de ser equivalente se um id divergir do código; sugestão de teste com item de id diferente do codigo.
- E2E, chromium, 1 worker, de dentro de e2e/: indice-com-resumo-f8 6 passed, 0 failed. Os 4 specs do autor: head 13 failed e 138 passed (5 specs); cópia de gitlab-front/develop (eef21df, git archive, mesmo lock) 12 failed e 133 passed.
- As 12 falhas da develop são as mesmas do head (9 em b12-fluxo, LV-10, CT-51 do -qa, CA-20 a 375 px): nenhuma é da F8. A 13ª, só no head, é CA-4 (sustentacao-no-operacional): cartão recolhido sem o rodapé "Fonte:"; a develop atual tem a correção (a8bde48 expande o cartão antes de ler o rodapé; f92cb40 fonte no cabeçalho), que a branch, atrasada, não tem. Não é da F8.
- Limite: a branch parte de 96fcdbf e a develop está 20 commits à frente; a F8 precisa de merge da develop antes do PR (a 13ª falha some com ele).
