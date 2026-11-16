Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: feature/105-o22-spike   Base: develop   Base-sha: 2c56d33bc166010ae4d1e066e7ecaf7641c80bea
Etapa: codigo   Cobre: E7.104

## Objetivo
Operacionais com dado real.

## Entregar
- "E7.104 (node-backend): O22: spike B5 e levantamento das contas de automação." (E7.104)
- (E7.104, E7) (E1) (E2) (E3) (E4) (E5) (E6) nada aqui. Decisões do dono (16/11): o O22 (primeiro toque) = primeira atualização de qualquer tipo no card feita por pessoa; a coleta guarda só o instante e se foi pessoa ou automação, sem nome nem texto. Sobre as contas de automação (D4), o dono escolheu "B": o time levanta as contas suspeitas e mostra só a ele para confirmar. Plano: /home/rodrigoisensee/pedidos-assistente/plano-o22.md (lote B5, dúvidas D4 e D5). Faça o B5 como um script de spike só de leitura (só GET na API do BusinessMap, credencial só pelo .env, nada gravado na base), no molde dos scripts bm:spike e bm:diagnostico do projeto, que o assistente roda: (1) para uma amostra pequena de cards (por exemplo 30 de times diferentes), GET /cards/{id}/revisions e GET /cards/comments em lote: confirmar a forma da resposta, se edição de título ou descrição gera revisão, e se há user_id por revisão; (2) levantamento das contas: por user_id, quantas ações na amostra, em que horários e em quantos cards, marcando as suspeitas de automação (volume alto, madrugada, ações em lote no mesmo segundo); o nome da conta só pode aparecer num arquivo de saída que vai só ao dono, fora do repositório, em /home/rodrigoisensee/pedidos-assistente/ (o script recebe o caminho de saída e recusa caminho dentro do repositório); (3) D5: se regra automática do BusinessMap aparece com o user_id de quem a criou. Nada de nome, e-mail ou texto em log, teste ou commit; testes do script com dados fictícios. Escreva o pedido de execução para o assistente em /home/rodrigoisensee/pedidos-assistente/o22-spike-RODAR.txt (comando exato, só leitura, da raiz da develop). O security-engineer revisa depois. Git fora do sandbox: git fetch; git switch --no-track -c feature/105-o22-spike origin/develop (worktree nova: pnpm install --offline; fora do sandbox se recusar escrita). tsc, lint e testes do script, --maxWorkers=2. Push sem -u nem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/105-o22-spike. Sem PR.
- arquivos: server/, docs/architecture/, /home/rodrigoisensee/pedidos-assistente/o22-spike-RODAR.txt

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até 25fd800ac872bfb76134804413789fc580d85a51999ff3fb2cf8596de1067570 (58 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0020

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (a…" · outra
- "E1.2 (t…" · outra
- "E1.3 (q…" · outra
- "E1.4 (n…" · outra
- "E1.5 (n…" · outra
- "E1.6 (n…" · outra
- "E1.7 (n…" · outra
- "E1.8 (t…" · outra
- "E1.9 (q…" · outra
- "E1.10 (n…" · outra
- "E1.11 (n…" · outra
- "E2.1 (j…" · outra
- "E3.1 (r…" · outra
- "E3.2 (t…" · outra
- "E3.3 (q…" · outra
- "E3.4 (r…" · outra
- "E3.5 (t…" · outra
- "E3.6 (q…" · outra
- "E3.7 (u…" · outra
- "E3.8 (t…" · outra
- "E3.9 (r…" · outra
- "E3.10 (r…" · outra
- "E3.11 (t…" · outra
- "E3.12 (q…" · outra
- "E3.13 (r…" · outra
- "E3.14 (t…" · outra
- "E3.15 (q…" · outra
- "E3.16 (u…" · outra
- "E3.17 (r…" · outra
- "E3.18 (t…" · outra
- "E3.19 (q…" · outra
- "E3.20 (u…" · outra
- "E3.21 (t…" · outra
- "E3.22 (r…" · outra
- "E3.23 (t…" · outra
- "E3.24 (q…" · outra
- "E3.25 (r…" · outra
- "E3.26 (t…" · outra
- "E3.27 (q…" · outra
- "E3.28 (r…" · outra
- "E3.29 (t…" · outra
- "E3.30 (n…" · outra
- "E3.31 (r…" · outra
- "E3.32 (t…" · outra
- "E3.33 (q…" · outra
- "E3.34 (n…" · outra
- "E3.35 (t…" · outra
- "E3.36 (q…" · outra
- "E3.37 (u…" · outra
- "E3.38 (t…" · outra
- "E3.39 (r…" · outra
- "E3.40 (t…" · outra
- "E3.41 (q…" · outra
- "E3.42 (s…" · outra
- "E3.43 (t…" · outra
- "E3.44 (u…" · outra
- "E3.45 (n…" · outra
- "E3.46 (t…" · outra
- "E3.47 (q…" · outra
- "E3.48 (r…" · outra
- "E3.49 (r…" · outra
- "E3.50 (t…" · outra
- "E3.51 (q…" · outra
- "E3.52 (u…" · outra
- "E3.53 (r…" · outra
- "E3.54 (t…" · outra
- "E3.55 (q…" · outra
- "E3.56 (t…" · outra
- "E3.57 (d…" · outra
- "E3.58 (t…" · outra
- "E3.59 (q…" · outra
- "E3.60 (r…" · outra
- "E3.61 (t…" · outra
- "E3.62 (q…" · outra
- "E3.63 (s…" · outra
- "E3.64 (t…" · outra
- "E4.1 (a…" · outra
- "E4.2 (a…" · outra
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E5.6 (n…" · outra
- "E5.7 (t…" · outra
- "E5.8 (d…" · outra
- "E5.9 (t…" · outra
- "E5.10 (d…" · outra
- "E5.11 (d…" · outra
- "E5.12 (t…" · outra
- "E5.13 (t…" · outra
- "E5.14 (t…" · outra
- "E5.15 (s…" · outra
- "E5.16 (q…" · outra
- "E5.17 (d…" · outra
- "E5.18 (t…" · outra
- "E5.19 (d…" · outra
- "E5.20 (t…" · outra
- "E5.21 (t…" · outra
- "E5.22 (t…" · outra
- "E5.23 (s…" · outra
- "E5.24 (q…" · outra
- "E5.25 (d…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra
- "E6.3 (t…" · outra
- "E6.4 (q…" · outra
- "E6.5 (n…" · outra
- "E6.6 (n…" · outra
- "E6.7 (u…" · outra
- "E6.8 (n…" · outra
- "E6.9 (t…" · outra
- "E6.10 (q…" · outra
- "E6.11 (n…" · outra
- "E6.12 (t…" · outra
- "E6.13 (q…" · outra
- "E6.14 (t…" · outra
- "E6.15 (q…" · outra
- "E6.16 (n…" · outra
- "E6.17 (t…" · outra
- "E6.18 (q…" · outra
- "E6.19 (s…" · outra
- "E6.20 (n…" · outra
- "E6.21 (t…" · outra
- "E6.24 (n…" · outra
- "E6.25 (t…" · outra
- "E6.26 (q…" · outra
- "E6.27 (s…" · outra
- "E6.28 (n…" · outra
- "E6.29 (u…" · outra
- "E6.30 (r…" · outra
- "E6.31 (t…" · outra
- "E6.32 (q…" · outra
- "E6.33 (u…" · outra
- "E6.34 (r…" · outra
- "E6.35 (u…" · outra
- "E6.36 (t…" · outra
- "E6.37 (q…" · outra
- "E6.38 (r…" · outra
- "E6.39 (r…" · outra
- "E6.40 (t…" · outra
- "E6.41 (q…" · outra
- "E6.42 (r…" · outra
- "E6.43 (t…" · outra
- "E6.44 (q…" · outra
- "E7.1 (n…" · outra
- "E7.2 (n…" · outra
- "E7.3 (n…" · outra
- "E7.4 (n…" · outra
- "E7.5 (n…" · outra
- "E7.6 (n…" · outra
- "E7.7 (t…" · outra
- "E7.8 (q…" · outra
- "E7.9 (s…" · outra
- "E7.10 (u…" · outra
- "E7.11 (u…" · outra
- "E7.12 (r…" · outra
- "E7.13 (n…" · outra
- "E7.14 (t…" · outra
- "E7.15 (q…" · outra
- "E7.16 (n…" · outra
- "E7.17 (n…" · outra
- "E7.18 (r…" · outra
- "E7.19 (s…" · outra
- "E7.20 (n…" · outra
- "E7.21 (u…" · outra
- "E7.22 (t…" · outra
- "E7.23 (t…" · outra
- "E7.24 (q…" · outra
- "E7.25 (t…" · outra
- "E7.26 (q…" · outra
- "E7.27 (s…" · outra
- "E7.28 (u…" · outra
- "E7.29 (t…" · outra
- "E7.30 (r…" · outra
- "E7.31 (n…" · outra
- "E7.32 (t…" · outra
- "E7.33 (r…" · outra
- "E7.34 (t…" · outra
- "E7.35 (t…" · outra
- "E7.36 (t…" · outra
- "E7.37 (q…" · outra
- "E7.38 (q…" · outra
- "E7.39 (u…" · outra
- "E7.40 (u…" · outra
- "E7.41 (t…" · outra
- "E7.42 (t…" · outra
- "E7.43 (s…" · outra
- "E7.44 (s…" · outra
- "E7.45 (t…" · outra
- "E7.46 (t…" · outra
- "E7.47 (n…" · outra
- "E7.48 (t…" · outra
- "E7.49 (q…" · outra
- "E7.50 (s…" · outra
- "E7.51 (n…" · outra
- "E7.52 (n…" · outra
- "E7.53 (t…" · outra
- "E7.54 (q…" · outra
- "E7.55 (r…" · outra
- "E7.56 (t…" · outra
- "E7.57 (q…" · outra
- "E7.58 (u…" · outra
- "E7.60 (s…" · outra
- "E7.61 (s…" · outra
- "E7.62 (n…" · outra
- "E7.63 (s…" · outra
- "E7.64 (n…" · outra
- "E7.65 (n…" · outra
- "E7.66 (s…" · outra
- "E7.67 (t…" · outra
- "E7.68 (n…" · outra
- "E7.69 (n…" · outra
- "E7.70 (s…" · outra
- "E7.71 (t…" · outra
- "E7.72 (t…" · outra
- "E7.73 (q…" · outra
- "E7.74 (t…" · outra
- "E7.75 (q…" · outra
- "E7.76 (u…" · outra
- "E7.77 (n…" · outra
- "E7.78 (s…" · outra
- "E7.79 (r…" · outra
- "E7.80 (s…" · outra
- "E7.81 (s…" · outra
- "E7.82 (r…" · outra
- "E7.83 (s…" · outra
- "E7.84 (s…" · outra
- "E7.85 (s…" · outra
- "E7.86 (n…" · outra
- "E7.87 (t…" · outra
- "E7.88 (q…" · outra
- "E7.89 (u…" · outra
- "E7.90 (t…" · outra
- "E7.91 (q…" · outra
- "E7.92 (u…" · outra
- "E7.93 (n…" · outra
- "E7.94 (s…" · outra
- "E7.95 (t…" · outra
- "E7.96 (q…" · outra
- "E7.97 (s…" · outra
- "E7.98 (r…" · outra
- "E7.99 (t…" · outra
- "E7.100 (n…" · outra
- "E7.101 (n…" · outra
- "E7.102 (n…" · outra
- "E7.103 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (push): `git ls-remote origin refs/heads/feature/105-o22-spike` igual ao head local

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
