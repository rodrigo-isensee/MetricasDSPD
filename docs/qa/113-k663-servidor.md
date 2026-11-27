---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k663-alertas-amostra
commit: 1f4ddd656671cc332362ef6c653d4fa74db76539
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---
# QA: 113, K-663 servidor (E18.430)

Escopo: diff `c41d51b99..fb4f289cb` (11 arquivos), pergunta 61 = decisão 5a do dono. Alertas T2, T4, S2 e S1 da Visão geral contam classes de 1 a 19 itens, 0 fica fora, campo novo opcional `alertas[].amostraPequena`.

## Achados
- A1 (recomendado) packages/metricas/src/visaoGeral.amostra-pequena.test.ts:1 · o teste do autor cobre só S1 e S2; T2 e T4 (19, 0, 20 e T2 sem SLE) não tinham teste. Cobri no arquivo novo visaoGeral.qa-k663.test.ts (7 testes, sem commit, na worktree); o autor o inclui num commit de teste.

## Critério → teste → resultado
| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| 19 itens: conta em valor e de, com aviso (S1, S2) | visaoGeral.amostra-pequena.test.ts (autor) | limite superior da amostra pequena | passa; cai na base |
| 0 itens: fora, sem alerta (S1, S2) | idem | vazio | passa |
| 20 itens: conta, chave amostraPequena ausente (S1, S2) | idem | piso de 20 | passa |
| Indicador do nível não muda (regra de 20) | idem, caso 4 | indicadores inalterados | passa |
| T2 19 fora do SLE: conta e avisa | visaoGeral.qa-k663.test.ts | limite 19 | passa; cai na base |
| T2 20: sem aviso; 0: sem alerta | idem | piso 20; vazio | passa |
| T2 sem SLE publicado: fora | idem | sem referência | passa (t2.ts:38 retorna antes do veredito) |
| T4 n=19 (chegadas+saídas): conta e avisa; n=20 sem aviso; 0 sem alerta | idem | limite 19/20; vazio | passa; 19 cai na base |
| Campo opcional é compatível (objeto aberto, sem x-fechado) | docs:check com a fotografia da base | contrato | ver abaixo: passa, sem aceite |

## Cenários e resultado real
- Fotografia e a dúvida do 115 B3 T4: o objeto `alertas[]` não tem `x-fechado` (0 ocorrências na fotografia). Restaurei a fotografia da base (`c41d51b99`) e rodei `pnpm run docs:check`: acusa só `$.alertas[].amostraPequena: campo novo opcional` e manda fotografar; `pnpm run docs:fotografar` gravou sem recusa, com `aceitas.json` vazio. No B3 o `situacaoFila` era obrigatório; aqui o campo é opcional em objeto aberto (linha 1 do §2 da política): compatível, sem aceite na v1. Fotografia restaurada ao commit e conferida (`git diff` vazio). Resolvido: vale o molde aditivo, sem aceite.
- Vitest (`--maxWorkers=1`, 4 GB disponíveis): metricas `src/visaoGeral*` 4 arquivos, 16 testes ok; contratos 16 arquivos, 450 testes ok; meu arquivo 7 testes ok.
- Vermelho: com `visaoGeral.ts` da base, caem 3 testes (S1/S2 19 do autor, T2 19 e T4 19 do QA); restaurado e conferido sem diferença.
- Mutação em `visaoGeral.ts` (4 mutantes à mão: marcador invertido, veredito invertido, classe com 0 entrando, `some` por `every`): os 4 morrem (6, 3, 6 e 2 testes caem).
- Banco (`.pg`): Postgres descartável (como `scripts/test-pg.sh`, só os arquivos pedidos). painel-real-f6.pg e metricas.pg passam; alvos-acelerato.pg falha 7 testes quando roda sem o calendário gravado (`expediente gravado (0 min)`) e passa 18 de 18 com `calendario-referencia.pg` junto. O diff não toca `server/`; é dependência de ordem do teste, não do K-663. O sandbox bloqueou a conexão ao Postgres do contêiner; rodei esse script fora do sandbox.
- Acessibilidade e E2E: não se aplica (só servidor; o selo é do front).
- ci: sem PR aberto; o `bateria` do sha não existe ainda. Fica para o PR.

## Revalidação do merge da develop (E6.385, head 1f4ddd656, base a97fb45d7)
Conflitos somados sem linha nova. Comando: `cd packages/metricas && vitest run src/visaoGeral.amostra-pequena.test.ts src/visaoGeral.qa-k663.test.ts` -> 2 arquivos, 11 testes passam. O arquivo de QA (`visaoGeral.qa-k663.test.ts`) está no head. `trava:versao` vermelha de propósito (a versão sobe no pacote do grupo); a bateria inteira é do CI do PR. Sem achado novo; aprovado (o A1 acima está atendido pelo arquivo de QA).
- suíte: parcial, só os arquivos tocados e os `.pg` acima; a inteira roda no CI do PR.
