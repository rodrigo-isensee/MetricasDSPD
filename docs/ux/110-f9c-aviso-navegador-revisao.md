# Revisão de UX: aviso de navegador sem suporte (F9c, E2.674)

Revisado: `web/index.html` linhas 18-44 da branch `feature/mob-fundamentos-c` (head 5478b57), só leitura.
Contra: linha F9 de `docs/ux/110-k074-k075-fatias.md` (aviso por `@supports (color-mix(...))`, sem depender do Tailwind, `MOB-CA-26`) e, para o texto decidido, `docs/ux/compatibilidade-mobile-tablet/02-propostas.md` seção 5.13 e `MOB-CA-26`.
Todos os itens abaixo são `lido` (código); nada foi medido (sem ferramenta, sem pnpm).

## Releitura (E2.696): head 978584e, `web/index.html` linhas 18-50, só leitura, tudo `lido`

- A1 atendido: o texto agora é o sugerido (iOS 16.4 ou mais novo no iPhone/iPad; Chrome ou Edge no computador/Android); sumiu "Safari recente" e "Atualize o navegador" genérico.
- A2 atendido: `#root { display: none }` dentro do `@supports not` (linhas 36-39); o aviso aparece sozinho.
- A3 atendido: comentário cita MOB-CA-26 (linhas 19 e 36).
- A4 atendido: `role="alert"` mantido (permitido); nada depende do anúncio, o aviso é o primeiro filho de `body`.
- Resíduo: o texto cita só Chrome e Edge; o piso real inclui Firefox 128 e a sugestão pedia "ou abra o painel em outro navegador". Usuário de Firefox antigo fica sem instrução.

Resultado: aprovado sem bloqueante; um recomendado novo (A5 abaixo).

## Veredito (da primeira revisão, head 5478b57)

Entrega quase certa: o mecanismo está correto (CSS inline, `@supports not`, fora do Tailwind e do React, escondido por padrão, 16 px, sem dependência externa). O texto, porém, se afasta do texto decidido e não diz o que fazer a quem mais precisa (iPhone parado no iOS 15).

## Texto

- Claro para quem não programa: sim em quase tudo ("antigo demais", "cores e gráficos podem aparecer errados"). Pontos fracos: "recente" não diz qual versão; "como foi projetado" é vago.
- Diz o que fazer: só em parte. "Atualize o navegador" não funciona no iPhone e no iPad: no iOS todo navegador (inclusive Chrome) usa o motor do Safari, que só se atualiza com o sistema do aparelho. O texto decidido (5.13) manda "Atualize o iOS para a versão 16.4 ou mais nova, ou use o Chrome atualizado" e foi trocado por outro sem decisão registrada.
- Piso real (diagnóstico): Safari 16.4, Chrome 111, Firefox 128. "Safari recente" deixa a pessoa sem saber se o dela serve.

Texto sugerido (mantém o tom, cobre iPhone e computador):
> **Este navegador não é compatível com o Métricas DSPD.** O painel não aparece corretamente aqui. No iPhone ou iPad, atualize o sistema para o iOS 16.4 ou mais novo. No computador ou Android, atualize o Chrome, Edge ou Firefox, ou abra o painel em outro navegador.

## Posição

Correta: é o primeiro filho de `body`, antes de `#root`, então é a primeira coisa lida e vista, sem rolar. Não é fixo nem flutuante, o que está certo (nada de `fixed` com altura baixa, regra da própria F9).

Divergência da spec: 5.13 diz "mostra **só** um aviso" e "nada de tela sem estilo". Hoje o aviso aparece e o app sem estilo continua logo abaixo; a frase "podem aparecer errados" convida a seguir adiante, justamente a tela quebrada que se quis evitar.

## role="alert"

Não está errado e é inofensivo, mas não confiável: `role="alert"` é anunciado quando o conteúdo é inserido ou muda depois do carregamento. Aqui o bloco já nasce no HTML (o `@supports` só o revela antes da primeira pintura), e leitores de tela costumam não anunciar. O aviso é lido de qualquer forma na ordem do documento, por ser o primeiro elemento. Manter `role="alert"` (não prejudica) ou trocar por `role="status"` (menos agressivo, já que não é urgência); o que importa é não contar com o anúncio.

## Acessibilidade (lido)

- Contraste: texto `#3b2f00` sobre `#fff4ce` fica bem acima de 4.5:1 (estimado ~12:1, `lido`, sem medição); borda `#7a5a00` sobre fundo claro passa 3:1.
- Não depende só de cor: há texto em negrito e frase explícita.
- Independe do tema escuro (cores próprias): legível nos dois temas.
- Sem controle interativo: sem exigência de alvo ou foco. `lang="pt-BR"` presente no `html`.
- Fonte 16 px, reflui em celular; sem `title` como único canal.

## Achados

- A1 (bloqueante) web/index.html:41 · O texto diz "Atualize o navegador" e cita "Safari recente"; no iPhone/iPad isso não resolve (só o iOS 16.4+ resolve) e o texto decidido em 5.13/MOB-CA-26 pedia iOS 16.4 ou Chrome atualizado. Use o texto sugerido na revisão.
- A2 (recomendado) web/index.html:21 · O app continua montado abaixo do aviso; a spec diz "só um aviso" e "nada de tela sem estilo". No bloco `@supports not` esconder `#root` (`display: none`) ou levar a decisão ao dono se preferir mostrar os dois.
- A3 (recomendado) web/index.html:19 · O comentário cita MOB-CA-23, que é a altura da folha; o critério deste aviso é MOB-CA-26 (a linha F9 também o lista). Corrigir o ID para a rastreabilidade do teste.
- A4 (recomendado) web/index.html:40 · `role="alert"` não é anunciado de forma confiável quando o bloco já está no HTML inicial; não depender dele. Pode ficar, ou virar `role="status"`; o aviso é lido pela ordem do documento por ser o primeiro elemento.
- A5 (recomendado) web/index.html:47 · O texto cita só Chrome e Edge; o piso inclui Firefox 128 e a sugestão trazia "ou abra o painel em outro navegador". Acrescentar "Firefox" ou a frase; não bloqueia. (A1 a A4 da primeira revisão: atendidos em 978584e.)
