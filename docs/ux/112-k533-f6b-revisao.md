# Revisão de UX da F6b (K-533): busca e cartão de lista no catálogo da Ajuda

Escopo: E1.299. Branch `feature/ux-catalogo-busca`, base `f443f5f3` (revisar-sha do brief). Itens do brief: texto do campo "Buscar por nome ou pergunta", estado sem resultado, cartão de lista no celular, coluna Pergunta, e o desvio do CA-5 da Ajuda.

Método: tudo `lido` (código e testes em `web/src/features/catalogo/` e `ajuda/`, e2e só lido); nenhuma medição de ferramenta (contraste, leitor de tela e alvo de toque ficam para o QA com `@axe`). Sem Bash nesta rodada: não rodei teste nem `forge-check`. Limite: `docs/ux/110-k074-k075-fatias.md` (F6 e P11) existe só em `origin/develop` do back e não está na worktree; revisei contra o que o brief e a revisão da F6a (`110-k074-f6a-revisao.md`) citam da F6, não contra o texto literal da P11. Se a P11 tiver redação própria do campo ou da mensagem vazia, o Jarvis confere.

## Veredito

Aprovada, sem achado crítico ou alto. Um achado médio (foco perdido ao limpar; resolvido na revalidação E1.368 abaixo) e quatro baixos. O desvio do CA-5 está decidido abaixo: permitido, só dentro do catálogo; não é preciso tirar a coluna Pergunta.

## Decisão do desvio do CA-5 da Ajuda

Permitir a palavra "distribuição" (e "desvio", "quantil") dentro do catálogo; manter a regra para o resto da Ajuda.

- Por quê (lido): a única ocorrência real é a pergunta de `catalogo-metricas.ts:267` ("...e essa distribuição está mudando?"), que é a pergunta que o próprio painel já mostra (`OperacionalPage.tsx:43` usa "distribuição de tempo"). Mostrar no catálogo outra redação que o painel mudaria quebra o reconhecimento (Nielsen: correspondência e consistência). A regra do CA-5 existe para o texto explicativo dos percentis, não para citar a pergunta de uma métrica.
- Coluna Pergunta fica: é o que justifica a busca "por nome ou pergunta"; sem ela a pessoa buscaria por texto que não vê (reconhecer em vez de lembrar).
- Condição: o teste de `AjudaPage.test.tsx:26-30` já limita a exceção ao `#catalogo`; mantenha assim. Recomendo registrar o desvio no cabeçalho do CA-5 da especificação (a exceção é só a pergunta literal da métrica no catálogo).

## O que está certo (lido)

- Campo: rótulo visível "Buscar por nome ou pergunta" (`label` envolvendo o `input type="search"`), diz exatamente o que é buscado; `autoComplete="off"`; largura total no celular (`max-sm:w-full`); classe `alvo`.
- Busca sem acento e sem maiúscula (`normalizar`, NFD), combina com Painel e Grupo; a contagem `role="status"` ("N de M linhas") acompanha e anuncia sem mover o foco (CA-1 a CA-3 testados).
- Sem resultado: diz o que aconteceu, ecoa o termo (React escapa; sem injeção), dá a saída ("Limpar busca e filtros") com verbo de ação e nomeando o que limpa; o caso só de filtros usa texto próprio. Tom cordial, sem culpar.
- Celular: lista (`ul` com nome acessível, `li` por métrica), ordem nome e código, anotação, pergunta, metadados, link; sem tabela de 9 colunas e sem rolagem horizontal; o ponto de corte (639 px) coincide com o breakpoint de 640. Link "Ir ao painel de {nome}, código {código}" mantém o nome antes do código (A5 da F6a).
- Tabela: coluna Pergunta entra na legenda; `TabelaDados` já rola com `tabindex=0` e primeira coluna fixa.

## Achados

- U1 (médio) `CatalogoPage.tsx:108-118` · Foco perdido ao limpar: o botão "Limpar busca e filtros" some quando a lista volta (o bloco vazio é desmontado), e o foco cai no `body`; quem usa teclado ou leitor de tela recomeça do topo da página. Correção: ao limpar, devolver o foco ao campo de busca (`ref` no input; `focus()` no clique). WCAG 2.4.3 (lido).
- U2 (baixo) `CatalogoPage.tsx:97-99` · A contagem diz "linhas" (67), mas o texto de abertura fala em 64 métricas (a espera invisível tem quatro linhas): a pessoa lê "5 de 67 linhas" sem saber o que é linha. Correção sugerida: "5 de 67 itens" ou nota curta de que a espera invisível aparece uma vez por nível. Cosmético, sem bloqueio.
- U3 (baixo) `CatalogoPage.tsx:137-139` · O cartão junta painel, grupo, fonte e situação dos dados numa linha só, em `text-xs` (12 px), sem rótulos; "Núcleo" e "Complementar" soltos não dizem o que são, e a granularidade da tabela não aparece no cartão. Correção: rótulos curtos ("Dados: Real") ou subir para `text-sm`; incluir a granularidade se for informação de decisão. Contraste de `text-texto-2` em 12 px a medir pelo QA.
- U4 (baixo) `CatalogoPage.tsx:123` · A lista do celular tem o mesmo nome acessível da região ("Catálogo de métricas"); o leitor anuncia o mesmo nome duas vezes. Correção: "Lista de métricas" ou `aria-label` com a contagem.
- U5 (baixo) `CatalogoPage.tsx:101-107` · A mensagem vazia não tem `role` próprio; o anúncio depende só da contagem ("0 de 67 linhas"), que não explica a causa. Correção opcional: pôr a mensagem dentro de `role="status"` ou aceitar a contagem como anúncio suficiente (QA com leitor de tela decide).

## Revalidação (E1.368, 2026-11-22)

Método: `lido` (código e teste da worktree `front-f6b`, branch `feature/ux-catalogo-busca`). Esta rodada não tinha Bash: não conferi `uptime`, não rodei teste nem `forge-check`, e não li o hash do último commit.

- U1 (médio): resolvido (`lido`). `CatalogoPage.tsx:31` cria `campoBusca` (`useRef`), `:62` liga o ref ao `input type="search"` e `:116` chama `campoBusca.current?.focus()` no clique de "Limpar busca e filtros", junto com os três resets (`:113-115`). O campo nunca é desmontado, então o `focus()` vale mesmo antes da nova renderização. WCAG 2.4.3 atendido.
- Teste (`lido`, não executado): `catalogo.test.tsx:281-285` clica em "Limpar busca e filtros" e afirma painel `todos`, grupo `Todos`, busca vazia e `searchbox` com `toHaveFocus()`; depois afirma a contagem total e a tabela de volta.
- Delta sem piora (`lido`): rótulo visível, `autoComplete="off"`, classe `alvo`, mensagem vazia, cartão de lista, link com nome antes do código e legenda da tabela seguem como na revisão. Nenhuma regressão encontrada.
- U2 a U5 (baixo): continuam abertos, sem mudança no código ("linhas" na contagem em `:100`, cartão em `text-xs` sem rótulos em `:138-141`, `aria-label` repetido em `:126`, mensagem vazia sem `role` em `:104`). Não bloqueiam; seguem como sugestão.
- Veredito: aprovada; sem achado aberto de severidade média ou superior. Pendente do QA: executar o teste de foco e medir com `@axe`.

## Respostas às perguntas do brief

1. Texto do campo: adequado, descreve o que se busca; sem placeholder, o que é correto (rótulo visível basta).
2. Estado sem resultado: adequado; falta só o retorno de foco (U1).
3. Cartão no celular: cumpre a T10 e a F6b; refinamentos de legibilidade em U3.
4. Coluna Pergunta: mantida; desvio do CA-5 permitido só no catálogo (seção acima).

## Roteiro rápido para o QA (não substitui medição)

1. 375x667: sem tabela nem rolagem horizontal; buscar "idade"; contagem muda e o foco não sai do campo.
2. Buscar "zzzxyz": mensagem com o termo; Tab até "Limpar busca e filtros"; ativar e verificar onde fica o foco (U1).
3. Medir com `@axe`: contraste do `text-xs text-texto-2` nos cartões, alvo do link e do campo, nome duplicado da lista (U4).
4. Buscar "distribuição": só o catálogo mostra a palavra; o resto da Ajuda continua sem ela.
