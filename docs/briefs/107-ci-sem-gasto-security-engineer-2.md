Agente destino: forge:security-engineer
Pedido: 107-ci-sem-gasto
Tipo: review
Branch: ci/107-runs-on-proprio   Base: develop   Base-sha: acb62951646cfebc2243c8429e1f6582bc9d1175
Etapa: review   Cobre: E1.19
Revisar-sha: acb62951646cfebc2243c8429e1f6582bc9d1175

## Objetivo
Revalidação do CI nos runners próprios.

## Entregar
- "E1.19 (security-engineer): revalidação da segurança do runs-on próprio." (E1.19)
- (E1.19, E8) (E1) (E2) (E3) (E4) (E5) (E6) (E7) nada aqui. Atualize docs/security/107-runs-on-proprio.md na worktree 091 seguindo pedidos-assistente/detalhe-runs-on-reval.md. Sem git commit.

## Ler
- comece por `forge-check proximo 107-ci-sem-gasto` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/107-ci-sem-gasto.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 107-ci-sem-gasto até f33c38fa281da081b952b03e3de26e1e59361384adf8f3502e0062000f8bd53a (2 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/107-ci-sem-gasto.md; valem todas, leia-as nas fontes)
- Erro recorrente deste destino (forge-check, 30 dias): forma em 6 entregas · evita: envie a saída de `forge-check brief mensagem` (cabeçalho, caminho e hash; R-BRIEF)
- Erro recorrente deste destino (forge-check, 30 dias): base em 4 entregas · evita: gere o brief de novo com `--branch`, para o Base-sha real (BRIEF-BASE-ATUAL)
- Erro recorrente deste destino (forge-check, 30 dias): escopo em 2 entregas · evita: cada item do Entregar cita a etapa `(E<n>)` do pedido; só corta com a marca de corte (R-BRIEF, R-DECISAO)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E1.1"
- "E1.5"
- "E1.6"
- "E1.8"
- "E1.9"
- "E1.10"
- "E1.11"
- "E1.12"
- "E1.13"
- "E1.14"
- "E1.15"
- "E1.16"
- "E1.17"
- "E1.18"

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/security/107-runs-on-proprio.md` · espera: contém 'parecer:'
- aprova só com o CI do head todo verde, e2e incluso (`gh pr checks <n>`), quando houver PR; sem PR, a suíte fica para o CI do PR

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
