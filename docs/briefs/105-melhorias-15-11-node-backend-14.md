Agente destino: forge:node-backend
Pedido: 105-melhorias-15-11
Tipo: codigo
Branch: docs/105-analise-o15-o18-o24   Base: develop   Base-sha: dcd1a3fbb2297e7da1a6228f44d73da13d0e6d82
Etapa: codigo   Cobre: E7.1

## Objetivo
O15, O18 e O24 com caminho claro para dado real.

## Entregar
- "E7.1 (node-backend): Análise para O15, O18 e O24: proposta coluna para fase e consulta só leitura de etiquetas e vínculos." (E7.1)
- (E7.1, E7) (E1) (E2) (E3) (E4) (E5) (E6) nada aqui. Sem código de produção. (1) O15, regra do dono gravada neste pedido: a fase de detecção do bug é a coluna em que estava o card da demanda (pai do bug na relação pai e filho do BusinessMap) quando o bug foi criado. Diga se a coleta já traz a relação pai e filho e o histórico de coluna para isso, e proponha a tabela coluna para fase (Desenvolvimento, Revisão de código, Teste interno, Homologação do negócio, Produção) a partir das colunas que o projeto já conhece (domínio do BusinessMap, papéis de coluna); card pai já entregue conta como Produção. (2) Escreva uma consulta SQL só leitura (sem pessoa, sem texto livre) que liste: as etiquetas (tags) usadas nos cards com contagem, para o dono dizer a classe de serviço de cada uma (O24); os tipos de vínculo entre bug e card com contagem (O18); e as colunas com contagem de cards, para conferir a proposta. Grave a análise em docs/analises/105-o15-o18-o24.md e a consulta em /home/rodrigoisensee/pedidos-assistente/consulta-o15-o18-o24.sql com cabeçalho do papel de leitura (como as outras consultas da pasta). Não rode a consulta, não leia .env. Commit só da análise e push sem -u nem force: env PATH=/home/rodrigoisensee/.nvm/versions/node/v24.22.1/bin:/usr/local/bin:/usr/bin:/bin git push origin HEAD:refs/heads/docs/105-analise-o15-o18-o24. Sem PR.
- arquivos: docs/analises/105-o15-o18-o24.md

## Ler
- comece por `forge-check proximo 105-melhorias-15-11` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/105-melhorias-15-11.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 105-melhorias-15-11 até b3cb56ef3617b8fc8e1b3194c3500ee165a336123c1b12fa5bd86a342ca21022 (7 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/105-melhorias-15-11.md; valem todas, leia-as nas fontes)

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
- "E5.1 (r…" · outra
- "E5.2 (n…" · outra
- "E5.3 (t…" · outra
- "E5.4 (q…" · outra
- "E5.5 (n…" · outra
- "E6.1 (n…" · outra
- "E6.2 (n…" · outra
- "E6.3 (t…" · outra
- "E6.4 (q…" · outra
- "E6.5 (n…" · outra
- "E6.6 (n…" · outra
- "E6.7 (u…" · outra
- "E6.8 (n…" · outra

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `docs/analises/105-o15-o18-o24.md` · espera: contém 'Produção'
- PQ-2 (push): `git ls-remote origin refs/heads/docs/105-analise-o15-o18-o24` igual ao head local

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
