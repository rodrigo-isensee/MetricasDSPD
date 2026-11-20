# Revisão de UX da F9a (K-074/K-075): fundamentos de alvo de toque

Data: 2026-11-20. Autor: ux-designer. Branch revisada: `feature/mob-fundamentos`, head b082462. Só leitura: nada foi executado nem alterado no código. Todas as constatações são `lido` (leitura de arquivo); nenhuma é `medido`.

Fontes lidas: `web/src/styles/tokens.css`, `e2e/tests/mob-fundamentos-alvo-toque.spec.ts`, `web/src/features/visao-geral/VisaoGeralPage.tsx`, linha F9 de `docs/ux/110-k074-k075-fatias.md` e `MOB-CA-1` em `docs/ux/compatibilidade-mobile-tablet/02-propostas.md`.

## Veredito
Aprovado com um ajuste. `tokens.css` implementa `MOB-CA-1` e `MOB-CA-2` como especificado: `.alvo` mede 24 px e passa a 44 px em `@media (any-pointer: coarse)`, em qualquer largura. O mesmo bloco aplica 16 px a `input`, `select` e `textarea` (`MOB-CA-3`). O ajuste é a decisão dos links em linha, abaixo.

## Decisão: links em linha da home
**Os 7 links viram `inline-block` (na prática `inline-flex`) no toque, e a exceção não vale para eles. O `MOB-CA-1` não ganha ressalva.**

Por quê:
1. **A isenção da WCAG 2.5.8 não se aplica a eles.** A exceção "em linha" cobre link dentro de uma frase ou de um bloco de texto, onde o alvo é limitado pela altura da linha. Em `VisaoGeralPage.tsx:345-351`, o link "Daily de fluxo" (e os outros 6 de `REUNIOES`) é o título do cartão: fica sozinho na primeira linha e o parágrafo da pergunta vem abaixo. Ele é a ação principal do cartão, não uma menção no texto. Tratá-lo como "em linha" cumpre a letra da norma e quebra o propósito dela.
2. **O dano é real no público do produto.** A home é a porta de entrada para as reuniões (Daily, etc.). Com 16 px de altura, o toque no celular erra com frequência, e o link vizinho está a poucos pixels.
3. **O `MOB-CA-1` diz "todo link"**, e a premissa do K-075 é um critério único, mensurável por ponteiro. Abrir uma ressalva "links em linha" cria uma categoria que ninguém consegue verificar por regra e que cresce com o tempo.
4. **O custo é baixo.** Os cartões têm `p-3` e a pergunta logo abaixo; 44 px de altura no título acrescenta cerca de 28 px por cartão, sem rolagem horizontal.

Como implementar (decisão de CSS é do react-frontend; sugestão de comportamento):
- Dentro do bloco `@media (any-pointer: coarse)`, `.alvo` ganha `display: inline-flex; align-items: center;`. Sem toque, nada muda (24 px). Prefira `inline-flex` a `inline-block` para o texto não colar no topo da caixa de 44 px.
- Itens flex ou grid já são blockificados e não são afetados.
- Os links de `VisaoGeralPage.tsx:118` (`w-fit`) e `:180` já nascem como itens de flex ou bloco: conferir na medição; o teste vai pegá-los se falharem.

**Exceção que continua válida e deve ficar escrita:** link realmente embutido em frase corrida (texto antes e depois na mesma linha) não leva a classe `.alvo`. Se aparecer um, é isenção da WCAG 2.5.8, mas o desenho deve preferir tirá-lo da frase. O `MOB-CA-1` fica como está.

## Teste (`mob-fundamentos-alvo-toque.spec.ts`)
Consequência da decisão: o filtro `getComputedStyle(e).display !== 'inline'` (linhas 11-13) esconde exatamente o defeito. Com ele o teste passa com os 7 links a 16 px; sem ele passa a cobrir `MOB-CA-1` por inteiro. O comentário das linhas 7-8 ("pendência registrada") também sai.

## Delta depois da volta única (E2.585)
Data: 2026-11-20. Head revisado: 736f49f (ref `refs/heads/feature/mob-fundamentos` lida no gitdir; sem Bash, `git show HEAD` não rodou, então a conferência é pela leitura dos arquivos no estado da worktree). Tudo `lido`.

- A1 resolvido. `VisaoGeralPage.tsx:349` dá `alvo inline-flex items-center` aos links de `REUNIOES`. A forma difere da sugerida: o `inline-flex` está na classe do link, não dentro do `@media (any-pointer: coarse)` de `tokens.css`. O efeito no toque é o pedido: caixa de 44 px com o texto centralizado. Aceito.
- A2 resolvido. `mob-fundamentos-alvo-toque.spec.ts:9-11` filtra só por `offsetParent !== null`; o filtro `display` e o comentário de "pendência registrada" saíram. O teste cobre os 7 links.
- A3 resolvido. `tokens.css:135` registra que a isenção da 2.5.8 vale só para link dentro de frase e que link isolado, como título de cartão, chega a 44 px. Uma imprecisão pequena, sem efeito: o texto diz "inline-flex ou block"; vale para qualquer link isolado.

Título do cartão no desktop: mesma leitura visual (semibold, cor de acento, sublinhado, pergunta logo abaixo). Diferença residual: sem toque o `.alvo` tem `min-height: 1.5rem` (24 px), que agora vale para o `inline-flex` (antes o link era inline e ignorava `min-height`). A linha do título passa de cerca de 20 px (`text-sm`) para 24 px, com o texto centralizado: cerca de 4 px a mais por cartão e 2 px de deslocamento do texto. Não muda hierarquia nem quebra de linha. Estimativa `lida`, não medida; o QA pode medir se quiser número.

Veredito do delta: aprovado, sem achado novo.
