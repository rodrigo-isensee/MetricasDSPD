---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: fix/112-if-d5-responsavel
commit: 72a97472
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# Parecer de QA - IF-D5, pergunta do O26 sem falar de pessoa (E1.527)

Head `72a97472` (front, base develop). Diff: 1 linha em `web/src/content/catalogo-metricas.ts` (pergunta do O26: "Quantas trocas de responsável uma demanda sofre até ser entregue?" vira "Quantas vezes a demanda troca de mãos até ser entregue?"). O nome da métrica e a nota do O26 (`notas.ts`) não mudam; nenhum outro teste cita o texto antigo (grep em `e2e/` e `web/src`).

## Critério -> teste -> resultado

| Critério                                                          | Teste                                                                  | Fronteira protegida                                         | Resultado      |
| ----------------------------------------------------------------- | ---------------------------------------------------------------------- | ----------------------------------------------------------- | -------------- |
| Catálogo (`/metricas`) sem termo de pessoa (`verificarSemPessoa`) | `intensivo-filtros.spec.ts` "IF-D5 ..." (4 rotas, 1 worker, carga 0,8) | texto do catálogo na rota `/metricas?equipe=fluig&tipo=xyz` | ok: 1 passou   |
| Catálogo com busca por nome e pergunta (K-074 F6b) segue intacto  | `catalogo-busca-k074-f6b.spec.ts` (6 testes, 1 worker, carga 1,2)      | busca por pergunta, cartões no celular                      | ok: 6 passaram |

## Vermelho antes do verde

Cópia por `git archive HEAD` em pasta `mktemp -d`, com o texto antigo restaurado (1 ocorrência), mesmo comando (`playwright test --workers=1 --project=chromium tests/intensivo-filtros.spec.ts -g "IF-D5"`): falhou em `intensivo-filtros.spec.ts:761` (`verificarSemPessoa(... main ...)`, `1 failed`). Com o head, passa. A cópia foi apagada.

Limites: mutação não se aplica (mudança de texto, sem lógica); acessibilidade e suíte inteira ficam para o CI do PR.

## Achados

Nenhum.
