### Adicionado

- Exceção de nível de workflow em código: o workflow 333 (quadro 79) passa a ser lido como feature (frente), pelo campo excecoes_nivel_workflow do arquivo de conferência e pela coluna ref_workflow.motivo (migração 0051). Toda mudança de nível ou de tipo do 333 pede --motivo-chave; sem ele a carga da referência recusa antes de gravar e cita ref_workflow:79|333 (pedido 113, K-274 B2, ADR 0032).

### Ações do dono na base real depois da release 113

- Logo depois do migrar, no mesmo passo da release: bm:coleta incremental --motivo-chave='ref_workflow:79|333=correcao' e depois bm:projetar --reconstruir (lote B3; sem isso toda carga da referência recusa).
