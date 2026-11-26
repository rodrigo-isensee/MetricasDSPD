Agente destino: forge:software-architect
Pedido: 113-como-ler-para-leigos
Tipo: codigo
Branch: docs/113-apontamento-filtros   Base: develop   Base-sha: ce224f155aa3b41de36a4157ba1d259767d51eee
Etapa: codigo   Cobre: E16.2

## Objetivo
K-600 e K-591, setor de cada pessoa pela lista do RH.

## Entregar
- "E16.2 (software-architect): K-600 e K-591, setor de cada pessoa pela lista do RH." (E16.2)
- (E16.2) (E16) e (E9) aqui, só desenho. (E1) nada aqui. (E2) nada aqui. (E3) nada aqui. (E4) nada aqui. (E5) nada aqui. (E6) nada aqui. (E7) nada aqui. (E8) nada aqui. (E10) nada aqui. (E11) nada aqui. (E12) nada aqui. (E13) nada aqui. (E14) nada aqui. (E15) nada aqui. Na worktree /home/rodrigoisensee/MetricasDSPD-wt/k600-apont (branch docs/113-apontamento-filtros) (base origin/develop ce224f15). Ordem do dono (17:35, decisão 10c): o setor de cada pessoa vem da lista oficial de CLT por centro de custo do RH; quem está na lista é CLT e pertence ao setor do seu centro de custo (65302 Escritório de Processos e Projetos, 65304 Sistemas de Vendas e Operações, 65305 Sistemas Corporativos, 65308 Plataforma Vendas e Operações 5G); quem não está é terceiro e o setor dele é o do quadro em que tem apontamento (quadros com setor 23, 24, 25, 27, 31, 79). A lista mora só em arquivo privado fora de repositório, colunas centro_custo;setor;cadastro;nome. NÃO abra esse arquivo nem nenhum arquivo em dados-privados; nenhum nome ou cadastro em doc, teste ou fixture; só o mecanismo vai ao código. Complete o seu desenho 113-apontamento-dois-modos.md nesta worktree (ou um doc irmão) com: (1) onde o setor da pessoa mora (referência na base com vigência datada, quem carrega, comando que lê o arquivo, histórico sem sobrescrever); (2) como casar a pessoa do RH com o usuário do BusinessMap: diga, pelo código e pelo esquema, que campos existem hoje (nome? e-mail? id?) e o que falta, e o risco de casar por nome; (3) a regra dos terceiros pelo quadro, e o caso do terceiro que aponta em quadros de setores diferentes (proponha opções com recomendação, como pergunta ao dono); (4) impacto no K-591 (filtro de setor) e no modo por setor e equipe do Apontamento, e no limite de WIP da decisão 12a (2 por pessoa onde o BusinessMap não tem limite). Dado pessoal: GRANT por coluna, a API (dspd_api) não lê nome; a tela só mostra contagens e setores, nunca pessoa; nenhuma avaliação individual. Liste o que o parecer de segurança deve olhar e os lotes. O back não sobe hoje. Carga: a máquina é compartilhada com lotes de integração; antes de rodar teste, confira uptime e só rode com a carga de 1 minuto abaixo de 4; nunca o pronto inteiro; vitest com no máximo 2 workers, e2e com 1 worker. Mutante só numa cópia por git archive numa pasta própria criada com mktemp -d, nunca na worktree. Sem commit (o assistente commita), sem push, sem git stash, sem dangerouslyDisableSandbox, sem ler .env.
- arquivos: docs/architecture/

## Ler
- comece por `forge-check proximo 113-como-ler-para-leigos --etapa E16.2` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/113-como-ler-para-leigos.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 113-como-ler-para-leigos até 3b5db011da3b90f66615e5cc1e8237b8b3a776a9ff5bf5b5215e8b63681b1e72 (14 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/113-como-ler-para-leigos.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0023, ADR 0039

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- E1.1, E1.2, E1.3, E1.4, E2.1, E2.2, E2.3, E2.4, E2.5, E2.6, E2.7, E4.1, E4.2, E4.3, E4.4, E4.5, E4.6, E5.1, E5.2, E5.3, E5.4, E5.5, E5.6, E5.7, E5.8, E5.9, E5.10, E5.11, E5.12, E8.1, E8.2, E8.3, E8.4, E8.5, E9.1, E9.2, E10.1, E12.1, E13.1, E13.2 · outras delegações
- E13.3, E13.4, E13.5, E13.6, E13.7, E13.8, E13.9, E13.10, E14.1, E14.2, E14.3, E15.1, E15.2, E15.3, E15.4, E15.5, E15.6, E16.1 · outras delegações

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e /home/rodrigoisensee/MetricasDSPD-wt/k600-apont/docs/architecture/113-apontamento-dois-modos.md` · existe
- PQ-2 (cmd): `forge-check docs` · espera: rc=0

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
