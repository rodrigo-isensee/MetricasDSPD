---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k574-alvo-toque
commit: 28f08f08ae0cad352b0a5cd60387e355707e1918
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-574, alvo de toque pelo ponteiro (documentação de UX)

Escopo: o diff `origin/develop...28f08f08`, dois arquivos: `docs/ux/design-system.md` e `docs/ux/espera-invisivel-nos-paineis/especificacao.md`. Só leitura; nenhum teste rodado, como pedido (e a carga estava em 5,27, acima do teto de 4). Nota de rastreio: o `Revisar-sha` do brief (`fec623bb`) é um merge da `develop` posterior ao head da branch (`28f08f08`); o diff dele contra o head só traz a develop. Revisei o head `28f08f08`.

## Achados

- A1 (recomendado) docs/ux/espera-invisivel-nos-paineis/especificacao.md:115 · O CA diz 44×44 com toque "em qualquer largura", mas o e2e do K-572 (2bb68135) emula toque só abaixo de 768 e mede só a altura. Tablet com toque e largura 44 ficam sem prova; ajustar e2e ou frase.
- A2 (recomendado) docs/ux/figma/prototipos/design-system-1280.html:67 · O protótipo do design system ainda diz "44px abaixo de 768px", contra a regra única do `design-system.md:50`. Atualizar o texto do protótipo.
- A3 (recomendado) docs/ux/059-aba-apontamento.md:32 · Especificações vigentes dão 44 px "em 375" (também :46; `063-aviso-registro-incompleto.md:45` e :105 CA-9; `revisao-geral-usabilidade/02-propostas.md:57` "44 px no celular"). Hoje a regra é por ponteiro; marcar como lido por MOB-CA-1 ou ajustar a frase.

## Conferência pedida

1. Linha 115 contra o e2e do K-572: confere nos valores (44 com toque, 24 sem toque) e no uso do emulado (`hasTouch`); diverge em "em qualquer largura" e em "44×44" (ver A1). No e2e, a 375 com `hasTouch` o limite é 44 e a 768 ou mais, sem toque, é 24. O e2e passando prova ainda a premissa de que `hasTouch` faz o `any-pointer: coarse` casar; não verificado aqui (sem rodar).
2. Outros documentos de `docs/ux` vigentes: nenhum manda "44 px por largura abaixo de 768" como regra além do protótipo HTML (A2) e das frases "44 em 375" (A3). Ficam fora da contagem, por serem registro histórico ou revisão: `080-revisao-leia-junto.md`, `089-revisao-apontamento.md`, `revisao-bugs-intensivos.md`, `059-revisao-delta-r4.md`, `063-revisao-aviso-incompleto.md`, `097-revisao-*.md`, `espera-invisivel-nos-paineis/revisao-ux.md` e `revisao-geral-usabilidade/01-diagnostico.md`. `112-k508-k510.md:86` descreve o problema antigo e já pede o ponteiro (CA-14), e `110-k446-desfazer-e-mostrar.md` CA-9 já está na regra nova. O `design-system.md:131` aponta para a seção 1.4, onde a regra está (linha 50), e o MOB-CA-1 a MOB-CA-3 conferem com `compatibilidade-mobile-tablet/02-propostas.md`.

## Critério → teste → resultado

| Critério                          | Teste                                | Fronteira protegida               | Resultado        |
| --------------------------------- | ------------------------------------ | --------------------------------- | ---------------- |
| MOB-CA-1 (design-system:50)       | leitura contra `02-propostas.md:223` | 44×44 com toque, 320 a 1366       | conforme         |
| MOB-CA-2 (design-system:50)       | leitura contra `02-propostas.md:244` | 24×24 sem toque                   | conforme         |
| Espera invisível :77 e :115       | leitura contra o e2e 2bb68135        | toque só abaixo de 768; só altura | parcial (A1)     |
| Nenhuma regra por largura vigente | grep em `docs/ux`                    | n/a                               | parcial (A2, A3) |

## Provas

`forge-check docs` na worktree: sem erro (só o aviso da branch `forge/upgrade-0.47.14`, alheio). Vermelho antes do verde e mutação: não se aplicam (documentação, sem código).
