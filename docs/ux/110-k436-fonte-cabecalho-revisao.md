# K-436 no front - revisão de UX (E2.561)

Base: leitura (`lido`) de `web/src/components/ui/CartaoMetrica.tsx` e `Chips.tsx` na worktree `front-k436` (branch `feature/ux-fonte-no-cabecalho`, head informado b3761425; não pude conferir o sha, sem ferramenta de shell), contra `docs/ux/110-k436-fonte-recolhido.md`. Nada foi executado nem medido; todos os itens de acessibilidade são `lido`.

## Veredito
Aprovado. A implementação segue a decisão (alternativa B) sem desvio; dois achados recomendados, nenhum bloqueante.

## Conferência contra a decisão
- Primeiro selo do cabeçalho, aberto ou recolhido: conforme. `<ChipFonte fonte={p.fonte} />` está na linha de selos (`CartaoMetrica.tsx:302`), fora de qualquer condição `!recolhido`, antes de base, janela, calibração, selos extras e origem.
- Fora do rodapé (CA-19): conforme. O `<footer>` (linhas 445-460) tem meta, calibração, status, granularidade e filtros; `ChipFonte` só aparece em um ponto do arquivo e do `web/src` (uma ocorrência de uso). A fonte sai uma vez por cartão.
- Texto igual ao de antes: conforme. `Chips.tsx:12-18` não mudou o texto: `Fonte: {fonte}` e ` (não é Acelerato)` só para a pesquisa; mesmo estilo `base`, sem cor de atenção.
- Todos os estados (ok, carregando, vazio, erro, sem dado real): conforme, o chip não depende de `estado`. Cartão fictício: fonte e `SeloOrigem` lado a lado.
- Um valor só por cartão (CA-20): conforme, `p.fonte` é um único valor.
- Dado novo: nenhum; nada por pessoa, equipe ou comparação.

## Leitor de tela (`lido`)
- O grupo segue nomeado só pelo h3 (`aria-labelledby={idTitulo}`); o chip não tem `aria-label`, o texto visível é a informação completa.
- Ordem do DOM: título, botões, linha de selos, resumo ou corpo. Leitura linear recolhido: "O2, Cards mais antigos em andamento, ..., Fonte: BusinessMap, Recolhido. 24 cards." Sem região viva nova, nada muda ao recolher/expandir.
- Ressalva já conhecida: nome acessível do botão Recolher/Expandir e do Ocultar não mudou.

## Cabeçalho enxuto no celular (`lido`, não medido)
- A linha de selos tem `flex flex-wrap gap-2`, então quebra sem rolagem horizontal. Recolhido, a linha passa a existir sempre (+1 linha de ~24 px), custo aceito na decisão.
- Expandido, a fonte soma-se a base, janela, calibração e selos extras na mesma linha; em 320 px o pior caso (pesquisa, com o texto mais longo) ocupa uma linha inteira. Aceitável; a medição em 320 px segue com o QA.

## Achados
- A1 (recomendado) web/src/components/ui/Chips.tsx:6 · O chip tem `rounded-full` sem `whitespace-nowrap` nem `max-w-full`; "Fonte: Pesquisa de percepção (não é Acelerato)" pode quebrar em duas linhas dentro de um pill em 320 px e ficar deformado. Conferir em 320 px; se quebrar, usar `rounded-lg` ou `max-w-full` para esse chip.
- A2 (recomendado) web/src/components/ui/CartaoMetrica.tsx:295 · A linha de selos recebe `opacity-80` (`esmaece`) durante "Atualizando"; agora a fonte, antes no rodapé fora do esmaecimento, entra nesse efeito, e texto `text-texto-2` a 80% pode cair abaixo de 4.5:1 (`lido`; o QA mede com `@axe`). É transitório (só após 150 ms de atualização); o risco é baixo, mas vale excluir o chip de fonte do esmaecimento ou conferir o contraste nos dois temas.
