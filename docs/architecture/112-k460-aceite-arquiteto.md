# 112 / K-460: aceite ou /api/v2 da mudança de pattern no S12 e no O17 (E1.73)

Pedido 112, etapa E1.73. Autor: software-architect. Data: 2026-11-21. Estado: proposta. A decisão é conjunta com o tech-lead (E1.74, política §5). As entradas só vão para `aceitas.json` depois do parecer dele.

Código lido na worktree `/home/rodrigoisensee/MetricasDSPD-wt/k460-s12-sistema` (branch `fix/112-k460-s12-sem-sistema`, mudança sem commit). As linhas citadas são dessa worktree. Não rodei nada: esta sessão não tem shell, então não rodei `git diff` nem `forge-check`. Li os arquivos alterados direto. O front foi lido em `/home/rodrigoisensee/MetricasDSPD-wt/front-k490`.

**Conferência com as regras invioláveis: conforme.** Os dados continuam só do Acelerato, não há dado de pessoa (`categoria_sistema` é o nome de uma categoria), nenhum número publicado muda e não há estatística abaixo de 20 itens.
**Afrouxa regra? Não.** O aceite é a saída 2 que a própria política prevê ("Como o gate funciona"). Nenhum texto de `docs/regras/`, de `tests/config.json` ou de controle muda.
**Mecanismo novo? Não.**
**Gatilhos de segurança: sem gatilho de segurança.**

## Decisão

| Contrato | Diferença que o gate acusa | Classe (política §2) | Decisão |
|---|---|---|---|
| `resultados/S12` | `meses[].porSistema[].sistema` e `reincidencia[].sistema`: `z.string()` passa a `z.string().regex(/\S/)` (`packages/contratos/src/schemas.ts:1394`, `:1402`). `meses[].semSistema` e `semSistemaJanela` entram como opcionais (`:1396`, `:1411-1417`). | `pattern` na resposta: incompatível **para o gate**. Os campos opcionais novos são compatíveis. | **aceite na v1** |
| `resultados/O17` | `porSistema[].sistema`: `z.string()` passa a `z.string().regex(/\S/)` (`schemas.ts:1170`) | `pattern` na resposta: incompatível **para o gate** | **aceite na v1** |

Nenhum dos dois vai para `/api/v2`. Sem v2, também não há prazo de convivência para levar ao usuário.

## Motivo

1. **A mudança só restringe o que o servidor envia.** Toda resposta que o servidor novo produz já era válida pelo schema antigo: um texto com pelo menos um caractere que não é espaço continua sendo um `z.string()`. Os campos `semSistema*` são opcionais, e o `strip` do zod os descarta num consumidor antigo (ADR 0007, nota de 2026-10-13). Por isso o consumidor que já está publicado, o front fixado em `@metricas-dspd/contratos` 0.5.0 (`front-k490/web/package.json:25`), aceita a resposta nova sem mudar nada. A ADR 0007 classifica como incompatível remover ou renomear campo, trocar tipo e valor novo de enum, e esta mudança não está em nenhum desses casos. A linha do `pattern` na tabela do §2 é a leitura conservadora do classificador, que só vê o JSON Schema e não sabe em que direção está o consumidor (ratificação de 2026-10-11). O caso é o mesmo da linha "campo opcional que passa a obrigatório na resposta", que a política já resolve com aceite.
2. **Só um cruzamento quebraria, e a ADR 0034 o impede.** O problema seria um consumidor com o schema novo lendo uma API antiga que ainda envia `sistema: ''`. O `safeParse` do front recusaria a resposta e o cartão mostraria erro (`RESPOSTA_INVALIDA`), nunca um número errado. Isso não acontece porque a ADR 0034 (item da ordem) manda subir o back antes do front, e o front só sobe a versão fixada depois que a API daquela versão está no ambiente. O web do monorepo sai no mesmo commit que o servidor.
3. **Nenhum consumidor depende do sistema vazio.** No front (`front-k490`), `sustentacao.tsx:66`, `:350` e `:397-398` usam `sistema` só como rótulo e como chave de soma. Nenhum código trata `''` como caso especial. A fixture do QA `e2e/tests-api/o17-sistema-qa.spec.ts:12-17` só tem nomes preenchidos. No web do monorepo vale o mesmo (`web/src/features/complementares/sustentacao.tsx:66`, `:350`, `:381`, `:398`). Não encontrei consumidor externo da API (mesma busca da `docs/analises/065-decisao-contrato.md`).
4. **O `/api/v2` custaria mais do que a mudança e manteria o defeito.** O gerador não fotografa `resultados/<id>.v2` (política, "Lacuna conhecida"), então o primeiro v2 obrigaria a estender `tools/docs-contratos`. O v1 ficaria congelado e continuaria aceitando `sistema: ''`, que é justamente o defeito do K-460. Ainda abriria uma pergunta de prazo ao usuário para proteger um consumidor que não quebra.
5. **Há precedente.** O pedido 065 resolveu O1 e O3 com aceite na v1, com o mesmo raciocínio, aprovado pelo tech-lead (`docs/analises/065-decisao-contrato.md`). A diferença é que hoje existe o front separado (ADR 0034). Por isso o motivo 1 não se apoia em "mesmo commit": ele vale pela direção da mudança, que só restringe a saída.

### O17: o pattern não tem quem o viole na base real

`calcularO17` não filtra a categoria vazia (`packages/metricas/src/acelerato/o17.ts:25-28`), mas só entram incidentes (`:22`). A natureza vem do prefixo da categoria: categoria nula, vazia ou só com espaços não casa com nenhum prefixo e fica com natureza nula (`server/src/modulos/acelerato/normalizador.ts:36-40`, `:183`). O mock só sorteia categorias da lista fechada (`packages/mock/src/acelerato/gerador.ts:204`). Assim, no O17 o `regex(/\S/)` é só uma guarda, que é o que o desenho aprovou (E1.70, A1: "O17 só com o min(1) e teste"). Se algum dia existir um caminho que produza incidente sem categoria, o servidor responde 500 na saída (ADR 0007): é erro visível, nunca lista com barra sem rótulo.

### Correção do desenho

O desenho (`112-k493-k460-contratos.md` §2.2, opção B, e §3) dizia que o `min(1)` "não é incompatível pela ADR 0007". Isso está certo para o consumidor, mas o desenho deixou de dizer que o classificador do gate (`minLength`, e agora `pattern`, ratificação do §2) o acusa como incompatível. O review E1.70 também não pegou isso. A conclusão do desenho continua valendo: a mudança não quebra consumidor e a versão sobe o *minor*, não o *patch*. O que faltava era o passo do aceite, que esta decisão registra.

## Condições

- Uma entrada por contrato. O valor de `mudanca` é o sha256 que o `pnpm run docs:check` imprime para `resultados/S12` e `resultados/O17` (`fotografias.ts:197-201`). O node-backend o copia da saída da ferramenta e nunca o calcula à mão.
- Fluxo de uso único da política: entradas em `aceitas.json`, `pnpm run docs:fotografar`, remoção das entradas, `docs:check` verde. Schema, fotografias, páginas `docs/contratos/metricas/S12.md` e `O17.md` regeneradas, `openapi.json` e remoção do aceite vão no mesmo PR.
- A descrição do PR traz a linha `contrato: incompatível para o gate (aceite na v1, docs/architecture/112-k460-aceite-arquiteto.md)` com os dois motivos abaixo, porque a entrada sai do arquivo.
- Versão dos pacotes: sobe o *minor* (0.6.0, ou a seguinte se a 0.6.0 for cortada antes), nunca *patch*. O front só fixa a versão nova depois que a API dela estiver no ambiente (ADR 0034).
- Se o `docs:check` acusar em S12 ou O17 alguma diferença incompatível além do `pattern`, este aceite não a cobre e o caso volta ao arquiteto.

## Texto dos aceites

Data: 2026-11-21. As entradas só são gravadas depois da aprovação do tech-lead (E1.74).

```json
[
  {
    "contrato": "resultados/S12",
    "mudanca": "<hash impresso pelo docs:check para resultados/S12>",
    "motivo": "Pedido 112 (K-460): sistema do S12 passa a recusar texto vazio ou só com espaços; o chamado sem sistema vai para semSistema e semSistemaJanela, opcionais e só com contagem. A resposta nova é subconjunto da antiga (o front 0.5.0 a aceita); a ordem da ADR 0034 impede front novo contra API antiga.",
    "data": "2026-11-21"
  },
  {
    "contrato": "resultados/O17",
    "mudanca": "<hash impresso pelo docs:check para resultados/O17>",
    "motivo": "Pedido 112 (K-460): sistema do O17 passa a recusar texto vazio ou só com espaços, como guarda; incidente sem categoria não tem natureza (normalizador por prefixo). A resposta nova é subconjunto da antiga e nenhum consumidor depende de sistema vazio.",
    "data": "2026-11-21"
  }
]
```

## Critério de reversão

Este aceite vira um `/api/v2` em paralelo se acontecer um destes fatos:

- os e2e `*-api` do front com uma versão fixada falham com `RESPOSTA_INVALIDA` no S12 ou no O17 contra a imagem da API do ambiente, o que mostra que a ordem da ADR 0034 foi quebrada e há front novo contra API antiga;
- aparece em `docs/api/` um consumidor de `/api/v1/metricas/S12` ou `/O17` fora do web e do front que valide a resposta com schema próprio e dependa de `sistema` vazio.

## Alternativas consideradas

- **`/api/v2` para S12 e O17.** Descartada pelos motivos 1, 2 e 4. Não protege nenhum consumidor, exige estender o gerador e mantém o defeito no v1 congelado.
- **Tirar o `regex` e deixar só o cálculo filtrar o vazio.** O gate ficaria verde sem aceite. Descartada porque o contrato deixaria de provar o que o K-460 pede: o mutante "deixa `''` no array" só cai no schema. Isso contraria o desenho aprovado (E1.70, A4).

## Leituras

| Fonte | Trecho |
|---|---|
| `docs/contratos/politica-de-mudanca.md` | §1, §2 (tabela e ratificação), "Como o gate funciona", "Lacuna conhecida", §5 |
| ADR 0007 | Decisão (versionamento) e nota de compatibilidade de 2026-10-13 |
| ADR 0034 | item da ordem (back antes do front) e versão única |
| `docs/analises/065-decisao-contrato.md` | precedente de aceite na v1 |
| worktree `k493-k460-desenho`, `docs/architecture/112-k493-k460-contratos.md` | §2 e §3 |
| worktree `k460-s12-sistema` | `schemas.ts:1159-1171`, `:1380-1422`; `s12.ts`; `o17.ts`; `normalizador.ts:14-43`; `gerador.ts:204` |
| worktree `front-k490` | `web/package.json:25`; `web/src/features/complementares/sustentacao.tsx`; `e2e/tests-api/o17-sistema-qa.spec.ts` |
| pedido 112, histórico | linhas de 09:30 (E1.70) e 09:45 (E1.72) |
