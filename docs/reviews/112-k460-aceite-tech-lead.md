# 112 / K-460: aceite ou /api/v2 da mudança de pattern no S12 e no O17 (E1.74)

Pedido 112, etapa E1.74. Autor: tech-lead. Data: 2026-11-21. Decisão conjunta com o software-architect (política de mudança §5), que propôs em `docs/architecture/112-k460-aceite-arquiteto.md` (E1.73).

Worktree lida: `/home/rodrigoisensee/MetricasDSPD-wt/k460-s12-sistema` (branch `fix/112-k460-s12-sem-sistema`, mudança sem commit, lida com `git diff`). Front lido em `/home/rodrigoisensee/MetricasDSPD-wt/front-k490`.

## Decisão

**Aceite na v1 para `resultados/S12` e `resultados/O17`. Sem `/api/v2`.** Concordo com a proposta do arquiteto, sem ressalva sobre a classe nem sobre o texto do motivo.

## O que o gate acusa (saída lida, não inferida)

`pnpm run docs:check`, rodado dentro da worktree em 2026-11-21:

- `resultados/O17`: `$.porSistema[].sistema: palavra-chave pattern mudou de null para "\\S"` · mudanca `8ebaf7f66e01680cf32e22dc8df8a38f9984bf3dbba9faea036bc945fb7a5c4d`
- `resultados/S12`: `$.meses[].porSistema[].sistema` e `$.reincidencia[].sistema`: `pattern` de null para `"\\S"` · mudanca `0e42c8c435e83bbc74a037df4a8440d5dfde1eba636ce837f3e5330177a46a4d`
- `docs/contratos/metricas/O17.md` e `S12.md` desatualizadas (resolvido por `docs:gerar`; não é decisão).

A única diferença incompatível é o `pattern`. Os campos `semSistema` e `semSistemaJanela` entram como opcionais e o classificador não os acusa. Os hashes acima são do diff de hoje e servem só de conferência: o node-backend copia o hash da saída do `docs:check` na hora de gravar, porque qualquer mudança no schema troca o hash.

## Justificativa (code review e gate)

1. **Direção da mudança.** O `regex(/\S/)` só restringe a saída. Toda resposta do servidor novo é válida pelo schema antigo, e os campos novos são opcionais, então o `strip` do zod os descarta num consumidor antigo. O front publicado fixa `@metricas-dspd/contratos` 0.5.0 (`front-k490/web/package.json:25`) e aceita a resposta nova sem mudança.
2. **Consumidores.** No front, `sistema` é só rótulo e chave de soma (`web/src/features/complementares/sustentacao.tsx:66`, `:350`, `:381`, `:397-398`). Nenhum código trata `''` como caso. `CartaoT5.tsx:18` usa `porSistema` de outra métrica (T5), fora do alcance. Não há consumidor externo conhecido da API.
3. **O cruzamento que quebraria** é um front com o schema novo lendo uma API antiga que ainda envia `sistema: ''`. A ADR 0034 o impede, porque o back sobe antes do front. Se a ordem for quebrada, o efeito é `RESPOSTA_INVALIDA` visível, nunca número errado.
4. **O `/api/v2` não se paga.** Ele exigiria estender o gerador (política, "Lacuna conhecida") e congelaria no v1 o próprio defeito do K-460 (`sistema: ''` válido). Ainda levaria ao usuário uma pergunta de prazo de convivência para proteger um consumidor que não quebra.
5. **O pattern fica no contrato.** Tirar o `regex` deixaria o gate verde sem aceite, mas o mutante "deixa `''` no array" só cai no schema (desenho E1.70, A4). O aceite custa uma linha de uso único, que é o caso previsto na ratificação de 2026-10-11 ("falso alarme custa uma linha de aceite").
6. **Precedente.** O pedido 065 decidiu O1 e O3 do mesmo jeito (`docs/analises/065-decisao-contrato.md`).

## Condições (para o gate e para o review da entrega)

- Uma entrada por contrato, com o `mudanca` copiado da saída do `docs:check`. Ele nunca é calculado à mão.
- O fluxo de uso único da política vai num PR só: entradas em `aceitas.json`, `docs:fotografar`, `docs:gerar` (S12.md e O17.md), remoção das entradas e `docs:check` verde. Schema, fotografias, páginas, `openapi.json` e a remoção do aceite vão no mesmo PR. No review eu confiro que o `aceitas.json` termina vazio no head e que nenhuma fotografia foi apagada à mão.
- A descrição do PR traz `contrato: incompatível para o gate (aceite na v1, docs/architecture/112-k460-aceite-arquiteto.md, docs/reviews/112-k460-aceite-tech-lead.md)` com os dois motivos abaixo, porque a entrada sai do arquivo.
- Os pacotes sobem o *minor*, nunca o *patch*. O front só fixa a versão nova depois que a API dela estiver no ambiente (ADR 0034).
- Se o `docs:check` acusar em S12 ou O17 qualquer diferença incompatível além do `pattern` listado acima, este aceite não a cobre e o caso volta ao arquiteto e a mim.
- Critério de reversão: o mesmo do arquiteto. Um e2e `*-api` do front falhar com `RESPOSTA_INVALIDA` no S12 ou no O17, ou aparecer um consumidor fora do web e do front que dependa de `sistema` vazio, transforma este aceite em `/api/v2`.

## Observação fora da decisão de contrato (recomendado, vira cartão)

O front 0.5.0 não lê `semSistema` nem `semSistemaJanela`. Até ele adotar a versão nova, os chamados sem sistema saem do gráfico "Chamados por sistema" sem aparecer em outro lugar da tela. O `total` do mês continua com eles, mas a soma das barras deixa de bater com o total. Isso não muda o contrato e não bloqueia o aceite. Se a tela deve mostrar essa contagem, é decisão de interface (ux-designer) e é um cartão do front.

## Motivo pronto para as entradas (mínimo de 10 caracteres)

`resultados/S12`:

> Pedido 112 (K-460): sistema do S12 passa a recusar texto vazio ou só com espaços; o chamado sem sistema vai para semSistema e semSistemaJanela, opcionais e só com contagem. A resposta nova é subconjunto da antiga (o front 0.5.0 a aceita); a ordem da ADR 0034 impede front novo contra API antiga.

`resultados/O17`:

> Pedido 112 (K-460): sistema do O17 passa a recusar texto vazio ou só com espaços, como guarda; incidente sem categoria não tem natureza (normalizador por prefixo). A resposta nova é subconjunto da antiga e nenhum consumidor depende de sistema vazio.

Data das entradas: 2026-11-21.
