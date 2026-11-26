---
tipo: review
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-marcas-so-producao
commit: 0b43f47726d70d95cc0f1c5c06f1b220886bcf9d
parecer: aprovado
revisor: tech-lead
data: 2026-11-25
---

# Code review: marcas e avisos de mudança de critério só na produção (decisão 42a, E18.151)

Commits `e404e70` e `d811009` do repositório do front, sobre `9680140` (develop do front). Diff: 18 arquivos, +209 −15; código fora de teste e documentação com 34 linhas (`marcasCriterio.ts` +19, Dockerfile +3, cinco pontos comuns com 2 linhas cada), abaixo do teto H1 de 150; um comportamento só. O `Revisar-sha` do brief (`90ae659`) é um commit do repositório principal e não existe aqui; o `commit` acima é o head revisado na branch do front.

Conferido contra a decisão 42a do dono (pedido 113, 2026-11-25 10:22): na homolog as marcas e avisos de mudança de critério só somem da tela; o registro fica no código e volta na produção; a T2.6 segue valendo na produção.

## Conferência

- **Helper único.** `web/src/lib/marcasCriterio.ts` lê `VITE_MARCAS_CRITERIO` a cada chamada; só `ligada` (sem caixa nem espaços) mostra; padrão desligado. Aplicado em `SerieLinhas`, `AreaEmpilhada`, `SerieMensal`, `AvisoCriterio` e `Marcacoes` (`operacionais.tsx`), que cobrem os cartões que desenham marcas pelos componentes comuns (O3, O15, EI, tendências do resumo, `CartaoMetrica`).
- **Nenhum dado de métrica muda.** O diff não toca `data/`, contratos nem cálculo: o helper só filtra o que se desenha; `criterios.serie` e `criterios.janela` continuam chegando inteiros do servidor.
- **Página Dados intacta.** `MudancasCriterio.tsx` não passa pelo helper; `secoes-historico.test.tsx` roda com a chave desligada (padrão) e segue verde, listando o registro.
- **Aviso ao DevOps.** O comentário em `docker/web/Dockerfile:14` e o cabeçalho de `marcasCriterio.ts` dizem que a produção precisa do `--build-arg VITE_MARCAS_CRITERIO=ligada` antes de publicar; `web/.env.example` documenta a chave.
- **Testes antigos e e2e.** Os testes que cobrem o desenho das marcas ligam a chave no próprio arquivo (`vi.stubEnv` com `unstubAllEnvs`); os três builds do `playwright.config.ts` (mock, semente 7 e API) passam a chave ligada, testando a forma da produção.
- **Ferramentas.** `prettier --check` nos 17 arquivos `.ts`/`.tsx` do diff limpo; `tsc --noEmit` de `tsconfig.app.json` e `tsconfig.test.json` limpos; `eslint` com 2 erros no teste novo (A2).

## Testes e mutantes

Rodado no head, com 1 worker: `vitest run --maxWorkers=1` nos 9 arquivos de teste do diff mais `secoes-historico.test.tsx` e `o27.test.tsx` → 11 arquivos, 348 testes verdes. Sem pipeline de CI no MR deste projeto: nenhuma afirmação de CI verde.

Mutantes numa cópia por `git archive` em pasta do `mktemp -d` (`/tmp/claude-1000/tmp.lwCSA7vCqT`), contra `marcasCriterio.test.tsx`:

| Mutante                                               | Linha                  | Resultado         |
| ----------------------------------------------------- | ---------------------- | ----------------- |
| M1 `=== 'ligada'` → `!== 'desligada'` (padrão ligado) | `marcasCriterio.ts:13` | morreu (2 testes) |
| M2 guarda volta a `marcacoes.length === 0`            | `AvisoCriterio.tsx:21` | morreu            |
| M3 guarda volta a `itens.length === 0`                | `operacionais.tsx:70`  | morreu            |

## Sondas

- S1 · `o27.test.tsx:211` com a chave sem valor (padrão), resposta com a marca `criterio-2026-11-16-o27-causa-raiz-bug` · espera: sem "Critério desde" · obtido: o teste passa afirmando `Critério desde 16/11/2026.` na tela
- S2 · `o27.test.tsx` no head `0b43f47`, caso `sem a chave` com a mesma marca da S1 · espera: sem "Critério desde" · obtido: verde, e o mutante M6 (guarda tirada) o derruba

## Primeira rodada (head `d811009`, reprovado)

- A1 (era bloqueante) `CartaoO27.tsx:124`: "Critério desde" com a chave desligada (S1). Resolvido em `0b43f47`.
- A2 (era bloqueante) `marcasCriterio.test.tsx:84` e `:111`: dois erros de eslint. Resolvido em `0b43f47`.
- A3 e A4 (eram recomendados): exportação, nota "Versão vigente desde" do Apontamento e data da quebra do PV1. A decisão do time (pedido 113, Histórico 2026-11-25 13:59, leitura da 42a) mandou passar todos pelo helper; aplicado em `0b43f47`.
- A5 (era recomendado) `CartaoMetrica.tsx:451`: `div` vazio. Resolvido em `0b43f47`, sem teste (A7).

## Revalidação (E18.194), delta `d811009..0b43f47`

Li só a saída de `forge-check parecer delta docs/reviews/113-marcas-so-producao.md`: intervalo `d811009703336cb0be3e4b23c883f822f6d09675..0b43f47726d70d95cc0f1c5c06f1b220886bcf9d`, 12 arquivos no domínio, um commit (`0b43f47` `fix(web): todo aviso de mudanca de criterio so com a chave ligada (113, 42a, volta)`). Código fora de teste: 6 arquivos, +20 −9; somado à primeira rodada, segue abaixo do teto H1.

- **A1, resolvido.** `CartaoO27.tsx:125` condiciona o parágrafo a `marca && marcasCriterioLigadas()`. O teste antigo (CA-7, CA-8) liga a chave; o novo `sem a chave, o cartão não mostra "Critério desde"` usa a mesma marca `criterio-2026-11-16-o27-causa-raiz-bug` da S1 e confere que a nota fixa continua (`o27-nota`). A S1 refeita agora dá o esperado (S2).
- **A2, resolvido.** Saiu o `as never` (linha 84) e o `async` sem `await` (linha 111). `eslint` nos 12 arquivos do delta: limpo.
- **Decisão do time, aplicada pelo helper.** Exportação: `textoCriterios` (`modelo.ts:370`) devolve `[]` com a chave desligada; é o único caminho que alimenta `b.criterios` em `desenhista.ts:151` (`modelo.ts:417` e `:488`), então o arquivo exportado e a visão geral ficam sem "Critério alterado em". Apontamento: `vigente` (`CartaoApontamento.tsx:64`) fica nulo e a nota "Versão vigente desde" some. PV1: `textoDataQuebra` (`Tendencia.tsx:14`) perde a data e a coluna mostra só "Questionário alterado". Métrica oculta: `AvisosCriterioOcultas.tsx:12` não gera aviso. Cada ponto tem teste com a chave desligada e os testes antigos ligam a chave por `vi.stubEnv`, com `vi.unstubAllEnvs()` no `afterEach` de cada arquivo (no `percepcao.test.tsx` o `beforeEach` liga e o caso novo desliga).
- **Página Dados continua listando o registro.** O delta não toca `MudancasCriterio.tsx` nem `features/dados/`; `secoes-historico.test.tsx` roda com a chave desligada (padrão) e segue verde.
- **Nenhum dado muda.** O delta não toca `data/`, contratos nem cálculo: o helper só filtra o que se desenha ou se exporta.
- **Nenhuma asserção ficou mais fraca.** As linhas `-` dos testes são nomes de caso, imports e o `afterEach`; nenhum `expect` saiu.

Ferramentas no head `0b43f47`: `eslint` e `prettier --check` nos 12 arquivos do delta limpos; `tsc --noEmit` de `tsconfig.app.json` e `tsconfig.test.json` limpos. `vitest run --maxWorkers=1` nos 6 arquivos de teste do delta mais `secoes-historico.test.tsx`: 7 arquivos, 214 testes verdes. Não rodei o pronto inteiro. Sem pipeline de CI no MR deste projeto: nenhuma afirmação de CI verde; a suíte fica com a PQ do autor e com o QA.

Mutantes da volta, um por linha de guarda nova, numa cópia por `git archive 0b43f47` em pasta do `mktemp -d` (`/tmp/claude-1000/tmp.aeu2TTiFtK`), cada um contra o teste do próprio arquivo:

| Mutante                                                             | Linha                          | Teste                     | Resultado         |
| ------------------------------------------------------------------- | ------------------------------ | ------------------------- | ----------------- |
| M4 tira `&& marcasCriterioLigadas()`                                | `CartaoMetrica.tsx:451`        | `marcasCriterio.test.tsx` | sobreviveu (A7)   |
| M5 `familiaCriterio && marcasCriterioLigadas()` → `familiaCriterio` | `CartaoApontamento.tsx:64`     | `revisao-ux.test.tsx`     | morreu (1 teste)  |
| M6 tira `&& marcasCriterioLigadas()`                                | `CartaoO27.tsx:125`            | `o27.test.tsx`            | morreu (1 teste)  |
| M7 tira `if (!marcasCriterioLigadas()) return []`                   | `modelo.ts:370`                | `modelo.test.ts`          | morreu (2 testes) |
| M8 `marcasCriterioLigadas() ?` → `true ?`                           | `Tendencia.tsx:14`             | `percepcao.test.tsx`      | morreu (1 teste)  |
| M9 `marcasCriterioLigadas() ? criterios : []` → `criterios`         | `AvisosCriterioOcultas.tsx:12` | `preferencias.test.tsx`   | morreu (1 teste)  |

O M4 sobrevive porque, sem a guarda, o `AvisoCriterio` já não desenha nada com a chave desligada: o que sobra é só o `div` vazio (o antigo A5), sem efeito no que se lê. Não é defeito, só falta de teste (A7).

## Parecer

Aprovado no head `0b43f47`. Os bloqueantes A1 e A2 foram resolvidos no delta, a decisão do time está aplicada pelo helper em todos os pontos que o review apontou e a página Dados segue listando o registro. O A6 (da primeira rodada) e o A7 (novo, recomendado) viram cartões depois do merge.

## Achados

- A6 (recomendado) docker/web/Dockerfile:15 · a T2.6 na produção depende de lembrar o `--build-arg`; sem trava, a produção sai sem marcas calada. Cartão ao devops-engineer: conferência da chave no pipeline da produção.
- A7 (recomendado) web/src/components/ui/CartaoMetrica.tsx:451 · a guarda nova do A5 não tem teste do ramo desligado (M4 sobrevive): falta afirmar que o bloco `mt-2` dos avisos não existe com a chave desligada.
