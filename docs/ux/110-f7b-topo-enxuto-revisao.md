# Revisão de UX da F7b (topo enxuto) · E2.627

Branch revisada: `feature/ux-topo-enxuto-b`, head `a1dfea80` (worktree `front-f7b`). Contra: linha F7 de `docs/ux/110-k074-k075-fatias.md`. Só leitura do código; nenhum item abaixo foi medido (sem ferramenta rodada): todos são `lido`.

## Veredito
Aprovada para seguir, nenhuma bloqueante. A1 a A3 resolvidos; o delta abaixo traz 2 recomendações novas (A4, A5). A decisão do autor sobre o `AvisoCriterio` está na seção 4.

## 1. "N avisos sobre estes dados" é claro para quem não programa?
Em parte. O botão (`ContextoPainel.tsx:156`) diz quantos são, mas não diz de quê. Hoje só entra aí a calibração de cada fonte (`CalibracaoDasFontes.tsx:58-62`: um item por fonte). Na Visão geral, "2 avisos sobre estes dados" quer dizer "BusinessMap e Acelerato estão em calibração", e a pessoa precisa abrir para saber. "Avisos" e "dados" são genéricos e não dão motivo para clicar; um aviso que muda como ler as metas merece ser nomeado. Ponto positivo: o aviso de cada fonte continua com o nome dela (as fontes não se misturam) e a calibração continua sinalizada em cada cartão pelo selo "Em calibração", então recolher a faixa não esconde o essencial.

Com `n === 1` o botão "1 aviso sobre estes dados" troca uma faixa por um botão que abre a mesma faixa: custa um clique sem ganho de clareza.

Lido (WCAG): botão com `aria-expanded`, `aria-controls` e classe `alvo` (alvo de toque); abre por Enter/Espaço por ser `button`. Contraste de `text-acento` sobre `bg-acento-fundo` não verificado (pendente de medição do QA). O comentário em `ContextoPainel.tsx:135` diz que recolhido o conteúdo "continua no DOM, então nada some da base de leitura": com `hidden`, ele sai da árvore de acessibilidade também; leitor de tela só o encontra depois de abrir. Aceitável, mas o comentário engana.

## 2. "Detalhes da coleta" diz o que o link abre?
Quase. O texto visível é "Detalhes da coleta" e o nome acessível é "Detalhes da coleta do BusinessMap" (contém o texto visível, ok para 2.5.3). Leva a `/dados?fonte=<sigla>` (`FrescorFonte.tsx:82-88`), uma página inteira, e nada indica que sai do painel nem que o destino é "Dados". Quando a pessoa tem filtros aplicados, ela troca de página sem aviso. É melhor que o antigo "Entenda", que não dizia nada, e nas páginas com as duas fontes `comNome` separa os dois links. Falta só o destino.

## 3. O que não recolhe é o certo?
Sim, e está certo no resultado. Conferi onde cada um é desenhado:
- "Dados fictícios": `AppShell.tsx:115` (`AvisoDadosFicticios`), no cabeçalho global, fora do grupo; mais o selo por cartão (`Ficticios.tsx`).
- Falha de coleta: `FrescorFonte.tsx:60-67` (erro de leitura, `role="alert"`) e `:90-95` ("Coleta falhou em… Mostrando dados de…"), fora do grupo.
- Consolidado: `BarraFiltros.tsx:341-347` e `FiltroEquipeBloco.tsx:97-106`, fora do grupo.

Observação: nenhum chamador passa `fixos` ao `GrupoAvisos` (`CalibracaoDasFontes.tsx:62`, `BlocoResumo.tsx:79`, `PainelPagina.tsx:110`, `VisaoGeralPage.tsx:253`). A propriedade é código morto e o comentário `ContextoPainel.tsx:133-136` descreve um caminho que não existe: o que não recolhe simplesmente nunca entrou no grupo. Funciona, mas engana quem mantiver.

Risco de layout: o botão só existe depois que o estado de coleta chega (`useAvisoCalibracao` devolve `null` enquanto carrega; `VisaoGeralPage.tsx:253` espera `pronta`), então ele aparece e empurra o conteúdo. `FrescorFonte` já reserva altura para evitar CLS (ADR 0003); o grupo não.

## 4. Decisão do autor: `AvisoCriterio` fica no cartão (fora do grupo)
Decisão: **fica por cartão; não entra no grupo.** Razões:
- O aviso fala de uma série ou janela específica ("Não compare antes e depois diretamente", `AvisoCriterio.tsx:30`). Levado para o topo, perde o gráfico a que se refere e vira um aviso genérico de painel; quem lê o gráfico sem abrir o grupo lê a série errada.
- É dado de interpretação, não de contexto da fonte: o que se perde ao esconder é a comparação correta.
- A calibração já é sinalizada no cartão pelo selo; o critério só tem a faixa, então recolhê-la apagaria o único sinal.
- Custo de espaço: ele só aparece em cartões cuja série atravessa a mudança (`CartaoMetrica.tsx:424-435`), não em todos.

Isso muda a linha F7 do documento de fatias, que dizia "calibração e critério" agrupados: ajustar para "calibração agrupa; critério fica no cartão". Se o espaço incomodar depois, o caminho é compactar a faixa no cartão (uma linha, detalhes atrás do link "Ver mudanças de critério"), não movê-la.

## Delta depois da volta única · E2.652
Head `22bd45e` (revisado só por leitura; tudo `lido`, nada medido). Verifiquei A1 a A3 no código:
- A1 resolvido: `ContextoPainel.tsx:176-189` e `CalibracaoDasFontes.tsx:38-41`. O botão agora diz "N avisos sobre estes dados: calibração do BusinessMap e calibração do Acelerato" e, com 1 item, `:167-174` mostra a faixa direto, sem botão.
- A2 resolvido: `FrescorFonte.tsx:82-88`. Texto visível "Detalhes da coleta (página Dados)", nome acessível "Detalhes da coleta (página Dados): <fonte>" (contém o texto visível, 2.5.3 ok); a reserva de altura (`:51`) usa o mesmo texto.
- A3 resolvido: `fixos` não existe mais em `ContextoPainel.tsx`, o comentário (`:137-144`) descreve o que o código faz (inclusive `hidden` sair da árvore de acessibilidade), e `carregando` reserva a altura do botão (`:156-165`, `invisible` + `aria-hidden`).

O texto novo do botão fica claro: diz o motivo (calibração) e de quais fontes, cada uma com nome. Em compensação é comprido: são 79 caracteres, com "calibração" repetido. No celular (375 px, `text-sm`, botão sem `nowrap`) quebra em duas linhas, sem corte nem rolagem horizontal; legível, mas pesado para um botão de aviso. A forma curta que o comentário de `:138` já usa ("calibração do BusinessMap e do Acelerato") cabe em uma linha e meia e perde nada.

## Achados
- A4 (recomendado) web/src/components/ui/ContextoPainel.tsx:187 · O texto do botão repete "calibração" (79 caracteres, duas linhas a 375 px). Montar "N avisos sobre estes dados: calibração do BusinessMap e do Acelerato" (o resumo da segunda fonte sem o substantivo repetido) ou "2 avisos: calibração do BusinessMap e do Acelerato".
- A5 (recomendado) web/src/components/ui/ContextoPainel.tsx:159 · A reserva ("Avisos sobre estes dados", uma linha) é menor que o botão real de duas fontes (duas linhas a 375 px), e com 1 fonte pronta e a outra carregando a faixa aparece direta (n=1) e vira botão quando a segunda chega. Reservar com o texto mais longo possível, como `FrescorFonte` faz, e manter a reserva enquanto `carregando` mesmo com n=1.
