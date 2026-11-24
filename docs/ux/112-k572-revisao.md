# Revisão de UX: K-572, texto da espera invisível do FL3 na Visão geral (E1.499)

Head revisado `fec623bb` (commit `2bb68135` do front). Só leitura; não rodei teste (sem ferramenta de execução nesta sessão). Todos os itens são `lido`.
Fontes: `web/src/features/visao-geral/textos.ts:130-147`, `VisaoGeralPage.tsx:217-249`, `visao-geral.test.tsx:52-56`, `ramos.test.tsx:133`, `e2e/tests/intensivo-sistemico.spec.ts:232`, `docs/ux/111-front-0-5-0-k469-revisao.md` (E1.7 e A4), `web/src/styles/tokens.css:136-147`, `docs/ux/110-f9a-mob-fundamentos-revisao.md`.

## Parecer

Aprovado, sem achado bloqueante.

## 1. Texto novo contra a especificação

- `resumirEspera` só cita o segmento quando há mais de um (`nomear = segmentos.length > 1`). No FL3 de segmento único ("Todos os projetos") o rótulo vira `null`, então a linha deixa de dizer "no maior segmento: Todos os projetos" e o cartão passa a "Amostra insuficiente (3 de 20 projetos)". `lido`.
- Confere com a E1.7 do FL3, registrada na revisão `111-front-0-5-0-k469-revisao.md`: o FL3 não tem aba "Tipo", a frase não leva o prefixo "Todos os projetos:" e o insuficiente diz "n de 20 projetos". A Visão geral agora fala igual ao cartão de destino. `lido`.
- No estado ok o prefixo `{rotulo}: ` some pelo mesmo motivo: sai "cliente X, time Y, espera invisível Z% (n projetos)", sem nome de segmento. Coerente com "Todos os tipos de projeto estão juntos" do E1. `lido`.
- Nenhum número é misturado: com mais de um segmento (FL1, FL2 com segmentação e Sustentação) o texto e o critério Q1 não mudam; o e2e `intensivo-sistemico.spec.ts:232` mantém o grupo do segmento opcional e `ramos.test.tsx:133` cobre o caso com segmento. `lido`.
- Nielsen: correspondência com o mundo real (some um segmento que não existe para a pessoa) e consistência entre Visão geral e cartão. A pergunta de acompanhamento "mandar procurar a aba" não aparece mais no texto; o link `cfg.link` leva à rota, sem prometer aba. `lido`.

Achados menores:

- B1 (baixo) `textos.ts:137`: o comentário cita "K-469" como razão; está certo, mas a regra passa a depender de `segmentos.length > 1`. Se um dia o FL1 ou o FL2 tiverem um único segmento nomeado de verdade (um tipo só com dado), o nome some do texto. Hoje o FL1 e o FL2 trazem todos os segmentos do contrato, então sem efeito; vale um teste futuro se o contrato passar a omitir segmentos vazios. Sem ação agora.
- B2 (baixo) `visao-geral.test.tsx:52-56`: o teste de segmento único usa só o rótulo "Todos os projetos". Cobre o caso real; basta.

## 2. 44 px pelo ponteiro de toque: regra vigente?

Sim. `MOB-CA-1` e `MOB-CA-2` são a regra vigente:

- `.alvo` mede 24 px (sem toque, `MOB-CA-2`, piso da WCAG 2.5.8) e passa a 44 px (2,75 rem) em `@media (any-pointer: coarse)`, em qualquer largura, não só abaixo de 768 px (`tokens.css:139-147`). `lido`.
- Campos de formulário com 16 px no toque (`MOB-CA-3`), mesmo bloco.
- Ressalva escrita (K-444, `tokens.css:136-138` e revisão F9a): link isolado (título de cartão, item de lista) leva `.alvo` e chega a 44 px; só link dentro de frase corrida é isento e fica marcado com `data-link-em-frase`. Link de pular ("Pular para o conteúdo", 24x16) é caso à parte, já registrado pelo QA do K-444.
- O 44 px é a regra do toque; o desktop sem toque não ganha 44 px.

Para o K-574 (alinhar a especificação da espera invisível e o design-system): a especificação deve citar `MOB-CA-1` e `2` por ID e pela fórmula acima (24 px sem toque, 44 px com `any-pointer: coarse`, link em frase isento), em vez de "44 px" solto ou "abaixo de 768 px". A fonte do ID é `docs/ux/compatibilidade-mobile-tablet/02-propostas.md`. Observação: não achei um arquivo de design-system no `docs/` desta worktree com essa regra; a fonte viva é `tokens.css`. O K-574 deve registrar a regra num lugar só e apontar para ela.

Melhoria vista: o texto "44 px" aparece repetido em dezenas de pareceres e a regra só existe em comentário de CSS e propostas; sem lugar único no design-system, cada especificação a reescreve com variação.
