---
tipo: qa
contrato: 1
pedido: 098-acelerato-todos-os-times
branch: fix/098-vocabulario-times-novos
commit: d33b7abd01621a0ea2d8fd87bef524e5ada89b54
parecer: aprovado
escopo: incremental
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-19
---

# QA: vocabulário dos times novos do Acelerato (098, E1.34)

parecer: reprovado. Seis arquivos de teste rodados um a um no head 8b85819f: cinco passam, `server/tests/dominio-acelerato.test.ts` cai (1 de 36). A volta acrescentou 5 chaves de categoria (135 na base, mais 29, mais 5 = 169 no arquivo versionado) e o teste ainda espera 164. Os cinco mutantes pedidos caem em teste. Limites: suíte inteira e `.pg.` ficam para o CI do PR; sem `forge-testes --vermelho`; não li `.env` nem a base.

## Diff contra a obrigação
Diff 35f819b8..8b85819f: normalizador, criterios-acelerato, totalizadores e testes dos times novos; decisões do dono de 19/11 (V1 e esclarecimento, Q1, Q2, Q3, etapas parecidas, regra de incidente).

| Obrigação | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| PADRÃO vale P4 e fica fora do S1 (V1) | `acelerato-normalizador` (3 testes PADRÃO), `dominio-acelerato-real` | nome exato, sem normalizar acento nem caixa | passa (65 e 22); cai em M-a e M-b |
| Q1: trabalho é tempo do time; Nova GMUD e To-Do são fila inicial; fim para o relógio | `ei-sust` "pedido 098, Q1 e Q2" | fronteira entre classes de etapa | passa (7); cai em M-d |
| Q2: quatro esperas novas não pausam e ficam não decididas | `ei-sust` (mesmo teste) | espera que não pausa o prazo | passa; cai em M-c |
| Categorias novas no domínio; TESTADEV444 fora | `dominio-acelerato-real` (2 testes) | item proibido na lista | passa (22); cai em M-e |
| Contagem de categorias do arquivo real | `dominio-acelerato` linha 32 | total exato da lista | FALHA: esperado 164, obtido 169 |
| Cadastro dos critérios com vigência 2026-11-19 | `criterios-acelerato` | vigência datada (T2.6) | passa (6) |
| Chamados lidos pelo normalizador | `dominio-acelerato.qa` | n/a | passa (3) |

## Execução (um arquivo por vez)
- acelerato-normalizador: 65 passam, rc=0
- dominio-acelerato: 35 passam, 1 falha, rc=1
- dominio-acelerato-real: 22 passam, rc=0
- dominio-acelerato.qa: 3 passam, rc=0
- criterios-acelerato: 6 passam, rc=0
- packages/metricas ei-sust: 7 passam, rc=0

## Mutantes (temporários; restaurados e conferidos com git status vazio e git diff --quiet rc=0)
- M-a: `normalizador.ts:52` (laço que grava PADRÃO como P4) vira comentário. Caem 3 em `acelerato-normalizador` e 2 em `dominio-acelerato-real`. Morto.
- M-b: `escalaPDaPrioridade` devolve `true` para PADRÃO (escala_p verdadeiro). Caem 3 em `acelerato-normalizador`; `dominio-acelerato-real` não cai. Morto.
- M-c: `totalizadores.ts`, `MOTIVO_DA_ESPERA` ganha 'aguardando atualização' (passa a pausar). Cai 1 em `ei-sust`. Morto.
- M-d: 'nova gmud' sai de `FILA_INICIAL_EI`. Cai 1 em `ei-sust`. Morto.
- M-e: `acelerato-dominio.json`, lista categoria ganha TESTADEV444. Caem 2 em `dominio-acelerato-real`; `dominio-acelerato` também cai, mas já estava vermelho. Uma primeira tentativa caiu na lista errada (etapa_fluxo) e foi descartada.

## Bugs
- B1 (média): a contagem de categorias do arquivo versionado diverge do teste. `dominio-acelerato.test.ts:27,32` espera 164; o arquivo tem 169. `docs/architecture/fontes/acelerato-listas.md:189` também diz 164 e que as 5 chaves de nomes repetidos não entraram, o que contradiz o arquivo. A volta acrescentou as 5 chaves sem rodar o teste. Corrige o node-backend (teste) e quem mantém a fonte (documento), conforme o que valer: 169 com as 5 chaves, ou sem elas.

## Delta (E1.38, head d33b7abd)
O delta do forge-check parecer listou, no domínio do QA, o intervalo 8b85819f..d33b7abd: dominio-acelerato.test.ts e acelerato-listas.md. Nada mais mudou.
- A1 resolvido: o teste (título e linha 32) espera 169 categorias. dominio-acelerato.test.ts: 36 de 36 passam. dominio-acelerato-real.test.ts: 22 de 22 passam, um por vez.
- A2 resolvido: acelerato-listas.md:189 diz 169 (135 + 29 + 5) e que as 5 chaves entraram na volta E1.36, coerente com o arquivo versionado.
- B1 fechado. Sem achado novo. Suíte inteira e `.pg.` seguem para o CI do PR.

parecer: aprovado
