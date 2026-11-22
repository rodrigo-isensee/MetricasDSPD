---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: feature/112-k563-o17-sem-sistema
commit: 4b57fd805afc2a667083d4ed7599e1eb65ce74e2
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: O17 conta os chamados sem sistema (K-563; E1.509)

- Branch `feature/112-k563-o17-sem-sistema`, base `develop` em `d0023143` (merge-base igual à ponta de `origin/develop`), head `a7a53045`, um commit (`feat(metricas): O17 conta os chamados sem sistema (K-563)`). Diff: 7 arquivos, +125 −4; código de produção: 2 linhas no contrato e 3 no cálculo, bem abaixo do teto H1; um comportamento só.
- Decisão do dono P-112-K563 (32a, 2026-11-22 10:59): contrato e cálculo do O17 ganham a contagem de sem sistema. Esta branch cobre a parte do servidor; a linha "Sem sistema informado" na tela fica para o item do front.

## Conferência

- **Contrato** (`packages/contratos/src/schemas.ts:1176-1177`): `semSistema: z.number().int().min(0).optional()`, no mesmo molde do `semSistema` mensal do S12 (`:1402-1403`). O `resultadoO17` não é `.strict()`, então um front fixado na 0.6.0 descarta o campo sem recusar a resposta.
- **Cálculo** (`packages/metricas/src/acelerato/o17.ts:34-39,55`): usa o `semSistemaAC` da biblioteca do Acelerato (`acelerato/comum.ts:40`, o mesmo do S12); `semSistema = defeitos.length - comSistema.length`, sobre a mesma seleção que gera a base. Então `soma(porSistema) + semSistema = base.n` vale por construção. Só contagem, sem proporção; ausente quando zero (`...(semSistema > 0 ? { semSistema } : {})`). Os sem sistema continuam na base e em `porCausa`. Só dado do Acelerato (`ContextoAC`), nada do BusinessMap; sem pessoa, ranking nem comparação.
- **Rota e OpenAPI:** sem rota nova (a rota genérica `/api/v1/metricas/O17` serve o schema). `docs/api/openapi.json` regerado; `tsx src/entradas/openapi.ts --verificar` nesta worktree: `openapi.json em dia`, rc=0. A linha do O17 em `docs/api/metricas.md:112` descreve o campo, a soma e o "ausente quando zero".
- **Teste antigo do S12** (`s12-sem-sistema.test.ts:164,180`): a troca de `expect('semSistema' in r).toBe(false)` por `expect(r.semSistema).toBe(2)` é **legítima**. Essa afirmação registrava o comportamento do K-460 (o O17 não tinha o campo), e a decisão 32a muda esse comportamento de propósito. O cenário (2 sem sistema em 5) fica igual e agora afirma o novo valor, que é mais forte que a ausência. O caso "ausente quando zero" passou para `o17-sem-sistema.test.ts` ("sem incidentes sem sistema"). Item 11 do checklist: o alvo da ausência mudou e o teste foi relido e reescrito, não apagado.
- **Testes novos** (`o17-sem-sistema.test.ts`, 4 casos com números fixados à mão): vazio e só espaços contados à parte; ausente quando zero; só sem sistema (`porSistema` vazio, `semSistema = base.n`); requisição e excluído fora da conta, e o sem sistema segue em `porCausa`. Cada caso passa pelo `SCHEMAS_RESULTADO.O17`.
- **Changelog** (`changelog.d/feat-112-k563-o17-sem-sistema.md`): só o `semSistema` do O17, no formato dos outros fragmentos (já conferido pela E1.508).
- **Regras de leitura do `praticas.md` que alcançam o diff:** cálculo só pela biblioteca compartilhada (sim, `semSistemaAC`); Acelerato sem mistura (sim); nenhuma métrica individual (sim); sem estatística nova, então a regra dos 20 itens não se aplica (é contagem, como o resto do O17). Sem migração e sem banco: a regra da prova de banco não se aplica.

## Versão dos pacotes

- Decisão: os três pacotes vão **juntos para a 0.7.0** (`contratos`, `metricas` e `mock`), MINOR em 0.x, como na 0.6.0 (`changelog.d/chore-112-k485-versao-pacotes.md`). A troca de versão **não entra nesta branch**: vai num cartão `chore` próprio, depois que o K-563 entrar na `develop`, e pode juntar outras mudanças de contrato que estiverem na fila.
- Quando publicar: antes do merge do item do front que lê o `semSistema` do O17 (a tela do K-563, junto com o K-562 se ele também depender da 0.7.0). O front fixa a 0.7.0 logo depois. A promoção à `homolog` **não** depende da publicação: o campo é opcional e o schema não é estrito, então o front na 0.6.0 segue funcionando, só sem a linha nova.

## Verificações

- Carga conferida antes de cada rodada (1 min: 3,85; 3,49; 2,97; 3,18; 3,22).
- `vitest run --maxWorkers=2 src/acelerato/o17-sem-sistema.test.ts src/acelerato/s12-sem-sistema.test.ts` (em `packages/metricas`): 2 arquivos, 12 testes, todos passaram.
- `tsc --noEmit -p packages/metricas`: rc=0.
- Suíte inteira e `pronto`: não rodados (o brief proíbe por causa da carga). Valem o CI do MR e o PQ do autor.

- Mutantes numa cópia por `git archive a7a53045` em `mktemp -d`, nunca na worktree, contra os 12 testes dos dois arquivos (bloco abaixo). Sem achados: o bloco de achados fica omitido.

## Sondas

- S1 · `semSistema > 0` → `>= 0` (guarda do "ausente quando zero", `o17.ts:55`) · espera: vermelho · obtido: 1 falhou ("sem incidentes sem sistema: semSistema ausente…").
- S2 · `semSistema = defeitos.length` (sem descontar os com sistema, `o17.ts:39`) · espera: vermelho · obtido: 4 falharam.
- S3 · filtro `categoria_sistema !== ""` no lugar de `semSistemaAC` (só espaços passaria como sistema, `o17.ts:34`) · espera: vermelho · obtido: 3 falharam.

## Revalidação (E1.514, head 4b57fd80)

- Delta lido pelo `forge-check parecer delta` (intervalo `a7a53045..e056fb46`): no domínio do review só `docs/contratos/metricas/O17.md` (+2 −1) e `docs/contratos/snapshots/resultados/O17.json` (+5), gerados por `docs:gerar` e `docs:fotografar` no commit `4b57fd80`; o `e056fb46` só traz os pareceres.
- Contra o contrato da branch (`packages/contratos/src/schemas.ts:1177`, `z.number().int().min(0).optional()`): os dois arquivos ganham `semSistema` como `integer`, `minimum: 0`, `maximum: 9007199254740991` (o teto que o Zod gera para `.int()`), e o campo **não** entra em `required`, que segue `base, criterios, campoDisponivel, porCausa, motivoCausaRaiz, porSistema`. O `additionalProperties: false` da fotografia não muda. Bate com o "opcional, ausente quando zero" do cálculo.
- `docs:check` (`tools/docs-contratos`, `tsx src/main.ts check ../..`, carga de 1 min 3,51): `docs:check: ok (2109 páginas Markdown, 71 métricas, 2 eventos)`, rc=0. O gerado está em dia com o código.
- Sem código no delta: os testes e as sondas acima seguem valendo, porque o `4b57fd80` não toca o que o `a7a53045` trouxe.
- Parecer mantido: **aprovado**, agora sobre `4b57fd80`.
