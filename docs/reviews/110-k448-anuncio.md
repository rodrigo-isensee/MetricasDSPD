---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k448-anuncio
commit: c872736e13d7fcbf85a551a20cddbd7fd0d9e354
parecer: aprovado
revisor: tech-lead
data: 2026-11-20
---

# Code review: K-448 do front, o Ocultar repetido volta a ser anunciado (E2.634)

Intervalo `ff2897e7...c872736e` do repositório do front (1 commit, `c872736` `fix(web): limpa o anúncio ao mostrar no lugar, para o Ocultar repetido ser anunciado de novo (K-448)`, 2 arquivos, +24 −0). Lido só com `git diff`, `git log`, `git rev-parse` e `grep`. A branch sai da F2 aprovada (`ff2897e`).

Ferramentas citadas, sem refazer: o `pronto` é do autor. O repositório do front não tem CI com jobs (parecer `110-front-k424.md`): não há CI de head para citar. Neste review não rodei `pnpm` (restrição do brief); a conferência do teste é por leitura.

## O que conferi

- **Correção.** `web/src/features/preferencias/ProvedorPainelPreferencias.tsx:140`: o `mostrarNoLugar` chama `setAnuncio('')` antes do `persistirId`. Como o Mostrar e o Ocultar seguinte são cliques distintos, cada um com sua renderização, a região `role="status"` (`:186`) passa por vazio entre os dois textos iguais, e o leitor de tela volta a anunciar. O Mostrar no lugar não perde anúncio: a confirmação dele é o foco no título do cartão (`foco.current = { tipo: 'id', id }`), que não mudou.
- **Nenhum outro anúncio ficou mudo.** O único escritor da região `anuncio-preferencias` é o `ocultar` (`:130`), que segue igual: o texto do Ocultar do cartão continua, e os dois testes que o fixam (`preferencias.test.tsx:272` e `:327`) não leem a região depois do Mostrar. Mostrar todas (`FaixaOcultas.tsx:22`, `BotaoMetricas.tsx:112`) nunca escreveu nessa região, e o diff não as toca. Restaurar padrão fica em `/preferencias` (`PreferenciasPage.tsx:83`), com região própria (`:180`), fora do provedor do painel e fora do diff.
- **O teste falharia sem a limpeza.** `web/src/features/preferencias/provedores.test.tsx:110`: oculta `o2`, guarda o texto, usa o Mostrar no lugar e afirma `toBeEmptyDOMElement()` na região (`:126`); sem o `setAnuncio('')`, a região guarda o texto do primeiro Ocultar e essa linha reprova. A última afirmação, sozinha, passaria com o defeito (o texto é o mesmo); quem prova a correção é a do meio, e ela está lá.
- **Regras invioláveis.** O diff não toca em cálculo, dado de pessoa, credencial nem mistura de BM com AC. Tamanho: 3 linhas de código (1 de comportamento, 2 de comentário), um comportamento.

## Achados

- A1 (recomendado) web/src/features/preferencias/ProvedorPainelPreferencias.tsx:134 · Mesma classe por outros caminhos: Ocultar o2, depois Mostrar todas (ou Mostrar da faixa, caixa Métricas, Mostrar da seção) e Ocultar o2 de novo gera o mesmo texto, sem limpeza entre eles, e o leitor não relê. Cartão novo; fora do K-448.

## Pendente

- `pendente:` CI do repositório do front, já registrado no parecer `110-front-raiz.md`. A medida deste head é só a do autor.

## Pode seguir?

Sim, no head `c872736e`. O A1 vira cartão depois do merge.
