---
tipo: qa
contrato: 1
pedido: 112-prontos-e-recomendados
branch: chore/112-k485-versao-pacotes
commit: a7d33f01bc61a33744f49310cece2e34b83c77c2
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 0
bugs_baixos: 0
data: 2026-11-22
---

# QA: K-485 versão dos pacotes em 0.6.0

Classe N, só versão e changelog. O diff contra origin/develop (9084c835) toca quatro arquivos: três `package.json` (contratos, metricas, mock, de 0.5.0 para 0.6.0) e o fragmento `changelog.d/chore-112-k485-versao-pacotes.md`. Nenhum código de produção mudou, então não há teste novo nem vermelho antes do verde.

## Achados

## Critério → teste → resultado

| Critério                                                     | Teste                                                 | Fronteira protegida | Resultado                                              |
| ------------------------------------------------------------ | ----------------------------------------------------- | ------------------- | ------------------------------------------------------ |
| Três pacotes em 0.6.0 e iguais                               | leitura dos três `package.json` (grep de `"version"`) | n/a                 | passou                                                 |
| Fragmento de changelog válido                                | `node scripts/changelog.mjs conferir`                 | n/a                 | passou: 4 fragmentos válidos, rc=0                     |
| Tipos dos pacotes intactos                                   | `tsc --noEmit -p .` em contratos, metricas e mock     | n/a                 | passou: rc=0 nos três                                  |
| Contrato não regrediu                                        | vitest de `packages/contratos`, 2 workers             | n/a                 | passou: 13 arquivos, 243 testes                        |
| `@deprecated` do MOTIVO_AGUARDANDO_CAMPO citado no changelog | leitura de `packages/contratos/src/origem.ts:116-119` | n/a                 | passou: a marca já existe na base, o diff não a altera |

## Cenários e resultado real

- Versões: contratos, metricas e mock em 0.6.0. O `package.json` da raiz fica em 0.2.0, fora do escopo.
- Carga: o typecheck rodou com a carga de 1 minuto em 4,56, acima do limite de 4 do brief. Foi falha minha de ordem: o teste do contrato esperou a carga cair (3,93) antes de rodar. O typecheck é só leitura e terminou com rc=0.
- Não rodei pronto, pg, suíte inteira nem mutante: a entrega não tem lógica a mutar.
- Os `node_modules` já existiam na worktree, então não criei links e não há o que apagar.
