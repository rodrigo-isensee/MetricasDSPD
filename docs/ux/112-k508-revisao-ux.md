---
pedido: 112-prontos-e-recomendados
commit: 9c8bd3b46a6056739bf7d51f0b69681b3a8f724c
etapa: E1.149
revisor: ux-designer
veredito: aprovado (sem achado bloqueante; 2 recomendados)
---

# K-508: revisão de UX do motivo da Visão geral inteira sem dado real

Pedido 112, etapa E1.149. Revisão contra `docs/ux/112-k508-k510.md` (Parte 1, CA-1 a CA-5), head 9c8bd3b4. Tudo `lido` no código e nos testes; nada rodado nem medido no navegador.

## Veredito

Aprovado, sem achado bloqueante. A troca é a mínima prevista: `VisaoGeralPage.tsx:343` passa `fraseDoMotivo(motivoSemDadoReal(q.erro))` ao `EstadoSemDadoReal`, que segue genérico (`EstadoSemDadoReal.tsx:18`, "Motivo:" + texto). O mapa é único (`textos.ts:133-141`) e é o mesmo usado pelas partes (`VisaoGeralPage.tsx:137`).

## Critério por critério

| CA   | Resultado                             | Evidência (lido)                                                                                                                                                                 |
| ---- | ------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| CA-1 | atende                                | `origem.test.tsx:273-276` afirma o texto exato "Motivo: Os prazos combinados por prioridade ainda não foram carregados."                                                         |
| CA-2 | atende no código, sem teste da página | A frase vem de `textos.ts:136-137` com o texto da especificação; só há teste da parte (S1, `sem-dado-real.test.tsx:45`), não da página inteira com `MOTIVO_ESCALA_NAO_PROJETADA` |
| CA-3 | atende                                | `sem-dado-real.test.tsx:92-106`: motivo "rode o ac:ref-sync" mostra a frase genérica e o corpo não contém `ac:ref-sync`                                                          |
| CA-4 | atende                                | `origem.test.tsx:277-280`: sem `ref_alvo_prioridade`/`ac:ref-sync`, sem `selo-ficticio`, sem `recorte-visao-geral`                                                               |
| CA-5 | atende                                | Uma função só; `sem-dado-real.test.tsx:65-90` compara página e parte para o mesmo motivo                                                                                         |

Estado da página: bloco com ícone, "Sem dado real" e "Motivo: <frase>", sem "Tentar de novo" (não é erro), dentro de `sem-dado-real-VISAO_GERAL`, como especificado. Coerência com a frase da parte: idêntica (mesma função).

## Achados

- A1 (recomendado) `web/src/features/visao-geral/sem-dado-real.test.tsx:92` · CA-2 sem teste na página inteira: falta caso com `SemDadoRealErro(id, MOTIVO_ESCALA_NAO_PROJETADA)` afirmando "Motivo: A escala de prioridade (P1 a P5) dos chamados ainda não foi calculada na base."
- A2 (recomendado) `web/src/features/operacional/resumo/TendenciaFluxo.tsx:77` · a especificação disse que os outros usos do `EstadoSemDadoReal` "já passam frase própria", mas Tendência (Fluxo e Sustentação, `TendenciaSustentacao.tsx:30`), `NumeroChave.tsx:66` e `CartaoMetrica.tsx:176` ainda mostram o motivo cru de `motivoSemDadoReal`. Com motivo técnico do contrato, ele vaza na tela. Cartão à parte, com a função movida para lugar comum (já anotado em "Fora deste cartão" da especificação, que deve passar a listar os quatro pontos).

Acessibilidade: nenhuma mudança de marcação neste cartão; contraste, foco e leitor de tela seguem como estavam (`lido`, sem medição).

## Provas

`forge-check docs` não foi rodado: este agente não tem ferramenta de execução de comandos nesta sessão.
