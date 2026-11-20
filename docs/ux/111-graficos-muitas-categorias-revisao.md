# Revisão de UX: gráficos de barras com muitas categorias (pedido 111, E4.11)

Revisado: `web/src` da worktree `front-graficos` (branch `fix/111-graficos-muitas-categorias`), contra `docs/ux/111-graficos-muitas-categorias.md`, as decisões G-1 e G-3 do dono, as heurísticas de Nielsen e a WCAG 2.2 AA. Só leitura do código. Toda a acessibilidade abaixo é `lido` (nenhuma medição; o QA mede com `@axe`).

Parecer: **sem achado bloqueante**. Aprovação condicionada ao CI do head todo verde, e2e incluso (não verifiquei: esta revisão não tinha shell nem `gh`).

## O que confere (lido)

| Item | Onde | Resultado |
|---|---|---|
| Até 12 categorias mostra todas; 13 ou mais, 10 maiores + Outros (CA-1, CA-2, G-1) | `agruparMaiores.ts:47`, `Barras.tsx:157-186` | confere; Outros nunca tem menos de 3 categorias |
| Outros sempre por último, cor neutra, texto "Outros (N substantivo)" (CA-3, CA-16) | `Barras.tsx:172`, `:253`, `:542` | confere; em empilhado mantém as cores e o texto do rótulo |
| Ordem por valor e, no empate, alfabética pt-BR, igual no gráfico e na tabela (CA-4) | `agruparMaiores.ts:28` | confere |
| Frase de leitura, a + b = T (CA-10) | `Barras.tsx:369-383` | confere; vem abaixo do gráfico, fora do `aria-live` |
| Valor no fim da barra, série única (CA-18) | `Barras.tsx:556` | confere, com a ressalva A2 |
| Tooltip de Outros com a nota e nome completo no rótulo (CA-7) | `TooltipTema.tsx:50`, `Barras.tsx:207-222` | confere; `title` SVG não alcança teclado e leitor de tela, e a tabela cobre (ADR 0001) |
| Tabela completa, sem Outros, com "No gráfico" e "Total" (CA-8) | `Barras.tsx:289-350` | confere nos modos agrupado e empilhado; ressalvas A1 e A5. A etiqueta extra "Só na tabela" (sem estatística) é boa, e vai para a especificação |
| Altura automática, linhas x 32 + 56, 200 a 480 (720 sem agrupar), `altura` explícita manda (CA-5, CA-17) | `Barras.tsx:256-260` | confere |
| Rótulo sem sobreposição, mínimo de 24 px por linha (CA-6) | `Barras.tsx:261-264` | confere; com 11 linhas a altura é 408 e o salto nunca dispara |
| Percentual recalculado sobre contagens, nunca média de percentuais (CA-12) | `Barras.tsx:170-180` | confere em T5 (valores já são contagens) e E7 (`contagens`) |
| Fora de Outros o que não publica estatística, com aviso da quantidade (CA-13) | `Barras.tsx:158-164`, `:390` | confere |
| Medida que não soma: 10 primeiras, sem Outros, com aviso (CA-11) | `Barras.tsx:384` | confere; nenhum cartão usa `somavel:false` hoje |
| Sem eixo por pessoa, fonte única por gráfico (CA-14, CA-15) | chamadores | confere (sistema, área, motivo, causa, projeto) |

Cartões que já usam o padrão: S12, O17 (sistema e causa), motivos, O19, T5, T7, E7 e apontamento por projeto.

## Pendências declaradas pelo autor

| Pendência | Veredito | Destino |
|---|---|---|
| E2 fora | **Correto.** O eixo do E2 é o trimestre (`CartaoE2.tsx:59`), domínio ordenado no tempo, não categoria nominal. Minha hipótese da especificação estava errada. | Nada a fazer no código; a especificação passa a listar o E2 como domínio ordenado. Sem cartão |
| O14 fora | **Não bloqueia.** O back-end já corta em 10 mais um "Demais" (`fluxo.tsx:384`), então a web não tem a lista completa para a barra Outros e para a tabela. O gráfico funciona; diverge no rótulo ("Demais" em vez de "Outros (N áreas)"), sem frase de leitura, sem "No gráfico" e sem a lista completa (CA-8). | **Cartão**, com o back-end devolvendo a lista inteira (a especificação já pede "o corte não pode ocorrer no servidor") |
| CA-19 não feito | **Não bloqueia, mas é a pendência mais visível.** O CA-19 está na especificação que o dono validou e o gráfico atinge o celular (persona de uso ocasional). Com rótulo de 190 a 220 px, a barra fica abaixo de 120 px em tela de 360 px. | **Cartão** com prioridade alta; o Jarvis diz ao dono que este CA ficou de fora |
| Rolagem do CA-9 não feita | **Não bloqueia.** Só age com mais de 21 linhas em domínio fechado, e nenhum gráfico atual chega lá (não medi as colunas do O1 em dado real). | **Cartão**, prioridade baixa |

## Achados

- A1 (recomendado) web/src/components/charts/Barras.tsx:335 · A linha "Total" da tabela agrupada também sai com `agrupar.somavel=false`, e somaria medianas ou taxas. Condicionar a `plano.somavel`. Hoje nenhum cartão usa `somavel:false`; é armadilha latente.
- A2 (recomendado) web/src/components/charts/Barras.tsx:423 · A margem direita de 40 px é fixa para o valor no fim da barra. Valores como "1.234,5" (horas do apontamento) passam de 45 px a 12 px e a maior barra pode cortar o número. Subir a margem ou medir pelo maior texto.
- A3 (recomendado) web/src/components/charts/Barras.tsx:455 · CA-19 não feito: `larguraRotulos` fixa (190 a 220 px em motivos, qualidade, apontamento, E7) deixa menos de 120 px de barra em tela de 360 px. Limitar o rótulo a 40% da largura abaixo de 640 px.
- A4 (recomendado) web/src/components/charts/Barras.tsx:263 · Sem a rolagem do CA-9, em domínio fechado com mais de 21 linhas (teto de 720 px) o salto de rótulo esconde nomes de categoria sem aviso. Nenhum gráfico atual chega lá; fazer a rolagem interna rotulada.
- A5 (recomendado) web/src/features/complementares/fluxo.tsx:408 · O14 sem `agrupar`: o back-end corta 10 mais "Demais" (linha 384); sem frase de leitura, sem "No gráfico" e sem a lista completa na tabela (CA-8). O texto da linha 421 diz "Demais". Devolver a lista inteira e migrar.
- A6 (recomendado) web/src/components/charts/Barras.tsx:336 · No modo percentual a tabela agrupada nunca tem "Total" (CA-8). Em T5 os valores são contagens e o Total fecharia; em E7 são percentuais e não somam. Decidir por cartão: a tabela do T5 mostra contagens sob a coluna "% da demanda".

- A7 (recomendado) web/src/components/charts/Barras.tsx:325 · O `totalFrase` soma visíveis, Outros e sem estatística, mas não as fixas ("Não classificado"). No O19 a frase diz "Os 10 maiores somam X de Y" com Y sem o Não classificado, e a tabela fecha o Total com ele (CA-10, a + b = T). Somar o volume das fixas, ou dizer na frase que ficam de fora.

## Delta E4.17: A1, A2, A3, A6 e Não classificado no O19 (lido, `web/src` da `front-graficos`)

| Achado | Resultado | Onde |
|---|---|---|
| A1 Total só quando soma | **Resolvido.** `somaNaTabela` exige `plano.somavel` | `Barras.tsx:288-307` |
| A2 margem do valor | **Resolvido.** `margemDoValor` mede pelo maior texto (7 px por caractere + 16, mínimo 40); "1.234,5" dá 65 px | `Barras.tsx:144`, `:331-337` |
| A3 / CA-19 rótulo em tela estreita | **Resolvido.** Abaixo de 640 px o rótulo fica em 40% da largura, com barra mínima de 120 px; em 360 px o rótulo vai a 144 px e sobram uns 196 px de barra. Ressalvas: o corte do texto cai em cerca de 19 caracteres, então o "· N bloqueios" do O19 some do rótulo no celular (nome completo só no `title`, que o toque não alcança, e na tabela); e a largura só chega após o primeiro `onResize`, com um possível salto de layout no primeiro quadro | `Barras.tsx:129-141`, `:338` |
| A6 Total em percentual | **Resolvido.** `somaNaTabela` não fecha Total quando há `contagens` (E7); o T5 fecha | `Barras.tsx:288-291` |

**Não classificado depois de Outros no O19: está bom para quem lê.** Quem lê quer saber primeiro o que mais bloqueia e depois quanto do bloqueio ninguém explicou. Ordem final: motivos pelos maiores, Outros (N motivos) e, por último, Não classificado. Isso mantém o Não classificado fora do ranking e fora da soma de Outros (`planejarBarras.ts:42-43`), então ele não vira "motivo" nem esconde motivo real. A distinção sobrevive sem cor: série própria com hachura cinza e legenda, o rótulo diz "Não classificado · N bloqueios", e a tabela mostra "Barra própria". A frase de leitura do cartão (`operacionais.tsx:123-126`) já chama a atenção quando ele passa do maior motivo, e o texto de apoio explica a lacuna no Acelerato. Não há motivo para pôr Outros depois: Outros é cauda de motivos; o Não classificado é lacuna de dado.

Ressalva única, o A7: a frase de Outros não conta o Não classificado no total, e então diverge da tabela (hoje só aparece com 13 motivos ou mais no O19).

## Acessibilidade e heurísticas (lido)

- Alternativa textual: `figure` com tabela equivalente (ADR 0001). Barra Outros identificada por texto e valor, sem depender de cor (CA-16); o contraste de 3:1 da `serie-7` é lido e o QA mede.
- `title` em rótulo SVG não é operável por teclado; cobertura pela tabela. Sem animação nova, então `prefers-reduced-motion` não se aplica.
- Nielsen: visibilidade do status (frase de leitura e aviso de corte), reconhecer em vez de lembrar (a nota diz onde está a lista), consistência (mesmo padrão em 8 cartões), prevenção de erro (nenhum rótulo sobreposto). O A5 é a única quebra de consistência.
