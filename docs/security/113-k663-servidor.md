---
tipo: revisao-seguranca
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k663-alertas-amostra
commit: fb4f289cbb29666c8f7cd3bc99dd2f997f8284d8
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-26
---
# Review de segurança: 113, K-663 servidor (E18.431)

Escopo: diff `c41d51b99..fb4f289cb` (11 arquivos). Só segurança: a versão dos pacotes e o contrato. Pergunta 61 = 5a. Base nas decisões do dono sobre amostra pequena (pedido 113, Decisões, 4a e 11a).

## Achados

## Sondas

## Gatilhos
Gatilhos: package.json de três pacotes (só a versão) e o contrato da resposta VISAO_GERAL.

## Detalhe dos achados
- **Pacotes:** `packages/contratos/package.json:3`, `packages/metricas/package.json:3` e `packages/mock/package.json:3` mudam só `version` de 0.7.0 para 0.8.0. Não há dependência nova, script novo nem mudança em `files`. O lockfile não muda: os consumidores usam `workspace:*` e o lockfile guarda `link:` (`pnpm-lock.yaml:88`). É minor, como pede a A4. Não há superfície nova na cadeia de suprimentos.
- **Contrato:** `packages/contratos/src/schemas.ts:1008` acrescenta `amostraPequena: z.literal(true).optional()` em `alertas[]`. O objeto é `z.object`, aberto. Nem a fotografia da `develop` (`git show c41d51b99:docs/contratos/snapshots/resultados/VISAO_GERAL.json`, 0 ocorrência de `x-fechado`) nem a do head têm a marca. Pelo classificador (`tools/docs-contratos/src/fotografias.ts:205-212`), é "campo novo opcional", compatível. O 1º ramo da tabela do §2 da política se aplica, sem aceite. O front lê com `SCHEMAS_RESULTADO_LEITURA` (`packages/contratos/src/validacao.ts:132`), que tolera a chave. Um pin 0.7.0 descarta a chave e não recusa a resposta.
- **O caso do 115 (B3 T4) não se repete aqui.** Lá, a fotografia já tinha sido regravada com o campo **obrigatório**. Voltar a opcional caiu em "campo obrigatório virou opcional" (`fotografias.ts:198-199`), e o objeto era aberto também. Aqui, o campo nasce opcional e a diferença em relação à `develop` só acrescenta (`docs/contratos/snapshots/resultados/VISAO_GERAL.json:110-113`). `aceitas.json` está vazio e `docs:check` passa.
- **Dados e regras invioláveis:** o campo novo é um booleano derivado de células que já são publicadas (`statusMetaAmostraPequena`, `packages/metricas/src/visaoGeral.ts:45-66`). Ele não traz pessoa, contagem de itens nem texto livre. T2 e T4 (BusinessMap) e S2 e S1 (Acelerato) continuam em contagens separadas (`visaoGeral.ts:188-189` e `:315-316`), sem mistura de fontes. Uma classe com 0 item fica fora (`visaoGeral.ts:50-52`). Contar classes de 1 a 19 é a decisão 5a do dono, coberta pelas decisões 4a e 11a. Não é afrouxamento feito pelo time.
- **Segredos:** a varredura de segredos com redação no intervalo dá "no leaks found" (1 commit).

## Riscos aceitos e ferramentas
Nenhum risco aceito. Ferramentas: varredura de segredos (presente, rodada no intervalo), auditoria de dependências e SAST (presentes, não aplicáveis: nenhuma dependência nova e nenhuma superfície de entrada nova). O vitest dos arquivos tocados não rodou porque a coluna available do `free -g` marcava 2, abaixo dos 3 que o brief exige. Os `.pg` ficam com o assistente. A suíte inteira vale pelo CI do PR, e este parecer não a substitui.
