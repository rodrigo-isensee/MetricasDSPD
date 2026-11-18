# Perguntas ao dono para fechar a ficha (pedido 110, E2.57)

Só o dono responde. A ficha `docs/devops/110-ficha-implantacao.txt` só vira `docs/implantacao.txt` sem lacunas. Nenhuma resposta traz valor de segredo: só a origem.

## Respondidas (decisões gravadas no pedido 110, P-110-12 a P-110-24)

- [x] Dono técnico e contato: o dono do pedido, Rodrigo Isensee (P-110-24).
- [x] Hostnames: metricasdspd.prod e metricasdspd.hml (P-110-15, corrigida).
- [x] Autenticação: sem login, só rede interna; SSO depois (P-110-14).
- [x] Backup antes da migração no Kubernetes: migração automática, backup pelo DBA ou DevOps (P-110-12).
- [x] Origem dos valores: dono fornece BusinessMap e MySQL do Acelerato ao cofre; PEM por variável ACELERATO_MYSQL_TLS_CERT_PEM; senhas dos papéis pelo DBA; APM pelo DevOps (P-110-24).
- [x] Homologação: coleta real, banco separado do DBA (P-110-20).
- [x] Horários mantidos, com releitura e referências (P-110-21).
- [x] Janela de reprocessamento do Acelerato: autorizada, 1 dia útil de aviso (P-110-22).
- [x] Réplicas: 2 de api e 2 de web; jobs sem réplica (P-110-23).
- [x] Abrir o chamado com tsx declarado como pendência (P-110-17).
- [x] Acelerato pela tabela MySQL (ADR 0023) (P-110-16).

## Ainda faltam

1. Link da branch ou do MR que o DevOps deve ler (cabeçalho da ficha) e a área do dono para o campo "Dono / contato".
2. Quem gera o sal PESSOA_ELIMINADA_SAL: a resposta "Eu" cobre as perguntas 1 e 2 do bloco de origem, mas o sal e o "gerado uma vez" não ficaram nomeados; confirmar que é o dono e que o mesmo sal vale em homologação e produção, ou um por ambiente.
3. O CLAUDE.md ainda diz "API pública, só GET" para o Acelerato; o dono aprovou alinhá-lo à ADR 0023 (P-110-16), falta o tech-lead aplicar a mudança.
4. Releitura do Acelerato no domingo e jobs de referências já valem; decidir se `ref-sync-sle.ts` entra na rotina semanal (hoje manual, `docs/devops/110-crons-coleta.md` item 2 das pendências).
