---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: feature/110-termos-autoexplicativos
commit: 5a707578956e42f02458f46eb327012709782da9
parecer: aprovado
revisor: tech-lead
data: 2026-11-19
---

# Code review: termos autoexplicativos no front (E2.343; entregas E2.327, E2.331 e E2.338)

Repositório do front, intervalo `1f95c04..34906eeb` (2 commits: `51f7608` `docs(110): spec e revisão de UX dos termos` e `34906ee` `feat(110): termos autoexplicativos (P50, P85, P95: legendas, dicas, previsão e glossário)`), 41 arquivos, +1129 −146. Lido só com `git diff`, `git log` e `git show`.

A `develop` local desta worktree está atrasada: `git diff develop...HEAD` traz 97 arquivos de outras branches já integradas. A base real é `gitlab-front/develop` (`ec2196a6`), com merge-base `1f95c04`; o diff acima é contra ela.

Ferramentas citadas, sem refazer: provas do autor no pedido (E2.331: 18 arquivos de teste, `tsc`, `eslint` e `prettier` rc 0; E2.338: `tsc -b` rc 0). O repositório do front não tem CI com jobs (parecer `110-front-k424.md`), então não há CI do head para citar. Não rodei os testes novos: o brief deste review veda `pnpm`.

## O que conferi

- **Fonte única.** `web/src/content/termos.ts` tem os 17 termos do CA-4, os 6 da previsão e os 17 do glossário antigo (o SLE está em dois grupos; 39 ids), cada texto escrito uma vez. Legenda, dica, Ajuda e notas (`notas.ts` de Operacional, Tático e Estratégico) leem o texto por `termo()` ou `textoTermo()`. A janela e o mínimo vêm de `JANELA_PERCENTIS_PADRAO` e `MINIMO_AMOSTRA`, sem número digitado. O `GLOSSARIO` local da Ajuda saiu.
- **TermoDica e Dica.** `TermoDica` monta "O que é <sigla>?" a partir do rótulo e reusa a `Dica`. A `Dica` liga `aria-describedby` ao texto só com o popover aberto, que é quando o texto existe no DOM. Os testes cobrem abrir, Esc, devolver o foco e a descrição acessível (A6).
- **LegendaPercentis.** Mostra só os percentis de `PERCENTIS_PUBLICADOS` (50, 85, 95): um P90 que chegue por prop não aparece (CA-14). Recebe a janela do DTO do cartão (O2, O3, T7, E1) e cita o mínimo do parâmetro.
- **Previsão.** As colunas de T6 e E5 usam termos próprios (`prev-*` e `prev-itens-*`), em simulações e não em tempo de ciclo, o que fecha o A1 da UX. A convenção "pelo menos" da previsão de quantidade bate com a biblioteca compartilhada: `preverItens` usa o quantil conservador (`packages/metricas/src/core/montecarlo.ts:42-43`, `quantis(resultados, true)`). "Milhares de vezes" também bate (`SIMULACOES_PADRAO = 10_000`).
- **TabelaDados, NumeroGrande, FaixaAtencao, NumeroChave.** O `termo` é opcional nos quatro. A dica fica fora do link na Pede atenção (CA-11, com teste) e fora do texto escondido do `NumeroGrande`. O `textoCompleto` lê a forma expandida por `leituraPercentil` (CA-10).
- **Ajuda.** Tem a seção `#percentis` com o exemplo das 100 entregas antes do glossário, e o glossário em dois grupos, com âncora `#termo-<id>` gerada da fonte.
- **E1.** O rótulo passou a "P50 (mediana)" e os traços ficaram iguais aos de O3 e T7 (P50 pontilhado, P85 tracejado).
- **Teste estático CA-17.** Duas partes: nenhum texto `curto` copiado fora de `termos.ts`, e uma lista fechada de arquivos que citam P50, P85, P95 ou percentil, com a volta (arquivo da lista que deixou de citar falha). A segunda parte lê `join(raiz, rel)`, o que prova que a raiz existe. Brecha no A1.
- **Regras invioláveis.** Só P50, P85 e P95 são publicados, e não existe P90 no web. O mínimo de 20 vem do parâmetro, e o porquê aparece na amostra insuficiente (CA-13). Nenhum texto ou componente expõe pessoa, ranking ou comparação entre times. O diff não toca em cálculo nem mistura BusinessMap com Acelerato: a seção de Sustentação continua separada na Visão geral.

## Cruzamento com a `fix/110-visao-geral-real` (a Visão geral entra primeiro)

Simulei o merge de três vias de `VisaoGeralPage.tsx` e `textos.ts` com `git merge-file`: base `1f95c04` (igual à `origin/develop` do back nesses dois arquivos), um lado `32b3a368` da Visão geral e o outro `34906eeb` dos termos. Os dois arquivos mesclam sem conflito (rc 0). No resultado ficam os imports `Icone` e `TermoDica`, `TITULO_DA_PARTE`, `fraseDoMotivo`, `termoAlerta` e `termoIndicador`. A dica do indicador O2 continua no `CartaoNivel`, e o `termo` do alerta continua no `map` dos itens.

O autor terá de:
1. depois que a Visão geral entrar, rodar `git merge` da `develop` do front na branch. Não deve dar conflito nesses dois arquivos;
2. conferir que o pacote `@metricas-dspd/contratos` da `develop` já traz `semDadoReal` e os `MOTIVO_*` que o `textos.ts` mesclado importa. Isso vem com a Visão geral, não com os termos;
3. rodar de novo `termos.test.ts` (CA-17) e o `sem-dado-real.test.tsx`. O texto novo da Visão geral ("P1 a P5", "Sem dado real ainda") não cita P50, P85, P95 nem percentil, e `VisaoGeralPage.tsx` segue fora da lista fechada. O `TermoDica` é só um ícone com `aria-label`, então não muda o `textContent` que os testes de "sem dado" conferem.

## Achados

- A1 (recomendado) web/src/content/termos.test.ts:114 · `SO_SIGLA` não tem a flag `i`, e `/\bpercentil\b/i` não casa o plural. Um arquivo novo com "Percentis" escapa da lista fechada, embora o teste de volta (`TERMO_EM_TEXTO`, com `i`) o pegue. Use `TERMO_EM_TEXTO` nas duas partes.
- A2 (recomendado) web/src/content/termos.test.ts:66 · As varreduras `fontes(raiz)` não afirmam um mínimo de arquivos (checklist 11). Se a raiz mudar, o teste do texto `curto` passa vazio. Acrescente `expect(fontes(raiz).length).toBeGreaterThan(30)`.
- A3 (recomendado) web/src/content/termos.ts:201 · `termo(id: string)` lança erro em tempo de render se o id estiver errado, e `TermoDica`, `TabelaDados` e `NumeroGrande` aceitam qualquer `string`. Derive um tipo `IdTermo` da lista (`as const`): o erro de digitação vira erro do `tsc`, não um cartão quebrado.
- A4 (recomendado) web/src/components/ui/LegendaPrevisao.tsx:8 · A legenda usa a janela padrão fixa (`J`), enquanto a `LegendaPercentis` recebe a janela do DTO (A2 da UX). Hoje as janelas são iguais (`JANELA_POR_GRANULARIDADE`), mas T6 e E5 trazem `janelaPercentis`: passe a janela por prop, como na outra legenda.

## Pendente

- `teto:` o item soma 549 linhas de código fora de testes e documentação (220 delas são o conteúdo de `termos.ts`), acima das 150 do H1. A primeira e a segunda entrega (E2.327 e E2.331) foram juntadas num commit só. O PR para a `develop` precisa trazer `teto: excedido, 549 linhas, <motivo>` ou o motivo de não ter havido corte.
- `pendente:` CI do repositório do front, já registrado em `110-front-raiz.md`. A medida deste head é só a do autor.
- O QA dos termos (E2.345) segue em paralelo e não depende deste parecer.

## Pode seguir?

Sim, no head `34906eeb`. Não há achado bloqueante. Os quatro recomendados podem entrar na volta do QA ou num item seguinte.

## Delta E2.383 (redução do pacote inicial, E2.381)

Intervalo `5f31a5f9..5a707578` (1 commit: `5a70757` `perf(110): textos dos termos e dica fora do pacote inicial`), 36 arquivos, +139 −87. Lido só com `git diff` e `git grep`. Medidas citadas do autor, sem refazer (pedido, histórico 19:40): F6 192,16 KB de 200 (ADR 0003 intacto, o orçamento não mudou), F8 134,15, F11 132,77; testes de termos e regressão por diretório, `tsc`, `eslint` e `prettier` verdes. O front não tem CI com jobs; não rodei teste (o brief veda `pnpm`).

- `termos-base.ts` traz só a parte curta (`PERCENTIS_PUBLICADOS`, `PORQUE_MINIMO`, `leituraPercentil`, `ancoraTermo`), com os mesmos textos movidos sem alteração; `termos.ts` reexporta, então quem lia de lá segue igual. `MINIMO_AMOSTRA` continua usado em `termos.ts` (linhas 104 e 105).
- `TermoDica` passa a `React.lazy` de `TermoDicaConteudo`, cujo corpo é o da versão anterior, linha por linha (mesmo `rotulo` "O que é …?", mesmo `texto`). Nenhum texto visível muda. Com `fallback={null}`, o gatilho só aparece depois do chunk: o botão continua com nome acessível, a dica e o `aria-describedby` não mudam, e nada visível depende dele antes da carga (a forma expandida do `NumeroGrande` vem de `termos-base`, síncrona, e o CA-10 a lê com `getByText`).
- `LegendaPercentis` e `LegendaPrevisao` saem do barrel `@/components/ui`. Os 5 consumidores importam direto do arquivo (`CartaoE1`, `CartaoO2`, `CartaoO3`, `CartaoT7`, `previsao.tsx`), e não sobra import pelo barrel. Os outros arquivos do diff só trocam o import do barrel pelo do arquivo, sem outra linha mudada.
- Testes: só `getBy` → `findBy`, e `expect` síncrono → `waitFor` na previsão. Mesmos nomes, mesmas contagens (`toHaveLength(1)` e `toHaveLength(0)`), mesmos textos, nenhuma asserção enfraquecida. O `toHaveLength(0)` do "O que é P85?" sem sufixo roda depois do `waitFor` do botão com sufixo, então não passa vazio antes da carga.
- CA-17 (`termos.test.ts`) ignora `termos-base.ts` como ignora `termos.ts`: as duas são a fonte única, e a regra do texto fora da fonte continua valendo para os outros arquivos.

Sem achado novo neste delta. Os A1 a A4 acima continuam recomendados.

Pode seguir no head `5a707578`.
