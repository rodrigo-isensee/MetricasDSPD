### Adicionado

- Permissão de banco para a futura escrita da marcação de exibição (pedidos 117 e 122, lote B3b-1, ADR 0040; decisão do dono de 10:26: sem papel novo e sem senha nova): a conexão da API que já existe (`dspd_api`) passa a inserir só `conteudo` e `revisao_base` em `pref_exibicao_versao` (GRANT por coluna). Sem UPDATE, DELETE nem TRUNCATE (o gatilho só de inserção continua como segunda barreira), sem gravar `origem` (vale o padrão `tela`) e sem escrita em nenhuma outra tabela. Nenhuma rota nova: a escrita vem no lote B3b-2.
