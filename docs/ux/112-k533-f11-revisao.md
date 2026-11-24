# Revisão de UX: F11 do K-533 (Ir para leva o foco ao título da seção)

Revisor: ux-designer. Branch `feature/mob-barra-de-contexto-escopo`, revisão de E1.315.
Método: tudo `lido` (código); nada `medido`. Sem Bash nesta sessão: não rodei teste, `uptime` nem `forge-check docs` (ficam para o Jarvis).
Lido: `web/src/features/operacional/IndiceDeSecoes.tsx`, `e2e/tests/indice-foco-f11.spec.ts`, `components/ui/Secao.tsx`, `app/AppShell.tsx`, `styles/tokens.css`, `features/complementares/MaisMetricas.tsx`.
Os CA-F11-1 a 3 foram conferidos pelo texto do brief da E1.281 e pelo e2e; o texto EARS da especificação 110 (develop do back) não está nesta worktree.

## Veredito
Aprovado com ressalvas: nenhum achado crítico ou alto. Um médio (Mais métricas) e dois baixos.

## Contra os critérios
| CA | Resultado | Evidência (lido) |
|---|---|---|
| CA-F11-1 (toque foca o h2, topo na viewport, hash atualizado) | Atende | `irParaSecao`: `preventDefault`, hash, `scrollIntoView({block:'start'})`, `focus({preventScroll:true})` no primeiro `[data-cartao-titulo]`, que em `Secao.tsx` é o h2 (`tabIndex={-1}`), antes de qualquer h3 de cartão. E2e cobre Semanal e Sustentação a 375x667. |
| CA-F11-2 (tocar de novo na seção do hash atual foca de novo) | Atende | O foco não depende de `hashchange`: é chamado em todo clique. |
| CA-F11-3 (índice fixo: h2 abaixo do cabeçalho e do índice) | Atende | `scroll-padding-top: calc(--h-cabecalho + --h-indice + 1rem)` em md+ e altura 600+; `scrollIntoView` o respeita; e2e a 1280x800 compara com `bottom` do header e da nav. |

## Leitor de tela (lido)
- Foco no h2 com `tabIndex=-1`: o leitor anuncia "título nível 2, <nome da seção>". A `section` tem `aria-labelledby` para o mesmo h2, então o nome da região também é lido ao entrar. Bom.
- O foco programático deixa a ordem de Tab continuar a partir da seção (primeiro cartão), em vez de voltar ao topo: é o ganho principal da F11 (WCAG 2.4.3).
- O link continua um `<a href="#id">` real: sem JS ou com clique do meio o hash ainda funciona (degradação aceitável).
- O hash também dispara o efeito do `AppShell` (`useFocoDeRota`), que foca o mesmo h2: foco duplicado no mesmo elemento, sem efeito audível.

## Foco visível (lido)
- `:focus-visible` global: 2 px, `--acento`, deslocamento 2 px; o h2 acrescenta `outline-offset-2`. Com teclado (Enter no link) o anel aparece no título. Atende WCAG 2.4.7 e 2.4.13.
- Com mouse ou toque o navegador pode não desenhar o anel em foco programático (heurística de `:focus-visible`). Isso é esperado e o título está posicionado no topo, então o contexto fica claro; não é achado.
- `scroll-padding` mantém o título fora do índice fixo (WCAG 2.4.11).
- `prefers-reduced-motion`: `scroll-behavior: auto !important`; `scrollIntoView` sem `behavior: 'smooth'`. Atende.

## Achados
### Médio
M1. "Mais métricas" (`IndiceDeSecoes.tsx:44`, `MaisMetricas.tsx:57-67`): o alvo `#mais-metricas` é um `<details>` sem `[data-cartao-titulo]` e sem `tabIndex`.
- Recolhido (padrão): `secao.querySelector` não acha nada, o fallback é o próprio `<details>`, não focável: `focus()` não faz nada. A tela rola, mas o foco fica no link do índice e o leitor de tela não anuncia a seção. O comportamento não é novo (o `AppShell` tem o mesmo fallback), mas a F11 promete o foco no título e este item do índice fica de fora.
- Aberto: o primeiro `[data-cartao-titulo]` é o h2 da primeira subseção (`compl-...`), não o título "Mais métricas"; o foco pula a `summary`.
- Correção sugerida: para `mais-metricas`, focar o `summary` (nativamente focável) quando não houver título próprio, ou dar `tabIndex=-1` ao `summary`; incluir um caso no e2e e no vitest. Se o time preferir não mexer na F11, abrir cartão separado.

### Baixo
B1. `indice-foco-f11.spec.ts:47`: `waitForTimeout(300)` é espera fixa (já sinalizada pelo react-frontend; o K-418 tira esse padrão). Trocar por uma condição observável (por exemplo, esperar o `hash` assentar e o foco estável com `expect.poll`).
B2. Cobertura: o e2e do CA-F11-1 e 2 percorre só as 3 primeiras seções (`slice(0, 3)`) e o CA-F11-3 só "Dia a dia". Aceitável para o escopo mínimo; a seção "Mais métricas" (M1) é a que ficou sem teste.

## O que não mudou (conferido)
- Hash da URL segue atualizado (OP-22 intacto no código lido).
- MOB-CA-6 e a "Seção atual numa barra" seguem fora (D-1 = a); não há barra fixa nova abaixo de 768 px.
- Resumo "(N métricas pedem atenção)" e a lógica de seções visíveis não foram tocados.

## Pendências para o Jarvis
- Rodar `forge-check docs` na worktree (a UX ficou sem Bash).
