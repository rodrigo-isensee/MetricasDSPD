# Revisão de UX: W2-F7 parte 1 (E6.440)

Branch `feature/118-w2-f7-pacotes`, worktree `/home/rodrigoisensee/MetricasDSPD-wt/front-w2f7`. Escopo: aviso do O1 (K-751) e textos do S8 e do S12 (K-753). Leitura do código; nada foi medido (sem Bash nesta rodada, só `lido`).

Veredito: aprovado com ajustes recomendados. Nenhum achado bloqueante: nenhuma frase aponta pessoa (o O1 traz só nome de time e o piso; S8 e S12 falam de chamado e sistema). Os ajustes são de clareza para leigo.

## Achados

- A1 (recomendado) `web/src/features/operacional/components/CartaoO1.tsx:77` · O aviso do O1 usa "limite por pessoa", que um leigo lê como meta individual, e "calculado" sem dizer o quê. Usa "time" onde o resto do cartão (linhas 49-50) diz "equipe". `piso` fixo em "pessoas" erra o plural se o piso for 1.
- A2 (recomendado) `web/src/features/operacional/components/CartaoO1.tsx:53` · Com o aviso, o texto de leitura continua dizendo "Sem limite definido para todas as equipes do recorte". Os dois vocabulários ("calculado" e "definido") competem. Alinhe em um só e faça a leitura apontar o motivo.
- A3 (recomendado) `web/src/features/complementares/sustentacao.tsx:394` · S8 abre com "Ninguém informou o campo", que soa a culpa de alguém e usa "janela" (jargão). O campo aparece pelo nome técnico, sem dizer que é a pergunta do chamado.
- A4 (recomendado) `web/src/features/complementares/sustentacao.tsx:389` · S12 repete "Ninguém informou" e "nesta janela". Chama de "campo de reincidência" o que o S8 chama de pergunta dos 90 dias: um nome só nos dois cartões.
- A5 (recomendado) `web/src/features/complementares/notas.ts:188` · O Como ler do S8 repete a pergunta e a exclusão já ditas em Como se calcula (linha 186) e diz "O campo" antes de apresentá-lo. Reescreva curto, com o campo explicado na primeira menção.
- A6 (recomendado) `web/src/features/complementares/notas.ts:186` · Como se calcula do S8 traz "(decisão do dono, pedido 105)": referência interna que o leigo não entende. Além disso, O que é (linha 184) define reincidência como "aberto de novo com o chamado anterior informado", o que contradiz a regra dos 90 dias das linhas 186 e 188.
- A7 (recomendado) `web/src/features/complementares/sustentacao.tsx:89` · "incidentes sem resposta no campo" fica solto: diga a que a resposta se refere.
- A8 (recomendado) `web/src/features/complementares/notas.ts:234` · Cuidados do S12 ainda diz "sem ninguém informar o campo na janela". Mesmo ajuste de A3 e A4.

## Textos propostos (exatos)

### O1, aviso (`CartaoO1.tsx:77`)
Plural, vários times:
`Sem limite de itens em progresso para as equipes A e B: o limite é calculado pelo tamanho da equipe e só vale a partir de 2 pessoas.`
Singular:
`Sem limite de itens em progresso para a equipe A: o limite é calculado pelo tamanho da equipe e só vale a partir de 2 pessoas.`
- Fala de equipe e do tamanho dela, nunca de uma pessoa. O número 2 vem de `piso`; o texto cobre "tem menos de 2" sem repetir o número duas vezes.
- Se a lista passar de 4 nomes, mostrar 3 e "e mais N equipes" (`listaComE` hoje não limita; é recomendação, não bloqueio).
- Se "time" for o termo oficial da decisão P-K621-1, troque "equipe" por "time" nas duas frases e também em SEM_LIMITE (linhas 49-50), mas use um só nome no cartão.

### O1, leitura (`CartaoO1.tsx:53`, só quando há aviso)
Troque `Sem limite definido para todas as equipes do recorte` por `Sem limite de itens em progresso para as equipes do recorte` (e `... para esta equipe`), para casar com o aviso.

### S8, campo sem resposta (`sustentacao.tsx:394`)
Título: manter `Campo sem resposta nesta janela` trocando por `Sem resposta no período`.
Texto: `Nenhum incidente do período tem resposta à pergunta "Este problema já ocorreu nos últimos 90 dias?", por isso a taxa não é publicada. Isto não significa zero: significa que ainda não sabemos.`

### S12, reincidência sem resposta (`sustentacao.tsx:389`)
Título: `Sem resposta no período` (mesma constante).
Texto: `Reincidência: sem dado. Nenhum chamado do período tem resposta à pergunta "Este problema já ocorreu nos últimos 90 dias?", por isso a proporção não é publicada. Isto não significa zero. O volume por sistema acima é dado real.`

### S8, Como ler (`notas.ts:188`)
`A meta é abaixo de 5%. Taxa alta sugere que a correção anterior não resolveu a causa. Cada incidente responde "sim" ou "não" à pergunta "Este problema já ocorreu nos últimos 90 dias?"; reincidente é o "sim". Incidente sem resposta fica fora da conta, e o cartão diz quantos são. Quanto mais respostas, mais confiável a taxa.`

### S8, Como se calcula (`notas.ts:186`)
Remover `(decisão do dono, pedido 105)`; manter o resto. Em O que é (linha 184), alinhar à regra: `De cada 100 incidentes com resposta, quantos são a volta de um problema que já tinha ocorrido nos últimos 90 dias. Conta por mês de abertura.` (conferir com o dono do cálculo, pois é regra de negócio; ver Melhoria vista).

### S8, linha de cobertura (`sustentacao.tsx:89`)
`N incidentes sem resposta à pergunta dos 90 dias.` (singular: `1 incidente sem resposta à pergunta dos 90 dias.`)

### S12, Cuidados (`notas.ts:234`)
`Reincidência depende de a pergunta dos 90 dias ser respondida nos chamados: sem nenhuma resposta no período, ela fica sem dado.` e manter o resto da frase.

## Acessibilidade (lido)
- Aviso do O1 é `<p>` em `text-texto-2` com `data-testid`, no fluxo de leitura, sem depender de cor ou ícone: ok (contraste do token não medido; QA mede com axe).
- `CampoSemFonte` traz ícone `info` junto do título em texto: não depende só de cor (lido).

## Heurísticas
- Visibilidade do status: bom (o aviso explica a ausência do limite em vez de calar; "sem dado não é zero").
- Correspondência com o mundo real: "janela", "campo" e "limite por pessoa" saem do mundo do leigo (A1, A3, A4).
- Consistência: equipe x time (A1), campo x pergunta (A4, A5), definido x calculado (A2).
- Prevenção de erro de leitura: A6 aponta contradição entre O que é e Como se calcula do S8.
