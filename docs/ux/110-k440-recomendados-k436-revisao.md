# K-440 (recomendados do K-436) - revisão de UX (E2.638)

Base: leitura (`lido`) de `web/src/components/ui/Chips.tsx` e `CartaoMetrica.tsx` na worktree `front-k440`. Sem shell, não conferi o sha f7f6531; nada foi executado nem medido. Todo item de acessibilidade é `lido`.

## Veredito
Aprovado. A1 e A2 do K-436 foram atendidos. Um achado recomendado (verificação de CSS), nenhum bloqueante.

## A1 (ChipFonte)
Atendido. `Chips.tsx:15` usa `max-w-full rounded-lg` sobre a base; o texto longo da pesquisa quebra dentro do chip sem virar pill deformado. Ressalva: a base ainda traz `rounded-full` e o projeto usa `clsx`, sem `tailwind-merge`. Com Tailwind 4.3 a ordem das classes no atributo não decide; vale a ordem no CSS gerado. Provavelmente `rounded-lg` vence, mas isso não foi medido.

## A2 (esmaecimento)
Atendido. A linha de selos (`CartaoMetrica.tsx:295-300`) não usa mais `esmaece`; o `opacity-80` fica só no corpo (linhas 417 e 436). A fonte mantém o contraste de `text-texto-2` também em "Atualizando" (`lido`; o QA mede com `@axe`). Os outros selos (base, janela, calibração, origem) também ficam firmes.

## Selos firmes durante a atualização passam a ideia errada de dado pronto?
Não, desde que o estado de atualização continue visível em outro lugar. Os selos descrevem a procedência (fonte, base, janela, origem), que não muda enquanto o valor é recalculado; o que está em atualização é o valor, e é o corpo que esmaece (linhas 417 e 436), que é o sinal certo. Esmaecer a procedência sugeriria que ela está incerta, o que é falso. Duas exceções a observar, sem mudar a decisão:
- `BadgeBase` com variante de atenção (base pequena, k) descreve o valor antigo; se a atualização trouxer outra base, o selo troca de uma vez, sem aviso. Aceitável, é o comportamento anterior no resto da tela.
- `SeloOrigem` ("sem dado real") deve continuar firme: esconder essa ressalva é pior que mostrá-la durante a atualização.
Condição: o corpo esmaecido (após 150 ms) e o estado "Atualizando" anunciado/visível continuam presentes. Se o QA achar que só o `opacity-80` do corpo é pouco sinal, o reforço é um texto "Atualizando…" no próprio corpo, não esmaecer os selos.

## Achados
- A1 (recomendado) web/src/components/ui/Chips.tsx:15 · `rounded-full` (base) e `rounded-lg` coexistem sem `tailwind-merge`; conferir no CSS gerado/320 px que `rounded-lg` prevalece. Mais robusto: tirar o raio da `base` e aplicá-lo por chip.
