# F10a (shell do celular): revisão de UX e decisão do "Mais opções" (E2.671)

Branch revisada: `feature/mob-shell-celular` (front), head b043e3b (reverificado em 32917fb, ver seção própria abaixo), worktree `front-f10`. Referência: linha F10 de `110-k074-k075-fatias.md` e `MOB-CA-9` a `MOB-CA-12` (`compatibilidade-mobile-tablet/02-propostas.md`). Revisão só por leitura de código (`AppShell.tsx`, `NavegacaoGlobal.tsx`, `AvisoDadosFicticios.tsx`, `mob-shell-celular.spec.ts`); nada medido por mim. Itens de acessibilidade abaixo estão marcados `lido`.

## Decisão: fica o botão "Mais opções" (de 1024 a 1359 px)

**Recomendação: manter o desvio do autor.** Inline só a partir de 1360 px; selo curto ("Fictícios") até 1535 px; de 1024 a 1359 px, tema, Preferências e Ajuda moram na gaveta "Mais opções".

Por quê:
1. **`MOB-CA-10` é literal:** de 1024 px em diante, todos os destinos numa única linha, cabeçalho de até 64 px. Duas linhas nessa faixa descumprem o critério validado; "Mais opções" o cumpre. O que sai do cabeçalho (tema, Preferências, Ajuda) não é destino do menu principal, e a F10 já os leva à gaveta abaixo de 1024.
2. **Altura útil:** 1024 a 1359 px cobre iPad deitado e notebooks pequenos, onde a altura já é curta (1024x768). Uma segunda linha come 40 a 56 px de rolagem em todas as páginas para dar lugar a três itens de uso raro. A decisão D-1 (nada fixo no celular, F9) mostra a mesma prioridade: altura é recurso escasso.
3. **Frequência de uso:** tema e Preferências são configuradas uma vez; Ajuda é consulta eventual. Custo do desvio: um toque a mais nessa faixa. Custo da alternativa: uma linha extra em toda visita.
4. **Não depende da F14.** A F14 (tema só dentro de Preferências) é melhoria posterior: se ela entrar, a gaveta "Mais opções" perde o seletor de tema e fica com Preferências e Ajuda; o botão continua válido e a decisão pode ser revista então, sem desfazer nada agora.

Custo aceito: a posição desses itens muda com a largura (inline a partir de 1360, gaveta abaixo). Mitigação: a gaveta usa os mesmos rótulos e o mesmo seletor de tema; o teste `MOB-CA-10` cobre as duas faixas.

**Encaminhamento ao dono (R-DECISAO):** isto muda o texto de `MOB-CA-9/10` (a spec diz "abaixo de 1024 sem tema"; o código tira o tema também até 1359). Pedir ao Jarvis para levar ao usuário a frase: "Entre 1024 e 1359 px o tema, Preferências e Ajuda ficam no botão Mais opções; a partir de 1360 px, no cabeçalho." Opções: (A) aceitar e atualizar a spec [recomendada]; (B) duas linhas nessa faixa, descumprindo `MOB-CA-10` até a F14. Até a resposta, o código segue como está.

## Conferência da F10 contra a spec

| Item da F10 | Estado | Base |
|---|---|---|
| Gaveta "Menu" abaixo de 1024, com "Fechar" de 44 px no topo | atende | `NavegacaoGlobal.tsx` 80, 104-112 (`min-h-11! min-w-11!`) |
| Tema, Preferências e Ajuda na gaveta | atende | 128-145 |
| Foco no `h1` ao navegar | atende, inclusive destino igual à página atual | 90-102 (`onCloseAutoFocus` + 80 ms) |
| Navegação completa em uma linha de 1024 em diante | atende com "Mais opções" | `AppShell.tsx` 113-132; `NavegacaoGlobal.tsx` 41 |
| Selo curto "Fictícios", nome acessível "Dados fictícios" | atende | `AvisoDadosFicticios.tsx` 19-24 |
| Seletor de Visão 2x2 abaixo de 400 px (`MOB-CA-12`) | fora do que li (`SeletorCadencia.tsx`); fica para o QA | - |

Pontos positivos: nenhuma informação some (tudo alcançável por teclado em qualquer largura), `aria-label` no botão de ícone, `aria-label` distinto nas duas `nav`, `useId` no seletor de tema (sem `id` duplicado quando as duas instâncias coexistem), o selo continua permanente e sem botão de remoção.

## Achados

- A1 (recomendado) web/src/app/NavegacaoGlobal.tsx:76 · O botão "Mais opções" usa o ícone de três linhas, o mesmo do "Menu" abaixo de 1024. Hambúrguer promete navegação; aqui abre só tema, Preferências e Ajuda. Usar reticências (novo ícone) ou texto visível "Mais" ao lado do ícone. Alvo e nome acessível já estão ok (lido).
- A2 (recomendado) web/src/app/NavegacaoGlobal.tsx:88 · A gaveta "Mais opções" abre à esquerda (`left-0`), mas o botão fica no canto direito do cabeçalho. A origem do painel não corresponde ao gatilho. Abrir pela direita (`right-0`, `border-l`) só na variante `mais`; "Menu" continua à esquerda.

## Reverificação no head 32917fb (E2.699, 2026-11-20)

Só leitura de `NavegacaoGlobal.tsx` e `AppShell.tsx` (o head vem do brief; não executei git). Itens de acessibilidade `lido`.

- A1: **resolvido.** O botão "Mais opções" agora mostra o texto visível "Mais" sem ícone de hambúrguer (linhas 78-81); `aria-label="Mais opções"` mantido. Observação: o nome acessível ("Mais opções") difere do texto visível ("Mais"), o que cumpre WCAG 2.5.3 (Label in Name), pois o nome contém o texto visível.
- A2: **resolvido para "Mais opções".** A gaveta abre pela direita (`right-0`, `border-l`, linha 91), do lado do botão (cabeçalho, grupo direito, `AppShell.tsx` 109-111).
- Regressão: o conteúdo é compartilhado e a classe `right-0` vale também para o "Menu" abaixo de 1024 px. **Não está conforme a especificação:** `compatibilidade-mobile-tablet/02-propostas.md` linha 96 define "Lado esquerdo, `min(18rem, 85vw)`", e o botão "Menu" fica no canto esquerdo do cabeçalho (`AppShell.tsx` 99-100). Pela direita, o painel abre no lado oposto ao gatilho, o mesmo defeito que o A2 apontava. O "Menu" deve continuar pela esquerda.

## Achados (reverificação)

- A3 (recomendado) web/src/app/NavegacaoGlobal.tsx:91 · `right-0 border-l` vale para as duas variantes; o "Menu" (gatilho à esquerda, spec 02-propostas.md:96 "Lado esquerdo") passou a abrir pela direita. Condicionar por `mais`: `mais ? 'right-0 border-l' : 'left-0 border-r'`; ajustar o teste do lado, se houver.

## Fora do que li
Contraste, alvo de 44 px no toque (F9) e leitor de tela: `lido`, sem medição; o QA mede em `@axe` e nos projetos `celular-chromium`, `celular-webkit` e `tablet-webkit`. Os 83 px de falta de largura citados no brief são medição do autor, não confirmada por mim.
