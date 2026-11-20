# Revisão de UX da F6a (K-074): catálogo como seção da Ajuda

Escopo: E2.543. Branch revisada: `feature/ux-catalogo-na-ajuda`, head 8ac29e3c. Contra a fatia F6 de `docs/ux/110-k074-k075-fatias.md`, só a parte F6a (posição, título, descoberta, `/metricas` com foco, anúncio na chegada). Fora: busca por nome e pergunta e o cartão de lista no celular (F6b).

Método: tudo abaixo é `lido` (pelo código); nenhuma medição de ferramenta (leitor de tela e contraste ficam para o QA com `@axe`).

## Veredito
Aprovada para seguir, sem achado bloqueante. A saída do menu e o redirecionamento cumprem a fatia. Há 5 recomendações, a primeira (descoberta) a mais importante.

## O que está certo (lido)
- Menu: `DESTINOS` (`app/rotas.ts`) não tem mais "Catálogo de métricas"; a navegação global e o menu móvel não listam `/metricas`.
- `/metricas` continua abrindo: `RedirecionaCatalogo` faz `Navigate to="/ajuda#catalogo" replace`; o `replace` evita laço no Voltar; destino fixo e interno.
- Foco: `useFocoDeRota` (AppShell 41-60) trata o hash; como o destino tem hash, o foco ao h1 não dispara (linha 30), e o segundo efeito rola e foca `#catalogo`. A tentativa repetida (40 × 50 ms) cobre a Ajuda carregada por `lazy`. Carga direta em `/metricas` também funciona (o redirecionamento muda a localização depois do primeiro efeito).
- Título mantido ("Catálogo de métricas", mesmo rótulo do antigo item de menu): reconhecimento preservado (H2 de Nielsen). Hierarquia h1 (Ajuda) > h2 > sem salto de nível.
- A seção é alvo de foco programático correto (`tabIndex={-1}`, `outline-none` como as demais âncoras da Ajuda).

## Achados

- A1 (recomendado) web/src/features/ajuda/AjudaPage.tsx:108 · Descoberta: o catálogo saiu do menu e ficou no meio de uma página longa (depois do glossário), sem índice, sem menção no texto de abertura nem link no rodapé; quem não chega por `/metricas` não sabe que existe. Adicione "Nesta página" com âncoras (inclui #catalogo) no topo.
- A2 (recomendado) web/src/features/ajuda/AjudaPage.tsx:31 · A pergunta do cabeçalho ("regras de uso, leitura dos números e mudanças de critério") e o comentário da linha 22 não citam o catálogo, que agora é a maior parte da página. Inclua "e o catálogo de métricas" (e no rodapé, Rodape.tsx:23, um link "Catálogo de métricas" para /ajuda#catalogo).
- A3 (recomendado) web/src/features/catalogo/CatalogoPage.tsx:23 · Anúncio na chegada: o foco cai num `section` sem nome acessível (não vira região) e, em chegada por redirecionamento, não há aviso de que a página mudou. Dê `aria-labelledby` apontando ao h2 (id no h2), para o leitor falar "Catálogo de métricas".
- A4 (recomendado) web/src/features/ajuda/AjudaPage.tsx:108 · Posição: a tabela de 8 colunas e muitas linhas empurra "Mudanças de critério" (alvo de `/ajuda#criterios`, usado pelo AvisoCriterio) para muito abaixo. Mova o catálogo para depois de "Mudanças de critério" (antes de "Sobre os dados"), ou garanta o índice de A1.
- A5 (recomendado) web/src/features/catalogo/CatalogoPage.tsx:96 · O texto só para leitor de tela do link repete o código ("Ir ao painel de O2"); a fatia F3 pede nome antes do código. Use o nome da métrica seguido do código entre parênteses no `sr-only`.

Observação sem gravidade de bloqueio (corrigir junto): AjudaPage.tsx:109 tem `id="criterios"tabIndex={-1}` sem espaço entre atributos; é válido, mas o formatador do projeto tende a reclamar. Rodar o formato antes do envio.

## Rerevisão no head 8f429234 (E2.553)

Método: `lido` (código); sem medição de ferramenta. Head conferido em `.git/refs/heads/feature/ux-catalogo-na-ajuda` = 8f4292341a5aa1ce62b134f51f7549212eff733f.

| Achado | Estado | Evidência (lido) |
|---|---|---|
| A1 índice | resolvido | AjudaPage.tsx 14-21 (INDICE com 6 âncoras: regras, percentis, resumo, glossario, catalogo, criterios) e 45-56 (`nav aria-label="Nesta página"`, links `#id`, classe `alvo`); os seis ids existem como `section` com `tabIndex={-1}` |
| A2 cabeçalho e rodapé | resolvido | AjudaPage.tsx 40 cita "catálogo de métricas"; Rodape.tsx 26-28 link para `/ajuda#catalogo` |
| A3 nome acessível | resolvido | CatalogoPage.tsx 25 `aria-labelledby="catalogo-titulo"` e 29 `id` no h2 |
| A4 posição | resolvido | `SecaoCatalogo` (129) agora antes de "Mudanças de critério" (130) e "Sobre os dados"; mais o índice |
| A5 sr-only | resolvido | CatalogoPage.tsx 103-106: "Ir ao painel de {nome}, código {código}" (nome antes do código) |
| espaço em `id="criterios"` | resolvido | AjudaPage.tsx 130 |

Pergunta do brief: a pessoa acha o catálogo sem o menu? Sim, por quatro caminhos: link "Catálogo de métricas" no rodapé de toda tela, "Ajuda" no menu e, nela, a pergunta do cabeçalho e o índice "Nesta página" no topo, além do `/metricas` antigo, que redireciona.

Resíduos (sem gravidade de bloqueio, ficam para o QA ou a F6b): o comentário JSDoc da linha 31 ainda lista só "regras de uso, como lemos os números, fontes, glossário e mudanças de critério", sem o catálogo; os links do rodapé não têm a classe `alvo` (alvo de toque 24 px a medir com `@axe`/QA); o catálogo ainda fica depois do glossário, então "Mudanças de critério" segue longe do topo (mitigado pelo índice).

Veredito: A1 a A5 resolvidos; aprovada.

## Roteiro rápido para o QA (não substitui medição)
1. Abrir `/metricas` direto e por link: URL termina em `/ajuda#catalogo`, foco na seção, Voltar não retorna a `/metricas`.
2. Com leitor de tela: ao chegar, ouvir o nome da seção (depende de A3).
3. Menu a 1280 e a 375 sem item de catálogo; "Ajuda" visível nos dois.
4. Filtros Painel e Grupo mudam a contagem anunciada (`role="status"`) sem mover o foco.
