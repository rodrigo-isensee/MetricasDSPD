---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k576-alvo-toque-docs
commit: 5ebe7e5339b36a1ab1b19fa78b8a739060cd878e
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: alvo de toque pela regra única em outros documentos (K-576; E1.522)

- Branch `docs/112-k576-alvo-toque-docs`, base `develop` em `51756abd`, head `5ebe7e53`. Diff: 5 arquivos, 7 linhas trocadas, só documentação de UX. Classe T: sem código, sem guarda, sem mutante.
- O `Revisar-sha:` do brief (`fec623bb`, merge do `chore/112-k492-prettier-e2e`) é ancestral da base e não contém a mudança; o `commit` deste parecer é o head revisado, `5ebe7e53`.
- Sem teste nem `pronto`: mudança só de documentação, carga de 1 minuto em 4,30 (acima de 4). `forge-check docs` nesta worktree: rc=0.

## Conferência contra a fonte normativa

Fonte: `docs/ux/compatibilidade-mobile-tablet/02-propostas.md` (MOB-CA-1 em `:223`, ressalva K-443 em `:224`, MOB-CA-2 em `:244`).

- `docs/ux/design-system.md:50` (seção 1.4): acrescenta a isenção do link em frase (exceção "em linha" da WCAG 2.5.8), com sublinhado e foco visível mantidos e remissão à ressalva K-443. Bate com `:224`, inclusive no ponto de que sublinhado e foco são escolha do projeto. Resolve o A2 do review do K-574 (`docs/reviews/112-k574-alvo-toque.md`).
- `docs/ux/figma/prototipos/design-system-1280.html:67`: "44px abaixo de 768px" vira 24 px sem ponteiro de toque (MOB-CA-2) e 44 px com (MOB-CA-1). Confere.
- `docs/ux/059-aba-apontamento.md:32` e `:46`: remetem à regra única com 24 sem toque e 44 com toque. Confere.
- `docs/ux/063-aviso-registro-incompleto.md:45` e CA-9 (`:105`): o botão "Ver quais cards" segue a regra única (44 px com toque). Confere; o CA-9 mantém a forma EARS.
- `docs/ux/revisao-geral-usabilidade/02-propostas.md:57`: o marcador passa de "44 px no celular" a "44 px com ponteiro de toque"; os 40 px sem toque ficam acima do mínimo de 24 do MOB-CA-2. Confere.
- Registros históricos: nenhum parecer (`docs/reviews/`, `docs/qa/`, `docs/security/`, `docs/devops/`) nem revisão de UX (`docs/ux/*revisao*`, `01-diagnostico.md`) foi tocado; as menções por largura que ficam neles descrevem o que era verdade na data. Os três documentos trocados são especificações e propostas vigentes.
- Regras invioláveis: não tocadas.

## Parecer

Aprovado no head `5ebe7e53`. Sem bloqueante; A1 a A3 são `recomendado`, para cartão depois do merge.

## Achados

- A1 (recomendado) docs/ux/design-system.md:50 · a isenção diz "fica fora dos 44×44 px", mas a ressalva (02-propostas.md:224) isenta o link em frase de qualquer tamanho mínimo, inclusive os 24 px do MOB-CA-2; um parecer que cite só esta linha pode cobrar 24 px de um link em frase no desktop.
- A2 (recomendado) docs/ux/preferencias-metricas/02-definicao.md:22 · ainda decide o alvo pela largura ("44 px no mobile"); fora do escopo do K-576, que nomeou os arquivos.
- A3 (recomendado) docs/ux/sustentacao-no-operacional/prototipo.html:15 · ainda decide o alvo pela largura (`max-width:767px`); fora do escopo do K-576.

## Detalhe dos achados

- A1 · Sugestão: "fica fora do tamanho mínimo (24 e 44 px)". Não bloqueia: a linha remete à ressalva, que é a fonte e diz o certo.
- A2 e A3 · Sugestão: o UX decide se os dois são vigentes (então trocam para a regra única) ou registro de discovery encerrado (então ficam como estão).
