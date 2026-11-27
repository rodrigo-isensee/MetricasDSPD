# Revisão de UX: textos do Tático (D5, D7, D8, D10, D11 a D14), pedido 115, E2.28

Base: branch fix/115-k660-textos-tatico, commit c1e0cf89. Revisão pelo código (`lido`); sem navegador.

## Parecer por item
- D5 (tempo em execução): texto corrigido, o radio ainda não. Ver A1.
- D7 (projetos de mesmo título): barras e tabela do T9 desambiguam com o id (rotuloProjeto.ts); a dispersão agrupa por título. Ver A2.
- D8 (meta do T7): ok. Chip do catálogo e nota dizem "Sem limite de frentes, por decisão do dono" (catalogo-metricas.ts:198, notas.ts T7), igual ao selo.
- D10 (T5): ok. Frase do cartão e nota dizem "contra o mesmo período, seis meses antes" (CartaoT5.tsx:105; notas.ts T5). A meta continua "−15% ao semestre" (catalogo:187); a pergunta de regra de negócio segue com o dono (decisão 8a registrada).
- D11 (prazo seguro, dois relógios): ok nas notas. T1 diz que o P85 é de entrada até entrega e que no T2 é do início do trabalho; o gráfico do T1 rotula "P85 do total". Sem o termo "prazo seguro" duplicado em rótulo.
- D12 (singular/plural): T3 ok (`unidadeDe`), T7 ok, T4 não. Ver A3.
- D13 (T1): ok. Gráfico usa `fmtNumero(v, 1)` (CartaoT1.tsx:76), igual à tabela.
- D14 (nomes de tipo do T3): ok. A nota lista os nomes do filtro e o mapeamento confere com o back: conferi o `FATIA_DO_TIPO` de t3.js do pacote `metricas@0.5.0` instalado no worktree (Trabalho de produto e Iniciativa = Produto; Habilitador; Defeito em produção, Incidente e Requisição = Correção em produção; Dívida técnica e Melhoria = Saúde técnica e de processo; Bug interno fora por `ehDemanda`). Não pude ler o 0.6.0 neste worktree; o `t3.ts` do checkout principal tem outra versão (naturezas antigas), então a conferência vale para o 0.5.0 e o tech-lead deve repetir contra a 0.6.0.

## Revalidação E2.37 (volta E2.30), head 23234d5 (era c1e0cf89), pelo diff, `lido`
Veredito: aprovado com ressalvas. A1 resolvido (radio, dica, nota e teste dizem "Tempo de ciclo"; singular do T3 segue o valor arredondado). A3 resolvido (T4: "chega 1 item", "chegam 1,5 itens", "chegam 0 itens", com teste). Abertos, sem bloqueio: A2 (CartaoT7.tsx:38 só comenta que a API não manda o id; a tela ainda não avisa que a dispersão agrupa por título) e A4 (catalogo-metricas.ts:177 e :83 ainda dizem "no acumulado do trimestre"; registrar no cartão do 115 que trata a meta, decisão 7a).

## Achados
- A1 (recomendado) web/src/features/tatico/components/CartaoT3.tsx:47 · o radio continua "Tempo em execução", palavra que a nota agora diz que não é o bloco Execução do T1; só a dica (:61) explica. Rótulo e unidade (:25, "dias úteis de ciclo") divergem. Renomear para "Tempo de ciclo" e alinhar com notas T3 e `cuidados`.
- A2 (recomendado) web/src/features/tatico/components/CartaoT7.tsx:39 e :99 · a dispersão deduplica por título: frentes de dois projetos de mesmo título caem na mesma coluna, enquanto as barras (:82) os mostram separados com o id. A tela se contradiz para quem compara os dois gráficos. Avisar na descrição ou separar por id quando a API mandar.
- A3 (recomendado) web/src/features/tatico/components/CartaoT4.tsx:29 · a frase de leitura ainda diz "chegam 1 itens por semana" (D12 do QA, Baixa com mediana 1). Tratar singular (`1 item`).
- A4 (recomendado) web/src/content/catalogo-metricas.ts:177 · a meta do T4 ainda diz "no acumulado do trimestre"; a decisão 7a (P-115-4) manda "período escolhido, sem trimestre" e a nota já diz só "Razão entre 0,9 e 1,0". Se estiver em outro cartão do 115, só registrar.
