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

1. RESPONDIDA: o contato é Rodrigo Isensee, Coordenador de Sistemas Corporativos (dono técnico e contato), já na ficha. Link do front: RESPONDIDA, branch develop de https://gitdev02.redeunifique.com.br/protheus/metricas-dspd-frontend/-/tree/develop (já na ficha).
2. RESPONDIDA (P-110-25): o sal PESSOA_ELIMINADA_SAL é gerado uma vez por ambiente (homologação e produção diferentes), guardado no cofre do DevOps.
3. O CLAUDE.md ainda diz "API pública, só GET" para o Acelerato; o dono aprovou alinhá-lo à ADR 0023 (P-110-16), falta o tech-lead aplicar a mudança.
4. RESPONDIDA: releitura do Acelerato no domingo e jobs de referências valem; `ref-sync-sle.ts` não entra na rotina semanal, roda no preparo de cada versão (`docs/architecture/110-ref-sync-sle.md`, já na ficha e em `docs/devops/110-crons-coleta.md`).
