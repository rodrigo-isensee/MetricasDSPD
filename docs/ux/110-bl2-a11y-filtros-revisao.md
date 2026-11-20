# Revisão de UX: acessibilidade dos filtros e do Resumo (E2.414, K-300, K-338)

Branch revisada: fix/110-bl2-a11y-filtros (head b3a7a9eb). Arquivos: `web/src/features/operacional/resumo/FiltroEquipeBloco.tsx`, `web/src/features/filtros/FiltroMulti.tsx` e, para a folha do celular, `BarraFiltros.tsx` (linhas 284-330).
Método: leitura do código. Todos os itens de acessibilidade abaixo são `lido`; nada foi `medido` (sem leitor de tela nem axe nesta revisão; o QA mede).

## Veredito
Aprovado com recomendações. O que o leitor de tela anuncia é, em geral, claro e em linguagem simples, não há anúncio repetido a cada tecla, e o foco na folha é previsível. Os achados abaixo são de redação e de pequenos buracos de informação; nenhum bloqueia.

## O que está bom (lido)
- Região viva estável no Resumo (`role="status"`, sempre montada): "Equipe: carregando…" e "Equipe: sem opções" são anunciados sem trocar o nó. O erro usa `role="alert"` fora dela, sem duplicar.
- Busca: um único `<p role="status">` por lista concentra contagem, aviso de marcadas escondidas e retorno do Enter. A contagem só é re-anunciada quando o texto muda, então digitar sem mudar o resultado fica em silêncio. Sem anúncio por tecla.
- Rótulos: "Buscar em Equipe" (label visível "Buscar" + complemento só para leitor de tela); legenda do grupo; caixas com estado nativo (marcada ou não), sem ARIA redundante.
- Botão do filtro: "Equipe: Todas" / "Equipe: 2 selecionadas" (concordância de gênero tratada), com `aria-haspopup="dialog"`. O nome acessível contém o texto visível (WCAG 2.5.3).
- Folha do celular: o foco vai ao contêiner (tabIndex -1), não ao campo de busca. O leitor anuncia o título "Filtros" ao abrir, o teclado virtual não sobe e a ordem seguinte é a do documento. Esc com texto limpa só o texto; sem texto, fecha. O Radix devolve o foco ao botão "Filtros (n)". Previsível.
- Tentar de novo mantém `aria-disabled` (continua focável) e devolve o foco só se ele estava naquela lista: sem roubo de foco entre as quatro listas.

## Achados

- A1 (recomendado) FiltroMulti.tsx:217-229 · "Tentando de novo..." é dito três vezes: a região `status` sr-only, o rótulo do botão e o texto visível mudam juntos. Manter só um: deixar a região e fixar o `aria-label` do botão em "Tentar carregar {tentarDe} de novo".
- A2 (recomendado) FiltroMulti.tsx:226 · Nome acessível "Tentar de novo carregar tipos" é gramaticalmente torto e soa a máquina. Trocar por "Tentar carregar tipos de novo" (ainda contém "Tentar" e "de novo"; confirmar 2.5.3 com o texto visível "Tentar de novo", que deixa de ser trecho contínuo: então mudar o visível para igual ou usar nome sem `aria-label` e `aria-describedby`).
- A3 (recomendado) FiltroMulti.tsx:159 · "2 selecionadas fora da busca (continuam aplicadas)" usa "fora da busca", pouco óbvio. Texto sugerido: "2 selecionadas não aparecem nesta lista, mas continuam aplicadas."
- A4 (recomendado) FiltroEquipeBloco.tsx:73 · "Limpar filtros de Equipe do bloco Fluxo": "bloco" é jargão interno e "Equipe" fica com maiúscula no meio da frase. Sugerido: "Limpar equipes selecionadas em Fluxo" (o texto visível "Limpar filtros" precisa continuar contido no nome: ajustar o visível para "Limpar equipes" ou manter o prefixo "Limpar filtros de equipe em Fluxo").
- A5 (recomendado) FiltroMulti.tsx:261-265 · A contagem total "N opções" (lista com mais de 12) é `aria-hidden`; quem usa leitor de tela sem buscar não sabe o tamanho da lista. Incluí-la no anúncio de status ao abrir ou deixar de escondê-la.
- A6 (recomendado) FiltroEquipeBloco.tsx:93-101 · Ao marcar a segunda equipe o aviso "Resultado consolidado de 2 equipes…" aparece fora de região viva: o foco está dentro do popover e o leitor não o anuncia. Colocar o parágrafo numa região `status` montada antes (como a do carregando) para o texto inserido ser lido.

Baixos, sem gravar como achado de bloqueio nem de recomendação (cosméticos):
- O popover tem `aria-label="Equipe"` e o fieldset interno repete `legend` "Equipe": o leitor diz "Equipe" duas vezes ao abrir. Aceitável; se incomodar, tirar a legenda no modo popover.
- "Limpar seleção" (popover) e "Limpar filtros" (fora) nomeiam a mesma ação de jeitos diferentes: padronizar o termo.
- Esc que limpa o texto não é anunciado (a contagem some em silêncio); o campo vazio e a lista completa dão a pista visual, não a sonora.
- O contêiner da folha recebe o foco programático: confirmar que não desenha contorno estranho (`outline-none` no contêiner é aceitável, o foco visível dos controles internos permanece).

## Observação de linguagem (ordem do dono: tudo autoexplicativo)
Termos a evitar em texto lido: "bloco", "fora da busca", "consolidado" sozinho. "O sistema não compara equipes" é claro. Mensagens de vazio e erro estão em linguagem simples e dizem o que fazer.

## Limites desta revisão
Sem execução: contraste, ordem real de leitura e comportamento do Radix com NVDA/VoiceOver ficam para o QA (`@axe` e teste manual). O diff não foi lido por git (somente leitura de arquivos); revisei o estado dos arquivos no head da worktree.
