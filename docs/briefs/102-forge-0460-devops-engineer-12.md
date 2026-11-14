Agente destino: forge:devops-engineer
Pedido: 102-forge-0460
Tipo: codigo
Etapa: codigo   Cobre: E1.44

## Objetivo
A segurança do K-309 achou três atalhos no modelo de trava de envio do Forge (tag movida, git replace e tag origin/*). A correção vai à fábrica, para todos os projetos que usam o Forge, por PR na develop do Forge (autonomia dada pelo dono para melhorar o Forge).

## Entregar
- "E1.44 (devops-engineer): K-339, mudança no modelo de pre-push do Forge num clone próprio em ~/.forge-contrib/MetricasDSPD, branch melhoria/metricasdspd-pre-push-tags, com testes dos arquivos tocados, validar-plugin e verificar-contribuicao; o tech-lead abre o PR depois." (E1.44)
- (E1.44, E4) K-339, contribuição ao Forge (E4). (E1), (E2) e (E3) nada aqui: outras delegações. Siga a skill contribuir-com-o-forge do Forge 0.46.0 à risca. Clone próprio já existe em /home/rodrigoisensee/.forge-contrib/MetricasDSPD: git fetch origin; confira o acesso (gh repo view rodrigo-isensee/Forge --json viewerPermission); crie a branch melhoria/metricasdspd-pre-push-tags a partir de origin/develop (git switch --no-track -c). A mudança, no modelo de pre-push do Forge (o arquivo de pre-push do modelo de projeto, na pasta templates/projeto, e onde mais o mesmo trecho existir): (a) git --no-replace-objects nas chamadas que conferem fast-forward (cat-file e merge-base), para git replace --graft não disfarçar envio forçado; (b) recusar mover tag existente (leve, anotada e +refspec); (c) recusar tag com nome de branch protegida ou com prefixo origin/ (refs/tags/origin/*). A proposta local do projeto (branch docs/k309-pre-push-proposto do MetricasDSPD, documento docs/devops/102-k309-pre-push-proposto.md) já tem essas três correções testadas e serve de referência; não copie nada do projeto que não seja neutro (R-NEUTRO). Teste o que tocou como o Forge testa (testes dos arquivos tocados), rode scripts/validar-plugin.sh e scripts/verificar-contribuicao.sh, e registre o fragmento em changelog.d com bin/forge-changelog novo Corrigido. Envie só a sua branch (git push origin melhoria/metricasdspd-pre-push-tags, sem -u nem force, git fora do sandbox). Não abra o PR: escreva o corpo, no modelo .github/pull_request_template.md do Forge, em /home/rodrigoisensee/.forge-contrib/corpo-k339.md (sem dado do projeto: situação observada em termos genéricos), para o tech-lead abrir. Nada em /tmp fora do scratchpad.
- arquivos: no repositório Forge (outro repositório, clone em ~/.forge-contrib): o modelo de pre-push da pasta templates/projeto e changelog.d

## Ler
- comece por `forge-check proximo 102-forge-0460` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/102-forge-0460.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 102-forge-0460 até ba8d976777e69130f05ee0db33acc6aaff747be13a7411000314855036cd06e0 (5 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/102-forge-0460.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): ambiente em 3 entregas · evita: rode o `forge-check` da versão vigente; limitação de ferramenta vira melhoria (R-DECISAO)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 3 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1 (assist…" · outra
- "E1.2 (tech-l…" · outra
- "E1.3 (qa-eng…" · outra
- "E1.4 (tech-l…" · outra
- "E1.5 (agile-…" · outra
- "E1.6 (tech-l…" · outra
- "E1.7 (node-b…" · outra
- "E1.8 (tech-l…" · outra
- "E1.9 (tech-l…" · outra
- "E1.10 (devops…" · outra
- "E1.11 (tech-l…" · outra
- "E1.12 (qa-eng…" · outra
- "E1.13 (tech-l…" · outra
- "E1.14 (tech-l…" · outra
- "E1.15 (devops…" · outra
- "E1.16 (tech-l…" · outra
- "E1.17 (qa-eng…" · outra
- "E1.18 (securi…" · outra
- "E1.19 (tech-l…" · outra
- "E1.20 (devops…" · outra
- "E1.21 (tech-l…" · outra
- "E1.22 (securi…" · outra
- "E1.23 (qa-eng…" · outra
- "E1.24 (devops…" · outra
- "E1.25 (tech-l…" · outra
- "E1.26 (securi…" · outra
- "E1.27 (qa-eng…" · outra
- "E1.28 (node-b…" · outra
- "E1.29 (tech-l…" · outra
- "E1.30 (qa-eng…" · outra
- "E1.31 (node-b…" · outra
- "E1.32 (tech-l…" · outra
- "E1.33 (agile-…" · outra
- "E1.34 (devops…" · outra
- "E1.35 (devops…" · outra
- "E1.36 (node-b…" · outra
- "E1.37 (devops…" · outra
- "E1.38 (devops…" · outra
- "E1.39 (node-b…" · outra
- "E1.40 (tech-l…" · outra
- "E1.41 (securi…" · outra
- "E1.42 (tech-l…" · outra
- "E1.43 (securi…" · outra

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (cmd, do autor): `git -C /home/rodrigoisensee/.forge-contrib/MetricasDSPD ls-remote origin refs/heads/melhoria/metricasdspd-pre-push-tags` · espera: linhas=1
- PQ-2 (arquivo): `test -e /home/rodrigoisensee/.forge-contrib/corpo-k339.md`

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
