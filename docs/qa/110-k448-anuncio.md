---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k448-anuncio
commit: c872736e13d7fcbf85a551a20cddbd7fd0d9e354
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---

# Parecer de QA - anúncio do Ocultar repetido (K-448, E2.635)

Head testado: `c872736` (repositório do front, worktree `front-k448`). Só leitura exceto este arquivo; sem commit. Execução local no chromium; nunca o pronto nem a suíte inteira, que fica para o CI do PR. Obrigação: o leitor de tela só relê a região `role=status` quando o conteúdo muda, então ocultar, mostrar no lugar e ocultar o mesmo cartão precisa limpar a região entre os dois anúncios.

## Critério -> teste -> resultado
| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Ocultar anuncia; mostrar no lugar limpa a região; ocultar de novo repete o mesmo texto | vitest `provedores.test.tsx` K-448; `src/features/preferencias`: 3 arquivos, 63/63 passaram | região vazia entre dois anúncios iguais | ok |
| O mesmo no navegador, a cada passo | spec temporário (apagado): passo 1 "O3 oculta. 11 de 12 métricas visíveis. Fica assim nas próximas visitas. Use Mostrar no lugar do cartão para voltar."; passo 2 (Mostrar) `""`; passo 3 igual ao passo 1 | região entre passos | ok |
| Sem regressão do Ocultar lembrado | `ocultar-lembrado-k074-f2.spec.ts` (4/4) | padrão da pessoa | ok |
| Sem regressão de Preferências, foco e axe | `preferencias.spec.ts` (18/18) | foco, a11y | ok |

Total no chromium: 23 passaram (22 dos dois specs mais o temporário).

## Mutante
Em `web/src/features/preferencias/ProvedorPainelPreferencias.tsx` retirei a linha `setAnuncio('')` do `mostrarNoLugar`; restaurado com `git show HEAD:<arquivo> > <arquivo>` (grep confirma a linha de volta; `git status` sem mudança no arquivo).
Saída: `× K-448: ocultar, mostrar no lugar e ocultar o mesmo cartão anuncia de novo (a região é limpa entre os dois)`; `Tests 1 failed | 8 passed (9)`. Morreu.

## Observações
- Nenhum achado. A região permanece `role=status` com `aria-live=polite`; só o conteúdo é limpo no mostrar no lugar.
- Limite: o efeito real no leitor de tela (a releitura) não é verificável aqui; provado só que o conteúdo da região muda entre os dois anúncios.
