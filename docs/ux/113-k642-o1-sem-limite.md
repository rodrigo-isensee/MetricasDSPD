# K-642: O1 sem limite, a frase aparece uma vez só

Pedido 113, etapa E18.453. Só decisão de texto e de lugar; nada de código aqui.

## Problema (lido no código)
Em `web/src/features/operacional/components/CartaoO1.tsx` (branch `fix/113-o1-sem-limite`, worktree `front-113-o1lim`; o worktree `front` ainda não tem o K-622), com limite 0 a mesma constante `SEM_LIMITE` é escrita duas vezes no cartão:
1. no fim da frase de leitura (`leitura-O1`, linha 45): "Hoje há 5 itens em progresso, 0 deles bloqueados. Sem limite definido para todas as equipes do recorte.";
2. no parágrafo `o1-sem-limite` (linhas 67 a 71), logo abaixo do número grande.
Quem lê (ou ouve) o cartão recebe a mesma informação em seguida, o que é ruído (heurística de Nielsen: design minimalista).

## Decisão de UX: a frase fica na frase de leitura; o parágrafo sai
- **Fica** em `leitura-O1`, no fim da frase, como já está. Motivos: (a) a frase de leitura é o lugar que o cartão reserva para dizer o estado em palavras (anatomia 4.0, princípio 4) e existe em todos os estados; (b) é ela que o leitor de tela anuncia (QA do K-622, A2: "a frase fala uma vez só ao leitor de tela"); (c) com limite, a leitura traz "para um limite de N (X acima)" e "dentro do limite em K"; sem limite, a ausência do limite é a mesma informação no mesmo lugar, simétrica.
- **Sai** o parágrafo `o1-sem-limite`. O espaço dele some do cartão; o número grande ("5 itens em progresso hoje", sem "limite 0") continua sem a frase, como o teste atual já exige.
- Nada mais muda: sem limite continuam fora "Dias dentro do limite", "Dias acima do limite", a série Limite, a faixa "WIP acima do limite" e o "Limite somado de N equipes".

## Texto final para leigo (mantém o texto já aprovado no K-622; não há texto novo)
A leitura sem limite fica:
- sem filtro de equipe: "Hoje há 5 itens em progresso, 0 deles bloqueados. Sem limite definido para todas as equipes do recorte."
- com uma equipe (quebra por coluna): "Hoje há 5 itens em progresso, 0 deles bloqueados. Sem limite definido para esta equipe."
- singular: "Hoje há 1 item em progresso, 0 deles bloqueados. Sem limite definido ..." (a função `plural` já cobre).
- sem dado de bloqueio: "Hoje há 5 itens em progresso, bloqueados: sem dado real. Sem limite definido ..." (inalterado).
O "5" e o "0" vêm do dado; o texto não escreve número.

## Critério de aceite para o react-frontend
- `CA-1` SE o time (ou o recorte inteiro) não tem limite de WIP definido (`hoje.limite` = 0) ENTÃO O SISTEMA DEVE exibir a frase "Sem limite definido para ..." exatamente uma vez no cartão O1, dentro de `leitura-O1`.
- `CA-2` SE não há limite ENTÃO O SISTEMA NÃO DEVE renderizar o elemento `o1-sem-limite`.
- `CA-3` QUANDO há limite O SISTEMA DEVE manter o cartão como está (leitura com "para um limite de N", `o1-dias-dentro` visível, série Limite e faixa no gráfico) e sem a frase "Sem limite definido".
- `CA-4` As variantes "todas as equipes do recorte" (sem filtro) e "esta equipe" (com `porColuna`) valem cada uma uma vez, e a outra variante não aparece.

Teste que conta a frase uma vez (em `diaria.test.tsx`, no caso "sem limite configurado", e repetido nos casos de 48 equipes e de uma equipe):
```ts
const el = await cartao('O1')
// CA-1: a frase aparece uma vez só no cartão inteiro
expect(el.textContent?.match(/Sem limite definido/g)).toHaveLength(1)
// CA-1: e é a da frase de leitura
expect(within(el).getByTestId('leitura-O1')).toHaveTextContent(
  /5 itens em progresso, 0 deles bloqueados\. Sem limite definido para todas as equipes do recorte\./,
)
// CA-2: o parágrafo duplicado não existe
expect(within(el).queryByTestId('o1-sem-limite')).not.toBeInTheDocument()
```
Ajustes nos testes existentes: as três asserções `getByTestId('o1-sem-limite')` (linhas 143, 181 e 198 do worktree) passam a `getByTestId('leitura-O1')`; no caso de uma equipe, `expect(el.textContent).not.toMatch(/todas as equipes/)` continua valendo. No caso com limite (linha 170) a asserção de ausência de `o1-sem-limite` continua.

## Melhoria vista (fora desta decisão, não aplicada)
"recorte" é palavra de quem constrói o painel; "todas as equipes do recorte" poderia virar "nenhuma das equipes do filtro". Muda texto já passado por review e QA; só vale se o dono quiser (R-DECISAO), por isso não entra aqui.
