---
tipo: review
contrato: 1
pedido: 110-ship-to-production
branch: docs/110-bl8-fichas-t
commit: ec5a84eac6fa3a24244292693dd0153127157c3b
parecer: aprovado
revisor: forge:tech-lead
data: 2026-11-20
---

# Review: 110-ship-to-production, fichas da T11 e da T14 (K-139, K-129, K-177; E2.453)

**Escopo:** `git diff origin/develop...HEAD` (head `c8b75e51`), 1 arquivo: `docs/ux/metricas-tambem-disponiveis/02-especificacao.md`, +13 −9. Classe T, só documento; H1 não se aplica (nenhuma linha de código). Conferido contra o código da mesma árvore: `packages/contratos/src/tambem.ts` (`resultadoT11`, `projetoT14Schema`), `packages/metricas/src/businessmap/t14.ts` e `web/src/features/complementares/taticas.tsx`. Decisões do dono lidas nas fontes: T14-1 = A (`docs/pedidos/025-front-do-011-lote2.md:47`), K-129 de 2026-10-29 e de 2026-10-30 (`docs/pedidos/048-o-que-falta-em-mock.md:57-59` e `:308`); achados M-1, M-2 e B-2 do K-177 em `docs/ux/revisao-048-t14.md`.

## Ferramentas (citadas, sem refazer)

Nenhuma suíte alcança o arquivo; sem PR aberto, o CI fica para o PR. `forge-check docs` na worktree: resultado no relatório do brief.

## Análise

1. **T11, leitura atual.** A frase da ficha (linha 183) é a da tela: `taticas.tsx:155` escreve "Média mensal de referência: X pedidos por mês, em N meses fechados. O mapa mostra todos os meses." com `mediaMensal` e `mesesComDado`, que existem no `resultadoT11` (`tambem.ts:206-224`). O contrato não tem campo de pico; a ficha diz isso e não promete mês de pico. Cumpre.
2. **T11, frase de pico como alvo.** Está marcada como alvo, condicionada ao campo do K-129, e o comparativo "julho de 2026 x julho de 2025" saiu (ninguém o calcula). Fator 1,3 configurável e versionado (T2.6), mês corrente fora com "em andamento" e pico recorrente batem com as três decisões de 2026-10-29. Falta a decisão de 2026-10-30 sobre o que é "ano" (A2).
3. **T14, projeto oculto (T14-1 = A).** Linha 240 e CA-45 descrevem o que a tela faz: só "Meu time: k demandas/frentes" com singular (`taticas.tsx` ramo `p.oculto`), sem barra, sem "sem time", sem total, sem "k de n" e sem percentual; tabela alternativa com "não exibido" nas três células. A API não traz `total`, `semTime`, `n` nem `outrosTimes` do oculto (`tambem.ts:395-420`). Cumpre.
4. **CA-27, CA-30, CA-31.** CA-27 restringe a barra e o "k de n" aos publicáveis; CA-30 bate com `t14.ts` (visíveis por `-total`, depois ocultos por `card_id`, que é o `codigo`) e com a Q-T14-12 = B; CA-31 ressalva o oculto. Linha 242 ("O que o destaque soma") bate com o aviso `t14-oculto` (`taticas.tsx:583`). Cumpre.
5. **CA-52.** Número novo, sem duplicata (maior CA do arquivo; nenhum outro documento usa CA-52). O texto descreve o aviso que a tela já mostra. Cumpre.
6. **Regra da frase da T14 (linha 227).** Diz que a frase acrescenta "nos projetos com outros times exibidos" e que, com todos ocultos, a tela diz "Em todos os projetos só a parte do meu time é mostrada.". Nenhum dos dois textos existe no código: `leituraT14` (`taticas.tsx:525-541`) não muda com oculto e devolve `undefined` com `total.n = 0`; o aviso da linha 583 é o mesmo com um ou com todos ocultos. São as correções M-2 e B-2 do K-177, ainda de front, escritas como comportamento atual, e contradizem a linha 242 do mesmo documento (A1).
7. **Regras invioláveis.** Nenhuma comparação entre times, ranking, meta nem métrica proibida; "outros times" segue uma soma única, sem nome; a ocultação do motivo ("menos de 2 pessoas") preserva a proteção de pessoa. BusinessMap só.

## Revalidação (E2.459, head `ec5a84ea`)

**Delta lido:** `forge-check parecer delta` sobre este parecer, intervalo `c8b75e51..ec5a84ea`: "nenhum arquivo do domínio mudou" (nenhum código nem teste). Relido só o delta de `docs/ux/metricas-tambem-disponiveis/02-especificacao.md` (+3 −3), contra os trechos já conferidos acima (`taticas.tsx:525-541` e `:583`) e a fonte da decisão (pedido 048, linha 308).

- **A1 resolvido.** A linha 227 separa o hoje do alvo: hoje a frase é a mesma com ou sem oculto (é o que `leituraT14` faz), o aviso é o de "O que o destaque soma" e, com todos ocultos, não há frase (`total.n = 0` devolve `undefined`). "nos projetos com outros times exibidos" e "Em todos os projetos só a parte do meu time é mostrada." ficam marcados como alvo do K-177 (M-2, B-2). Não contradiz a linha 242, que segue descrevendo o aviso atual.
- **A2 resolvido.** A linha 184 cita a decisão do dono de 2026-10-30 (048:308, conferida): ano = bloco móvel de 12 meses fechados, média por bloco; "nos dois anos" lê como os dois blocos. O corte "maior ou igual" vem da decisão de 2026-10-29, explícita sobre o fator; a de 2026-10-30 respondeu só ao que é "ano", e a ficha registra a diferença de redação em vez de escolher em silêncio.
- **A3 resolvido.** A linha 226 traz só o que `leituraT14` escreve (parte 1 e parte 2) e marca "as outras 112 estão em outros times" como alvo do K-177.

Nenhum achado novo no delta. Achados da rodada anterior (head `c8b75e51`), todos resolvidos em `ec5a84ea`:

- A1 (bloqueante, resolvido) docs/ux/metricas-tambem-disponiveis/02-especificacao.md:227 · a regra da frase dá como atuais "nos projetos com outros times exibidos" e "Em todos os projetos só a parte do meu time é mostrada.", que a tela não mostra (taticas.tsx:525-541 e :583). Marcar como alvo do K-177 (M-2, B-2), como na T11, e descrever a frase de hoje.
- A2 (bloqueante, resolvido) docs/ux/metricas-tambem-disponiveis/02-especificacao.md:184 · a regra de pico omite a decisão do dono de 2026-10-30 (pedido 048:308): ano = bloco móvel de 12 meses fechados, média por bloco. "Média mensal do ano" e "dois anos fechados" leem como ano-calendário, a opção B recusada. Citar a decisão.
- A3 (recomendado, resolvido) docs/ux/metricas-tambem-disponiveis/02-especificacao.md:226 · a leitura da T14 traz "as outras 112 estão em outros times", que `leituraT14` não escreve (a parte 1 termina em "são do meu time."). Alinhar à tela ou marcar como alvo.
