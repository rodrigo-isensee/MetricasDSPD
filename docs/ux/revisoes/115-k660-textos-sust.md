---
tipo: revisao-ux
pedido: 115-bateria-de-testes-paineis
cartao: K-660 (parte Sustentação, DEF-4 a DEF-9)
commit: ee0acd6a
parecer: aprovado com ressalvas (nenhum bloqueante)
data: 2026-11-26
---
# Revisão de UX - textos da Sustentação (K-660)

Método: leitura do código no head ee0acd6a (notas.ts, CartaoS1, CartaoS3, CartaoS7, CartaoMotivos, catalogo-metricas.ts, atencao.ts, formatar.ts). Nenhum item de acessibilidade novo foi alterado (só texto); sem medição, tudo `lido`.

## Defeitos do QA
| DEF | Situação | Leitura de UX |
|---|---|---|
| DEF-4 | resolvido | Nota do S1 agora lista as pendências (solicitante, fornecedor, outra área, janela de mudança) e a validação; bate com o cálculo. |
| DEF-5 | resolvido | Frase em dois ramos (0: "o Acelerato hoje não informa essa marca"; >0: "N chamados registrados depois do atendimento ficaram de fora"). "Abertos depois do atendimento" virou "registrados", mais claro. |
| DEF-6 | resolvido | Pergunta do S7 não promete mais "por quê"; aviso da diferença com o S6 aparece na tela (`s7-tipo-diferenca-s6`) e nas notas. |
| DEF-7 | resolvido nos pontos citados | `plural()` em S1, S3, S7; `fmtHU` trata "1 h útil". |
| DEF-8 | parcial | Selo e parágrafo continuam juntos, mas o parágrafo foi encurtado e agora só diz o que o selo não diz (percentual não publicado, contagens ficam). Aceitável. |
| DEF-9 | resolvido (só texto) | "Pede atenção" nomeia a restauração. |

## Achados
- A1 (recomendado) web/src/features/operacional/atencao.ts:134 · "50 de cada 100 chamados demoram mais que o prazo" é impreciso: mediana acima do alvo significa que pelo menos metade passou do prazo. Sugestão: "metade ou mais dos chamados leva mais que o prazo combinado para a restauração".
- A2 (recomendado) web/src/features/sustentacao/components/CartaoS1.tsx:122 · a tabela diz "Mediana", o cartão e o "Pede atenção" dizem "tempo típico"/"50 de cada 100"; leigo não liga os termos. Alinhar o rótulo da coluna e o status ("Tempo típico dentro do alvo") ao texto das notas.
- A3 (recomendado) web/src/features/sustentacao/notas.ts:9 · o "Como é calculado" do S1 é um bloco único de cerca de 1.700 caracteres; para leigo, quebrar em parágrafos (tempos e pendências; escala P1 a P5 e horas corridas x úteis; percentis e janela).
- A4 (recomendado) web/src/features/sustentacao/components/CartaoS3.tsx:32 · "foram P1 ou P2" fica no plural quando o número é 1; usar `plural(p1p2, 'foi', 'foram')`.
- A5 (recomendado) web/src/features/sustentacao/notas.ts:52 · as notas de S1 a S6 ainda dizem "menos de 20 não mostra" e S5/S6 "só as contagens"; está coerente com a tela hoje, mas contradiz a decisão 4a (aparecer com aviso). Quando o DEF-2 for corrigido, estas frases têm de mudar junto (risco de texto velho).

## Observações
- Vocabulário do S7 oscila: "Reclassificação" (título do cartão), "Reclassificação de tipo" (notas), "Reclassificado, não é incidente" (bloco). Consistente o bastante para o dono, mas vale um termo só no próximo ajuste.
- Seguem sem explicação no cartão: "Fornecedor" e "N2" (observação do QA, fora do K-660).
- Nenhum número mudou: as alterações são só de texto e plural.

## Provas
- PQ-1: package.json existe na worktree (ver relatório).
