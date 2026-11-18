---
tipo: qa
contrato: 1
pedido: 110-ship-to-production
branch: develop
commit: 0679f037c00fbfdc612a939750849dbfcf807653
parecer: aprovado
escopo: completo
bugs_criticos: 0
bugs_altos: 0
bugs_medios: 2
bugs_baixos: 2
data: 2026-11-18
---

# Parecer de QA - raiz do repositório do front (E2.64)

Intervalo lido (só leitura): `301e0d56..0679f037`, 14 arquivos. Sem execução local (sem pnpm, sem docker, por restrição do brief); a medida do assistente (`fila397-ASSISTENTE-front-verde.txt`) é citada, não reproduzida: pronto da raiz rc 0, typecheck do e2e rc 0, web 1928/1928. Não há PR nem check-run `bateria`: a suíte fica para o CI do PR.

## Critério -> teste -> resultado
| Obrigação | Evidência | Fronteira protegida | Resultado |
|---|---|---|---|
| Token do registry nunca no `.npmrc` versionado (CLAUDE.md do front, credenciais só em `.env`) | `.npmrc` tem 1 linha, só escopo e URL; `grep authToken/_auth` em `.npmrc`, lockfile e `docker/` vazio | segredo no repositório | ok |
| Token do build só como segredo, nunca ARG/ENV/camada | `Dockerfile`: `RUN --mount=type=secret,id=npmrc,target=/root/.npmrc`; sem ARG de token | camada da imagem | ok |
| `.env` fora de repositório e de imagem | `.gitignore` e `.dockerignore` com `.env`, `.env.*`, `!.env.example` | credencial | ok |
| Pacotes publicados em versão exata e igual nos três (ADR 0034) | `web/package.json`: contratos, metricas, mock em `0.1.0` (sem `^`); lockfile resolve os 3 para `gitdev02…/projects/893/…-0.1.0.tgz` com integridade | versão exata | ok |
| `metricas` e `mock` só no modo mock (front não calcula) | movidos a `devDependencies`; `sem-mock` segue no `pronto` da web | bundle de produção | ok (execução: medida do assistente) |
| Sem submódulo, cópia ou caminho relativo ao back-end | `grep ^server` em `git ls-files`: 0; import de `server/` removido da spec | acoplamento | ok no código; ver A3 |
| Lint com as regras do monorepo | `eslint.config.js` novo (472 linhas); `pronto` roda `lint` | regra | ok (medida do assistente) |
| Comando de pronto `pnpm run pronto` | `package.json`: `lint`, `format:check`, `pronto` dos pacotes | n/a | ok |
| Spec L9-a não importa o servidor | diff da spec: import removido, função local | fronteira de repositório | ok, com A2 |

## Achados
- A1 (recomendado) .githooks/pre-push:11 · o hook chama `scripts/lint-alterados.sh` e `scripts/typecheck-alterados.sh`, que não existem neste repositório (`ls scripts` falha): todo push com árvore limpa sai com erro e é barrado. Dono do hook corrige ou remove a checagem.
- A2 (recomendado) e2e/tests-api/sem-zero-ajuste-069-l9a.spec.ts:19 · `semParteDeAjusteDePrioridade` copiada no e2e duplica a regra de publicação do L9-a sem vínculo com o original e pode divergir. Não é cálculo (T2.5 intacta), mas a biblioteca única pede uma só fonte.
- A3 (recomendado) e2e/tests-api/sem-zero-ajuste-069-l9a.spec.ts:1 · as specs de tests-api dependem do stub de API e de scripts/com-api-mock.sh, só do back-end; sem E2E_API_URL não rodam aqui. Devolver ao back-end ou publicar o stub (dono decide).
- A4 (recomendado) package.json:13 · `format:check` não cobre `e2e` (decisão do assistente: "sem e2e"), enquanto `format` o formata: o e2e fica sem portão de formatação. Também `e2e/tsconfig.json` não estende `tsconfig.base.json` (target e flags divergem). Cosmético.

## Observação

Sem achado bloqueante (nenhum defeito provado nem gatilho de segurança). A1 e A3 viram cartão médio, A2 e A4 baixo (R-QA).

## Vermelho antes do verde e mutação
Sem teste novo de correção ou de regra neste intervalo (raiz, configuração e troca de dependência): não se aplica. A spec L9-a só trocou a origem da função; mutação não rodada (sem pnpm).

## Casos de abuso / acessibilidade
Sem gatilho de segurança declarado no brief; sem mudança de interface (acessibilidade n/a).
