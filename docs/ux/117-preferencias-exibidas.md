# Preferências: escolher o que fica no painel e o que vai para Métricas complementares

Pedido 117 · etapa E1.1 (discovery) · estado: **aguardando o dono** (protótipo e 3 perguntas abaixo). Nada aqui está validado.

Protótipo: `docs/ux/prototipos/117-preferencias/index.html` (tela Preferências) e `painel.html` (efeito no painel). Abrir direto no navegador, sem build.

## 1. O que existe hoje (lido no front, develop a8f62b82, worktree front-115-k661)

- **Aba Preferências** (`web/src/features/preferencias/PreferenciasPage.tsx`): um grupo (fieldset) por painel (Operacional, Operacional · Sustentação, Tático, Estratégico). Cada métrica é **uma caixa de marcar**: marcada = visível, desmarcada = oculta. Dentro do painel as caixas ficam em colunas: seções do núcleo, "Complementares" e (só Sustentação) "Percepção de valor". Contador por painel: "X de Y do núcleo e Z de W complementares visíveis". Há ainda "Marcadores de métricas ocultas" (mostrar/esconder), "Restaurar padrão" com diálogo e Desfazer sem prazo, e "Salvo neste navegador". Aplica na hora, sem botão Salvar.
- **Bloco Métricas complementares** (`features/complementares/MaisMetricas.tsx`): `<details>` recolhido, "Mais métricas deste painel · N complementares", montado só quando aberto. O texto interno diz que complementares "não entram em 'Pede atenção' e não têm meta própria".
- **Núcleo x complementar é fixo no catálogo** (`packages/contratos/src/cartoes.ts`, campo `grupo`: `nucleo | complementar | percepcao`). A pessoa só consegue ligar/desligar; não consegue mudar o grupo.
- **Onde fica guardado hoje**: `localStorage` do navegador, chave `metricas-dspd:preferencias:v1`, formato `{versao:1, paineis:{<painel>:{ocultar:[ids]}}}` (guarda só o que está oculto; métrica nova aparece sozinha). O mesmo arquivo já prevê a porta `FontePreferencias` com implementação futura por conta (`GET/PUT /me/preferencias-metricas`, SSO) sem mudar a tela. Ajustes da visita (ocultar no próprio painel) e a abertura do bloco ficam só em memória. "Esconder marcadores" tem chave própria.
- **Núcleo é montado à mão em cada página**; complementares vêm de um registro (`registro.tsx`). Mover uma métrica entre os dois lugares é, para o front, mexer nessa montagem (assunto da E2/arquiteto, não decidido aqui).
- Fora da escolha: **Percepção de valor (PV1)** tem seção própria e visível; proponho deixá-la de fora (hipótese, ver P3).

## 2. Empatia (hipóteses; não há pesquisa nova)

- **Pessoa que lê painéis** (time, coordenador, gerente), no computador e às vezes no celular, uso diário a semanal. Dor: o que é "núcleo" para o briefing nem sempre é o que ela consulta; hoje só pode esconder, e esconder deixa marcador/contagem, enquanto o que ela quer é "tirar do caminho, mas ao alcance". Hipótese: complementares recolhidos servem como "gaveta", e a pessoa quer decidir o que vai nela. `hipótese, não validada`.
- Dor inversa: uma complementar que a pessoa usa sempre fica atrás de um clique em "Mais métricas". Quer trazê-la ao painel.

## 3. Definição

Quem lê os painéis precisa **decidir, para cada métrica ligada, se ela aparece no painel ou na gaveta "Mais métricas"**, porque o que é central varia com o papel e hoje só dá para esconder.

Como podemos...
1. dar essa escolha sem dobrar o tamanho e a complexidade de uma tela que já é longa (4 painéis, 40 métricas)?
2. deixar claro que **desligar** (não aparece) é diferente de **mover para complementares** (aparece, recolhida)?
3. mostrar o efeito da escolha sem a pessoa ter de abrir o painel para conferir?
4. voltar ao padrão com segurança, incluindo o que foi movido?

Critério de sucesso (a medir no protótipo com o dono): mover uma métrica leva no máximo 2 ações e o efeito é verificável no painel; 0 confusão entre "desligar" e "mover" ao explicar a tela; tela usável a 375 px sem rolagem horizontal.

## 4. Ideação (alternativas)

| | Alternativa | Prós | Contras | Esforço |
|---|---|---|---|---|
| A | **Caixa "ligada" + seletor "Onde aparece" por linha** (escolhida) | Preserva o que existe (caixa); dois conceitos separados e rotulados; seletor nativo: acessível, teclado, compacto a 375 px | Mais um controle por linha (~40 linhas); precisa de dica quando a métrica está desligada | Médio |
| B | Estado único por métrica: 3 botões de opção (No painel / Complementar / Desligada) | Modelo mais simples (um estado só) | Troca a caixa atual por 3 opções por linha: ocupa muito no celular; muda um hábito já validado | Médio |
| C | Duas listas por painel (No painel / Em complementares) com botão "Mover" | Mostra o resultado direto, como o painel | Linhas pulam de lista ao mover (perde o foco, desorienta leitor de tela); mais JS; o "desligada" precisa de uma 3ª lista | Alto |
| D | Arrastar e soltar | Intuitivo no desktop | Inacessível por teclado sem alternativa; ruim no celular; esforço alto | Alto |

Impacto x esforço: A tem impacto alto com esforço médio; B impacto alto e esforço médio com mais risco de regressão; C e D, esforço alto sem ganho claro. **Escolhida: A**, e a linha **não muda de lugar** ao mover (agrupamos pelo padrão da métrica), com a etiqueta "Escolha sua" para mostrar o que difere do padrão.

## 5. Proposta (resumo)

- Por métrica: caixa "ligada" (já existe) + **"Onde aparece: No painel / Em Métricas complementares"**. O padrão de cada métrica é o grupo atual do catálogo, marcado "(padrão)" na opção.
- Seletor desabilitado enquanto a métrica está desligada, com a frase "Ligue a métrica para escolher."; a escolha fica guardada.
- Etiqueta "Escolha sua" quando difere do padrão.
- Contador por painel: "N no painel · M em Métricas complementares · K desligadas" (substitui "X de Y do núcleo e Z de W", que deixaria de fazer sentido).
- No painel: métrica de núcleo movida aparece em "Mais métricas" sob a seção **"Movidas por você"**; complementar promovida aparece em **"Escolhidas por você"**, logo antes de "Mais métricas". Quando "Mais métricas" fica vazia, vira só a linha "Nenhuma métrica em Mais métricas pelas suas preferências."
- "Restaurar padrão" também devolve as posições; o diálogo diz quantas desligadas e quantas movidas; o Desfazer devolve tudo.

## 6. Perguntas ao dono (uma por vez; `R-DECISAO`)

**P1. A escolha vale por pessoa ou para todos?** (a mais importante; define onde se guarda, E2)
- (a) Por pessoa/navegador, como as métricas desligadas de hoje; com o SSO passa a ser por conta. **Recomendo.** Mantém a promessa da tela ("ninguém vê") e não exige governança.
- (b) Para todos (uma configuração do time/DSPD). Dá um painel igual para todos, mas exige definir quem tem autoridade de mudar e uma tela de administração.
- (c) Os dois: padrão para todos + ajuste pessoal por cima. Mais completo e bem mais trabalho.

**P2. Qual o padrão de cada métrica?**
- (a) O de hoje: núcleo no painel, complementares em "Mais métricas". **Recomendo.** Nada muda para quem não escolher.
- (b) Outro padrão (o dono indica quais métricas começam em outro lugar).

**P3. Mover muda o que a métrica é?** Hoje complementares não entram em "Pede atenção" e não têm meta própria.
- (a) Só a posição na tela muda; alertas, metas e cálculo seguem iguais (o "Pede atenção" continua contando a métrica de núcleo mesmo movida). **Recomendo**, coerente com a regra de preferência ser só de interface e nunca entrar em cálculo ou alerta. A frase "não entram em Pede atenção" precisa então ser dita só para as complementares de origem.
- (b) Mover rebaixa/promove: núcleo movido perde alerta e meta; complementar promovida os ganha. Muda cálculo e alerta; contraria a regra citada, não recomendo.
- Junto, confirmar: **Percepção de valor (PV1)** fica fora da escolha (recomendo).

## 7. Especificação

### Objetivo
Em Preferências, para cada métrica ligada a pessoa escolhe se ela aparece no painel ou em Métricas complementares ("Mais métricas deste painel"); a escolha aplica na hora e vale como as demais preferências (ver P1).

### Personas / contexto de uso
Quem lê painéis (time, coordenador, gerente), computador e celular (375 px), diário a semanal. `hipótese`.

### Fluxo
1. Abre Preferências. Em cada painel vê cada métrica com "ligada" e "Onde aparece".
2. Muda o seletor de uma métrica ligada: aplica na hora; aparece "Salvo neste navegador" e um anúncio ("<Métrica> agora aparece em Métricas complementares.").
3. Abre o painel: a métrica está no lugar escolhido.
4. Desliga uma métrica: o seletor desabilita; a escolha de lugar fica guardada e volta ao religar.
5. Erro ao salvar: a escolha fica na tela e aparece "Não foi possível salvar suas preferências. Tente de novo." (igual ao de hoje).
6. "Restaurar padrão": diálogo com contagem; confirma; Desfazer sem prazo (igual ao de hoje, agora com as posições).

### Telas
#### Preferências de métricas
- Wireframe (375 px; a partir de 640 px o seletor fica na mesma linha):
```
[ ] Preferências de métricas
Suas escolhas ficam salvas neste navegador...
(Operacional)
 12 no painel · 7 em Métricas complementares · 0 desligadas
 No painel por padrão
 [x] Tempo de ciclo (O3)
     Onde aparece [No painel (padrão)      v]  
 Complementares por padrão
 [x] Eficiência de fluxo (O5)
     Onde aparece [Em Métricas complementares (padrão) v]
 [x] Origem da demanda (O14)
     Onde aparece [No painel v]  (Escolha sua)
 [ ] Tamanho das demandas (O8)   Ligue a métrica para escolher.
[Restaurar padrão] [Desfazer restaurar]   Salvo neste navegador
```
- Componentes: reaproveita o fieldset por painel, a caixa de marcar, `Botao`, o diálogo Radix de "Restaurar padrão" e a região `role=status`. Novo: seletor nativo rotulado e etiqueta "Escolha sua".
- Estados: carregando (esqueleto atual) | vazio (n/a: o catálogo é fixo) | erro (aviso de salvar, de versão mais nova, igual ao atual) | sucesso ("Salvo neste navegador") | sem permissão (n/a hoje; com conta, ver P1).
- Interações: seletor aplica na hora e grava; caixa desmarcada desabilita o seletor; Restaurar/Desfazer como hoje.
- Mensagens: ver Microcopy.

#### Painel (efeito)
- Núcleo no padrão: como hoje. Núcleo movido: em "Mais métricas", seção "Movidas por você". Complementar promovida: seção "Escolhidas por você" antes de "Mais métricas". Nenhuma no painel: linha informativa com link para Preferências. Nenhuma em "Mais métricas": só uma linha, sem o bloco recolhido.
- Cartões movidos mantêm o rótulo "Dados fictícios" quando `status=mock` e as notas atuais.

### Necessidades de dados
Lê e grava, por painel, além de `ocultar` (ids desligados): o conjunto de ids **com lugar diferente do padrão** (guardar só o que difere do padrão, como hoje se guarda só o oculto; métrica nova segue o padrão). Formato e versão do perfil são da E2/arquiteto, com compatibilidade para perfis já salvos (sem o campo = tudo no padrão) e para a regra de versão mais nova. Sem nenhum dado de pessoa; nada entra em cálculo.

### Microcopy
- Rótulo do seletor: "Onde aparece". Opções: "No painel", "Em Métricas complementares" (com " (padrão)" na que for a do padrão).
- Etiqueta: "Escolha sua". Seletor desabilitado: "Ligue a métrica para escolher."
- Contador: "N no painel · M em Métricas complementares · K desligadas".
- Anúncio: "<Métrica> agora aparece no painel." / "... em Métricas complementares."
- Diálogo: "Voltam ao padrão X métricas desligadas e Y métricas que você mudou de lugar."
- Painel: "Movidas por você", "Escolhidas por você", "Nenhuma métrica está no painel pelas suas preferências. Elas estão em "Mais métricas deste painel" ou desligadas."

### Critérios de aceite
- `CA-1` QUANDO a pessoa muda "Onde aparece" de uma métrica ligada para "Em Métricas complementares" O SISTEMA DEVE gravar a escolha, exibir "Salvo neste navegador" e, no painel, mostrar a métrica dentro de "Mais métricas" e não mais fora dele.
- `CA-2` QUANDO a pessoa volta a escolha para "No painel" O SISTEMA DEVE mostrar a métrica no painel, fora de "Mais métricas".
- `CA-3` ENQUANTO uma métrica está desligada O SISTEMA DEVE manter o seletor dela desabilitado e exibir "Ligue a métrica para escolher.", sem apagar a escolha de lugar.
- `CA-4` QUANDO a pessoa religa uma métrica O SISTEMA DEVE habilitar o seletor com a escolha de lugar guardada antes.
- `CA-5` ONDE nenhuma escolha foi feita O SISTEMA DEVE usar o padrão do catálogo (núcleo no painel; complementar em "Mais métricas"), com " (padrão)" na opção correspondente.
- `CA-6` QUANDO a escolha difere do padrão O SISTEMA DEVE exibir a etiqueta "Escolha sua" junto da linha (texto, não só cor).
- `CA-7` O SISTEMA DEVE mostrar por painel "N no painel · M em Métricas complementares · K desligadas", coerente com as escolhas.
- `CA-8` QUANDO a pessoa muda uma escolha O SISTEMA DEVE anunciar por região `role=status` "<Métrica> agora aparece <lugar>." sem mover o foco do seletor.
- `CA-9` QUANDO a pessoa confirma "Restaurar padrão" O SISTEMA DEVE devolver ao padrão as métricas desligadas e as movidas, e exibir "Desfazer" que devolve as duas, sem prazo, até a próxima mudança.
- `CA-10` SE a gravação falhar ENTÃO O SISTEMA DEVE manter a escolha na tela e exibir "Não foi possível salvar suas preferências. Tente de novo.", sem gravar.
- `CA-11` SE o perfil guardado vier de versão mais nova ENTÃO O SISTEMA DEVE manter o aviso atual e não sobrescrevê-lo.
- `CA-12` ENQUANTO o perfil guardado não tem posições (perfil anterior a esta entrega) O SISTEMA DEVE tratar tudo como padrão, sem perder as métricas desligadas já salvas.
- `CA-13` QUANDO a pessoa move uma métrica do núcleo para "Mais métricas" O SISTEMA DEVE mantê-la sob a seção "Movidas por você"; QUANDO promove uma complementar O SISTEMA DEVE mostrá-la sob "Escolhidas por você" antes de "Mais métricas".
- `CA-14` SE todas as métricas ligadas estão em "Mais métricas" ENTÃO O SISTEMA DEVE mostrar no painel a linha "Nenhuma métrica está no painel pelas suas preferências..." com link para Preferências.
- `CA-15` SE nenhuma métrica ligada está em "Mais métricas" ENTÃO O SISTEMA DEVE ocultar o bloco recolhido e mostrar só a linha informativa.
- `CA-16` A escolha DEVE alterar apenas a posição: valores, alertas, "Pede atenção", metas e cálculo permanecem idênticos aos do padrão (sujeito à resposta da P3).
- `CA-17` A tela DEVE ser operável só pelo teclado (caixa e seletor na ordem da leitura), com foco visível, rótulo visível em todo seletor e alvo de toque de pelo menos 44 px.
- `CA-18` A 375 px a tela NÃO DEVE ter rolagem horizontal; o seletor passa para baixo do nome da métrica.
- `CA-19` O SISTEMA DEVE respeitar `prefers-reduced-motion` e não depender só de cor para indicar "Escolha sua" ou desabilitado.
- `CA-20` A Percepção de valor (PV1) NÃO DEVE ter seletor "Onde aparece" (sujeito à P3).

### Acessibilidade (WCAG 2.2 AA; `lido` do protótipo, nada `medido`)
Seletor nativo com `<label for>`; desabilitado explicado por texto ligado por `aria-describedby`; anúncio em região `status`; diálogo com título e descrição; alvos de 44 px; foco visível por contorno de 3 px. Contraste dos tons do protótipo: `lido`, a medir pelo QA (`@axe`) no sistema real.

## 8. Validação (roteiro para o dono)

Abrir `index.html`.
1. Mova "Origem da demanda (O14)" para "No painel". Abra "Ver o painel Operacional de exemplo": onde ela aparece?
2. Mova "Tempo de ciclo (O3)" para "Em Métricas complementares". Onde está agora?
3. Desligue "Os três relógios do pedido (O9)". Dá para diferenciar de "mover"?
4. Clique em "Restaurar padrão", depois "Desfazer restaurar".
5. Reduza a janela a 375 px: continua legível?
6. Responda P1, P2 e P3.

Retorno do dono: **aguardando o usuário** (sem frase registrada).
