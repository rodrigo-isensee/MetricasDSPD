---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: fix/110-k447-tmp-testes
commit: 89af12c6677dd4a2aa0bb32d74176c4afdf70248
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-20
---
# QA: 110-k447 (TMPDIR nos filhos dos testes e docs:gerar limpa conflito)

Escopo: commit `22f121da` (4 arquivos): `server/tests/job.test.ts`, `server/tests/apm-partida.test.ts`, `tools/docs-contratos/src/blocos.ts` e `blocos.test.ts`. Suíte inteira fica para o CI do PR; aqui só os cenários abaixo, dentro do sandbox, sem rodar o pronto.

## Execução
| Cenário | Comando | Resultado |
|---|---|---|
| Testes do servidor | `cd server && npx vitest run tests/job.test.ts tests/apm-partida.test.ts` | 2 arquivos, 32 testes passam |
| Pacote de docs | `pnpm --filter @metricas-dspd/docs-contratos test` | 14 arquivos, 103 testes passam |

## Mutante 1: tirar o TMPDIR do env do filho
Mutação: `sed` removendo ` TMPDIR: process.env.TMPDIR ?? tmpdir(),` nas duas linhas do commit (`git diff --stat` mostrou 2 linhas mudadas). Restaurado por cópia (`diff` limpo, `git status` sem alteração).

Resultado: **sobreviveu**. `Test Files 2 passed (2) · Tests 32 passed (32)` com o mutante. No sandbox `/tmp` é somente leitura (`touch /tmp/qa_probe`: "Read-only file system") e `env -i PATH=... node --import tsx` devolve `os.tmpdir() = /tmp`; mesmo assim o `tsx` via `--import` e a sonda de APM rodaram sem erro (`{"transacao":null,"pg":false}`). Logo, os dois testes tocados não provam a correção: não há teste que falhe sem o `TMPDIR` no filho, e o vermelho antes do verde (`R-QA`) não existe para esta parte. A premissa do K-447 (filho sem TMPDIR cai no sandbox) não se reproduz nestes dois testes neste ambiente.

## docs:gerar com conflito (`aplicarBloco`, a função que o docs:gerar chama)
Rodei a função direto, em arquivos temporários no scratchpad, apagados no fim (o `docs:gerar` inteiro escreve nas páginas reais, então não foi usado). Bloco novo: `LINHA NOVA DO BLOCO`; hoje: 2026-11-20.

Caso 1, conflito só na linha `Revisão:` (lado HEAD 2026-11-01, outro lado 2026-11-10): sai página limpa, sem marcadores, `Revisão: 2026-11-20`, bloco novo gravado. Correto.

Caso 2, conflito num parágrafo escrito à mão (HEAD "prazo de 5 dias", outro lado "prazo de 10 dias"): sai página limpa, **fica só o lado HEAD ("prazo de 5 dias")**, o lado "prazo de 10 dias" é descartado sem aviso, sem erro, sem log. Contradiz a promessa do próprio comentário da função ("o gerador não sobrescreve texto escrito à mão") e a decisão de resolver conflito em texto de pessoa por inferência (CLAUDE.md: dúvida não se resolve por inferência). Só o `git` guarda o lado perdido. O teste novo em `blocos.test.ts` (+13 linhas) cobre a página só com conflito na Revisão; nenhum cobre conflito em texto à mão.

## Achados da 1ª rodada (ambos resolvidos no delta abaixo)
Rodada anterior sobre `22f121da`: A1 (mutante TMPDIR sobrevivia em job.test.ts e apm-partida.test.ts) e A2 (conflito em parágrafo à mão resolvido calado pelo lado HEAD, em blocos.ts). B1 (média, perda silenciosa de texto à mão) fechado com A2.

## Delta E2.619 (volta única, commit 89af12c6)
Intervalo `22f121da..89af12c6` (`forge-check parecer delta`): `ajuda-cli-filho.ts` e `.test.ts` (novos), `apm-partida.test.ts`, `job.test.ts`, `blocos.ts`, `blocos.test.ts`, `gerador.ts`. Rodado dentro do sandbox, sem o pronto.

| Cenário | Resultado |
|---|---|
| `cd server && npx vitest run tests/job.test.ts tests/apm-partida.test.ts tests/ajuda-cli-filho.test.ts` | 3 arquivos, 35 testes passam |
| `pnpm --filter @metricas-dspd/docs-contratos test` | 14 arquivos, 109 testes passam |
| Mutante 1: tirar `TMPDIR: origem.TMPDIR ?? tmpdir()` de `ambienteFilhoComTmp` (1 linha) | morreu: `ajuda-cli-filho.test.ts` 3 de 3 falham. Restaurado por cópia, `git status` limpo |
| Mutante 2 / prova: `aplicarBloco` com conflito num parágrafo escrito à mão (HEAD "prazo de 5 dias", outro "prazo de 10 dias"), em página temporária | lança `<pagina>:3: conflito de merge em texto fora do bloco gerado e da data de Revisão; resolva à mão`; página idêntica ao original (nada gravado); página temporária apagada |

`gravarGerados` passa `a.caminho` a `aplicarBloco` e a exceção sobe antes de `io.escrever`, então o `docs:gerar` não grava a página (o `docs:gerar` inteiro não foi rodado: escreve nas páginas reais). A1 resolvido: `ajuda-cli-filho.test.ts` protege a regra do TMPDIR, e os filhos de `job.test.ts` e `apm-partida.test.ts` usam o mesmo auxiliar. A2 resolvido: erro com caminho:linha, e os testes novos cobrem diff3, sem fechamento, conflito misto bloco/texto e título com `=======`. Sem achado novo.

## Provas
- Servidor: 35 passam; docs: 109 passam.
- Mutante TMPDIR: morto. Conflito à mão: erro com caminho:linha, página não gravada.
- Sem commit, sem pronto, sem `dangerouslyDisableSandbox`, `.env` não lido.
