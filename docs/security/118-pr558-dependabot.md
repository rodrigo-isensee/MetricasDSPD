---
tipo: revisao-seguranca
contrato: 1
pedido: 118-varredura-de-sentido
branch: dependabot/npm_and_yarn/develop/producao-3e9a94234a
commit: 467b200526bdf749f88284b89f4163f8b0cedef0
parecer: aprovado
revisor: forge:security-engineer
data: 2026-11-27
---
# Review de segurança: PR #558 do Dependabot (grupo producao), E6.497

Leitura estática do PR #558 (GitHub, base `develop` do GitHub, que não é mais integrada; head `467b2005`, base `e3533451`):
`gh pr view 558`, `gh pr diff 558` (pnpm-lock.yaml +77/-150, server/package.json e web/package.json, 1 linha cada),
log do job `build` que falhou, `osv-scanner` no lockfile do head e `npm view` (licença, scripts de instalação, mantenedores,
data de publicação, proveniência) de cada versão que entra. Nada foi instalado nem executado do pacote. O PR não foi comentado nem fechado.

Gatilhos: cadeia de suprimentos (dependências de produção do back e do front).

**Veredito:** as três subidas são seguras e valem, mas só uma ainda tem o que fazer. Nenhum aviso de segurança conhecido nas versões
que entram, nenhuma licença não permissiva, nenhum script de instalação novo, mantenedores sem troca e todas as versões com
proveniência SLSA do npm e mais de 10 dias de publicadas. O PR em si não deve ser mesclado (ele mira a develop do GitHub).
O front já está nas versões novas; o back ainda não.

## Por dependência

| Pacote | De → para | Avisos (OSV) | Licença | Scripts de instalação | Mantenedores (npm) | Publicada | Proveniência |
|---|---|---|---|---|---|---|---|
| @fastify/swagger (server) | 9.9.3 → 9.9.5 | nenhum | MIT → MIT | nenhum | matteo.collina, eomm (os mesmos) | 2026-11-16 | SLSA v1 |
| @tanstack/react-query (web) | 5.107.1 → 5.108.0 | nenhum | MIT → MIT | nenhum | tannerlinsley, alemtuzlak, kevinvandy | 2026-11-17 | SLSA v1 |
| recharts (web) | 3.10.1 → 3.11.0 | nenhum | MIT → MIT | nenhum | nikolasrieble, ckifer, corkscreewe | 2026-11-17 | SLSA v1 |

Transitivas que mudam junto, todas de patch ou menor, MIT ou ISC, sem script de instalação e com proveniência:
@tanstack/query-core 5.108.0, @reduxjs/toolkit 2.14.0, react-redux 9.3.1, immer 11.2.10, es-toolkit 1.53.2 (duas cópias viram uma),
@babel/runtime 7.29.14, victory-vendor 37.4.1 (licença `MIT AND ISC` → `MIT AND ISC AND BSD-3-Clause`, as três permissivas; passa a
depender dos d3 publicados em vez de copiá-los: d3-array 3.2.5, d3-scale 4.0.3, d3-shape 3.2.1 e afins, ISC). De carona, fora do grupo
producao: ws 8.23.0 (sem proveniência, como as versões anteriores) e typed-query-selector 2.12.4, ambos só via puppeteer-core
(ferramenta de desenvolvimento/perf), sem alcance em produção.

`osv-scanner` no lockfile do head acusa 2 avisos médios (glob 13.0.6 GHSA-3g3m-2fjr-6pw4, minimatch 10.2.6 GHSA-g3hv-75wg-m249),
os dois já presentes antes e não tocados pelo PR (nenhuma linha de glob ou minimatch no diff); já triados (K-370, fechado pelo dono em 25/11).

## O que as subidas mudam em comportamento

- **@fastify/swagger 9.9.5:** duas correções de resolução de `$ref` em schemas compartilhados de parâmetros (fastify-swagger#970 e #973).
  No back o plugin só gera o documento OpenAPI (`server/src/app.ts:84`, sem UI de swagger exposta); nenhuma superfície nova. Pode mudar
  o OpenAPI gerado, então o job `openapi` é o que confere (no PR ele passou).
- **@tanstack/react-query 5.108.0:** exports explícitos no lugar de `export *`, API pública mantida. Sem efeito de segurança.
- **recharts 3.11.0:** temas, padrões e rótulos novos, e duas correções de robustez úteis (laço infinito e ReDoS em `reduceCSSCalc`,
  recharts#7610 e #7620). No nosso uso os valores de CSS vêm do código, não do usuário, então não havia caminho de ataque antes;
  é ganho de robustez, não correção de vulnerabilidade.

## Por que o build cai

Não é segurança: o gate de bundle do PR (`e2e/scripts/gate.mjs`, ADR 0003) reprova o chunk de gráficos, 133,81 KB gzip contra o teto
de 130 KB (o recharts 3.11 cresceu). No repositório do front no GitLab o gate já foi reorganizado (`e2e/scripts/tamanho-bundle.mjs:10`,
biblioteca `graficos-*` separada do código próprio `charts-*`) e o lockfile da develop do front já resolve recharts 3.11.0 e
react-query 5.108.0 (`pnpm-lock.yaml:3535` e `:1564` em `gitlab-front/develop` 237f0018). O orçamento é do tech-lead e da ADR 0003, não deste parecer.

## Onde entram (GitLab)

- **Back (origin, metricas-dspd):** a develop `3edf930f` ainda tem `"@fastify/swagger": "^9.9.3"` (`server/package.json:61`) e o lock em
  9.9.3 (`pnpm-lock.yaml:673`). Vale um cartão novo, prioridade baixa, dono `forge:node-backend`: "[deps] @fastify/swagger 9.9.3 → 9.9.5
  no back (sem aviso de segurança; correção de $ref no OpenAPI gerado), com o job openapi verde". Não há cartão aberto de dependência no
  KANBAN onde encaixar; não precisa de novo parecer de segurança se a subida for só essa (este parecer cobre a 9.9.5).
- **Front (gitlab-front, metricas-dspd-frontend):** nada a fazer em segurança: o lockfile já está em recharts 3.11.0 e react-query 5.108.0.
  Resta só o piso do especificador em `web/package.json` (`^5.107.1` e `^3.10.1`, linhas 26 e 33), cosmético; se o tech-lead quiser
  alinhar, vai junto do próximo cartão do front que tocar o `web/package.json`, sem cartão próprio.
- **PR #558:** fechá-lo é do dono ou do tech-lead (a develop do GitHub não é integrada); este parecer não o comenta nem fecha.

## Lacunas

Nenhuma ferramenta faltou (osv-scanner, gitleaks e semgrep no PATH). Mantenedor por versão não é exposto pelo `npm view`; a troca de
mantenedor foi conferida pela lista atual e pela proveniência SLSA de cada versão (publicada pelo CI do próprio projeto).
