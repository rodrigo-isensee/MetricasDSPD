# Revisão de UX: K-661, mapa diário (célula zero como ausência), pedido 115, E2.28

Base: branch fix/115-k661-mapa-diario, commit 683abd0c. Revisão pelo código (`lido`); sem navegador.

## Parecer
Aprovado com ressalvas. A faixa `zero` da biblioteca passa a valer como "dia útil sem apontamento" no mapa (CartaoDiario.tsx:171-174) e some da tabela de dados (:261), então mapa e tabela dizem o mesmo e a fixture reproduz a biblioteca (fixture.ts:229-236). A legenda e o "Como ler" descrevem as quatro situações (faixa, dia útil vazio, fim de semana/feriado, apontamento em dia não útil) e batem com o código.

## Achados
- A1 (recomendado) web/src/features/apontamento/components/CartaoDiario.tsx:179-180 · o rótulo de leitor de tela de dia útil sem apontamento sai "0,0 horas, faixa 0 h", enquanto a legenda e o texto dizem "dia útil sem apontamento". Falar "dia útil sem apontamento" nesse caso (WCAG 1.3.1/4.1.2, `lido`).
- A2 (recomendado) web/src/features/apontamento/components/CartaoDiario.tsx:199-204 · dia útil vazio (fundo claro, borda) e fim de semana (fundo cinza) se distinguem só por tom e borda sutis; a leitura depende da legenda. Sugestão: traço ou ponto discreto no dia útil vazio, ou texto da legenda mais visível (WCAG 1.4.1, `lido`).
- A3 (recomendado) web/src/features/apontamento/textos.ts:215 · "Como ler" ainda lista "0 h" entre as faixas e depois diz que a célula vazia é dia útil sem apontamento; a faixa "0 h" não aparece como cor. Trocar por "dia útil sem apontamento" para não sugerir uma quarta cor.

## Revalidação (E2.34), head dfc28b1 (delta de 683abd0c)
Lida pelo delta, sem navegador (`lido`). Veredito: aprovado com uma ressalva aberta.
- A1: resolvido. CartaoDiario.tsx:179-182 diz "sem apontamento" quando não há célula; dois testes novos cobrem o rótulo e a tabela sem linha zero.
- A3: resolvido. textos.ts:214 lista só "até 4 h, de 4 a 8 h e mais de 8 h".
- A2: segue aberto (recomendado); o delta não mexe no visual do dia útil vazio. Decisão de produto/estilo, não bloqueia.

## O que está bom
- Tabela do mapa sem linhas zero (leitor vê só o que foi apontado); total por pessoa preservado; navegação por setas e foco visível mantidos.
