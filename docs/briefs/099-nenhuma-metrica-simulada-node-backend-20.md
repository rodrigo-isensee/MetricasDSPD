Agente destino: forge:node-backend
Pedido: 099-nenhuma-metrica-simulada
Tipo: codigo
Branch: feature/099-d9-s12-volume   Base: develop   Base-sha: 4c4a7a33eabcd9559a844bd12c4b517fb50655d9
Etapa: codigo   Cobre: E3.60

## Objetivo
D9, servidor: worktree /tmp/claude-1000/wt-d9, head d86d33d3. A web já aceita excecaoSla nula. Desenho do seu relatório anterior: contrato com excecaoSla nulável e nota sem fonte, s12.ts devolvendo null sem fonte com versão de critério afeta S12 (T2.6), S12 em METRICAS_ORIGEM_REAL e fora de MOTIVO_ORIGEM_MOCK, nota no servico.ts, teste .pg com base sem o campo; testes do mapa; docs.

## Entregar
- "E3.60 (node-backend): lote D9, parte da biblioteca, do con…" (E3.60)
- (E3.60) Implemente esse desenho com os testes. S12 real só com volume na base. Contrato incompatível: v2 ou aceite (tech-lead decide). Web ou e2e a mudar: pare e relate. Recursos: um lint ou uma suíte por vez; só scripts/lint-alterados.sh e scripts/typecheck-alterados.sh, nunca eslint ou typecheck inteiros; nunca pronto, vitest e eslint ao mesmo tempo. Commit e push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/099-d9-s12-volume; sem push -u, checkout -b nem git config.
- (E1) (E2) (E4) Nada aqui.
- arquivos: packages/metricas/, packages/contratos/, packages/mock/, server/, docs/api/, docs/contratos/

## Ler
- comece por `forge-check proximo 099-nenhuma-metrica-simulada` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/099-nenhuma-metrica-simulada.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 099-nenhuma-metrica-simulada até bf3b478a433dce8cd7ae5c36c95ba37483facb95c6be3b9f0c9943bbed82b07c (31 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/099-nenhuma-metrica-simulada.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0030, ADR 0023, ADR 0026, ADR 0028, ADR 0027, ADR 0020

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (software-architect): varredura E1 e proposta por ite…" · outra delegação
- "E2.1 (react-frontend): L1, App.tsx sem o FonteComSimulado…" · outra delegação
- "E2.2 (software-architect): L0, ADR 0030 que revoga a 0028…" · outra delegação
- "E2.3 (tech-lead): review do L1." · outra delegação
- "E2.4 (qa-engineer): QA do L1." · outra delegação
- "E2.5 (tech-lead): PR do L1 para a develop; o merge é do do…" · outra delegação
- "E2.6 (react-frontend): L2a, tirar a opção simulado de useM…" · outra delegação
- "E2.7 (tech-lead): review do L2a." · outra delegação
- "E2.8 (qa-engineer): QA do L2a." · outra delegação
- "E2.9 (tech-lead): PR do L2a; o merge é do dono." · outra delegação
- "E2.10 (react-frontend): L2b, apagar a fonte simulada (abso…" · outra delegação
- "E2.11 (node-backend): L3, tirar do contrato simulavel, pod…" · outra delegação
- "E2.12 (tech-lead): review por lote do 099 (L2b em diante)." · outra delegação
- "E2.13 (qa-engineer): QA por lote do 099 (L2b em diante)." · outra delegação
- "E2.14 (tech-lead): PR e merge por lote do 099 na develop…" · outra delegação
- "E2.15 (react-frontend): L2b e L2c juntos, a web sem fonte…" · outra delegação
- "E2.16 (ux-designer): L4, texto do catálogo (WB-1) e das 8…" · outra delegação
- "E2.17 (ux-designer): revisão da interface implementada no…" · outra delegação
- "E2.18 (react-frontend): L4, aplicar na web os textos de do…" · outra delegação
- "E2.19 (ux-designer): revisão da interface implementada no…" · outra delegação
- "E2.20 (react-frontend): L2d, o mock fora do build api (App…" · outra delegação
- "E2.21 (security-engineer): parecer de segurança do L2d (ga…" · outra delegação
- "E2.22 (ux-designer): K-297, parte de UX: o texto do parágr…" · outra delegação
- "E2.23 (ux-designer): revisão da interface do K-297 (parágr…" · outra delegação
- "E2.24 (ux-designer): revisão da interface do K-285 (estado…" · outra delegação
- "E3.1 (devops-engineer): comando único de consultas só de l…" · outra delegação
- "E3.2 (security-engineer): parecer de segurança do comando…" · outra delegação
- "E3.3 (tech-lead): review e PR do comando; o merge é do dono." · outra delegação
- "E3.4 (qa-engineer): QA do comando (classe N pelo gatilho d…" · outra delegação
- "E3.5 (devops-engineer): K-277, o comando de consultas recu…" · outra delegação
- "E3.6 (security-engineer): revalidação de segurança do K-277." · outra delegação
- "E3.7 (qa-engineer): QA do K-277." · outra delegação
- "E3.8 (tech-lead): review, PR e merge do K-277 na develop…" · outra delegação
- "E3.9 (devops-engineer): K-281, o comando de consultas recu…" · outra delegação
- "E3.10 (qa-engineer): L5, as guardas G3 (e2e chromium-api)…" · outra delegação
- "E3.11 (qa-engineer): diagnóstico do e2e L3-08 do PR 347 (f…" · outra delegação
- "E3.12 (react-frontend): K-292, espaçamento vertical entre…" · outra delegação
- "E3.13 (react-frontend): K-290, ajustes depois do L4 (conta…" · outra delegação
- "E3.14 (react-frontend): K-285, estado sem dado real (motiv…" · outra delegação
- "E3.15 (node-backend): lote D3 do plano de dado real, o car…" · outra delegação
- "E3.16 (software-architect): desenho de onde guardar a unid…" · outra delegação
- "E3.17 (software-architect): desenho da leitura da classe d…" · outra delegação
- "E3.18 (react-frontend): K-297, parte do código: o parágraf…" · outra delegação
- "E3.19 (node-backend): K-296, o estado mock de origemDaMetr…" · outra delegação
- "E3.20 (node-backend): O17 por sistema com dado real (decis…" · outra delegação
- "E3.21 (software-architect): desenho do lote C2 do O12 pela…" · outra delegação
- "E3.22 (qa-engineer): correção da develop vermelha pelo D3…" · outra delegação
- "E3.23 (software-architect): leitura das saídas das consult…" · outra delegação
- "E3.24 (devops-engineer): causa e correção da falha da Q-RO…" · outra delegação
- "E3.25 (node-backend): lote C2a do O12, projeção do deadlin…" · outra delegação
- "E3.26 (ux-designer): lote C2c do O12, textos do cartão pel…" · outra delegação
- "E3.27 (tech-lead): PR para a develop da fix/099-d3-ci-verm…" · outra delegação
- "E3.28 (tech-lead): PR para a develop da fix/099-q-ro-1 (Q-…" · outra delegação
- "E3.29 (tech-lead): review do C2a (feature/099-c2a-o12-projecao)." · outra delegação
- "E3.30 (qa-engineer): QA do C2a." · outra delegação
- "E3.31 (security-engineer): confirmação do §5 do desenho do…" · outra delegação
- "E3.32 (node-backend): cobertura do server de volta a 100%…" · outra delegação
- "E3.33 (node-backend): C2a, escopo da volta 1 declarado e l…" · outra delegação
- "E3.34 (qa-engineer): revalidação por delta do QA da fix/09…" · outra delegação
- "E3.35 (tech-lead): revalidação por delta do review da fix/…" · outra delegação
- "E3.36 (security-engineer): revalidação por delta da segura…" · outra delegação
- "E3.37 (tech-lead): revalidação por delta do review da fix/…" · outra delegação
- "E3.38 (qa-engineer): revalidação por delta do QA da fix/09…" · outra delegação
- "E3.39 (security-engineer): revalidação por delta da segura…" · outra delegação
- "E3.40 (tech-lead): revalidação por delta do review do C2a (volta 1)." · outra delegação
- "E3.41 (qa-engineer): revalidação por delta do QA do C2a (volta 1)." · outra delegação
- "E3.42 (tech-lead): PR para a develop do C2a (feature/099-c…" · outra delegação
- "E3.43 (node-backend): lote A3, portão do O25 Descarte com…" · outra delegação
- "E3.44 (tech-lead): review do A3 (feature/099-a3-o25-descarte)." · outra delegação
- "E3.45 (qa-engineer): QA do A3." · outra delegação
- "E3.46 (react-frontend): hash da base do mock em web/src/da…" · outra delegação
- "E3.47 (tech-lead): revalidação por delta do review da fix/…" · outra delegação
- "E3.48 (qa-engineer): revalidação por delta do QA da fix/09…" · outra delegação
- "E3.49 (tech-lead): PR para a develop do A3 (feature/099-a3…" · outra delegação
- "E3.50 (node-backend): fix/099-d3-ci-vermelho, escopo das v…" · outra delegação
- "E3.51 (tech-lead): fix/099-d3-ci-vermelho, confirmação do…" · outra delegação
- "E3.52 (node-backend): fix/099-d3-ci-vermelho, contrato do…" · outra delegação
- "E3.53 (tech-lead): revalidação por delta do review da fix/…" · outra delegação
- "E3.54 (qa-engineer): revalidação por delta do QA da fix/09…" · outra delegação
- "E3.55 (tech-lead): corpo do PR 364 com a linha de contrato…" · outra delegação
- "E3.56 (software-architect): D3b, desenho da troca do dia ú…" · outra delegação
- "E3.57 (node-backend): lote D1a, nomes exatos dos campos de…" · outra delegação
- "E3.58 (node-backend): lote D9, S12 no mapa real com o volu…" · outra delegação
- "E3.59 (react-frontend): lote D9, parte da web: leituraS12…" · outra delegação
- "E3.61 (node-backend): lote D3b, dia útil da Sustentação de…" · outra delegação
- "E3.62 (node-backend): lote C8a, de-para versionado do códi…" · outra delegação
- "E3.63 (tech-lead): review do D1a (feature/099-d1a-nomes-campos)." · outra delegação
- "E3.64 (qa-engineer): QA do D1a." · outra delegação
- "E3.65 (security-engineer): parecer de segurança do D1a (fr…" · outra delegação

## Pronto quando
- PQ-1 (push): `git ls-remote origin refs/heads/feature/099-d9-s12-volume` igual ao head local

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
