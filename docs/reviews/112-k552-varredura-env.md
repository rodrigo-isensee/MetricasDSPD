---
tipo: review
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-k552-varredura-env-limites
commit: be210f713f8353bc9113a4b1575f8af2c6c6e54b
parecer: aprovado
revisor: tech-lead
data: 2026-11-22
---

# Review: limites restantes da varredura de leitores do .env (K-552; E1.286)

Classe T. Base `origin/develop` 9084c835, head be210f71, um commit
(`test(server): varredura do .env sem engano por parentese em string e com pnpm <script> sem run (K-552)`).
Diff: `server/tests/varredura-env.ts` (+13/-6), `server/tests/varredura-env.test.ts` (+37),
`docs/engineering/praticas.md` (1 linha). Tamanho por item: cerca de 13 linhas de código, dentro do teto (H1).

## O que foi conferido

- **S9 (parêntese/colchete/chave em string):** `mascarar()` troca `()[]{};` dentro de `'...'`/`"..."` por `_`,
  mesmo tamanho e mesmos índices; só o recorte de comando (`comStubNoComando`) recebe o texto mascarado, e as
  buscas de caminho, nome e script continuam no texto original, então os índices batem. A máscara não toca
  identificadores fora de string, então `...importSemEnv` e `NODE_OPTIONS: nodeOptionsSemEnv` seguem visíveis.
- **S10 (`pnpm <script>` sem `run`):** a alternativa `\b(?:run|pnpm)\s+<nome>` abre o script, e o stub só
  vale como `NODE_OPTIONS` (soNode), como no K-541.
- **Mutantes (numa cópia por `git archive` em pasta de `mktemp -d`, só `-t K-552`, 2 workers):**
  - M1: `mascarar` vira identidade → cai o teste "parêntese ou colchete dentro de string comum..." (1 failed).
  - M2: regex sem `|pnpm` → cai o teste "`pnpm bm:coleta` sem a palavra run..." (1 failed).
  - Os dois casos fecham.
- **Falso positivo novo:** o arquivo inteiro `tests/varredura-env.test.ts` passa no head (19 testes), inclusive
  a varredura real dos `*.pg.test.ts`: nenhum teste de banco atual dispara pela nova alternativa.
- **Título de `describe`/`it` com `pnpm <script>`:** conta como abertura sem stub (sonda S1). **Aceitável:** o erro
  é para o lado seguro (a varredura falha, não deixa passar), a correção é trocar o texto do título, e o limite
  está declarado no cabeçalho e no `praticas.md`. O comentário da linha do regex ("título que só cita o nome não
  abre processo") continua verdadeiro para o nome sozinho.
- **Limites declarados × código:** batem para o que foi declarado (string comum mascarada; regex literal com
  aspas pode desalinhar; título com `pnpm <script>` conta). Faltam dois casos na declaração (A1, A2), sem
  regressão: os dois já escapavam antes do K-552.
- Suíte inteira, lint e tipos: ficam no CI do PR (não rerrodados aqui, R-REVIEW).

## Achados

- A1 (recomendado) server/tests/varredura-env.ts:16 · aspa simples em template literal desalinha a máscara: o `(` da string seguinte fica sem máscara e o stub do comando seguinte cobre o primeiro (S2). Sem regressão; declarar no limite (4) daqui e do `praticas.md`.
- A2 (recomendado) server/tests/varredura-env.ts:202 · `pnpm` com opção antes do script (`pnpm --filter server bm:coleta`, `pnpm -C server bm:coleta`) não abre o script (S3, nenhum achado). Nenhum `*.pg.test.ts` usa essa forma hoje; declarar como limite ou aceitar `pnpm (\s+-\S+(\s+\S+)?)*\s+<nome>` com teste.
- A3 (recomendado) docs/engineering/praticas.md:67 · o parêntese "(fechado no K-552 ...)" vem logo depois do limite (4) e pode ser lido como se o (4) inteiro tivesse fechado; `/* */` de fim de linha e `//` em string seguem abertos. Separar em "fechado no K-552: ..." e "segue aberto: ...".

## Sondas

- S1 · `describe('pnpm bm:coleta roda', () => {})` num `*.pg.test.ts` sintético · espera: abertura sem stub (limite declarado) · obtido: `apm-partida.ts stub=false`, `coleta-businessmap.ts stub=false`
- S2 · `spawn(process.execPath, [`it's`, '(', 'src/entradas/coleta-businessmap.ts'], {})` seguido de spawn com `...importSemEnv` · espera: `coleta-businessmap.ts stub=false` · obtido: `coleta-businessmap.ts stub=true` (limite não declarado, A1)
- S3 · `execSync('pnpm --filter server bm:coleta')` · espera: abertura sem stub · obtido: `[]` (limite não declarado, A2)
- S4 · ``execSync(`pnpm bm:coleta`)`` · espera: abertura sem stub · obtido: `apm-partida.ts stub=false`, `coleta-businessmap.ts stub=false`

## Parecer

Aprovado. Os dois casos do K-552 fecham, provados por mutante; não há falso positivo nos testes de banco atuais;
o falso positivo de título é seguro e declarado. A1 a A3 viram cartão depois do merge.
