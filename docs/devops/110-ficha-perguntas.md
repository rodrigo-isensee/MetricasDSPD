# Perguntas ao dono para fechar a ficha (pedido 110, E2.55)

Só o dono responde. A ficha `docs/devops/110-ficha-implantacao.txt` só vira `docs/implantacao.txt` sem lacunas. Nenhuma resposta traz valor de segredo: só a origem.

1. Dono técnico e contato (nome e área) e o link do MR ou da branch que o DevOps deve ler; os dois campos do cabeçalho da ficha.
2. Hostname de homologação e de produção (rede interna). O DevOps publica, mas o nome desejado é seu.
3. Autenticação: sem login (como hoje, só rede interna) ou SSO corporativo (Entra ID por OIDC) na frente? Os painéis mostram dados de equipes; a decisão pede parecer do `security-engineer` (R-SEGURANCA) e reabre o D-1 da ADR 0018.
4. Backup antes da migração no Kubernetes (P-110-12, ainda sem resposta no pedido): A, a migração roda sozinha a cada versão, sem confirmação manual, e o backup fica com o DBA ou DevOps (recomendado; na VM a trava manual continua); ou B, a confirmação manual continua (o DevOps tende a devolver o chamado).
5. Origem dos valores por variável (só quem fornece): BUSINESSMAP_* e senha, usuário, host e impressão SHA-256 do MySQL do Acelerato vêm de quem? O PEM do certificado do Acelerato entra por variável (ACELERATO_MYSQL_TLS_CERT_PEM) ou por arquivo? O sal PESSOA_ELIMINADA_SAL é gerado por você e entregue ao cofre?
6. Valores por ambiente: confirmar que a homologação usa só dados fictícios (DSPD_MODO_MOCK=homologacao, VITE_FONTE=mock), sem credencial do BusinessMap nem do Acelerato e sem jobs de coleta, e que só a produção coleta.
7. Horários dos jobs: confirmar BusinessMap 06:00, Acelerato 06:30, releitura domingo 07:30 e referências domingo 05:00 (Brasília), e se a releitura semanal e as referências continuam.
8. Janela de coleta parada para reprojeções do Acelerato que exigem (migração 0040): você autoriza e com que antecedência?
9. Número de réplicas da api e da web (a ficha propõe 2 cada) e se aceita que os jobs não tenham réplica.
10. Quando a imagem final sair do lote 5 (compilada ou ainda tsx com aviso), a ficha atualiza os comandos; aceita abrir o chamado com tsx declarado como pendência (HA06), sabendo que ele tende a voltar?
11. O CLAUDE.md do projeto diz que o Acelerato é lido pela API pública só com GET, mas a ADR 0023 vigente lê a tabela MySQL com TLS fixado. A ficha declara MySQL; confirma e alinha o CLAUDE.md?
