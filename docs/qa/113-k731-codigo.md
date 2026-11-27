---
tipo: qa
contrato: 1
pedido: 113-como-ler-para-leigos
branch: fix/113-k731-projeto-estrategico
commit: 6e46fcf5e11701113baa5a34a3fcea342a0e04ea
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-27
---
# QA K-731 (projeto no Estratégico é só o card do tipo Projeto no quadro do Gerente)

Head 6e46fcf5e, já com a develop atual (0 commits atrás de origin/develop). Plano a partir do desenho `docs/architecture/113-k731-projeto-estrategico.md` e da decisão P-K668-FL3 = 1a. Execução leve, 1 worker; mutação numa cópia fora da worktree.

| Critério | Teste | Fronteira protegida | Resultado |
|---|---|---|---|
| C1: projeto = tipo Projeto no quadro 35; type_id numérico ou texto | `normalizador-businessmap.test.ts` K-731 | tipo e quadro certos | passou |
| C1: outro tipo no 35, Projeto fora do 35, referência sem o tipo ficam NULL, com nota `projeto_outro_tipo` / `tipo_projeto_ausente` | idem | tipo, quadro, vazio | passou |
| C1: frente e story não mudam nem ganham nota | idem | regressão | passou |
| Fonte única do id: 1 linha vigente, 0 ou 2 linhas = null, nome por parâmetro | `tipo-projeto-vigente.test.ts` | vazio e ambíguo | passou |
| Biblioteca: card sem granularidade sai do E1 e a frente abaixo dele cai em "Sem projeto" (T7) | `projeto-tipo-quadro-gerente.test.ts` | NULL na cadeia de pais | passou |
| C2: versão de critério registrada, com a data da implantação | `criterios.te-lotes.test.ts` | T2.6 | passou |

## Execução
- server: `npx vitest run tests/normalizador-businessmap.test.ts tests/tipo-projeto-vigente.test.ts tests/normalizador-o18-qa-113.test.ts` = 3 arquivos, 104 testes verdes.
- packages/metricas: `npx vitest run src/businessmap/projeto-tipo-quadro-gerente.test.ts src/core/criterios.te-lotes.test.ts` = 2 arquivos, 19 testes verdes.
- `tsc --noEmit` de server e de packages/metricas: sem erro. eslint dos arquivos do diff: 0 erros (os de `server/tests` são ignorados pela configuração do projeto). prettier: os 9 avisos são todos de `server/`, que não segue o prettier (o arquivo da develop também avisa); `packages/metricas` limpo.
- `projetor-businessmap.pg.test.ts` NÃO rodei: não há PostgreSQL na estação (sem psql nem porta 5432). O ajuste do teste pg segue sem execução; roda no CI.

## Vermelho antes do verde
Cópia com `normalizador.ts` da develop e o teste novo: `Tests 1 failed | 97 passed (98)`, cai o `K-731 (P-K668-FL3 = 1a)...`. Com o código do head, passa.

## Mutação à mão (cópia em /tmp, restaurada por cópia do original, diff vazio a cada vez)
| Mutante | Resultado |
|---|---|
| M1 comparação do quadro 35 trocada por `true` | morreu (K-731) |
| M2 comparação do tipo Projeto trocada por `true` | morreu (K-731) |
| M4 nota sempre `projeto_outro_tipo` | morreu |
| M5 granularidade não vira null | morreu |
| M6 `length === 1` vira `>= 1` (lerTipoProjetoVigente) | morreu (tipo-projeto-vigente) |
| M7 some `vigente_ate IS NULL` do SQL | morreu |
| M3 tira a guarda `ref.tipoProjeto !== null` | sobreviveu: equivalente. Com tipo ausente o `texto(type_id)` só iguala `null` se o card não tem type_id, e esse card já sai sem granularidade antes (nota `tipo_sem_referencia`); provado com teste extra na cópia, que passou também com o mutante. A guarda é defensiva. |

## Observações
- Mexe em `packages/metricas/src` sem subir versão: entra no grupo 0.10.0, como o brief diz.
- O aviso `projecao_tipo_projeto_ausente` vai a stderr sem id nem título; sem dado de pessoa.
