# 099 · Revisão de interface do D3b (E3.77)

Revisão feita em 2026-11-12 sobre o worktree `/tmp/claude-1000/wt-d3b` (feature/099-d3b-dia-528), contra o desenho em `docs/analises/099-d3b-c8a.md` parte 1 e as decisões J2 e 13. Itens de acessibilidade marcados `lido` (código; nada medido). Sem commit.

## Veredito
Aprovada com ressalvas: 1 achado alto, 2 médios e 2 baixos. O S1 está certo no mecanismo (o número vem de `horasPorDiaUtil`, sem constante). O principal problema é o S9, que ainda converte horas em dias com 8 h fixas, e o arredondamento do alvo de P4 no S1.

## Resposta pedida: S10 em horas úteis em todas as prioridades
**Aceito, sem campo novo no contrato.** Motivos:
- O S10 mede espera em "Aguardando atribuição", ordem de minutos a poucas horas. O critério ao lado ("aceitos em até 15 minutos") já é de fila curta; em P4 e P5 a leitura em horas continua legível.
- A unidade fixa por prioridade (J2) vale para a medida com alvo em dias (restauração do S1). O S10 não tem alvo por prioridade e o seletor local já isola cada prioridade; não há mistura de unidades dentro da mesma tela de leitura.
- Horas úteis é a unidade da Espera Invisível da Sustentação (`VisaoGeralPage.tsx:150`) e do S4 (`fmtHU`). O S10 passa a ser coerente com eles.
- Dias úteis no S10 exigiria `horasPorDiaUtil` no resultado do S10, só para um ganho de leitura pequeno.
Condição: o S9 deve seguir a mesma regra (achado A1).

## Achados

### A1 · Alto · S9 converte para dias úteis com 8 h fixas (lido)
- Onde: `web/src/features/complementares/sustentacao.tsx:180` chama `fmtHorasUteis(v[k])`; `web/src/lib/formatar.ts:69-73` tem `horasPorDia = 8`, mostra minutos abaixo de 1 h e vira "dias úteis" a partir de 24 h dividindo por 8.
- Por quê: o S9 é Sustentação (dia útil de 8 h 48). Uma pendência de 26,4 h úteis aparece como "3,3 dias úteis" em vez de 3,0. É o mesmo erro que o D3b corrige no S1, e a tela passa a contradizer a nota e a Ajuda. Também fere o J2 (nunca minutos).
- Correção: usar `fmtHU` (mesmo formato do S10 e do S4) e a legenda "Horas úteis em Pendente" já escrita, sem conversão para dias. Como o S9 não carrega `horasPorDiaUtil`, isso evita campo novo. Depois, remover `fmtHorasUteis` de `lib/formatar.ts` (ficará sem uso) ou, no mínimo, tirar o padrão 8 para que ninguém o use sem informar as horas. Teste: pendência de 26,4 h mostra "26,4 h úteis".

### A2 · Médio · Alvo de P4 no primeiro atendimento fica arredondado errado no S1 (lido)
- Onde: `web/src/features/sustentacao/formatar.ts:15`, dias com 1 casa.
- Por quê: P4 PA tem alvo de 4 h úteis. 4 ÷ 8,8 = 0,4545, exibido "0,5 dia útil", que é metade de 8 h 48 = 4 h 24, não 4 h. Com o dia de 8 h o arredondamento era exato; agora o rótulo do alvo (eixo do gráfico e coluna Alvo) mostra um prazo 24 min maior que o PROC. Os alvos de P4 R (44 h = 5,0 dias) e P5 (8,8 h = 1,0 dia; 88 h = 10,0 dias) saem exatos.
- Correção: manter a unidade fixa por prioridade (J2), mas para P4 e P5 usar até 2 casas em dias úteis, sem zeros sobrando (P4 PA = "0,45 dia útil"; P5 R = "10 dias úteis"; "5 dias úteis"). Aplicar nas mesmas colunas (Alvo, Mediana, P85, P95, Média) para a tabela não misturar 1 e 2 casas. Alternativa, se o dono preferir leitura mais humana: manter 1 casa e escrever o alvo com a medida original entre parênteses ("0,5 dia útil (4 h úteis)"). Recomendo as 2 casas, por não criar texto novo.

### A3 · Médio · Nota do S1 e Ajuda com texto impreciso (lido)
- Onde: `notas.ts:9` ("dia útil = 8 h 48 úteis") e `AjudaPage.tsx:99-100`.
- Por quê: "8 h 48 úteis" é uma expressão estranha (48 o quê?) e a Ajuda diz que na Sustentação o tempo é em horas úteis, quando o S1 mostra P4 e P5 em dias úteis. A Ajuda também não diz que o fluxo de projeto (BusinessMap) usa dia de 8 h, e a diferença entre as duas fontes é agora real.
- Correção, texto proposto:
  - `notas.ts` comoSeCalcula do S1: "Tempo útil pelo calendário de expediente da Sustentação (1 dia útil = 8 h 48 min); no MTTR, as pendências são descontadas do relógio; exceções de registro posterior saem desta apuração."
  - `AjudaPage.tsx`: "Percentis 50/85/95, janela móvel de {janela}, mínimo de 20 itens e média nunca sozinha. No fluxo de projeto o tempo é em dias úteis (1 dia útil = 8 h). Na Sustentação o tempo é em horas úteis, e P4 e P5 em dias úteis (1 dia útil = 8 h 48 min)."
  - Manter o padrão "8 h 48 min" também em qualquer outro lugar que cite o dia útil (hoje não há outro na web).

### A4 · Baixo · Comentário desatualizado em `lib/formatar.ts:67` (lido)
"dias úteis (8 h = 1 dia)" fica errado para a Sustentação. Resolvido junto com A1.

### A5 · Baixo · Nenhuma indicação visível do dia útil no cartão do S1 além da nota (lido)
O dia útil de 8 h 48 só aparece ao abrir a nota. Como P4 e P5 estão em dias úteis, sugiro (não bloqueia) uma linha curta sob o título do bloco ou na legenda da tabela: "Dia útil da Sustentação: {fmt horasPorDiaUtil} h", usando `d.horasPorDiaUtil` para formatar (8,8 h), assim o número continua vindo do contrato.

## Conferido, sem achado
- S1 (`CartaoS1.tsx`): `horasPorDiaUtil` passa por `Bloco`, rótulos do gráfico, tabela e leitura; sem constante. Singular em até 1,0 dia preservado. Não depende de cor (status com texto). `lido`.
- S10: `fmtHU` com 2 casas e legenda do histograma "horas úteis" coerentes; sem mudança de contrato. `lido`.
- Nenhuma regra de métricas proibidas afetada; BusinessMap e Acelerato continuam separados na leitura (a Ajuda deve dizer isso, A3).

## Revalidação (E3.98)

Feita em 2026-11-13, só leitura do worktree `/tmp/claude-1000/wt-d3b-qa` (head 079a492d). Itens `lido` (código e testes; nada executado nem medido).

**Veredito: aprovada.** A1 a A5 aplicados; nenhum achado novo.

| Achado | Estado | Evidência (lido) |
|---|---|---|
| A1 S9 com 8 h fixas | Aplicado | `complementares/sustentacao.tsx:14,178,220-221` usam `fmtHU` de `sustentacao/formatar.ts`; legenda "Horas úteis em Pendente..." (l.168); `fmtHorasUteis` não existe mais em `web/src` (grep sem ocorrência). Teste `fmtHU(26.4)` = "26,4 h úteis" (`sustentacao.test.tsx:34`) e `complementares/ramos.test.tsx:295` |
| A2 arredondamento do alvo P4 | Aplicado | `sustentacao/formatar.ts:15-16`: 2 casas, sem zeros sobrando; usado em alvo, P50, P85, P95 e média do S1 (`CartaoS1.tsx:105-109`). Testes: "0,45 dia útil" e "10 dias úteis" (`sustentacao.test.tsx:22-23`, `ramos.test.tsx:64-65`) |
| A3 notas e Ajuda | Aplicado | `notas.ts:9` e `AjudaPage.tsx:99-101` com o texto proposto, incluindo a diferença 8 h (fluxo) e 8 h 48 min (Sustentação); teste CA-4 em `preferencias.test.tsx:543-547` |
| A4 comentário | Aplicado | `fmtHorasUteis` e o comentário "8 h = 1 dia" removidos de `lib/formatar.ts`; o comentário de `sustentacao/formatar.ts:11` cita `horasPorDiaUtil`, sem constante |
| A5 linha do dia útil | Aplicado | `CartaoS1.tsx:183` "Dia útil da Sustentação: {fmtNumero(d.horasPorDiaUtil, 2)} h." (8,8 h), vindo do contrato |

Cobertura dos critérios: CA-1 (S9 em "26,4 h úteis"), CA-2, CA-3 e CA-4 têm teste citado acima.

Observações, sem bloquear (baixo): (1) a linha do A5 mostra "8,8 h", enquanto a nota e a Ajuda dizem "8 h 48 min"; as duas formas são equivalentes, mas a tela mistura os formatos. Se o dono preferir um só, é troca de texto. (2) A janela do expediente (Q-099-32) segue como pergunta ao dono e não afeta esta interface.

## Critérios de aceite (para QA e react-frontend)
- CA-1 QUANDO o S9 recebe uma pendência de 26,4 h úteis O SISTEMA DEVE exibir "26,4 h úteis" e nunca "dias úteis" nem minutos.
- CA-2 QUANDO o S1 exibe o alvo de P4 no primeiro atendimento (4 h úteis, `horasPorDiaUtil` 8,8) O SISTEMA DEVE exibir "0,45 dia útil".
- CA-3 QUANDO o S1 exibe o alvo de P5 na restauração (88 h) com `horasPorDiaUtil` 8,8 O SISTEMA DEVE exibir "10 dias úteis".
- CA-4 O SISTEMA DEVE exibir na Ajuda a diferença entre o dia útil do fluxo (8 h) e o da Sustentação (8 h 48 min).
