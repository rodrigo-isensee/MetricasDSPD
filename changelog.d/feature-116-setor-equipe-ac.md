### Adicionado

- Lista `setor_equipe` no arquivo de domínio do Acelerato (`docs/architecture/fontes/acelerato-dominio.json`): código = chave da equipe, rótulo = um dos 6 setores da lista fechada da Sustentação; validada contra a lista `equipe` e gravada pelo `ac:ref-sync`, fora dos hashes que travam a coleta (pedido 116, B1). A lista já traz os 14 pares equipe -> setor definidos pelo dono (P-116-2). Ação do dono: rodar `ac:ref-sync` depois da release; o servidor só enxerga o mapa depois da próxima coleta ou de um reinício (cache da base).
