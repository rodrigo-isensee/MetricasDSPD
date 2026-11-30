### Alterado

- Aba Capacidade do Tático (pedido 119, L9, E1.267): o deploy da homologação acerta sozinho a senha do papel `dspd_api_capacidade`. Novo serviço `papeis` no `docker-compose.homolog.yml` roda o `reparar-papeis.sh` (cria o que faltar; com `DSPD_AMBIENTE=homologacao` faz `ALTER ROLE ... PASSWORD` com a senha fixa de homologação) antes da migração, também em volume já existente. Nunca em produção: fora da homologação o script não troca senha.
