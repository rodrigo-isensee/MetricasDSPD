---
contrato: 0
pedido: 110-ship-to-production
etapa: E2.335
agente: ux-designer
---

# E2.335 (pedido 110): revisão de UX dos termos autoexplicativos

Contra: `docs/ux/110-percentis-autoexplicativos.md` (E2.324), implementação de E2.327 e E2.331 (mudanças não commitadas). Base: leitura do código (`lido`); nenhuma ferramenta rodada, nenhum item de acessibilidade é `medido`. Arquivos lidos: `termos.ts`, `LegendaPercentis`, `LegendaPrevisao`, `TermoDica`, `Dica`, `NumeroGrande`, `TabelaDados`, `AmostraInsuficiente`, `AjudaPage`, cartões O2, O3, T7, E1, e, por busca dirigida, `previsao.tsx`, `AppShell.tsx` e `termos.test.ts`.

## Veredito

Atende ao pedido do dono na maior parte: P50, P85 e P95 têm legenda em texto junto ao gráfico (O2, O3, T7, E1), dica com `aria-label` "O que é P85?", entrada na Ajuda e uma fonte única. A seção "Percentis, em linguagem simples" abre a Ajuda com o exemplo das 100 entregas. A linguagem é curta e sem jargão estatístico. Um defeito bloqueia: nas tabelas de previsão a dica dos percentis explica tempo de ciclo, não simulação (A1). O resto é recomendado.

## Conferência por critério (lido)

| CA | Resultado |
|---|---|
| CA-1 | Atende em O3 (tabela e números grandes), E1, previsão. Lacuna: "Acima do P95" e "Entre P85 e P95" em O2/T7 sem dica (A4). |
| CA-2, CA-3 | Atende: `LegendaPercentis` mostra só os presentes (E1 mostra P50 e P85), janela e mínimo de parâmetro. Ressalva A2. |
| CA-4, CA-5 | Atende: glossário gerado de `TERMOS` com `id="termo-..."`; seção de percentis antes de "Como lemos os números". |
| CA-6 | Atende: legenda, dica e Ajuda leem `termo(id).curto`. |
| CA-7 | Atende: `AppShell` rola até o id do hash e foca o elemento (`tabIndex=-1` nas entradas). |
| CA-8 | Sem regressão: `Dica` mantém clique, Enter/Espaço, Esc, hover pairável. |
| CA-9 | Parcial: WIP, SLA etc. existem no glossário; dica nos cartões só onde há `termo=`. Não auditei todos. |
| CA-10 | Atende em `NumeroGrande` (`sr-only` com forma expandida via `leituraPercentil`). Tabelas leem só "P85" + botão "O que é P85?". |
| CA-11 | Parcial: Pede atenção tem dica (`FaixaAtencao`); frases de leitura dos cartões não (A5). |
| CA-12 | Atende com ressalva: `LegendaPrevisao` presente (A1, A7). |
| CA-13, CA-14 | Atende: `PORQUE_MINIMO` na amostra insuficiente; `LegendaPercentis` filtra por `PERCENTIS_PUBLICADOS`; nenhum "P90" em código de produção. |
| CA-15, CA-16 | `lido`, não medido: gatilho com classe `alvo`; texto de legenda em `text-texto-2` e `text-xs`, contraste a medir pelo QA (`@axe`). |
| CA-17 | Implementado por lista fechada de arquivos (`termos.test.ts:75`); ver A9. |

## Linguagem e consistência

- Frases curtas, sem "estatístico", sem fórmula nos termos de percentil. Boas: P50, P85, P95, Mediana, Média, SLE (agora sem "P85 publicado").
- Legenda, dica e Ajuda dizem exatamente o mesmo, pela fonte única: consistência garantida por construção.
- Pontos fracos de texto: "e andam um dia a cada dia" (janela) é obscuro; "prazo seguro" soa como promessa (a Ajuda já diz "chances, não promessas" só no Monte Carlo); termos do grupo "fluxo" (Espera invisível, Contenção, Escape, Densidade) ainda trazem fórmula e jargão.

## Achados

- A1 (bloqueante) web/src/features/complementares/previsao.tsx:80 · As colunas P50/P85/P95 das tabelas de previsão (também 96-98 e 383-385) usam as dicas `p50/p85/p95`: "itens terminaram em até este tempo... prazo seguro". Ali o valor é data/período ou quantidade simulada; texto errado e contradiz a LegendaPrevisao do mesmo cartão. Criar termos de previsão por coluna.
- A2 (recomendado) web/src/components/ui/LegendaPercentis.tsx:23 · A linha "Últimas 12 semanas" vem da constante padrão, não da janela do cartão. Em E1 e T7 (variante "lenta", janela própria via `d.janelaPercentis`) pode divergir e mostrar semanas onde o cartão fala outra unidade. Receber a janela por prop.
- A3 (recomendado) web/src/features/estrategico/components/CartaoE1.tsx:87 · O gráfico rotula "Mediana" e "P85" mas a legenda diz "P50" e "P85"; o traço de P50 (tracejado) e P85 (pontilhado) é o inverso de O2/O3/T7. Alinhar o rótulo para "P50 (mediana)" e padronizar os traços; a legenda não mostra a amostra de traço prevista na seção 2.2.
- A4 (recomendado) web/src/features/operacional/components/CartaoO2.tsx:36 · "Acima do P95 do tipo", "Entre P85 e P95" (coluna Situação e legenda de formas, também T7:97) não têm dica, embora `acima-p95` e `entre-p85-p95` existam em `termos.ts`. Usar `TermoDica` na coluna e ao lado da legenda de formas.
- A5 (recomendado) web/src/features/operacional/components/CartaoO3.tsx:35 · As frases "Leitura" citam "P95" (O2:73, O3:35, T7:32, E1:34 "mediana nem P85") sem expandir na primeira ocorrência (CA-11); O3 já traduz P85 e P50 mas não o P95. Escrever "acima do P95 (mais lento que 95 de cada 100)".
- A6 (recomendado) web/src/components/ui/Dica.tsx:63 · O texto da dica abre num portal, com foco mantido no gatilho e sem `aria-describedby` nem região viva; leitor de tela pode não anunciar o conteúdo (`lido`). A legenda sempre visível mitiga o caso dos gráficos, mas não as tabelas. Anunciar via `aria-live="polite"` ou ligar o gatilho ao conteúdo.
- A7 (recomendado) web/src/content/termos.ts:113 · P-2 do Monte Carlo segue aberta: o termo `previsao` diz "termina até esta data" e não cobre "quantos itens cabem" (variante "pelo menos"); "milhares de vezes" fica correto sem número. Confirmar com o arquiteto e separar os dois textos (resolve junto A1).
- A8 (recomendado) web/src/features/ajuda/AjudaPage.tsx:66 · "(P4 e P5 em dias úteis)" é código sem explicação para quem não é técnico. Trocar pelos nomes das métricas.
- A9 (recomendado) web/src/content/termos.test.ts:75 · CA-17 verifica uma lista fechada de arquivos; cartão novo fora da lista pode copiar o texto sem falhar. Trocar por varredura de `web/src/**` com exceções explícitas.
- A10 (recomendado) web/src/components/ui/LegendaPercentis.tsx:25 · "O que é percentil?" leva à entrada curta do glossário, sem o exemplo das 100 entregas, e sai do painel na mesma aba. Apontar para `#percentis` e avaliar abrir em nova aba com aviso.

## Delta E2.344 (commit 34906eeb, feature/110-termos-autoexplicativos)

Base: leitura do código (`lido`); nenhuma ferramenta rodada.

| Achado | Situação | Evidência (lido) |
|---|---|---|
| A1 | Atendido | `termos.ts:115-144` cria `prev-p50/p85/p95` (prazo) e `prev-itens-p50/p85/p95` (quantidade, "cabem pelo menos"); `previsao.tsx:80-82, 96-98, 383-385` usa cada par na tabela certa. Resolve também A7. |
| A2 | Atendido | `LegendaPercentis.tsx:12-16, 30` recebe `janela` e concorda "Últimos/Últimas"; E1, T7 e O3 passam `d.janelaPercentis`, O2 passa `janela` quando existe. |
| A3 | Atendido | E1:88 rotula "P50 (mediana)"; traços alinhados a O2/O3/T7 (P50 pontilhado, P85 tracejado). |
| A4 | Atendido em O2 e T7 | `TermoDica` em `acima-p95` e `entre-p85-p95` na coluna Situação e na legenda de formas (O2:140-145, T7:101-106). Resíduo no O3:108 (ver A11). |
| A5 | Atendido | "limite que 95 de cada 100 itens respeitaram" em O2:82-83 e O3:35; E1:34 explica o P85. |
| A6 | Atendido | `Dica.tsx:46` liga o gatilho ao texto por `aria-describedby` quando aberta (`lido`; anúncio real a medir pelo QA). |
| A8 | Desvio aceito | Ver abaixo. |
| A10 | Parcial, aceito | O link ainda aponta para `/ajuda#percentis` (agora a seção com o exemplo das 100 entregas, `AjudaPage.tsx:50`); segue na mesma aba. A nova aba era "avaliar"; manter a mesma aba é coerente com o resto do painel. |

**A8, desvio do autor:** em vez de trocar P4/P5 pelos nomes das métricas, o texto passou a dizer "nas prioridades P4 e P5 do chamado, em dias úteis" (`AjudaPage.tsx:66-67`). Aceito: o código deixa de ser enigma, pois é nomeado como prioridade do chamado, e não como métrica. O ponto de confusão com P50/P85 fica atenuado pela palavra "prioridades". O dono pode preferir os nomes, mas não bloqueia.

Achados novos:

- A11 (recomendado) web/src/features/operacional/components/CartaoO3.tsx:108 · A legenda de formas "acima do P95" do O3 segue sem `TermoDica`, ao contrário de O2 e T7. Cobre o mesmo CA-1; a legenda de percentis logo abaixo mitiga.

**Veredito para 34906eeb: aprovado.** O bloqueante A1 está resolvido, os recomendados A2 a A6 e A8 estão atendidos e A10 aceito; A9 não fazia parte do delta. A11 é recomendado e não bloqueia. Contraste, tamanho de alvo e leitor de tela seguem para o QA (`@axe`).

## Fora do escopo desta revisão

Contraste e tamanho real das dicas (QA, `@axe`), visão a 360 px (CA-16), e os cartões restantes (O9, S1, S4, fluxo, operacionais) que usam `termo=` e não li.
