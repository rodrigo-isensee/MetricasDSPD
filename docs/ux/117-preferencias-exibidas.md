# Preferências: marcar o que fica no painel e o que vai para Métricas complementares (para todos)

Pedido 117 · E1.1 (discovery, ux-designer) e ajuste mínimo da E1.2 (software-architect, 2026-11-26) · estado: **ajustada à decisão
P-117-1; aguardando as perguntas P-117-2 a P-117-4** do plano técnico (`docs/architecture/117-preferencias-exibidas.md`, seção 7).

**Decisão do dono P-117-1 (26/11 12:23):** o protótipo anterior não foi aprovado. Ele quer só uma marcação simples por métrica
na aba Preferências: aparece no painel (padrão) ou fica escondida dentro de Métricas complementares; vale **para todos**
(definida uma vez, guardada no servidor); sem seletor por pessoa e sem etiqueta "Escolha sua".

Protótipo anterior: `docs/ux/prototipos/117-preferencias/` — **não aprovado** (P-117-1); fica só como registro (P-117-5).

## 1. O que existe hoje (lido no front, develop a8f62b82, worktree front-115-k661)

- **Aba Preferências** (`web/src/features/preferencias/PreferenciasPage.tsx`): um grupo (fieldset) por painel (Operacional, Operacional · Sustentação, Tático, Estratégico). Cada métrica é **uma caixa de marcar**: marcada = visível, desmarcada = oculta. Contador por painel, "Marcadores de métricas ocultas", "Restaurar padrão" com Desfazer e "Salvo neste navegador". Aplica na hora.
- **Bloco Métricas complementares** (`features/complementares/MaisMetricas.tsx`): `<details>` recolhido, "Mais métricas deste painel · N complementares", montado só quando aberto.
- **Núcleo x complementar é fixo no catálogo** (`packages/contratos/src/cartoes.ts`, campo `grupo`).
- **Ligar/desligar fica no navegador** (`localStorage`, só os ocultos). Isso **não muda**: continua pessoal.
- **Núcleo é montado à mão em cada página**; o plano técnico passa a montagem para um registro (D5).

## 2. Empatia e 3. Definição

Sem mudança de fundo. Definição ajustada pela P-117-1: quem cuida dos painéis (o dono) precisa **decidir uma vez, para todos,
se cada métrica aparece no painel ou fica guardada em Métricas complementares**, porque o que é central para o DSPD nem sempre é
o núcleo do briefing.

## 4. Ideação

As alternativas A a D da E1.1 (seletor por linha, três opções, duas listas, arrastar) **saíram**: o dono pediu uma caixa simples.
Fica uma alternativa: **uma caixa por métrica**, "Em Métricas complementares", ao lado da caixa pessoal que já existe.

## 5. Proposta (ajustada)

- Em cada métrica, além da caixa pessoal que já existe (ligada/desligada, "neste navegador"), **uma caixa "Em Métricas
  complementares"**, marcada = fica escondida dentro de Métricas complementares; desmarcada = aparece no painel.
- A caixa vale **para todos**; o texto do painel do grupo diz isso: "Onde cada métrica aparece vale para todos."
- Quem pode marcar depende da P-117-4 (plano, seção 4):
  - opção B (recomendada): as caixas começam bloqueadas; o botão "Editar para todos" pede o código de edição uma vez por aba;
  - opção A: as caixas aparecem bloqueadas, com "Para mudar, peça ao time."
- Valor inicial: igual ao painel de hoje (núcleo desmarcado, complementares marcadas), pela P-117-3 recomendada.
- No painel: núcleo marcado aparece dentro de Métricas complementares, na seção do seu título de origem; complementar
  desmarcada aparece no painel, num bloco logo antes de Métricas complementares, agrupada pelo título da sua seção.
- Percepção de valor (PV1): sem caixa (P-117-2).

### O que saiu da E1.1 (P-117-1)
- Seletor "Onde aparece" (No painel / Em Métricas complementares) e a marca "(padrão)" nas opções: troca por uma caixa.
- Etiqueta "Escolha sua" e qualquer marca de diferença do padrão.
- Escolha por pessoa ou por navegador para o lugar (o "Salvo neste navegador" vale só para ligar/desligar).
- Seções do painel "Movidas por você" e "Escolhidas por você" (não há "você": vale para todos).
- Linhas "Nenhuma métrica está no painel pelas suas preferências" e "Nenhuma métrica em Mais métricas pelas suas preferências".
- Novo contador "N no painel · M em Métricas complementares · K desligadas" (o contador de hoje fica, contando pelo lugar).
- "Restaurar padrão" e "Desfazer" devolvendo posições (eles continuam só para o ligar/desligar pessoal).
- Seletor desabilitado com "Ligue a métrica para escolher." (a caixa de lugar não depende da caixa pessoal).

## 6. Perguntas ao dono

As perguntas P1 a P3 da E1.1 foram respondidas ou substituídas: P1 pela P-117-1 (para todos). P2 e P3 voltam no plano técnico
como P-117-3 (valor inicial) e P-117-2 (só a posição muda; PV1 fora), com a P-117-4 (quem pode mudar) antes delas.

## 7. Especificação (ajustada)

### Objetivo
Na aba Preferências, marcar uma vez, para todos, se cada métrica aparece no painel ou fica dentro de Métricas complementares.

### Fluxo
1. Abre Preferências. Em cada métrica vê a caixa pessoal (como hoje) e a caixa "Em Métricas complementares" (para todos).
2. (opção B) Clica "Editar para todos", informa o código; as caixas de lugar ficam editáveis nesta aba.
3. Marca ou desmarca: grava no servidor; aparece "Salvo para todos" e o anúncio "<Métrica> agora fica em Métricas complementares." ou "... agora aparece no painel.".
4. Outras pessoas veem a mudança ao abrir ou recarregar o painel.
5. Erro ao salvar: a caixa volta ao valor anterior e aparece "Não foi possível salvar para todos. Tente de novo."
6. Código errado: a caixa volta, as caixas bloqueiam de novo e aparece "Código de edição incorreto."
7. Outra pessoa mudou antes: a marcação é relida e aparece "A marcação mudou enquanto você editava. Confira e marque de novo."

### Tela: linha de métrica (375 px)
```
[x] Tempo de ciclo (O3)              <- caixa pessoal, como hoje
    [ ] Em Métricas complementares   <- vale para todos
```
Componentes: caixa nativa com rótulo visível, `Botao` para "Editar para todos", diálogo Radix para o código, região
`role=status` existente. Estados: carregando (esqueleto atual) | erro de leitura (caixas no valor do catálogo e bloqueadas, com
"Não foi possível ler onde cada métrica aparece.") | bloqueada | editável | salvando | salvo | erro.

### Microcopy
- Caixa: "Em Métricas complementares". Texto do grupo: "Onde cada métrica aparece vale para todos."
- Botão: "Editar para todos". Diálogo: título "Código de edição"; campo "Código"; botões "Liberar" e "Cancelar".
- Opção A: "Para mudar, peça ao time."
- Status: "Salvo para todos." / erros do fluxo 5 a 7.

### Necessidades de dados
`GET /exibicao` (marcação vigente) e, na opção B, `PUT /exibicao` com o código no cabeçalho. Guarda por painel o lugar de cada
métrica marcada; sem o campo, vale o catálogo. Nenhum dado de pessoa; nada entra em cálculo nem em alerta.

### Critérios de aceite
- `CA-1` QUANDO a caixa "Em Métricas complementares" de uma métrica está marcada O SISTEMA DEVE mostrar a métrica dentro de Métricas complementares e não no painel, para qualquer pessoa.
- `CA-2` QUANDO a caixa está desmarcada O SISTEMA DEVE mostrar a métrica no painel, fora de Métricas complementares.
- `CA-3` (opção B) QUANDO a pessoa informa o código correto em "Editar para todos" O SISTEMA DEVE liberar as caixas de lugar só nesta aba, sem gravar o código em armazenamento do navegador.
- `CA-4` (opção B) SE o código estiver incorreto ENTÃO O SISTEMA DEVE desfazer a marcação, bloquear as caixas e exibir "Código de edição incorreto."
- `CA-5` ONDE nada foi marcado O SISTEMA DEVE mostrar o painel como hoje (núcleo no painel, complementares em Métricas complementares).
- `CA-6` A caixa pessoal (ligada/desligada) DEVE continuar como hoje; métrica desligada pela pessoa não aparece em lugar nenhum, qualquer que seja a marcação.
- `CA-7` QUANDO uma métrica de núcleo está em Métricas complementares O SISTEMA DEVE continuar contando-a em "Pede atenção", e o link "Ver" da faixa DEVE abrir Métricas complementares e levar o foco ao cartão (sujeito à P-117-2).
- `CA-8` QUANDO a marcação é gravada O SISTEMA DEVE anunciar por `role=status` "<Métrica> agora fica em Métricas complementares." ou "... agora aparece no painel." sem mover o foco.
- `CA-9` SE a gravação falhar ENTÃO O SISTEMA DEVE devolver a caixa ao valor anterior e exibir "Não foi possível salvar para todos. Tente de novo."
- `CA-10` SE outra gravação aconteceu antes ENTÃO O SISTEMA DEVE reler a marcação e exibir "A marcação mudou enquanto você editava. Confira e marque de novo."
- `CA-11` A Percepção de valor (PV1) NÃO DEVE ter a caixa de lugar.
- `CA-12` A tela DEVE ser operável só pelo teclado, com rótulo visível em toda caixa, alvo de pelo menos 44 px, sem rolagem horizontal a 375 px e sem depender só de cor para bloqueada ou marcada.

### Acessibilidade (WCAG 2.2 AA)
Caixas nativas com `<label>`; estado bloqueado explicado por texto ligado por `aria-describedby`; diálogo com título e
descrição, foco preso e devolvido ao botão; anúncio na região `status` existente.

## 8. Validação

Sem protótipo novo: a mudança é uma caixa por linha sobre a tela que já existe. O dono valida no ambiente de homologação depois
do F8 (roteiro do QA).
