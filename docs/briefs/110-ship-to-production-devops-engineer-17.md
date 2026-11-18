Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: develop   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: codigo   Cobre: E2.72

## Objetivo
Lote 5 do front: imagem do web sem root, upstream por variável e HEALTHCHECK.

## Entregar
- "E2.72 (devops-engineer): lote 5 do front (docs/devops/110-lote5-imagem.md, seções 2, 3, 4 e 6): template do nginx com API_UPSTREAM, nginx-unprivileged na 8080 por digest, HEALTHCHECK, .dockerignore e parecer de devops, na branch feature/110-front-lote5." (E2.72)
- (E2.72, E2) (E1) nada aqui. (E2) Na pasta do front /home/rodrigoisensee/MetricasDSPD-wt/front-l5 (branch feature/110-front-lote5, head ca063160 (outro repositório)), implemente o lote 5 do front como desenhado em /home/rodrigoisensee/Metricas/MetricasDSPD/docs/devops/110-lote5-imagem.md, seções 2, 3 e 4: HEALTHCHECK do web na 8080 em /; docker/web/nginx.conf vira docker/web/default.conf.template com proxy_pass da variável API_UPSTREAM e ENV API_UPSTREAM=http://api:3000, mantendo proxy_set_header Host com o host original; base nginxinc/nginx-unprivileged na 8080 fixada por digest, EXPOSE 8080, base do build por digest, o segredo npmrc de build sem mudança; .dockerignore. Grave o parecer de devops em docs/devops/110-front-lote5.md da pasta do front, com o que o CI do front deve provar (seção 6) e a mudança de porta 80 para 8080 a avisar ao DevOps. Se não conseguir o digest sem rede, deixe a tag e declare a lacuna no parecer. Não mexa no pipeline do DevOps (.gitlab-ci.yml) nem no repositório do back-end. Só Edit/Write, git só leitura, sem pnpm, sem docker, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docker/web/, .dockerignore, docs/devops/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até 807419bc3c6d55f0af17892d6f9922bc553e3f44490809e7ec73570f92295b06 (30 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0018, ADR 0033
- aplicáveis a E2.72 (copiadas literalmente):
- DECISÃO DO DONO (2026-11-18 11:18): P-110-10: juntar sem force (merge --allow-unrelated-histories da origin/X sobre a gitlab/X em main, homolog e develop); develop e homolog o assistente envia; main o dono envia → "A, temos que levar os fontes mais atualizados para la ja com tudo que esta na main, homolog e dev. Para continuar o trabalho." · atributos: confere=seguro; forge=0.47.4
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E2.1"
- "E2.2"
- "E2.3"
- "E2.4"
- "E2.5"
- "E2.6"
- "E2.7"
- "E2.8"
- "E2.9"
- "E2.10"
- "E2.11"
- "E2.12"
- "E2.13"
- "E2.14"
- "E2.15"
- "E2.16"
- "E2.17"
- "E2.18"
- "E2.19"
- "E2.20"
- "E2.21"
- "E2.22"
- "E2.23"
- "E2.24"
- "E2.25"
- "E2.26"
- "E2.27"
- "E2.28"
- "E2.29"
- "E2.30"
- "E2.31"
- "E2.32"
- "E2.33"
- "E2.34"
- "E2.35"
- "E2.36"
- "E2.37"
- "E2.38"
- "E2.39"
- "E2.40"
- "E2.41"
- "E2.42"
- "E2.43"
- "E2.44"
- "E2.45"
- "E2.46"
- "E2.47"
- "E2.48"
- "E2.49"
- "E2.50"
- "E2.51"
- "E2.52"
- "E2.53"
- "E2.54"
- "E2.55"
- "E2.56"
- "E2.57"
- "E2.58"
- "E2.59"
- "E2.60"
- "E2.61"
- "E2.62"
- "E2.63"
- "E2.64"
- "E2.65"
- "E2.66"
- "E2.67"
- "E2.68"
- "E2.69"
- "E2.70"
- "E2.71"
- "E2.73"
- "E2.74"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/develop` igual ao head local
- PQ-2 (cmd, do autor): `forge-check entrega 110-ship-to-production --branch develop --base develop --base-sha acb62951646cfebc2243c8429e1f6582bc9d1175 --etapa codigo` · espera: rc=0

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (só <<'EOF' exato):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
