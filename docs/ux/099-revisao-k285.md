# 099 - Revisão da interface do K-285 (E2.24)

Base: `docs/ux/099-revisao-l2b-l2c.md` (B-2 a B-4) e ADR 0030. Código lido na worktree `/home/rodrigoisensee/MetricasDSPD-052c/web/src` (`EstadoSemDadoReal.tsx`, `NumeroChave.tsx`, `CartaoMetrica.tsx`).

## Veredito

**Aprovado.** B-2, B-3 e B-4 estão aplicados como a revisão pediu. Nenhum achado bloqueante. O A1 do review (região viva que entra já preenchida) **não pede ajuste neste lote**; fica como achado baixo, com a razão abaixo. Há dois achados baixos novos.

## Método e limite

Leitura do código com Read. Esta sessão não rodou testes, `git diff` nem leitor de tela. Todos os itens de acessibilidade são `lido`; nada foi `medido` (o QA mede com `@axe` e leitor de tela).

## Conferência de B-2 a B-4

| Item | Pedido na revisão | Estado no código | Resultado |
|---|---|---|---|
| B-2 | Motivo no `NumeroChave` em `text-sm` (14 px), como em `EstadoSemDadoReal` | `NumeroChave.tsx:65`: `<span className="text-sm">` em torno de "Motivo:" e do texto; o contêiner também é `text-sm`. "Motivo:" em `font-semibold`, igual ao `EstadoSemDadoReal` | Atendido (`lido`) |
| B-3 | Reservar `min-h-6` na linha de selos só quando há base | `CartaoMetrica.tsx:240`: `p.base && 'min-h-6'`; com base mantém a altura (sem salto ao carregar), sem base não há faixa de 24 px | Atendido (`lido`); ver A-2 |
| B-4 | `role="status"` no bloco, sem `aria-live` agressivo | `EstadoSemDadoReal.tsx:11`: `role="status"`, sem `aria-live` explícito (valor implícito: polite) | Atendido (`lido`); ver A-1 |

## Sobre o A1 do review (região viva preenchida ao montar)

**Resposta: não pede ajuste agora.** Motivos:

1. É verdade que muitos leitores de tela não anunciam o conteúdo de uma região `role="status"` inserida já preenchida; o anúncio confiável vem de uma região que já existe vazia e recebe o texto depois.
2. A correção "região sempre montada no cartão" tem custo: cada cartão teria uma região viva, e uma troca de filtro ou a carga inicial faria vários cartões anunciarem "Sem dado real" em sequência. É ruído pior que o silêncio, num painel com muitos cartões sem fonte real (que é o estado esperado em boa parte do 099).
3. O estado continua alcançável sem anúncio: é texto com ícone, na ordem do documento, dentro do grupo rotulado pelo título do cartão, e na carga inicial é lido normalmente. O `role="status"` já cobre o caso de a tela remontar o bloco, de forma inconsistente mas inofensiva.
4. Não é erro nem exige ação do usuário; a urgência é baixa (heurística de visibilidade do status atendida pelo texto visível).

Se o dono ou o QA, medindo com leitor de tela real (NVDA ou VoiceOver), quiserem anúncio garantido ao trocar de filtro, a opção é uma única região viva por painel (não por cartão) que diga, por exemplo, "2 métricas sem dado real" depois da atualização. Isso é pedido próprio, não correção do K-285.

## Achados

### Bloqueante
Nenhum.

### Recomendado
Nenhum.

### Baixo

**A-1. O `role="status"` no bloco que monta preenchido pode não ser anunciado (A1 do review).** `EstadoSemDadoReal.tsx:11`. Sem ajuste neste lote, pelos motivos acima. Correção, se desejada: região viva única por painel, em pedido próprio. `lido`; o QA confirma com leitor de tela.

**A-2. Sobra uma `div` vazia com `mt-1` (4 px) na linha de selos de um cartão sem base.** `CartaoMetrica.tsx:239-255`. A faixa de 24 px sumiu; resta só a margem de 4 px, que o `gap` do `flex` não preenche. Impacto visual desprezível (hipótese: não vi a tela renderizada). Correção opcional: aplicar `mt-1` só quando houver algum selo, ou aceitar. `lido`.

**A-3. A variante do `NumeroChave` (resumo) não tem `role="status"`, e a do `EstadoSemDadoReal` tem.** `NumeroChave.tsx:57-69`. Os dois mostram o mesmo par "Sem dado real" + "Motivo"; a diferença de semântica é pequena e, pela mesma razão do A1, adicionar região viva em cada número-chave geraria ruído. Recomendação: manter como está (sem região viva) e registrar a decisão de que o `role="status"` do `EstadoSemDadoReal` não é um padrão obrigatório das variantes. `lido`.

## Heurísticas e acessibilidade (resumo)

- Visibilidade do status: ícone + "Sem dado real" + motivo em texto; não depende de cor (`lido`).
- Legibilidade: o motivo agora é 14 px nas duas variantes; contraste de `text-texto-2` sobre a superfície segue `lido`, sem medição (o QA mede).
- Consistência: mesma frase e mesmo par rótulo + motivo em todo lugar.
- Alvos de toque: nada mudou; o link "Ver X na ..." mantém a classe `alvo`.

## Pergunta ao dono

Nenhuma nova. A decisão pendente da revisão anterior (M-3, modo mock com "Dados fictícios") segue fora deste lote.
