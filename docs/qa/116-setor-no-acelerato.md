---
tipo: qa
contrato: 1
pedido: 116-setor-no-acelerato
branch: feature/116-b1-setor-equipe
commit: a9c504538
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-26
---
# Parecer de QA - 116 B1 (lista setor_equipe)

Head a9c504538, base develop ec5090c50. Local: `vitest run tests/dominio-acelerato.test.ts --maxWorkers=1`, 49 passaram. Suíte inteira: só o CI do PR.

| Obrigação (decisão do dono) | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| P-116-2: 14 pares com nome exato do setor | `E2.2 ... tem os 14 pares` | tamanho exato 14 | passou |
| P-116-2: 6 equipes sem setor fora da lista | `as 6 equipes sem setor` | ausência; 14 códigos únicos | passou |
| Rótulo fora da lista fechada recusado (P-116-1 = 4a) | `rótulo fora da lista fechada...` | texto inventado, caixa baixa, sobrenome, arroba | passou |
| Código de equipe inexistente recusado, sem eco do valor | `código fora da lista equipe...` | código ausente; lista equipe ausente | passou |
| Recorte e vocabulário iguais (hashes da coleta) | `não entra nos hashes` e `recorte e vocabulário seguem iguais` | 20 equipes, orgs 3 e 13, tipo 23 | passou |
| Carga idempotente, afeta vazio | `par válido: carga grava 1 linha...` | segunda carga sem gravação | passou |

Conferência independente do JSON: 20 equipes; as 6 sem setor (8, 103, 129, 6, 318, 27) existem em `equipe`; os 14 códigos existem em `equipe`; nenhum BusinessMap lido (a lista é constante local).

Mutação (cópia em $TMPDIR, só o arquivo do diff):
- M1 sem checagem de equipe: morreu. M2 sem checagem da lista fechada: morreu. M4 `setor_equipe` fora de CAMPOS_DE_CHAVE: morreu. M5 campo fora de CAMPOS_DOMINIO: morreu (módulo não carrega).
- M3 sem `rotuloDeSetorSeguro`: sobreviveu; equivalente, pois os 6 nomes fechados nunca casam sobrenome em caixa alta nem arroba (defesa em profundidade, aceito).

Vermelho: não rodado com `forge-testes` (projeto, sem a ferramenta); a base não exporta `SETORES_SUSTENTACAO` nem aceita `setor_equipe`, então os testes novos caem lá por carga.

## Achados
- A1 (recomendado) changelog.d/feature-116-setor-equipe-ac.md:3 · texto diz "A lista ainda não tem conteúdo", mas a lista tem os 14 pares neste head; corrigir antes do merge.
- A2 (recomendado) server/src/modulos/referencia/dominio-acelerato.ts:52 · SETORES_SUSTENTACAO duplica SETORES_FECHADOS de setor.ts; nenhum teste afirma que os 6 nomes coincidem, e a deriva quebraria a P-116-1 em silêncio.
