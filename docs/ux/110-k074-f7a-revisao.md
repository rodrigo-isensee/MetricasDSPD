# Revisão de UX da F7a do K-074 (E2.532)

Branch revisada: `feature/ux-topo-enxuto`, head a9cdacdc. Arquivo: `web/src/components/ui/CabecalhoPainel.tsx`. Referência: fatia F7 de `docs/ux/110-k074-k075-fatias.md` (só a parte F7a) e D-1 (nada fixo no celular).
Método: leitura do código. Todos os itens abaixo são `lido`; nada foi medido (sem renderização, sem axe, sem leitor de tela real). O QA mede.

## Veredito
Aprovada com 3 recomendações. Nenhum achado bloqueante. A leitura ficou mais enxuta e mais autoexplicativa.

## Conferência contra a F7a
| Item da F7a | Resultado | Evidência (lido) |
|---|---|---|
| Título e "Dados até" na mesma linha | Cumpre | linhas 69-82: contêiner `flex flex-wrap items-baseline`, `h1` e `p` irmãos; "Fonte" vai junto, separada por " · " |
| Barra de ações "Ações do painel" | Cumpre | linhas 83-94: `role="group"` com `aria-label="Ações do painel"`, à direita (`justify-between`) |
| Pergunta central abaixo | Cumpre | linhas 96-99: `p` logo após a linha do título; "frescor" vem depois (linha 100) |
| Quebra no celular sem rolagem | Cumpre por leitura | `flex-wrap` nas duas camadas, `min-w-0` no bloco do título, `gap-y`; sem largura fixa. Sem rolagem horizontal prevista; confirmar em 375×667 no E2E |
| Nada fixo | Cumpre | nenhum `fixed`, `sticky` ou `top-*` no arquivo (D-1) |

## Leitura mais enxuta e autoexplicativa?
- Enxuta: o título, a data de corte e a ação dividem uma linha em tela larga, e a pergunta fica numa segunda linha curta. Isso tira uma linha do topo em relação ao empilhamento anterior. No celular o botão cai para baixo do título, mantendo a pergunta logo depois.
- Autoexplicativa: "Dados até" ao lado do título responde "de quando é isto" antes de qualquer outra coisa; "Copiar link" mostra só o essencial no celular e "desta visão" aparece a partir de 640 px (`sm:`), sem perder o nome completo para quem usa leitor de tela. O nome acessível contém o texto visível (WCAG 2.5.3).
- Contra o enxuto: a região `role="status"` (linha 101) ocupa 20 px mesmo vazia (A1).

## O que o leitor de tela anuncia (lido, na ordem do DOM)
1. Ao trocar de rota o foco vai ao `h1` (`tabIndex=-1`, `data-foco-rota`): "<título>, cabeçalho nível 1".
2. Parágrafo: "Dados até dd/mm/aaaa · Fonte: X" (lido como uma frase; some se não houver data nem fonte, mas o `p` vazio continua no DOM).
3. Grupo "Ações do painel", botão "Copiar link desta visão" (o nome completo vale em qualquer largura, pelo `sr-only`). O ícone depende de `Icone` ser decorativo; não verifiquei a implementação.
4. Pergunta central, em texto simples.
5. Ao ativar o botão: região `status` anuncia "Link copiado." e some após 5 s. A região existe desde a montagem, então o anúncio é confiável.
6. Se a Clipboard API falhar, aparece o campo "Copie o endereço desta visão:" com rótulo visível.
Observação de ordem: o leitor chega ao botão antes da pergunta. É aceitável (ação secundária, pergunta curta), mas a pergunta é o que situa a pessoa; ver A2 se o time quiser inverter.

## Achados
- A1 (recomendado) web/src/components/ui/CabecalhoPainel.tsx:101 · a região `role="status"` com `min-h-5` reserva uma linha vazia de 20 px sob o topo o tempo todo, contra o objetivo "enxuto" e o ganho do primeiro "Pede atenção" a 375×667; reservar o espaço só enquanto houver aviso, ou posicioná-lo ao lado do botão
- A2 (recomendado) web/src/components/ui/CabecalhoPainel.tsx:98 · `publico` é concatenado à pergunta por um espaço ("...? Para times · diária e semanal"), sem separador visual nem semântico; leitor de tela lê tudo como uma frase só; usar `span` próprio, em texto secundário, ou ponto final antes
- A3 (recomendado) web/src/components/ui/CabecalhoPainel.tsx:50 · `campo.current?.select()` não garante foco no campo do fallback, e a pessoa de teclado ou leitor de tela pode não perceber que ele surgiu; chamar `focus()` antes de `select()`

## Não verificado
Tamanho do alvo do botão (`Botao` com `text-xs`, WCAG 2.5.8 mínimo 24×24 px), contraste de `text-texto-2` e `text-ok`, ausência de rolagem em 375×667 e o anúncio real: medir no E2E e com `@axe`.
