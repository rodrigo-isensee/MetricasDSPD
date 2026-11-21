Agente destino: forge:devops-engineer
Pedido: 112-prontos-e-recomendados
Tipo: codigo
Branch: fix/112-k479-pronto-versao-pacotes-front   Base: develop   Base-sha: 0278ca862a6c64bba6dcf0eefdae38e188153ec2
Etapa: codigo   Cobre: E1.30

## Objetivo
K-479 no front, volta única dos portões: validar o nome do pacote antes de montar o caminho (segurança A1) e os recomendados baratos do review.

## Entregar
- "E1.30 (devops-engineer): volta única do K-479 no front (segurança A1, review A3 e A5)." (E1.30)
- (E1.30, E1) (E2) nada aqui. (E3) nada aqui. (E1) Na worktree /home/rodrigoisensee/MetricasDSPD-wt/front-k479 (repositório do front, branch fix/112-k479-pronto-versao-pacotes-front, head 199cb587 (outro repositório)), volta única com o que os três portões pediram (review E1.27 em docs/reviews/k479-pronto-pacotes.md, segurança E1.28 em docs/security/112-prontos-e-recomendados.md, QA E1.29 aprovado): (1) segurança A1, obrigatório: em scripts/checar-pacotes.mjs perto da linha 79, valide o nome com a expressão ^@metricas-dspd/[a-z0-9][a-z0-9._-]*$ antes do join; nome fora dela para com mensagem clara; acrescente o teste com o nome @metricas-dspd/../../../../fora (a sonda S1), que não pode ler fora da raiz; (2) review A3: ponha o test:pacotes no início do pronto da raiz (custa 0,3 s); (3) review A5: entrada do pnpm-workspace.yaml com glob ou comentário na linha não é mais pulada calada: o script avisa e para (o front hoje lista só web e e2e, então não muda o resultado de hoje). Os achados A1, A2 e A4 do review (formas de faixa que o front não usa e o eslint em scripts/) ficam para cartão. Os pareceres na worktree não são seus: não os edite nem os commite. Rode node --test scripts/checar-pacotes.test.mjs, o script na worktree (rc 0) e o prettier; sem o pronto inteiro e sem e2e (a fila do assistente usa a máquina). Commit seu na branch só dos seus arquivos, sem push. Sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: scripts/checar-pacotes.mjs, scripts/checar-pacotes.test.mjs, package.json

## Ler
- comece por `forge-check proximo 112-prontos-e-recomendados --etapa E1.30` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/112-prontos-e-recomendados.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 112-prontos-e-recomendados até 4ac6b3b757effc416378bd8dcb0a045557603bd8a8659b32a10c426a310cc7d7 (1 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/112-prontos-e-recomendados.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0032
- Erro recorrente (30 dias): ambiente em 3 · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente (30 dias): escopo em 3 · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E1.5, E1.6, E1.7, E1.8, E1.9, E1.10, E1.11, E1.12, E1.13, E1.14, E1.15, E1.16, E1.17, E1.18, E1.19, E1.20, E1.21, E1.22, E1.23, E1.24, E1.25, E1.26, E1.27, E1.28, E1.29, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E2.8, E2.9, E2.10, E2.11 · outras delegações
- E2.12, E2.13, E2.14, E2.15, E2.16, E2.17, E2.18, E2.19, E2.20, E2.21, E2.22, E2.23, E2.24, E2.25, E2.26, E2.27, E2.28 · outras delegações

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/front-k479/scripts/checar-pacotes.test.mjs` · existe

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
