---
tipo: review
contrato: 1
pedido: 115-bateria-de-testes-paineis
branch: fix/115-b3-t4-fila
commit: 8be75ab88b526cddfcb1cc19143b42309c696986
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-26
---
# Review: 115-bateria-de-testes-paineis, E2.13 e E2.17 (lote B3, situação da fila do T4, K-657 D1)

Objeto: `e2216dd4..8be75ab8` (commits `84009b5c` e `8be75ab8`), lido contra o desenho `docs/architecture/115-consertos-calculo.md` (§2 D1 e §4 B3, no repositório do Jarvis) e contra `docs/qa/115-tatico.md` (D1). Primeira rodada.

## O que confere
- Cálculo: `t4.ts:67-72` decide o estado pela soma exata (`somaC > somaV` cresce, igual estável, menor diminui), como a tabela do D1; `semanasParaZerar` só em `diminui` (o divisor `mediaV - mediaC` é positivo ali), `filaCresce = situacaoFila === 'cresce'`. A10 (251 contra 250: razão 1, `cresce`, saldo -1) e a Crítica da base fictícia 12s (razão 1, `estavel`, `filaCresce: false`, exemplo gerado em `docs/contratos/metricas/T4.md`) batem com o QA do D1.
- Versão de critério (T2.6): `VERSAO_CRITERIO_T4_SITUACAO_DA_FILA`, id `criterio-2026-11-26-t4-situacao-da-fila`, `afeta: ['T4']`, em `VERSOES_DA_BIBLIOTECA`; teste de marcação antes e depois da data. Efeito de 60 dias de calibração no T4 declarado no desenho (A6).
- Teto: cerca de 25 linhas de produção (t4.ts, criterios.ts, schemas.ts), contra 40; 85 de teste, contra 100. Arquivos que contam: os 9 da lista fechada, mais `packages/mock/package.json` (desvio declarado: versão única da ADR 0034), 10 no total.
- Guardas e mutantes (leitura, sem escrever na branch em paralelo): `>` para `>=` e `===` para `!==` na linha 68-70 caem no teste do `estavel`; `=== 'diminui'` para `!== 'cresce'` daria `Infinity` no `estavel` e cai no `semanasParaZerar: null`; `filaCresce` com `!== 'diminui'` cai no mesmo teste.
- Ferramentas (citadas, rodadas no head): vitest de `metricas/src/businessmap` 46 arquivos, 667 testes verdes; `metricas/src/core/criterios` 4 arquivos, 24 verdes; `contratos` 16 arquivos, 449 verdes (todos com `--maxWorkers=1`); `pnpm run docs:check`: ok (2235 páginas, 71 métricas, 2 eventos). `aceitas.json` vazio no head (aceite de uso único removido).
- ci: não lido; a branch não tem PR/pipeline consultável daqui (remoto sem chave no sandbox). Fica para a volta.

## Contrato (classificação pela política)
`situacaoFila` é **campo obrigatório novo na resposta** (`docs/contratos/politica-de-mudanca.md`, §2): incompatível para o gate, aceite na v1 permitido só em objeto aberto. O valor do T4 é `z.object` sem `.strict()` e a fotografia não tem `"x-fechado"`, então a linha permite o aceite. A1 a A4, conferidos por mim: A1, o front em contratos 0.6.0 valida com `z.object` aberto e descarta a chave nova (toda resposta nova é válida no schema 0.6.0); A2, consumidores são o `web` e o front separado; A3, nenhum valor removido; A4, minor 0.7.0 e ordem back antes do front (ADR 0034). Falta a forma: o documento do arquiteto com A1 a A4, critério de reversão e motivo (§2, "Forma da decisão"; passo 3 do fluxo, aceite só depois da aprovação do arquiteto e do tech-lead). O desenho chama o campo de "aditivo" (linha 29) e não registra o aceite (A1 abaixo).

Impacto no front em 0.6.0 (develop `039a6ac`, sem mudar o pin): com a fila estável o back passa a mandar `filaCresce: false` e `semanasParaZerar: null`. A tabela mostra "—" (`CartaoT4.tsx:76-80`), mas a leitura escreve "Semanas para zerar a fila: 0." (`CartaoT4.tsx:29`, `semanasParaZerar ?? 0`), o que diz que a fila já zerou (A3 abaixo).

## Revalidação (E2.17, 2026-11-26)
Delta lido: a volta do `node-backend` (E2.15) na árvore da worktree, sem commit, sobre o head `8be75ab8` (o `commit:` acima segue o head, porque a volta não tem SHA): `changelog.d/fix-115-t4-situacao-da-fila.md` (sha256 `441e36ec…5dae`) e `packages/metricas/src/businessmap/t4.situacao-fila.test.ts` (sha256 `bd070311…22a6`); e o documento do arquiteto `docs/architecture/115-b3-t4-aceite.md` (E2.16, sha256 `0fba866d…cd11`). Fora do delta, nada relido.
- A1 (fechado): o documento do arquiteto traz a forma do §2: linha "Campo obrigatório novo na resposta", objeto aberto (`z.object` sem `.strict()` em `schemas.ts:507`; Grep `x-fechado` em `resultados/T4.json` vazio; o `additionalProperties: false` da fotografia é o modo de saída do `strip`, e o gate só trata `x-fechado` como fechado, `fotografias.ts:16` e `:208`), A1 a A4 com arquivo e linha, entrada de uso único, reversão (§4), parada e trava da release (F1a trata `semanasParaZerar` null antes da `main`).
- A2 (fechado): o changelog do B3 ficou só com a mudança de critério; saiu o "Alterado" com a 0.7.0.
- A4 (fechado): o caso `diminui` afirma `backlog` 2 e `semanasParaZerar` 2,2 (`t4.situacao-fila.test.ts:61-63`); o mutante do divisor (`mediaV + mediaC`, `mediaC - mediaV`) cai nesse valor exato.
- A3 (recomendado) segue como trava da release (§2, A4, passo 4 do documento do arquiteto): vira cartão do F1a.
- Ferramentas na árvore revalidada: vitest `metricas` `src/businessmap/t4` 1 arquivo, 7 testes verdes; `contratos` 16 arquivos, 449 verdes (ambos `--maxWorkers=1`).
- ci: não há. A volta está só na árvore, sem commit nem push, por ordem do brief; o CI do PR fica pendente para o merge, e este aprovado vale para o conteúdo acima (o `forge-check pr` aponta se o commit da volta mudar o patch).

## Aceite na v1 (§2 e §5 da política)
**Aprovado pelo `tech-lead`**: obrigatório com aceite, como recomenda o arquiteto (`docs/architecture/115-b3-t4-aceite.md` §1 e §5). Conferi a linha do §2, as quatro condições e a reversão; arquiteto e tech-lead concordam, sem divergência que leve ao `/api/v2`. O molde aditivo também passaria, mas obrigaria o F1c a tratar uma ausência que o servidor nunca produz.

**Hash da entrada de uso único: refazer o ciclo; não há o que copiar do `84009b5c`.** A entrada transitória nunca foi commitada: `git show 84009b5c:docs/contratos/snapshots/aceitas.json` dá `{"aceitas": []}` e `git log e2216dd4..8be75ab8 -- docs/contratos/snapshots/aceitas.json` volta vazio. O `node-backend` volta `resultados/T4.json` ao da `develop` (`git show e2216dd4:docs/contratos/snapshots/resultados/T4.json`), roda `pnpm run docs:check`, copia o hash impresso para `resultados/T4`, confere que a única diferença listada é `situacaoFila` "campo novo obrigatório" nas duas variantes (senão para, §3 do documento), grava a entrada com o `contrato` e o `motivo` exatos do §3, roda `docs:fotografar`, remove a entrada e fecha com `{"aceitas": []}` e `docs:check` rc=0. Hash e motivo vão no corpo do PR (o squash apaga a entrada), e o documento do arquiteto entra no mesmo PR do schema.

## Achados
- A1 (bloqueante) packages/contratos/src/schemas.ts:517 · situacaoFila obrigatório é incompatível para o gate (§2 da política) e o aceite foi usado sem o documento do arquiteto (A1 a A4, reversão, motivo) nem aprovação prévia. O arquiteto registra o aceite no desenho do 115 (A1 a A4 conferidos aqui), ou o campo vira opcional.
- A2 (bloqueante) changelog.d/fix-115-t4-situacao-da-fila.md:7 · requisito do brief (review E18.379 do 113): o T12 leva os pacotes a 0.7.0 e o changelog do B3 deixa de dizer que os leva a 0.7.0. A linha 7 (e o título "Alterado") ainda diz; sai, e as versões ficam 0.7.0 ao trazer a develop.
- A3 (recomendado) web/src/features/tatico/components/CartaoT4.tsx:29 · front 0.6.0 com o back novo escreve "Semanas para zerar a fila: 0." na fila estável (semanasParaZerar ?? 0). Fechar antes da release que leva o B3 à main: F1a passa a tratar null, ou F1c entra na mesma release.
- A4 (recomendado) packages/metricas/src/businessmap/t4.situacao-fila.test.ts:60 · o caso diminui só confere semanasParaZerar > 0; o desenho pede backlog ÷ (médiaV − médiaC). Afirmar o valor exato (ex.: backlog e médias da base montada) mata o mutante do divisor.
- A5 (recomendado) docs/architecture/115-b3-t4-aceite.md:85 · o primeiro jeito de conferir o hash (git show 84009b5c:.../aceitas.json) não existe: a entrada nunca foi commitada e o arquivo ali é vazio. Deixar só "refazer o ciclo com a fotografia do T4 voltada à da develop".
