---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: docs/112-k501-sem-sistema
commit: c802f3bbea7cb34e5933db5877e04b3874e50111
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Code review: K-501, tabela alternativa, leitor de tela, 375 px, temas e O17 (E1.274; review E1.307)

- Branch `docs/112-k501-sem-sistema`, base `develop` em `9084c835`, 1 commit (`c802f3bb docs(ux): S12 e O17 com os chamados sem sistema (K-501)`).
- Diff: 1 arquivo, `docs/ux/112-k501-sem-sistema.md`, +19 -3. Só documentação: sem código, sem guarda, sem mutante a declarar; fora do teto H1.
- O `Revisar-sha:` do brief é o da base (`9084c835`); o conteúdo revisado é o head `c802f3bb`, que é o que este parecer prende.
- `forge-check docs` na worktree: rc=0 (só o aviso da branch `forge/upgrade-0.47.14`, alheio ao item). Sem pronto, sem pg e sem suíte, como o brief pede; não há teste novo a rodar (só documentação).

## Contra os contratos do S12 e do O17 (`packages/contratos/src/schemas.ts`, só leitura)

- S12: `meses[].semSistema` (`int().min(0).optional()`, linha 1401) e `semSistemaJanela {chamados, informados, reincidentes}` opcional (linha 1416) existem como a especificação lê; `campoDisponivel` e `parametros.janelaSemanas` também. Nada pedido além do contrato.
- O17: o contrato (linhas 1164-1176) de fato não tem campo de sem sistema (o comentário diz "não há campo à parte"), e `o17.ts:27-52` confirma a lacuna: `porSistema` filtra `semSistemaAC`, mas `base` usa `defeitos.length` e `porCausa` conta todos. A seção do O17 descreve isso com exatidão, não decide no código e leva a escolha ao dono como pergunta (R-DECISAO), com a regra "sem o dado, nenhuma frase de fechamento".
- Regras invioláveis: só contagem, nenhuma proporção nem percentual de sem sistema (CA-7 continua valendo; os textos novos só têm N e T); "sem sistema" fora de barra, tabela e ranking (CA-4, CA-10 "só sistemas nomeados"); nada por pessoa; só Acelerato.
- Caption da tabela alternativa: no modo tabela, `GraficoBase` monta `TabelaDados` com `tabela.legenda`, que o `Barras` preenche com `descricao` (`Barras.tsx:179`), e o `TabelaDados` a põe no `<caption>`. O CA-10 é verdadeiro e testável no modo tabela.
- CA-11 a CA-13 testáveis: ordem e atributos no DOM (sem `aria-hidden`, sem `role`), largura de 375 px pelo `scrollWidth` da página no e2e, token `text-texto-2` pela classe e contraste pelo axe nos dois temas.

## Nota do A1

`CartaoMetrica.tsx:405` passa a legenda do cartão ao contexto, e `cap ?? tabela.legenda` a prefere no modo gráfico. O leitor de tela ainda recebe o N pela leitura (CA-8b, `aria-describedby`) e pelos parágrafos (CA-11), então não há defeito de comportamento; o ajuste evita o QA procurar a frase no `figcaption` do modo gráfico.

## Achados

- A1 (recomendado) docs/ux/112-k501-sem-sistema.md:119 · Cite `Barras.tsx:179` (não 171); diga "no modo tabela" aqui e no CA-10 (nota acima).- A2 (recomendado) docs/ux/112-k501-sem-sistema.md:122 · No CA-11, "tabela" em "gráfico, linha, tabela, linha" é a tabela de reincidência, não a alternativa do CA-10. Nomeie-a.
- A3 (recomendado) docs/ux/112-k501-sem-sistema.md:130 · "CA-0 a CA-13 valem" para o O17, mas o O17 não tem janela nem tabela de reincidência: CA-5, CA-6 e a linha `s12-sem-sistema-janela` do CA-11 não se aplicam, e os `data-testid` mudam de prefixo. Liste os CA que valem quando a demanda do O17 for aberta.
