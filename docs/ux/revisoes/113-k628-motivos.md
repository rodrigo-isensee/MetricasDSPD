---
pedido: 113-como-ler-para-leigos
etapa: E18.297
revisor: forge:ux-designer
branch: fix/113-k628-motivo-o22
revisar-sha: c0d86b03a2e79846f2f40b93953121a7f98ce88a
---
# Revisão de texto do K-628: frases do O22 e do O12

Escopo: só as duas frases novas em `web/src/lib/fraseDoMotivo.ts` (worktree front-113-k628, linhas 41-44). Leitura de texto; nada medido.

## O12 (linha 42)
Texto: `Aguardando o preenchimento do campo "Responsabilidade do Atraso" nos cards vencidos; a contagem começa em ${O12_INICIO_RESPONSABILIDADE}.`
- O que falta: entende-se (preencher o campo nos cards vencidos). Quando volta: entende-se que a contagem começa na data, mas o ponto-e-vírgula e "a contagem começa" soam mais técnicos que as irmãs.
- Dependência: não consegui ler o valor da constante (não está no repositório que tenho acesso); se for data ISO (2026-MM-DD), o leigo tropeça. Deve ser escrita como "15/12/2026".
- Sugestão: `Ainda não há cards vencidos com o campo "Responsabilidade do Atraso" preenchido. Esta parte começa a ser contada em ${data}.`

## O22 (linha 44)
Texto: `Aguardando a carga do histórico do primeiro toque dos cards.`
- "carga" e "primeiro toque" são jargão para quem não é do time; não diz quando volta.
- Sugestão: `O histórico de quando cada card foi mexido pela primeira vez ainda não foi carregado. Esta parte aparece assim que ele chegar.`

## Veredito
Ajustar o texto (recomendado, não bloqueante): ambas se entendem em linhas gerais, mas O22 usa termo de bastidor e nenhuma deixa claro "quando volta" em linguagem de leigo. O tom "Ainda não foi..." das demais frases é melhor modelo que "Aguardando...".

## Achados
- A1 (recomendado) web/src/lib/fraseDoMotivo.ts:44 · "carga" e "primeiro toque" são jargão e a frase não diz quando volta; usar a sugestão acima.
- A2 (recomendado) web/src/lib/fraseDoMotivo.ts:42 · trocar "; a contagem começa em" por frase própria e garantir a data em dd/mm/aaaa (valor da constante não verificado).
