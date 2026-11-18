Agente destino: forge:devops-engineer
Pedido: 110-ship-to-production
Tipo: codigo
Branch: docs/jarvis-2026-10-23   Base: develop   Base-sha: ae009a75d4383c3d6c9a8ba4851f9b5b2ba5dbb8
Etapa: codigo   Cobre: E2.57

## Objetivo
Ficha de implantação com as respostas do dono.

## Entregar
- "E2.57 (devops-engineer): ficha de implantação atualizada com as respostas do dono (P-110-12 a P-110-24) e a lista do que ainda falta para virar docs/implantacao.txt." (E2.57)
- (E2.57, E2) (E1) nada aqui. (E2) Atualize com Edit docs/devops/110-ficha-implantacao.txt e docs/devops/110-ficha-perguntas.md com as decisões do dono gravadas no pedido 110 (P-110-12 a P-110-24): migração automática no Kubernetes com backup pelo DBA ou DevOps; sem login, só rede interna; hostnames metricasdspd.prod e metricasdspd.hml; dono técnico e contato é o dono do pedido (Rodrigo Isensee); ele fornece ao cofre os valores do BusinessMap e do MySQL do Acelerato, e o certificado do Acelerato entra como variável ACELERATO_MYSQL_TLS_CERT_PEM; senhas dos papéis pelo DBA; sal gerado uma vez; APM pelo DevOps; homologação com coleta real e banco separado do DBA; horários mantidos; janela de reprocessamento do Acelerato autorizada fora do horário de coleta com 1 dia útil de aviso; 2 réplicas de api e web; abrir o chamado com tsx declarado como pendência; Acelerato lido pela tabela MySQL (ADR 0023); registro npm do projeto 893 e pacotes 0.1.0 já publicados; front-end em protheus/metricas-dspd-frontend. Use os comandos de docs/devops/110-crons-coleta.md para os jobs. Na lista de perguntas, marque as respondidas e deixe só o que falta. Feche dizendo o que ainda impede a ficha de virar docs/implantacao.txt. Texto puro na ficha, nunca valor de segredo. Edit, git só leitura, sem pnpm, sem commit, sem dangerouslyDisableSandbox, sem ler .env. Sem commit.
- arquivos: docs/devops/

## Ler
- comece por `forge-check proximo 110-ship-to-production` (passo, dono, bloqueios); regra que só ferramenta verifica vale pelo ID: siga o que a ferramenta disser, sem reler o texto dela
- docs/pedidos/110-ship-to-production.md: só `## Escopo`, `## Etapas` e `## Decisões` e, do `## Histórico`, só as linhas que este brief cita; nunca o pedido inteiro (economia de tokens da fábrica, regra 4)

## Decisões e restrições (decisões do dono por referência ao bloco do pedido; R-BRIEF)
- decisões: pedido 110-ship-to-production até b5adb3df0d75947ab428220c09879c4d97ce7217066e7777b021888350acdd20 (26 linhas DECISÃO DO DONO em 1 fontes: docs/pedidos/110-ship-to-production.md; valem todas, leia-as nas fontes)
- ADRs citadas no pedido (valem como as decisões): ADR 0011, ADR 0034, ADR 0023, ADR 0020, ADR 0033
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

## Marca de corte (só item de `## Escopo` retirado, `R-DECISAO`; copie uma linha por item)

## Pronto quando: formato das provas (`R-PROVA`; numere PQ-1, PQ-2… e apague o que não usar)
- PQ-1 (arquivo): `test -e docs/devops/110-ficha-implantacao.txt`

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
