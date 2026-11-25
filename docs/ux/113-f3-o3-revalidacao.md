---
pedido: 113-como-ler-para-leigos
etapa: E12.32
agente: ux-designer
---

# Revalidação de UX: F3 do O3 pela volta única (120124e até a0774de), pedido 113

Escopo: leitura de `CartaoO3.tsx`, `HistogramaO3.tsx`, `charts/Histograma.tsx`, `charts/Barras.tsx`, `lib/formatar.ts`, `content/termos-base.ts`, `SeloAmostraPequena.tsx` e dos testes `histograma-o3.test.tsx` e `histograma-o3-qa.test.tsx`. Sem shell: nada foi executado nem renderizado; os testes foram lidos, não rodados, e não se afirma CI verde. Todo item de acessibilidade abaixo é `lido`; o QA mede (`@axe`). Os achados anteriores (E12.28) vêm do histórico do pedido: A1, M1, M2, M3, M4, A2.

## Veredito

Aprovado com duas ressalvas recomendadas (R1 e R2 abaixo). Os achados A1, M1, M2, M3 e A2 estão resolvidos. O M4 está resolvido só em parte: o gráfico mostra todos os rótulos do eixo, mas o rótulo escrito sobre a linha da marca pode ser cortado na borda direita.

## Achado por achado

| Achado anterior | Estado | Evidência (lido) |
|---|---|---|
| A1: "1 dias úteis" e "1 itens entregues" | Resolvido | `fmtDiasUteis` decide o singular pelo valor já arredondado (`formatar.ts:59-62`), e `unidadeDias` usa o mesmo arredondamento (`CartaoO3.tsx:23`), então número e unidade não discordam. A base usa `item entregue` ou `itens entregues` (`HistogramaO3.tsx:49`). O selo faz o mesmo (`SeloAmostraPequena.tsx:27`). Teste: `histograma-o3.test.tsx:84-92` ("Tempo típico · dia útil", "Base: 1 item entregue,"). |
| M1: número grande sem o nome do nível | Resolvido | O rótulo vira `Tempo típico · dias úteis` ou `Prazo seguro · dias úteis` (`CartaoO3.tsx:110,117`), com a frase de "cada 100" no complemento. Testes: `histograma-o3.test.tsx:108` e `QA-14` (`:282`). |
| M2: título e eixos só para leitor de tela | Resolvido | Eixo X visível "Dias úteis até ficar pronto" e eixo Y "Itens" (`HistogramaO3.tsx:40-41`, `Barras.tsx:631-640,649`). Teste: `histograma-o3.test.tsx:112-113`. |
| M3: selo longe dos números | Resolvido, com repetição (R1) | O selo agora fica acima dos dois números grandes, na coluna deles (`CartaoO3.tsx:107`). |
| A2: variação do P85 crua (-47%) | Resolvido | Vira frase com os dois prazos e o sentido: "10 dias úteis antes, 7 dias úteis agora: o prazo seguro melhorou." (`CartaoO3.tsx:26-31`). Sem percentual (teste `:117`); "ficou igual" coberto (`QA-14`); sem os dois prazos, "Comparação indisponível: amostra insuficiente em uma das janelas." |
| M4: rótulos do eixo e das marcas podem cortar | Parcial | Eixo: `todosRotulos` liga `interval: 0` e abre 58 px de altura com o título (`Barras.tsx:628-630`); nenhuma faixa é pulada. Marcas: ver R2. |

## Um leigo entende sozinho?

Sim, no caminho principal. O que ele lê, de cima para baixo: o nome do tipo na aba; "Tempo típico · dias úteis" e "Prazo seguro · dias úteis" com a frase "85 de cada 100 itens ficam prontos em até 7 dias úteis"; o histograma com os eixos nomeados e a cauda legendada como "Demoraram mais que o prazo seguro"; a base ("21 itens entregues, janela de 12 semanas"); a variação em palavras. Nenhum percentual solto, nenhuma sigla sem tradução (a sigla P50 ou P85 só aparece no termo de ajuda e na tabela). De 1 a 19 itens, o selo "Amostra pequena: N itens. Use com cuidado." fica ao lado dos números que ele qualifica. Nenhuma média é exibida.

## Achados

- A1 (recomendado) `web/src/features/operacional/components/CartaoO3.tsx:107` · R1, repetição: com 1 a 19 itens o mesmo selo "Amostra pequena" aparece duas vezes na tela (acima do histograma, `HistogramaO3.tsx:36`, e acima dos números, `CartaoO3.tsx:107`); o teste fixa os dois (`histograma-o3.test.tsx:136`). Manter um só, junto dos números; o n já está na base.
- A2 (recomendado) `web/src/components/charts/Barras.tsx:267-282` · R2, rótulo da marca no limite direito: `RotuloMarca` escreve "Prazo seguro: N dias úteis" (cerca de 25 caracteres, 12 px, negrito) a partir de x+4, com margem direita de 16 px (`:572`) e sem tratar a borda. Se o P85 cai numa das duas últimas faixas, o texto sai do SVG e corta. Ancorar em `end` quando faltar largura, ou checar no navegador (medir, não lido). A legenda e a tabela já trazem o texto, então a informação não se perde: por isso é recomendado.

Notas sem achado: (1) o comentário de `Barras.tsx:136` promete "quebra em duas linhas se preciso", mas o `tick` do `todosRotulos` é o padrão e não quebra; com muitas faixas em tela estreita os rótulos podem encostar. Verificar a 360 px antes da próxima volta; sem medida, não vira achado. (2) Número grande, selo e variação usam texto e ícone, não só cor (lido).

## Provas

- PQ-1: pasta da worktree e `web/package.json` lidos pelo caminho (existem; os arquivos acima foram lidos dali).
- PQ-2 `forge-check docs`: rodada pelo Jarvis.
- Testes do autor e do QA: lidos, não executados por mim.
