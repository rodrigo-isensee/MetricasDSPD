Agente destino: forge:devops-engineer
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k479-pronto-versao-pacotes-front   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: codigo   Cobre: E1.24

## Objetivo
K-479 no repositório do front: o pronto avisa, antes dos testes, quando os pacotes @metricas-dspd instalados em node_modules não atendem ao que o package.json declara.

## Entregar
- "E1.24 (devops-engineer): K-479 refeito no repositório do front, onde o incidente aconteceu." (E1.24)
- (E1.24, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k479 (repositório do front, branch fix/112-k479-pronto-versao-pacotes-front, a partir da develop fa17a6a6 (outro repositório)): o incidente da F5 foi aqui: o web declarava os pacotes @metricas-dspd (vindos do registro) em 0.4.0 e o node_modules tinha 0.3.0, e o pronto deu 6 falhas falsas. A versão anterior, feita no back, não pegava esse caso (review E1.21 A1: no back as dependências são workspace:*). Faça no front: um script sem rede e sem dependência nova que, para cada dependência @metricas-dspd/* declarada nos package.json do front, lê a versão instalada em node_modules/@metricas-dspd/<nome>/package.json do consumidor e confere se ela atende à faixa declarada (exata, ^ e ~; use o semver que já estiver instalado, se houver, senão uma comparação própria pequena só para essas três formas); se não atende ou falta, para com a mensagem (pasta, pacote, faixa declarada, instalada) e o comando pnpm install. Ligue-o no início do script pronto do package.json da raiz, antes do lint. Teste com diretório temporário cobrindo: atende, defasado (0.4.0 contra 0.3.0, o caso da F5), faixa ^ atendida por versão maior compatível (não pode bloquear em falso, review A2), pacote ausente e a mensagem com pnpm install. Não mexa no .gitlab-ci.yml. Rode o teste novo, o script na própria worktree (deve dar rc 0), eslint e prettier; não rode o pronto inteiro nem e2e (a fila do assistente usa a máquina). Commit seu na branch, sem push. Sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: package.json, scripts/

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.24` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): ambiente em 3 · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente (30 dias): escopo em 3 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11, E2.12, E2.13, E2.14, E2.15, E2.16, E2.17 · outras delegações
- E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k479/package.json` · existe

## Formas aceitas pelos hooks (copie, não reescreva)
- commit com mensagem de uma linha: `git commit -m 'tipo(escopo): descrição'`
- commit com mensagem em heredoc (heredoc só com o delimitador entre aspas (<<'EOF' ou <<'FIM'), sem -, fechado por uma linha só com ele):
```
git commit -m "$(cat <<'EOF'
tipo(escopo): descrição
EOF
)"
```

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
