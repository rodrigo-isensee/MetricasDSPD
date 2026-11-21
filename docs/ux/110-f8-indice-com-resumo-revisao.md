# Revisão de UX da F8 (índice "Ir para" com resumo) · E2.668

Revisado: `feature/ux-indice-com-resumo`, head ff0098b, contra a linha F8 de `docs/ux/110-k074-k075-fatias.md` (U3 = índice agora, só com o que o "Pede atenção" já publica, sem nota, sem cor por equipe, fixação inalterada, D-1 = a).
Método: leitura do código (`IndiceDeSecoes.tsx`, `AtencaoFluxo.tsx`, `atencao.ts`, uso em `OperacionalPage.tsx`, `VisaoSustentacao.tsx`, `ApontamentoPage.tsx`). Nada foi executado nem medido; todo item de acessibilidade abaixo é `lido`.

## Veredito

Aprovada com ressalvas: o escopo da F8 está cumprido e respeita as regras da fábrica (só contagem do que a faixa já publica, sem nota, sem cor por equipe, sem comparação, fixação intacta). Há 2 ajustes recomendados de clareza e 3 menores. Nenhum bloqueia.

## Conformidade com a linha F8

| Pedido da F8 | Estado | Evidência (lido) |
|---|---|---|
| Resumo por seção só com o que o "Pede atenção" publica | Atende | `resumoDaSecao` conta itens da faixa cujo `id` está nos cartões da seção; `IndiceSemanal` e `VisaoSustentacao` usam as mesmas consultas da faixa (cache compartilhado) |
| Sem nota, sem cor por equipe | Atende | resumo é texto `text-texto-2`, sem cor semântica |
| Fixação do índice não muda | Atende | `fixo` segue opcional, só o Apontamento o usa (`ApontamentoPage.tsx:168`) |
| Seção toda oculta sai do índice | Mantido | filtro `visiveis` |
| Pares O10/O7 e O15/O18 em 2 colunas em ≥1280 | Fora desta revisão | não está nos dois arquivos pedidos |

## As perguntas do brief

### "Tempo · 1 pede atenção" é claro?
Em boa parte sim: a leitura "Tempo, 1 pede atenção" combina com o título "Pede atenção" da faixa logo acima, e o singular/plural está certo ("1 pede", "2 pedem"). Duas fragilidades:
1. O sujeito é implícito. O que "pede atenção" é uma métrica (cada item da faixa é um cartão: O3, O10, O12, S1, S2), mas o texto não diz. Para quem não liga o índice à faixa, "1" fica solto. "1 métrica pede atenção" fecha o sentido com 1 palavra (modo seguro, sem mudar a regra de contagem).
2. A mesma "·" separa nome de resumo e partes do resumo, e entre um link e o próximo só há 8 px de espaço (`gap-2`). Em "Tempo · 1 pede atenção Fluxo Compromissos · 1 pede atenção" o olho não sabe onde um item termina. Ver A2.

### "Backlog · 1 pede atenção · 1 oculta" é claro?
Menos. "1 oculta" não diz o quê (métrica, seção?) e não diz se é a mesma que pede atenção. Pode ser a mesma: a faixa continua listando item de métrica oculta (padrão H11), então "1 pede atenção · 1 oculta" pode ser um cartão só ou dois, e a pessoa não sabe. Isso é justamente onde o resumo deveria ajudar. Ver A1. A ordem (atenção antes de oculta) está certa.

### O Apontamento sem resumo atende?
Sim. O Apontamento não tem "Pede atenção" nem "Ocultar" (não monta o provedor de preferências do painel: `usePreferenciasPainel()` é nulo e o índice mostra todas as seções, sem resumo). Mostrar resumo ali seria inventar uma contagem que a tela não publica, contra a regra da F8. É consistente que ele continue só com links, fixo. Nenhuma ação.

## Achados da revisão original (ff0098b; situação no delta abaixo)

- A1 (recomendado) `web/src/features/operacional/IndiceDeSecoes.tsx:28` · "1 oculta" não diz o quê nem se é a mesma que pede atenção. Dizer "1 métrica oculta" / "2 métricas ocultas" e, para "pede", "1 métrica pede atenção" / "2 métricas pedem atenção". Link fica mais longo; já quebra em `flex-wrap`.
- A2 (recomendado) `web/src/features/operacional/IndiceDeSecoes.tsx:58` · Os itens do índice só se separam por `gap-2` e usam a mesma "·" interna e entre vizinhos. Tornar cada entrada uma unidade visível: `<ul>` dentro do `<nav>` (lista anuncia "1 de 7") e resumo em linha própria menor, em parênteses ou em chip com borda, sem depender só de cor. Heurística: design minimalista e reconhecer em vez de lembrar; WCAG 1.3.1 (lido).
- A3 (recomendado) `web/src/features/operacional/AtencaoFluxo.tsx:53` · Durante carregamento ou erro de uma das consultas (O3, O10, O12) `dados` é indefinido e o resumo some em silêncio: ausência lê como "nada pede atenção" quando pode ser "ainda não sei". Também faz o índice mudar de largura e quebrar linha quando os dados chegam. Não exibir resumo (ou exibir "…") enquanto `estadoFaixa` não for "pronto"; o mesmo em `VisaoSustentacao.tsx:59`. Heurística: visibilidade do status.
- A4 (recomendado) `web/src/features/operacional/IndiceDeSecoes.tsx:76` · Sem teste de que o nome acessível do link lê bem: o "·" é lido como "ponto médio" por alguns leitores de tela ("Tempo ponto médio 1 pede atenção"). Marcar o separador com `aria-hidden` e pôr o resumo em texto corrido ("Tempo, 1 métrica pede atenção", via `sr-only`) ou separar por vírgula. Verificação real fica com o QA (leitor de tela é `lido` aqui).
- A5 (recomendado) `web/src/features/operacional/indice.test.tsx:68` · Falta caso de teste para o item de atenção cujo cartão está oculto (resumo "1 pede atenção · 1 oculta" sobre um único cartão) e para o estado carregando/erro sem resumo; sem eles A1 e A3 voltam sem aviso. Converter em `CA-n` da F8 conforme a matriz (E2E 1280×800 e 375×667).

Gravidade, por severidade da regra do usuário: nenhum crítico, nenhum alto; A1 a A3 médios, A4 e A5 baixos. Marquei todos como "recomendado" porque o formato do bloco só tem bloqueante ou recomendado e nenhum impede a release.

## Acessibilidade (WCAG 2.2 AA), tudo `lido`

- 2.5.8 alvo mínimo: o link mantém a classe `alvo`; ao ficar mais longo (A1) pode quebrar em 2 linhas, o que não reduz a altura do alvo. OK.
- 1.4.1 uso de cor: o resumo é texto, não só cor. OK.
- 1.4.3 contraste do resumo (`text-texto-2` sobre `bg-fundo`): não medido; depende dos tokens. Pedir ao QA a medição com `@axe`.
- 2.4.11 foco não obscurecido: sem alteração de fixação; Operacional e Sustentação seguem não fixos. OK.
- 4.1.3 mensagens de status: a contagem muda quando se oculta/mostra métrica sem anúncio; aceitável porque a ação já tem seu próprio retorno (H1 da F1). Sem ação.

## Delta E2.716 (head 18c39f8)

Revisado: `feature/ux-indice-com-resumo`, head 18c39f85a274d9ba2eeded665ee990bfc34c3a71 (lido em `.git/refs/heads` da worktree), arquivos `IndiceDeSecoes.tsx`, `AtencaoFluxo.tsx`, `VisaoSustentacao.tsx`, `indice.test.tsx`. Leitura só; nada executado (itens de acessibilidade `lido`).

| Achado | Resultado | Evidência (lido) |
|---|---|---|
| A1 sujeito da contagem | Resolvido | `resumoDaSecao` (IndiceDeSecoes.tsx:20-31): "1 métrica pede atenção", "2 métricas pedem atenção", "1 métrica oculta"; teste indice.test.tsx:58-67 |
| A2 separação das entradas | Resolvido | `<ul>`/`<li>` dentro do `<nav>`, `gap-x-4`, resumo entre parênteses em `text-texto-2`, sem "·" (IndiceDeSecoes.tsx:68-82); teste de lista em indice.test.tsx:89-94 |
| A3 carregando/erro sem resumo | Resolvido | `useItensPublicados` devolve `publicados: null` fora de ok/parcial; `IndiceSemanal` (AtencaoFluxo.tsx:46-59) e `VisaoSustentacao.tsx:57-62` passam esse valor; `atencao === null` suprime resumo e ocultas (IndiceDeSecoes.tsx:72-73); teste indice.test.tsx:96-111 |
| A4 "ponto médio" no nome acessível | Resolvido | não há mais "·"; o nome do link é "Tempo (1 métrica pede atenção)", assertado em indice.test.tsx:71 |
| A5 testes | Resolvido em parte | há teste de oculta com atenção em cartões diferentes e de atenção nula; falta o caso do mesmo cartão (ver A6) |

Apontamento segue sem resumo e fixo (`ApontamentoPage.tsx:168`, `atencao` omitido): inalterado, atende.

Veredito do delta: aprovada. Resta 1 recomendado menor, que não bloqueia.

## Achados

- A6 (recomendado) web/src/features/operacional/indice.test.tsx:129 · o comentário diz "um cartão que pede atenção e está oculto", mas o teste põe atenção em o7 e oculto o10 (cartões diferentes). Cobrir o mesmo cartão (atenção e oculto em o10) e deixar claro o que o resumo diz, para A1 não voltar sem aviso.

## Melhoria vista

nenhuma
