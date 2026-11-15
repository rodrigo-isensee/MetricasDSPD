Agente destino: forge:qa-engineer
Pedido: 105-melhorias-15-11
Tipo: qa
Branch: feature/105-o24-etiquetas   Base: develop   Base-sha: dcd1a3fbb2297e7da1a6228f44d73da13d0e6d82
Etapa: qa   Cobre: E7.8
Revisar-sha: 79b4b442d62c7c06ddf6d59b12407a27de6cc62a

## Objetivo
O24 com dado real pelas etiquetas de classe de serviço.

## Entregar
- "E7.8 (qa-engineer): qa-engineer do O24 (79b4b442)." (E7.8)
- (E7.8, E7) (E1) (E2) (E3) (E4) (E5) (E6) nada aqui. O24 em 79b4b442: a coleta lê GET /tags e expand=tag_ids; o rótulo é comparado em memória com Urgente, Prioritario, PrazoFixo e Padrao (variações de grafia) e só classes_tag vai ao staging; dim_card.classe_servico projetada (sem etiqueta = nula; duas classes = nula com nota classe_tag_empate); CLASSES_SERVICO = Urgente, Prioritário, Prazo fixo, Padrão (Intangível saiu, decisão do dono), mudança incompatível em T1, T2, T4, T6 e O6; mock regravado; O24 real; versão de critério 105:classe-por-etiqueta; script bm:criterios-classe-servico no server/package.json. Regrave docs/qa/evidencias/hash-base-fase-a.json com os hashes novos do mock (o autor não pode; gere os valores novos com o gerador do mock e confira), senão o gate do e2e reprova. Mutantes: aceitar Intangível; não ignorar acento; escolher uma classe no empate. Parecer novo docs/qa/105-o24.md, commit = 79b4b442. git switch --detach origin/feature/105-o24-etiquetas. Push: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/feature/105-o24-etiquetas; recusado: git fetch e git merge --no-edit.

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até ce436cf19ea39f8e518e4289dad63ed9bb26e298580ef37588100663c060851f (12 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)
- paralelo na mesma branch: parecer, lê a branch sem escrever nela (Z10)

## Fora do escopo (outras etapas do pedido, sem a marca; R-BRIEF)
- "E7.9 (s…" · outra
- "E7.10 (u…" · outra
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
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E5.6 (n…" · outra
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
- "E7.1 (n…" · outra
- "E7.2 (n…" · outra
- "E7.3 (n…" · outra
- "E7.4 (n…" · outra
- "E7.5 (n…" · outra
- "E7.6 (n…" · outra
- "E7.7 (t…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/qa/105-o24.md` · espera: contém 'parecer:'

## Relatório
Até 8 linhas, resultado real; depois o bloco `Provas:`, uma linha por `PQ-n` com a saída copiada da ferramenta, ou "não cumprido" e o motivo. Última linha: `Melhoria vista:` com o problema e a evidência, ou `nenhuma` (`R-DECISAO`).
